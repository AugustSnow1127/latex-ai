import { exec } from 'child_process';
import { promisify } from 'util';
import * as fs from 'fs/promises';
import * as path from 'path';
import { randomUUID } from 'crypto';
import * as os from 'os';

const execAsync = promisify(exec);

// MiKTeX installation paths to try
const PDFLATEX_PATHS = [
    'pdflatex', // If in PATH
    'C:\\Program Files\\MiKTeX\\miktex\\bin\\x64\\pdflatex.exe',
    path.join(os.homedir(), 'AppData', 'Local', 'Programs', 'MiKTeX', 'miktex', 'bin', 'x64', 'pdflatex.exe'),
];

export interface CompileLatexRequest {
    latex: string;
    timeout?: number;
}

export interface CompileLatexResponse {
    success: boolean;
    pdf?: Buffer;
    log?: string;
    error?: string;
}

/**
 * Find the pdflatex executable
 */
async function findPdfLatex(): Promise<string> {
    for (const pdflatexPath of PDFLATEX_PATHS) {
        try {
            await execAsync(`"${pdflatexPath}" --version`);
            console.log(`✅ Found pdflatex at: ${pdflatexPath}`);
            return pdflatexPath;
        } catch (err) {
            // Try next path
            continue;
        }
    }
    throw new Error('pdflatex not found. Please install MiKTeX or TeX Live.');
}

/**
 * Compile LaTeX code to PDF using pdflatex
 */
export async function compileLatex(
    request: CompileLatexRequest
): Promise<CompileLatexResponse> {
    const { latex, timeout = 30000 } = request;

    // Create temporary directory for compilation
    const tempDir = path.join(os.tmpdir(), `latex-${randomUUID()}`);
    const texFile = path.join(tempDir, 'document.tex');
    const pdfFile = path.join(tempDir, 'document.pdf');
    const logFile = path.join(tempDir, 'document.log');

    try {
        // Find pdflatex
        const pdflatexPath = await findPdfLatex();

        // Create temp directory
        await fs.mkdir(tempDir, { recursive: true });

        // Write LaTeX code to file
        await fs.writeFile(texFile, latex, 'utf-8');

        console.log(`📝 Compiling LaTeX in: ${tempDir}`);

        // Compile LaTeX to PDF
        // Run twice to resolve references
        const compileCommand = `"${pdflatexPath}" -interaction=nonstopmode -output-directory="${tempDir}" "${texFile}"`;

        try {
            // First pass
            await execAsync(compileCommand, {
                timeout,
                cwd: tempDir,
                windowsHide: true
            });

            // Second pass (for references, TOC, etc.)
            await execAsync(compileCommand, {
                timeout,
                cwd: tempDir,
                windowsHide: true
            });
        } catch (execError) {
            // Compilation might fail but still produce output
            console.warn('⚠️ pdflatex returned non-zero exit code (might be warnings)');
        }

        // Check if PDF was generated
        try {
            await fs.access(pdfFile);
        } catch {
            // Read log file for error details
            let log = '';
            try {
                log = await fs.readFile(logFile, 'utf-8');
            } catch {
                log = 'No log file generated';
            }

            throw new Error(`PDF compilation failed. Log:\n${log.slice(-1000)}`);
        }

        // Read PDF file
        const pdfBuffer = await fs.readFile(pdfFile);

        // Read log file
        let log = '';
        try {
            log = await fs.readFile(logFile, 'utf-8');
        } catch {
            log = 'Log file not available';
        }

        console.log(`✅ PDF compiled successfully (${pdfBuffer.length} bytes)`);

        return {
            success: true,
            pdf: pdfBuffer,
            log: log.slice(-2000) // Last 2000 chars of log
        };

    } catch (error) {
        console.error('❌ LaTeX compilation error:', error);
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Unknown compilation error'
        };
    } finally {
        // Clean up temp directory
        try {
            await fs.rm(tempDir, { recursive: true, force: true });
        } catch (cleanupError) {
            console.warn('Failed to clean up temp directory:', cleanupError);
        }
    }
}

/**
 * Check if LaTeX is available
 */
export async function checkLatexAvailable(): Promise<boolean> {
    try {
        await findPdfLatex();
        return true;
    } catch {
        return false;
    }
}

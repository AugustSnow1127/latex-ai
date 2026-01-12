const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export interface GenerateLatexRequest {
    prompt: string;
    maxTokens?: number;
    temperature?: number;
}

export interface GenerateLatexResponse {
    success: boolean;
    latex?: string;
    error?: string;
    warning?: string;
    usage?: {
        promptTokens: number;
        completionTokens: number;
        totalTokens: number;
    };
}

export interface AIStatusResponse {
    success: boolean;
    configured: boolean;
    model: string;
    message: string;
}

export interface CompileLatexRequest {
    latex: string;
}

export interface CompileStatusResponse {
    success: boolean;
    available: boolean;
    message: string;
}

/**
 * Generate LaTeX code from natural language prompt
 */
export async function generateLatex(prompt: string): Promise<GenerateLatexResponse> {
    try {
        const response = await fetch(`${API_BASE_URL}/api/ai/generate`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ prompt }),
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
        }

        const data: GenerateLatexResponse = await response.json();
        return data;
    } catch (error) {
        console.error('API Error:', error);
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Failed to generate LaTeX code',
        };
    }
}

/**
 * Compile LaTeX code to PDF using backend service
 */
export async function compileLatex(latex: string): Promise<Blob | null> {
    try {
        const response = await fetch(`${API_BASE_URL}/api/compile`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ latex }),
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
        }

        // Response is PDF binary data
        const pdfBlob = await response.blob();
        return pdfBlob;
    } catch (error) {
        console.error('Compile Error:', error);
        throw error;
    }
}

/**
 * Check LaTeX compiler status
 */
export async function checkCompileStatus(): Promise<CompileStatusResponse> {
    try {
        const response = await fetch(`${API_BASE_URL}/api/compile/status`);

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data: CompileStatusResponse = await response.json();
        return data;
    } catch (error) {
        console.error('Status check error:', error);
        return {
            success: false,
            available: false,
            message: error instanceof Error ? error.message : 'Failed to check compiler status',
        };
    }
}

/**
 * Check AI service status
 */
export async function checkAIStatus(): Promise<AIStatusResponse> {
    try {
        const response = await fetch(`${API_BASE_URL}/api/ai/status`);

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data: AIStatusResponse = await response.json();
        return data;
    } catch (error) {
        console.error('Status check error:', error);
        return {
            success: false,
            configured: false,
            model: 'unknown',
            message: error instanceof Error ? error.message : 'Failed to check AI status',
        };
    }
}

/**
 * Check if backend is reachable
 */
export async function checkBackendHealth(): Promise<boolean> {
    try {
        const response = await fetch(`${API_BASE_URL}/health`);
        return response.ok;
    } catch (error) {
        console.error('Backend health check failed:', error);
        return false;
    }
}

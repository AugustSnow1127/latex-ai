import express from 'express';
import { compileLatex, checkLatexAvailable } from '../services/latex.js';

export const compileRouter = express.Router();

/**
 * POST /api/compile
 * Compile LaTeX code to PDF
 */
compileRouter.post('/', async (req, res) => {
    try {
        const { latex } = req.body;

        // Validate request
        if (!latex || typeof latex !== 'string') {
            return res.status(400).json({
                success: false,
                error: 'Invalid request: latex code is required and must be a string'
            });
        }

        if (latex.trim().length === 0) {
            return res.status(400).json({
                success: false,
                error: 'Invalid request: latex code cannot be empty'
            });
        }

        if (latex.length > 100000) {
            return res.status(400).json({
                success: false,
                error: 'Invalid request: latex code is too long (max 100KB)'
            });
        }

        console.log(`📝 Compiling LaTeX document (${latex.length} chars)...`);

        // Compile LaTeX
        const result = await compileLatex({ latex });

        if (!result.success) {
            return res.status(500).json(result);
        }

        // Return PDF as binary data
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'inline; filename="document.pdf"');
        res.send(result.pdf);

    } catch (error) {
        console.error('Error in /api/compile:', error);
        res.status(500).json({
            success: false,
            error: error instanceof Error ? error.message : 'Internal server error'
        });
    }
});

/**
 * GET /api/compile/status
 * Check if LaTeX compiler is available
 */
compileRouter.get('/status', async (_req, res) => {
    const available = await checkLatexAvailable();

    res.json({
        success: true,
        available,
        message: available
            ? 'LaTeX compiler is available'
            : 'LaTeX compiler is not installed'
    });
});

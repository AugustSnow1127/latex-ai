import express from 'express';
import { generateLatex, validateLatexCode } from '../services/ai.js';

export const aiRouter = express.Router();

/**
 * POST /api/ai/generate
 * Generate LaTeX code from natural language prompt
 */
aiRouter.post('/generate', async (req, res) => {
    try {
        const { prompt, maxTokens, temperature } = req.body;

        // Validate request
        if (!prompt || typeof prompt !== 'string') {
            return res.status(400).json({
                success: false,
                error: 'Invalid request: prompt is required and must be a string'
            });
        }

        if (prompt.trim().length === 0) {
            return res.status(400).json({
                success: false,
                error: 'Invalid request: prompt cannot be empty'
            });
        }

        if (prompt.length > 1000) {
            return res.status(400).json({
                success: false,
                error: 'Invalid request: prompt is too long (max 1000 characters)'
            });
        }

        console.log(`📝 Generating LaTeX for prompt: "${prompt.substring(0, 50)}..."`);

        // Generate LaTeX code
        const result = await generateLatex({
            prompt,
            maxTokens: maxTokens || parseInt(process.env.MAX_TOKENS || '2000'),
            temperature: temperature || 0.7
        });

        if (!result.success) {
            return res.status(500).json(result);
        }

        // Validate generated code
        const validation = validateLatexCode(result.latex || '');
        if (!validation.valid) {
            console.warn(`⚠️ Generated LaTeX validation warning: ${validation.error}`);
            // Still return the code but include warning
            return res.json({
                ...result,
                warning: validation.error
            });
        }

        console.log(`✅ Successfully generated LaTeX (${result.usage?.totalTokens} tokens)`);

        res.json(result);
    } catch (error) {
        console.error('Error in /api/ai/generate:', error);
        res.status(500).json({
            success: false,
            error: error instanceof Error ? error.message : 'Internal server error'
        });
    }
});

/**
 * GET /api/ai/status
 * Check AI service status
 */
aiRouter.get('/status', (_req, res) => {
    const hasApiKey = !!process.env.OPENAI_API_KEY;

    res.json({
        success: true,
        configured: hasApiKey,
        model: 'gpt-4o-mini',
        message: hasApiKey
            ? 'AI service is configured and ready'
            : 'AI service is not configured (missing API key)'
    });
});

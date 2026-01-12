import OpenAI from 'openai';
import dotenv from 'dotenv';

dotenv.config();

// Initialize OpenAI client
const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

// System prompt for LaTeX generation
const LATEX_SYSTEM_PROMPT = `You are an expert LaTeX assistant specializing in generating high-quality LaTeX code.

Your responsibilities:
1. Convert natural language descriptions into complete, compilable LaTeX code
2. Focus on TikZ/PGF for graphics and diagrams
3. Include all necessary \\usepackage declarations
4. Generate standalone code blocks that can be directly inserted into documents
5. Add helpful comments to explain the code
6. Ensure the code follows LaTeX best practices

Guidelines:
- For graphics: Use TikZ/PGF package
- For tables: Use tabular environment with proper formatting
- For math: Use appropriate math environments (equation, align, etc.)
- Always include necessary packages in comments
- Make code readable with proper indentation
- Add comments in Chinese to explain complex parts

Output format:
- Return ONLY the LaTeX code, no explanations before or after
- Include package requirements as comments at the top
- Use complete environments (begin/end)`;

export interface GenerateLatexRequest {
    prompt: string;
    maxTokens?: number;
    temperature?: number;
}

export interface GenerateLatexResponse {
    success: boolean;
    latex?: string;
    error?: string;
    usage?: {
        promptTokens: number;
        completionTokens: number;
        totalTokens: number;
    };
}

/**
 * Generate LaTeX code from natural language prompt using OpenAI
 */
export async function generateLatex(
    request: GenerateLatexRequest
): Promise<GenerateLatexResponse> {
    try {
        const { prompt, maxTokens = 2000, temperature = 0.7 } = request;

        // Validate API key
        if (!process.env.OPENAI_API_KEY) {
            throw new Error('OpenAI API key not configured');
        }

        // Call OpenAI API
        const completion = await openai.chat.completions.create({
            model: 'gpt-4o-mini',
            messages: [
                {
                    role: 'system',
                    content: LATEX_SYSTEM_PROMPT
                },
                {
                    role: 'user',
                    content: `請生成 LaTeX 代碼：${prompt}`
                }
            ],
            max_tokens: maxTokens,
            temperature: temperature,
            timeout: parseInt(process.env.AI_TIMEOUT_MS || '30000')
        });

        const latexCode = completion.choices[0]?.message?.content;

        if (!latexCode) {
            throw new Error('No response from AI');
        }

        // Clean up the response (remove markdown code blocks if present)
        let cleanedLatex = latexCode.trim();
        if (cleanedLatex.startsWith('```latex')) {
            cleanedLatex = cleanedLatex.replace(/^```latex\n/, '').replace(/\n```$/, '');
        } else if (cleanedLatex.startsWith('```')) {
            cleanedLatex = cleanedLatex.replace(/^```\n/, '').replace(/\n```$/, '');
        }

        return {
            success: true,
            latex: cleanedLatex,
            usage: {
                promptTokens: completion.usage?.prompt_tokens || 0,
                completionTokens: completion.usage?.completion_tokens || 0,
                totalTokens: completion.usage?.total_tokens || 0
            }
        };
    } catch (error) {
        console.error('AI generation error:', error);

        // Handle specific OpenAI errors
        if (error instanceof OpenAI.APIError) {
            return {
                success: false,
                error: `OpenAI API Error: ${error.message}`
            };
        }

        return {
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error occurred'
        };
    }
}

/**
 * Validate generated LaTeX code (basic validation)
 */
export function validateLatexCode(latex: string): { valid: boolean; error?: string } {
    // Basic validation checks
    if (!latex || latex.trim().length === 0) {
        return { valid: false, error: 'Empty LaTeX code' };
    }

    // Check for balanced braces
    const openBraces = (latex.match(/\{/g) || []).length;
    const closeBraces = (latex.match(/\}/g) || []).length;

    if (openBraces !== closeBraces) {
        return { valid: false, error: 'Unbalanced braces' };
    }

    // Check for balanced begin/end
    const begins = (latex.match(/\\begin\{/g) || []).length;
    const ends = (latex.match(/\\end\{/g) || []).length;

    if (begins !== ends) {
        return { valid: false, error: 'Unbalanced begin/end environments' };
    }

    return { valid: true };
}

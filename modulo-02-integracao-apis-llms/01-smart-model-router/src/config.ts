console.assert(process.env.OPENROUTER_API_KEY, "OPENROUTER_API_KEY is not defined in the environment variables");

export type ModelConfig = {
    apiKey: string;
    httpReferer: string;
    xTitle: string;
    port: number;
    models: string[];
    temperature?: number;
    maxTokens?: number;
    systemPrompt?: string;

    provider?: {
        sort: {
            by: string,
            partition: string
        }
    }
}

export const config: ModelConfig = {
    apiKey: process.env.OPENROUTER_API_KEY as string,
    httpReferer: 'http://pos-ia.com',
    xTitle: 'Pos IA - Curso de Pós-Graduação em Inteligência Artificial',
    port: 3000,
    models: [
        // 'z-ai/glm-5.3:free', //top 5 by context
        // 'perplexity/pplx-decider-flash-v1.3:free', //top 1 by latency
        'nvidia/nemotron-3.5-super-vl:free'
    ],
    temperature: 0.2,
    maxTokens: 2000,
    systemPrompt: 'You are a helpful assistant that provides information.',
    provider: {
        sort: {
            by: 'price',
            partition: 'none'
        }
    }
}
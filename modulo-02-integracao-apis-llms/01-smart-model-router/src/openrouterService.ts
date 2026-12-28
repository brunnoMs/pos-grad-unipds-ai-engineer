import { OpenRouter } from "@openrouter/sdk";
import { config, type ModelConfig } from "./config.ts";
import { type ChatGenerationParams } from "@openrouter/sdk/models";

export type LLMResponse = {
    content: string;
    model: string
}

export class OpenRouterService {
    private client: OpenRouter;
    private config: ModelConfig;
    constructor(configOverride?: ModelConfig) {
        this.config = configOverride ?? config;

        this.client = new OpenRouter({
            apiKey: this.config.apiKey,
            httpReferer: this.config.httpReferer,
            xTitle: this.config.xTitle
        })
    }

    async generate(prompt: string) {
        const response = await this.client.chat.send({
            models: this.config.models,
            messages: [
                {
                    role: 'system',
                    content: this.config.systemPrompt ?? 'You are a helpful assistant that provides information.'
                },
                {
                    role: 'user',
                    content: prompt
                }
            ],
            stream: false,
            temperature: this.config.temperature ?? 0.2,
            maxTokens: this.config.maxTokens ?? 2000,
            provider: this.config.provider as ChatGenerationParams['provider']
        })
        const content = response.choices.at(0)?.message?.content ?? '';
        return {
            content,
            model: response.model
        } as LLMResponse;
    }
}
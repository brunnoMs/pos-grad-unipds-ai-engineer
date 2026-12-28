import Fastify from 'fastify';
import { OpenRouterService } from './openrouterService.ts';

export const createServer = (routerService: OpenRouterService) => {
    const server = Fastify({
        logger: false,
    });

    server.get('/', async (request, reply) => {
        return reply.send({ message: 'Hello, World!' });
    });

    server.post('/chat', {
        schema: {
            body: {
                type: 'object',
                required: ['question'],
                properties: {
                    question: { type: 'string', minLength: 5 },
                }
            }
        }
    }, async (request, reply) => {
        try {
            const { question } = request.body as { question: string };
            const response = await routerService.generate(question);
            return reply.send(response);
        } catch (error) {
            reply.status(500).send({ error: 'Internal Server Error' });
        }
    });

    return server;
}
import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from '../src/server.ts';

console.assert(process.env.OPENROUTER_API_KEY, "OPENROUTER_API_KEY is not defined in the environment variables");

test.todo('GET / should return Hello, World!', async () => {
    const server = createServer({} as any); // Pass a mock or dummy service if needed
    const response = await server.inject({
        method: 'GET',
        url: '/'
    });

    assert.strictEqual(response.statusCode, 200);
    const payload = JSON.parse(response.payload);
    assert.deepStrictEqual(payload, { message: 'Hello, World!' });
});

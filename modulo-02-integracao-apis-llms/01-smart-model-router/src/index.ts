import { config } from "./config.ts";
import { OpenRouterService } from "./openrouterService.ts";
import { createServer } from "./server.ts";

const routerService = new OpenRouterService(config);
const app = createServer(routerService);

app.listen({ port: config.port, host: '0.0.0.0' })
console.log(`Server is running at ${config.port}`);

// app.inject({
//     method: 'POST',
//     url: '/chat',
//     body: {
//         question: 'What is the capital of France?'
//     }
// }).then(response => {
//     console.log('Response status code from /chat endpoint:', response.statusCode);
//     console.log('Response from /chat endpoint:', response.payload);
// }).catch(error => {
//     console.error('Error during request to /chat endpoint:', error);
// });
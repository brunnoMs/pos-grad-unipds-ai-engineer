import { createServer } from "./server.ts";

const app = createServer();

app.listen({ port: 3000, host: '0.0.0.0' })
console.log(`Server is running at ${3000}`);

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
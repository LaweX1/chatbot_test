require('dotenv').config();
const fs = require('fs');
const https = require('https');
const express = require('express');
const WebSocket = require('ws');
const axios = require('axios');
const app = express();
const port = 8443;

// Load SSL Certificate from Let’s Encrypt
const server = https.createServer({
    key: fs.readFileSync('/etc/letsencrypt/archive/cptgreen.ai/privkey1.pem'),
    cert: fs.readFileSync('/etc/letsencrypt/archive/cptgreen.ai/cert1.pem'),
    ca: fs.readFileSync('/etc/letsencrypt/archive/cptgreen.ai/chain1.pem')
}, app);


// Create WebSocket Server
const wss = new WebSocket.Server({ server });

// WebSocket connection handler
wss.on('connection', (ws) => {
    console.log('A new user connected');

    ws.on('message', async (message) => {
        console.log('Received message:', message);

        let decodedMessage = message;
        if (Buffer.isBuffer(message)) {
            decodedMessage = message.toString('utf-8');
        }

        // Log the message being sent to OpenAI
        console.log('Decoded message to send to OpenAI:', decodedMessage);

        try {
            // Call the getAIResponse function and log the response
            const response = await getAIResponse(decodedMessage);
            console.log('Received response from OpenAI:', response);  // Debug log

            // Send the response back to the WebSocket client
            ws.send(JSON.stringify({ message: response }));
        } catch (error) {
            console.error('Error with OpenAI API:', error);
            ws.send(JSON.stringify({ message: 'Error occurred. Please try again later.' }));
        }
    });

    ws.on('close', () => {
        console.log('A user disconnected');
    });
});

async function getAIResponse(userMessage) {
    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
        console.error('API key not found!');
        return 'Error: No API key found';
    }

    try {
        const response = await axios.post('https://api.openai.com/v1/chat/completions', {
            model: 'gpt-4',
            messages: [
                { role: 'system', content: 'You are a helpful assistant.' },
                { role: 'user', content: userMessage }
            ]
        }, {
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json'
            }
        });

        // Log the API response for debugging
        console.log('OpenAI API response:', response.data);

        return response.data.choices[0].message.content;
    } catch (error) {
        console.error('Error with OpenAI API:', error);
        return 'Error occurred. Please try again later.';
    }
}

// Start the server to listen on port 443
server.listen(port, () => {
    console.log(`Server running on https://cptgreen.ai and wss://cptgreen.ai/ws/`);
});

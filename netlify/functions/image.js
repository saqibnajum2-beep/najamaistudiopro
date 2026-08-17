const https = require('https');

exports.handler = async function(event, context) {
    if (event.httpMethod !== 'POST') {
        return { statusCode: 405, body: JSON.stringify({ error: 'Method not allowed' }) };
    }

    try {
        const body = JSON.parse(event.body);
        const promptText = body.prompt;

        const apiKey = process.env.OPENAI_API_KEY;
        if (!apiKey) {
            return { statusCode: 500, body: JSON.stringify({ error: 'API key not configured on Netlify' }) };
        }

        const data = JSON.stringify({
            model: "dall-e-3",
            prompt: promptText,
            n: 1,
            size: "1024x1024"
        });

        const options = {
            hostname: 'api.openai.com',
            path: '/v1/images/generations',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            }
        };

        const apiResponse = await new Promise((resolve, reject) => {
            const req = https.request(options, (res) => {
                let responseData = '';
                res.on('data', chunk => responseData += chunk);
                res.on('end', () => resolve({ statusCode: res.statusCode, body: responseData }));
            });
            req.on('error', error => reject(error));
            req.write(data);
            req.end();
        });

        return {
            statusCode: apiResponse.statusCode,
            headers: { 'Content-Type': 'application/json' },
            body: apiResponse.body
        };

    } catch (error) {
        return { statusCode: 500, body: JSON.stringify({ error: error.message }) };
    }
};

const axios = require('axios');
require('dotenv').config();

async function testEcocash() {
    const apiUrl = process.env.ECOCASH_URL;
    const apiKey = process.env.ECOCASH_API_KEY;

    console.log(`Testing EcoCash URL: ${apiUrl}`);
    console.log(`API Key: ${apiKey ? 'Found' : 'Missing'}`);

    try {
        const payload = {
            customerMsisdn: "263771111111",
            amount: 1.0,
            reason: "Verifying API",
            currency: "USD",
            sourceReference: "test-" + Date.now()
        };

        console.log('Sending valid payload to EcoCash Sandbox...');
        const response = await axios.post(apiUrl, payload, {
            headers: { 
                'X-API-KEY': apiKey,
                'Content-Type': 'application/json'
            },
            timeout: 5000
        });
        console.log('Response status:', response.status);
        console.log('Response data:', JSON.stringify(response.data, null, 2));
    } catch (error) {
        if (error.response) {
            console.log('Server responded with:', error.response.status, error.response.data);
        } else {
            console.log('Error reaching EcoCash API:', error.message);
        }
    }
}

testEcocash();

const express = require('express');
const axios = require('axios');
const cors = require('cors');

const app = express();

// Configuration
const PORT = 3000;
const AUTH_TOKEN = "Bearer cb157c49-b72a-4561-8827-332e6ec78d48";
const WISE_SANDBOX = "https://api.sandbox.transferwise.tech";

// Middleware
app.use(cors()); // Resolves browser CORS blocks
app.use(express.json()); // Parses incoming JSON request bodies

// The "Bulletproof" Middleware Logic
// This intercepts any request starting with /wise and forwards it
app.use('/wise', async (req, res) => {
    try {
        // req.url contains the path after "/wise" (e.g., /v1/profiles)
        const url = `${WISE_SANDBOX}${req.url}`;

        console.log(`[${new Date().toLocaleTimeString()}] ${req.method} -> ${url}`);

        const response = await axios({
            method: req.method,
            url: url,
            headers: { 
                'Authorization': AUTH_TOKEN,
                'Content-Type': 'application/json'
            },
            // Forward the body for POST/PUT/PATCH methods
            data: (req.method !== 'GET') ? req.body : undefined
        });

        res.json(response.data);
    } catch (error) {
        const status = error.response?.status || 500;
        const errorData = error.response?.data || { error: "Proxy connection failed" };
        
        console.error(`❌ API Error (${status}):`, JSON.stringify(errorData));
        res.status(status).json(errorData);
    }
});

app.listen(PORT, () => {
    console.log(`\n✅ Wise Proxy Server is LIVE`);
    console.log(`📡 Local Endpoint: http://localhost:${PORT}`);
    console.log(`📝 Logic: Calls to /wise/* are routed to Wise Sandbox\n`);
});
const https = require('https');

const key = process.argv[2];
if (!key) {
    console.error("Please provide API Key as argument.");
    console.error("Usage: node scripts/list-models.js YOUR_API_KEY");
    process.exit(1);
}

const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${key}`;

https.get(url, (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
        try {
            const json = JSON.parse(data);
            if (json.error) {
                console.error("API Error:", json.error);
            } else {
                console.log("Available Models:");
                json.models?.forEach(m => {
                    console.log(`- ${m.name} (${m.displayName})`);
                    if (m.name.includes('flash')) {
                        console.log(`  ^ Recommended for high speed`);
                    }
                });
            }
        } catch (e) {
            console.error("Failed to parse response:", data);
        }
    });
}).on('error', (e) => {
    console.error("Request Error:", e);
});

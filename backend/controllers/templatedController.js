const axios = require('axios');

exports.getTemplates = async (req, res) => {
    try {
        const apiKey = process.env.TEMPLATED_API_KEY;
        if (!apiKey) {
            return res.status(500).json({ msg: 'Templated API Key not configured' });
        }

        const response = await axios.get('https://api.templated.io/v1/templates', {
            headers: {
                'Authorization': `Bearer ${apiKey}`
            }
        });

        res.json(response.data);
    } catch (err) {
        console.error("Templated API Error:", err.message);
        // Handle specific status codes if needed
        if (err.response) {
            return res.status(err.response.status).json({ msg: 'Error fetching templates', error: err.response.data });
        }
        res.status(500).json({ msg: 'Error connecting to Templated.io', error: err.message });
    }
};

const { GoogleGenerativeAI } = require("@google/generative-ai");
const fs = require('fs');
const path = require('path');

// Initialize GenAI function to ensure it uses latest process.env
const getGenAI = () => {
    const keyFromEnv = process.env.GEMINI_API_KEY;
    console.log(`Initializing GenAI. Env key present: ${!!keyFromEnv}`);
    const key = keyFromEnv || "AIzaSyBl_9u2_o5hb_zBWlQp1ARl1TVuOvf3Eok";
    return new GoogleGenerativeAI(key);
};

const logError = (type, err) => {
    const logMsg = `${new Date().toISOString()} - ${type} Error: ${err.message}\nStack: ${err.stack}\n\n`;
    fs.appendFileSync(path.join(__dirname, '../backend_errors.log'), logMsg);
    console.error(`${type} Error:`, err);
};

exports.listModels = async (req, res) => {
    try {
        const genAI = getGenAI();
        const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });
        const result = await model.generateContent("Test");
        res.json({ model: "gemini-flash-latest", status: "Success", response: result.response.text() });
    } catch (err) {
        logError("ListModels", err);
        res.status(500).json({ error: err.message });
    }
};

exports.chat = async (req, res) => {
    try {
        const { message, history, image } = req.body;
        const genAI = getGenAI();
        const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });

        const validHistory = (history || []).map(h => ({
            role: h.role === 'assistant' ? 'model' : h.role,
            parts: Array.isArray(h.parts) ? h.parts : [{ text: h.text || '' }]
        }));

        const chat = model.startChat({ history: validHistory });

        let msgParts = [message];
        if (image) {
            const base64Data = image.split(',')[1];
            if (base64Data) {
                msgParts.push({
                    inlineData: {
                        data: base64Data,
                        mimeType: "image/png"
                    }
                });
            }
        }

        const result = await chat.sendMessage(msgParts);
        res.json({ text: result.response.text() });
    } catch (err) {
        logError("Chat", err);
        let msg = 'AI Service Error';
        if (err.message.includes('404') || err.message.includes('not found')) {
            msg = 'AI Service Error: Model not found. Please verify your GEMINI_API_KEY.';
        }
        res.status(500).json({ msg, error: err.message });
    }
};

exports.rateThumbnail = async (req, res) => {
    try {
        const { description } = req.body;
        const genAI = getGenAI();
        const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });
        const prompt = `Rate this thumbnail description out of 10 and give 3 tips to improve it: "${description}"`;

        const result = await model.generateContent(prompt);
        res.json({ rating: result.response.text() });
    } catch (err) {
        logError("Rate", err);
        res.status(500).json({ msg: 'AI Rating Error', error: err.message });
    }
};

exports.generateThumbnail = async (req, res) => {
    try {
        const { prompt } = req.body;
        if (!prompt) return res.status(400).json({ msg: "Prompt is required" });

        const genAI = getGenAI();
        const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });
        const aiPrompt = `Create a modern, high-quality SVG code for a YouTube thumbnail about: "${prompt}". 
        Dimensions: 1280x720. 
        Use gradients, shapes, and placeholder text. 
        Return ONLY the SVG code, starting with <svg and ending with </svg>. No markdown formatting or explanation.`;

        const result = await model.generateContent(aiPrompt);
        let svg = result.response.text();

        // Clean up potential markdown code blocks
        svg = svg.replace(/```xml/g, '').replace(/```svg/g, '').replace(/```html/g, '').replace(/```/g, '').trim();

        // Final fallback to extract just the svg tag if markdown still exists
        if (svg.includes('<svg') && svg.includes('</svg>')) {
            const start = svg.indexOf('<svg');
            const end = svg.lastIndexOf('</svg>') + 6;
            svg = svg.substring(start, end);
        }

        res.json({ svg });
    } catch (err) {
        logError("Generate", err);
        res.status(500).json({ msg: 'AI Generation Error', error: err.message });
    }
};

const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config();

async function run() {
    const key = process.env.GEMINI_API_KEY;
    console.log("Using Key from .env:", key ? key.substring(0, 5) + "..." : "MISSING");
    const genAI = new GoogleGenerativeAI(key);
    try {
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const result = await model.generateContent("Hi");
        console.log("SUCCESS:", result.response.text().substring(0, 30));
    } catch (e) {
        console.error("FAILED:", e.message);
    }
}

run();

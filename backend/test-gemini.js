const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config();

const apiKey = process.env.GEMINI_API_KEY;
console.log("API Key found:", apiKey ? "Yes (starts with " + apiKey.substring(0, 5) + "...)" : "No");

if (apiKey === "AIzaSyCeoVhXjGrmFStw7TKq0xgAfujQeOs4V5w") {
    console.log("WARNING: Using dummy API key from .env.example");
}

const genAI = new GoogleGenerativeAI(apiKey);

async function testChat() {
    try {
        console.log("Using model: gemini-flash-latest");
        const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });
        const chat = model.startChat({ history: [] });
        console.log("Sending message: hii");
        const result = await chat.sendMessage("hii");
        console.log("Response:", result.response.text());
    } catch (err) {
        console.error("ERROR DETECTED:");
        console.error(err);
        if (err.status) console.error("Status:", err.status);
        if (err.message) console.error("Message:", err.message);
    }
}

testChat();

const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config();

async function run() {
    const hardcodedKey = "AIzaSyBl_9u2_o5hb_zBWlQp1ARl1TVuOvf3Eok";
    const envKey = process.env.GEMINI_API_KEY;

    console.log("Hardcoded Key Length:", hardcodedKey.length);
    console.log("Env Key Length:", envKey ? envKey.length : "MISSING");
    console.log("Equal:", hardcodedKey === envKey);

    const gen1 = new GoogleGenerativeAI(hardcodedKey);
    const gen2 = new GoogleGenerativeAI(envKey);

    try {
        console.log("Testing Hardcoded...");
        const res1 = await gen1.getGenerativeModel({ model: "gemini-1.5-flash" }).generateContent("Hi");
        console.log("Hardcoded Success:", res1.response.text().substring(0, 20));
    } catch (e) {
        console.error("Hardcoded Failure:", e.message);
    }

    try {
        console.log("Testing Env...");
        const res2 = await gen2.getGenerativeModel({ model: "gemini-1.5-flash" }).generateContent("Hi");
        console.log("Env Success:", res2.response.text().substring(0, 20));
    } catch (e) {
        console.error("Env Failure:", e.message);
    }
}

run();

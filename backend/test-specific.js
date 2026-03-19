const { GoogleGenerativeAI } = require("@google/generative-ai");

async function testKey(key, label) {
    const genAI = new GoogleGenerativeAI(key);
    const models = ["gemini-1.5-flash", "models/gemini-1.5-flash", "gemini-flash-latest"];

    for (const m of models) {
        try {
            console.log(`Trying ${m}...`);
            const model = genAI.getGenerativeModel({ model: m });
            const result = await model.generateContent("Hi");
            console.log(`SUCCESS with ${m}`);
        } catch (e) {
            console.error(`FAILED with ${m}:`, e.message);
        }
    }
}

testKey("AIzaSyBl_9u2_o5hb_zBWlQp1ARl1TVuOvf3Eok", "Key 1");

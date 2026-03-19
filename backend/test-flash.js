const { GoogleGenerativeAI } = require("@google/generative-ai");

async function run() {
    const key = "AIzaSyBl_9u2_o5hb_zBWlQp1ARl1TVuOvf3Eok";
    // In newer SDKs, you can pass apiVersion in the config?
    // Actually, let's try to just use the model that works.
    console.log("Testing gemini-1.5-flash...");
    const genAI = new GoogleGenerativeAI(key);
    try {
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const res = await model.generateContent("Hi");
        console.log("gemini-1.5-flash SUCCESS");
    } catch (e) {
        console.log("gemini-1.5-flash FAILED:", e.message);
    }
}
run();

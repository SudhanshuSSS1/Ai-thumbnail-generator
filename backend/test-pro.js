const { GoogleGenerativeAI } = require("@google/generative-ai");
async function run() {
    const key = "AIzaSyBl_9u2_o5hb_zBWlQp1ARl1TVuOvf3Eok";
    const genAI = new GoogleGenerativeAI(key);
    try {
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-pro" });
        const res = await model.generateContent("Hi");
        console.log("gemini-1.5-pro SUCCESS");
    } catch (e) {
        console.log("gemini-1.5-pro FAILED:", e.message);
    }
}
run();

require('dotenv').config();
const key = process.env.GEMINI_API_KEY;
console.log("Key:", key);
console.log("Length:", key ? key.length : 0);
console.log("Hardcoded Length:", "AIzaSyBl_9u2_o5hb_zBWlQp1ARl1TVuOvf3Eok".length);
for (let i = 0; i < key.length; i++) {
    console.log(`${i}: ${key.charCodeAt(i)} (${key[i]})`);
}

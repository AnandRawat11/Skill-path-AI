import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
dotenv.config();

const testGemini = async (modelName) => {
    try {
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        const model = genAI.getGenerativeModel({ model: modelName });
        console.log(`Testing ${modelName}...`);
        const result = await model.generateContent("Hello?");
        console.log(`Success with ${modelName}:`, result.response.text());
        return true;
    } catch (e) {
        console.error(`${modelName} Error:`, e.message);
        return false;
    }
};

const runTests = async () => {
    const models = ["gemini-2.0-flash", "gemini-2.0-flash-lite", "gemini-flash-latest"];
    for (const m of models) {
        const ok = await testGemini(m);
        if (ok) break;
    }
};

runTests();

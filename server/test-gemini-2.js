import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
dotenv.config();

const testGemini = async (modelName) => {
    try {
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        const model = genAI.getGenerativeModel({ model: modelName });
        const result = await model.generateContent("Hello?");
        console.log(`Success with ${modelName}:`, result.response.text());
        return true;
    } catch (e) {
        console.error(`${modelName} Error:`, e.message);
        return false;
    }
};

const runTests = async () => {
    const models = ["gemini-1.5-flash", "gemini-1.5-pro", "gemini-1.5-flash-8b"];
    for (const m of models) {
        await testGemini(m);
    }
};

runTests();

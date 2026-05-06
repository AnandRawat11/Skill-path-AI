import axios from 'axios';
import dotenv from 'dotenv';
dotenv.config();

const listModels = async () => {
    try {
        const res = await axios.get(`https://generativelanguage.googleapis.com/v1beta/models?key=${process.env.GEMINI_API_KEY}`);
        const models = res.data.models.map(m => m.name);
        console.log("Available models:", models.join("\n"));
    } catch (e) {
        console.error("Error:", e.response?.data || e.message);
    }
};

listModels();

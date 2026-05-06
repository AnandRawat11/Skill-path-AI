import { GoogleGenerativeAI } from "@google/generative-ai";

export const askMentor = async (req, res) => {
    const { question, context } = req.body;

    try {
        if (!process.env.GEMINI_API_KEY) {
            console.warn("GEMINI_API_KEY is not configured.");
            return res.json({ 
                answer: `[Local Development Mode]\n\nI see you asked: "${question}".\n\nI couldn't reach my AI backend right now because Gemini credentials are not configured in your environment. Please add GEMINI_API_KEY to your server/.env file for full AI capabilities!` 
            });
        }

        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        
        const systemPrompt = `You are a professional AI Learning Mentor for SkillPath AI. 
        Context: ${context || 'General learning guidance'}.
        Provide a concise, helpful, and encouraging response. 
        If it's a technical question, explain clearly. If it's about their progress, motivate them.`;

        const model = genAI.getGenerativeModel({
            model: "gemini-flash-lite-latest",
            systemInstruction: systemPrompt 
        });

        console.log("Sending prompt to Gemini 1.5 Flash...");
        const result = await model.generateContent(question);
        const answer = result.response.text();

        res.json({ answer });
    } catch (error) {
        console.error("Mentor Error Stack:", error.stack);
        res.status(500).json({ message: error.message });
    }
};

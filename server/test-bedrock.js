import { BedrockRuntimeClient, InvokeModelCommand } from "@aws-sdk/client-bedrock-runtime";
import dotenv from 'dotenv';
dotenv.config();

const clientConfig = {
    region: process.env.AWS_REGION || "us-east-1",
};
if (process.env.AWS_ACCESS_KEY_ID) {
    clientConfig.credentials = {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    };
}
const client = new BedrockRuntimeClient(clientConfig);

const testAI = async () => {
    try {
        const command = new InvokeModelCommand({
            modelId: "meta.llama3-8b-instruct-v1:0",
            body: JSON.stringify({
                prompt: "<|begin_of_text|><|start_header_id|>user<|end_header_id|>\n\nHello<|eot_id|><|start_header_id|>assistant<|end_header_id|>\n\n",
                max_gen_len: 10,
                temperature: 0.5,
                top_p: 0.9,
            }),
            contentType: "application/json",
            accept: "application/json",
        });

        const response = await client.send(command);
        console.log("Success:", JSON.parse(new TextDecoder().decode(response.body)));
    } catch (e) {
        console.error("AWS Error:", e);
    }
};
testAI();

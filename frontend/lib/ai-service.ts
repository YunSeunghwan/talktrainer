import OpenAI from 'openai';
import { GoogleGenerativeAI } from '@google/generative-ai';

export type AiProvider = 'openai' | 'gemini';

export interface ChatMessage {
    role: 'system' | 'user' | 'assistant';
    content: string;
}

interface CompletionOptions {
    provider: AiProvider;
    apiKey: string;
    messages: ChatMessage[];
    jsonMode?: boolean;
}

export const getAiCompletion = async ({ provider, apiKey, messages, jsonMode = false }: CompletionOptions): Promise<string> => {
    const cleanKey = apiKey.trim();
    if (!cleanKey) throw new Error('API Key is missing');

    if (provider === 'gemini') {
        const genAI = new GoogleGenerativeAI(cleanKey);

        // Extract system prompt if present (Gemini handles system instruction differently in latest API, 
        // but for simple chat, we can prepend it or use system instruction if available in SDK).
        // Let's use the 'gemini-1.5-flash' approach where system prompt is config.
        const systemMessage = messages.find(m => m.role === 'system');
        const history = messages
            .filter(m => m.role !== 'system')
            .map(m => ({
                role: m.role === 'assistant' ? 'model' : 'user',
                parts: [{ text: m.content }]
            }));

        const model = genAI.getGenerativeModel({
            model: "gemini-1.5-flash",
            systemInstruction: systemMessage ? systemMessage.content : undefined,
            generationConfig: {
                responseMimeType: jsonMode ? "application/json" : "text/plain"
            }
        });

        const chat = model.startChat({ history: history.slice(0, -1) }); // History excluding last message
        const lastMsg = history[history.length - 1]; // The new user message

        // If history is empty (new chat), just sendMessage
        const result = await chat.sendMessage(lastMsg.parts[0].text);
        return result.response.text();

    } else {
        // OpenAI Fallback
        const client = new OpenAI({ apiKey: cleanKey, dangerouslyAllowBrowser: true });
        const completion = await client.chat.completions.create({
            model: 'gpt-4o',
            messages: messages,
            response_format: jsonMode ? { type: "json_object" } : undefined
        });
        return completion.choices[0].message.content || '';
    }
};

export const validateKey = async (provider: AiProvider, key: string): Promise<boolean> => {
    const cleanKey = key.trim();
    if (!cleanKey) return false;

    console.log(`[Validation] Testing ${provider} key. Length: ${cleanKey.length}, StartsWith: ${cleanKey.substring(0, 4)}...`);

    try {
        if (provider === 'openai') {
            const client = new OpenAI({ apiKey: cleanKey, dangerouslyAllowBrowser: true });
            await client.models.list();
            console.log("[Validation] OpenAI Success");
            return true;
        } else {
            const genAI = new GoogleGenerativeAI(cleanKey);
            const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
            await model.generateContent("Test");
            console.log("[Validation] Gemini Success");
            return true;
        }
    } catch (e: any) {
        console.error("API Key Validation Failed:", e);
        if (e.message?.includes("400")) {
            console.error("Hint: This is an INVALID_KEY error. Check if the key is correct or if 'Generative Language API' is enabled.");
        }
        return false;
    }
};

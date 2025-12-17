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

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const getAiCompletion = async ({ provider, apiKey, messages, jsonMode = false }: CompletionOptions): Promise<string> => {
    const cleanKey = apiKey.trim();
    if (!cleanKey) throw new Error('API Key is missing');

    if (provider === 'gemini') {
        const genAI = new GoogleGenerativeAI(cleanKey);

        const systemMessage = messages.find(m => m.role === 'system');
        const history = messages
            .filter(m => m.role !== 'system')
            .map(m => ({
                role: m.role === 'assistant' ? 'model' : 'user',
                parts: [{ text: m.content }]
            }));

        const model = genAI.getGenerativeModel({
            model: "gemini-2.5-flash",
            systemInstruction: systemMessage ? systemMessage.content : undefined,
            generationConfig: {
                responseMimeType: jsonMode ? "application/json" : "text/plain"
            }
        });

        const chat = model.startChat({ history: history.slice(0, -1) });
        const lastMsg = history[history.length - 1];

        let attempts = 0;
        const maxAttempts = 3;

        while (attempts < maxAttempts) {
            try {
                const result = await chat.sendMessage(lastMsg.parts[0].text);
                return result.response.text();
            } catch (e: any) {
                if (e.message?.includes('503') && attempts < maxAttempts - 1) {
                    attempts++;
                    console.warn(`[Gemini] 503 Error. Retrying... (${attempts}/${maxAttempts})`);
                    await sleep(1000 * attempts); // Linear backoff: 1s, 2s...
                    continue;
                }
                throw e;
            }
        }
        throw new Error("Gemini Service Overloaded (503) after retries.");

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
            const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
            await model.generateContent("Test");
            console.log("[Validation] Gemini Success");
            return true;
        }
    } catch (e: any) {
        console.error("API Key Validation Failed:", e);
        if (e.message?.includes("400")) {
            console.error("Hint: This is an INVALID_KEY error. Check if the key is correct or if 'Generative Language API' is enabled.");
        }
        // If the model is overloaded (503), the key is likely valid (authenticated correctly), so we allow it.
        if (e.message?.includes("503")) {
            console.warn("Model is overloaded (503), but treating key as valid since auth passed.");
            return true;
        }
        return false;
    }
};

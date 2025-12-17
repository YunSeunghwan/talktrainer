import OpenAI from 'openai';

export const createOpenAIClient = (apiKey: string) => {
    return new OpenAI({
        apiKey: apiKey,
        dangerouslyAllowBrowser: true // Allowing client-side use for this MVP
    });
};

export const validateApiKey = async (apiKey: string): Promise<boolean> => {
    try {
        const client = createOpenAIClient(apiKey);
        await client.models.list(); // Lightweight call to verify key
        return true;
    } catch (e) {
        return false;
    }
};

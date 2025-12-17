import { getAiCompletion, ChatMessage } from './ai-service';

export interface AnalysisResult {
    score: number; // 0-100
    feedback: string;
    betterResponse: string;
}

interface RequestContext {
    apiKey: string;
    provider: 'openai' | 'gemini';
}

export const analyzeConversation = async ({ apiKey, provider }: RequestContext, history: any[]): Promise<AnalysisResult> => {
    // Filter last 10 turns for context
    const recentHistory = history.slice(-10);

    // Convert history to ChatMessage format if needed (it assumes it is)
    const messages: ChatMessage[] = [
        {
            role: 'system',
            content: `Analyze the user's social skills in this conversation. Focus on: Empathy, Question asking, and flow. Return a JSON object: { "score": (0-100 integer), "feedback": "One sentence specific advice.", "betterResponse": "An example of a better thing the user COULD have said in the last turn." } ONLY JSON.`
        },
        ...recentHistory.map(m => ({ role: m.role, content: m.content }) as ChatMessage)
    ];

    const result = await getAiCompletion({
        provider,
        apiKey,
        messages,
        jsonMode: true
    });

    try {
        // Gemini sometimes adds markdown blocks around JSON
        const cleaned = result.replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(cleaned);
    } catch (e) {
        return { score: 0, feedback: "Analysis failed (Format Error)", betterResponse: "Try again." };
    }
};

export const getTrendTips = async ({ apiKey, provider }: RequestContext, age: number, gender: string): Promise<string[]> => {
    const messages: ChatMessage[] = [
        {
            role: 'user',
            content: `Give 3 hot conversation topics/trends in Korea right now suitable for a date with a ${age} year old ${gender}. Return a JSON object: { "topics": ["topic1", "topic2", "topic3"] }`
        }
    ];

    const result = await getAiCompletion({
        provider,
        apiKey,
        messages,
        jsonMode: true
    });

    try {
        const cleaned = result.replace(/```json/g, '').replace(/```/g, '').trim();
        const data = JSON.parse(cleaned);
        return data.topics || ["Food", "Travel", "Movies"];
    } catch (e) {
        return ["K-Pop", "Cafes", "Netflix"];
    }
};

'use client';

import { useState, useEffect, useRef } from 'react';
import { useAppStore } from '@/lib/store';
import { getAiCompletion, ChatMessage } from '@/lib/ai-service';
import { generateSystemPrompt } from '@/lib/system-prompt';
import { analyzeConversation, getTrendTips, AnalysisResult } from '@/lib/analysis';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Modal } from '@/components/ui/modal';
import { ArrowLeft, Send, Sparkles, Lightbulb, RefreshCcw } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function ChatPage() {
    const router = useRouter();
    const store = useAppStore();
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Analysis State
    const [showAnalysis, setShowAnalysis] = useState(false);
    const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);

    // Tips State
    const [showTips, setShowTips] = useState(false);
    const [tips, setTips] = useState<string[]>([]);
    const [isLoadingTips, setIsLoadingTips] = useState(false);

    // Initial Setup
    useEffect(() => {
        // Setup initial system prompt
        const systemMsg = { role: 'system', content: generateSystemPrompt(store) } as ChatMessage;
        setMessages([systemMsg]);

        // Initial greeting (optional, often better to let user start or trigger AI start)
        // For now, clean slate.
    }, [store.name, store.mbti, store.egenTeto]); // Re-run if persona changes? Ideally just on mount.

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const getCreds = () => {
        const provider = store.selectedProvider;
        const key = store.apiKeys[provider];
        return { provider, key };
    };

    const handleSend = async () => {
        const { provider, key } = getCreds();
        if (!input.trim() || !key) return;

        const userMsg = { role: 'user', content: input } as ChatMessage;
        const newHistory = [...messages, userMsg];
        setMessages(newHistory);
        setInput('');
        setIsLoading(true);

        try {
            const reply = await getAiCompletion({
                provider,
                apiKey: key,
                messages: newHistory
            });
            setMessages(prev => [...prev, { role: 'assistant', content: reply }]);
        } catch (error) {
            console.error(error);
            setMessages(prev => [...prev, { role: 'system', content: '[Error: Check API Key or Quota]' }]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleAnalyze = async () => {
        const { provider, key } = getCreds();
        if (!key) return;

        setIsAnalyzing(true);
        setShowAnalysis(true);
        try {
            const result = await analyzeConversation({ apiKey: key, provider }, messages);
            setAnalysisResult(result);
        } catch (e) {
            console.error(e);
        } finally {
            setIsAnalyzing(false);
        }
    };

    const handleGetTips = async () => {
        const { provider, key } = getCreds();
        if (!key) return;

        setIsLoadingTips(true);
        setShowTips(true);
        try {
            const result = await getTrendTips({ apiKey: key, provider }, store.age, store.gender);
            setTips(result);
        } catch (e) {
            console.error(e);
        } finally {
            setIsLoadingTips(false);
        }
    };

    return (
        <div className="flex flex-col h-screen bg-background">
            {/* Header */}
            <header className="flex items-center p-4 border-b bg-white dark:bg-black">
                <Link href="/">
                    <Button variant="ghost" size="icon">
                        <ArrowLeft className="h-5 w-5" />
                    </Button>
                </Link>
                <div className="ml-4">
                    <h1 className="font-semibold text-lg">{store.name}</h1>
                    <p className="text-xs text-muted-foreground">{store.egenTeto} • {store.mbti}</p>
                </div>
                <div className="ml-auto flex gap-2">
                    <Button variant="ghost" size="icon" onClick={() => {
                        if (confirm('Start a new conversation?')) {
                            const systemMsg = { role: 'system', content: generateSystemPrompt(store) } as ChatMessage;
                            setMessages([systemMsg]);
                        }
                    }} title="Reset Chat">
                        <RefreshCcw className="h-5 w-5" />
                    </Button>
                    <Button variant="outline" size="sm" onClick={handleGetTips}>
                        <Lightbulb className="h-4 w-4 mr-1" /> Tips
                    </Button>
                    <Button variant="outline" size="sm" onClick={handleAnalyze}>
                        <Sparkles className="h-4 w-4 mr-1" /> Analyze
                    </Button>
                </div>
            </header>

            {/* Chat Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.length === 1 && (
                    <div className="text-center text-muted-foreground text-sm mt-10">
                        Start the conversation with {store.name}...
                        <br />
                        <span className="text-xs text-secondary-foreground">Powered by {store.selectedProvider.toUpperCase()}</span>
                    </div>
                )}

                {messages.filter(m => m.role !== 'system').map((m, idx) => (
                    <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} `}>
                        <div className={`
                            max-w-[80%] rounded-2xl px-4 py-2 text-sm
                            ${m.role === 'user'
                                ? 'bg-primary text-primary-foreground rounded-tr-none'
                                : 'bg-muted text-foreground rounded-tl-none'}
                        `}>
                            {m.content}
                        </div>
                    </div>
                ))}
                {isLoading && (
                    <div className="flex justify-start">
                        <div className="bg-muted text-foreground rounded-2xl px-4 py-2 text-sm rounded-tl-none animate-pulse">
                            Typing...
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 border-t bg-white dark:bg-black">
                <div className="flex gap-2">
                    <Input
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                        placeholder="Type a message..."
                        className="flex-1"
                        disabled={isLoading}
                    />
                    <Button onClick={handleSend} disabled={isLoading || !input.trim()}>
                        <Send className="h-4 w-4" />
                    </Button>
                </div>
            </div>

            {/* Analysis Modal */}
            <Modal isOpen={showAnalysis} onClose={() => setShowAnalysis(false)}>
                <CardHeader>
                    <CardTitle>Conversation Analysis</CardTitle>
                </CardHeader>
                <CardContent>
                    {isAnalyzing ? (
                        <div className="text-center py-8">Analyzing your smooth talk...</div>
                    ) : analysisResult ? (
                        <div className="space-y-4">
                            <div className="flex justify-center">
                                <span className="text-4xl font-bold text-primary">{analysisResult.score}</span>
                                <span className="text-sm text-muted-foreground self-end mb-1">/100</span>
                            </div>
                            <div className="bg-secondary p-3 rounded-md">
                                <p className="font-semibold text-sm">Feedback</p>
                                <p className="text-sm">{analysisResult.feedback}</p>
                            </div>
                            <div className="bg-secondary/50 p-3 rounded-md">
                                <p className="font-semibold text-sm">Coach's Suggestion</p>
                                <p className="text-sm italic">"{analysisResult.betterResponse}"</p>
                            </div>
                        </div>
                    ) : (
                        <div>Failed to analyze.</div>
                    )}
                </CardContent>
            </Modal>

            {/* Tips Modal */}
            <Modal isOpen={showTips} onClose={() => setShowTips(false)}>
                <CardHeader>
                    <CardTitle>Trend Tips for {store.age}yo {store.gender}</CardTitle>
                </CardHeader>
                <CardContent>
                    {isLoadingTips ? (
                        <div className="text-center py-8">Fetching trends...</div>
                    ) : (
                        <ul className="list-disc pl-5 space-y-2">
                            {tips.map((tip, i) => (
                                <li key={i} className="text-sm">{tip}</li>
                            ))}
                        </ul>
                    )}
                </CardContent>
            </Modal>
        </div>
    );
}

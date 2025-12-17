'use client';

import { useState, useEffect } from 'react';
import { useAppStore } from '@/lib/store';
import { validateKey, AiProvider } from '@/lib/ai-service';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Lock, CheckCircle, AlertCircle } from 'lucide-react';

export function SettingsModal() {
    const store = useAppStore();
    const [isOpen, setIsOpen] = useState(false);
    const [activeTab, setActiveTab] = useState<AiProvider>('openai');

    // Local state for inputs
    const [openaiKey, setOpenaiKey] = useState('');
    const [geminiKey, setGeminiKey] = useState('');
    const [status, setStatus] = useState<'idle' | 'checking' | 'valid' | 'invalid'>('idle');

    // Load existing keys on mount
    useEffect(() => {
        if (store.apiKeys.openai) setOpenaiKey(store.apiKeys.openai);
        if (store.apiKeys.gemini) setGeminiKey(store.apiKeys.gemini);

        // Auto-open if no key for current provider
        if (!store.apiKeys[store.selectedProvider]) {
            setIsOpen(true);
        }
    }, []);

    // Update active tab when provider changes (optional UX)
    useEffect(() => {
        setActiveTab(store.selectedProvider);
    }, [store.selectedProvider]);

    const handleSave = async () => {
        const keyToValidate = activeTab === 'openai' ? openaiKey : geminiKey;
        if (!keyToValidate) return;

        setStatus('checking');
        const isValid = await validateKey(activeTab, keyToValidate);

        if (isValid) {
            setStatus('valid');
            store.setApiKey(activeTab, keyToValidate);
            store.setProvider(activeTab); // Switch to the one just saved
            setTimeout(() => {
                setIsOpen(false);
                setStatus('idle');
            }, 1000);
        } else {
            setStatus('invalid');
        }
    };

    const handleManualOpen = () => {
        setIsOpen(prev => !prev);
    }

    // If we want a button to open it manually from layout, we might need a global trigger or just rely on layout rendering this conditionally.
    // For now, let's export a hook or just keep checking current provider key.
    // The original design was "Open if no apiKey". 
    // We can modify this component to be a "Settings Button + Modal" combo, but sticking to Modal for now.
    // Let's hide it if keys exist and rely on a button elsewhere to open it? 
    // Actually, let's keep it as an overlay that checks auth.

    if (!isOpen && store.apiKeys[store.selectedProvider]) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <Card className="w-[400px] shadow-lg">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Lock className="w-5 h-5" />
                        API Settings
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <p className="text-sm text-muted-foreground">
                        Enter your API Key to enable the AI coach. Keys are stored locally.
                    </p>

                    {/* Provider Tabs/Select */}
                    <div className="flex gap-2">
                        <Button
                            variant={activeTab === 'openai' ? 'default' : 'outline'}
                            onClick={() => setActiveTab('openai')}
                            className="flex-1"
                        >
                            OpenAI
                        </Button>
                        <Button
                            variant={activeTab === 'gemini' ? 'default' : 'outline'}
                            onClick={() => setActiveTab('gemini')}
                            className="flex-1"
                        >
                            Gemini
                        </Button>
                    </div>

                    <div className="space-y-2">
                        <div className="relative">
                            <Input
                                type="password"
                                placeholder={`Sk-${activeTab === 'openai' ? 'sk-...' : 'AIza...'}`}
                                value={activeTab === 'openai' ? openaiKey : geminiKey}
                                onChange={(e) => {
                                    if (activeTab === 'openai') setOpenaiKey(e.target.value);
                                    else setGeminiKey(e.target.value);
                                    setStatus('idle');
                                }}
                                className={status === 'invalid' ? 'border-destructive focus-visible:ring-destructive' : ''}
                            />
                            {status === 'valid' && (
                                <CheckCircle className="absolute right-3 top-2.5 h-5 w-5 text-green-500" />
                            )}
                        </div>

                        {status === 'invalid' && (
                            <p className="text-xs text-destructive flex items-center gap-1">
                                <AlertCircle className="w-3 h-3" /> Invalid API Key
                            </p>
                        )}
                    </div>

                    <div className="flex justify-end gap-2">
                        <Button variant="ghost" onClick={() => setIsOpen(false)}>Close</Button>
                        <Button
                            onClick={handleSave}
                            disabled={status === 'checking' || status === 'valid'}
                        >
                            {status === 'checking' ? 'Verifying...' : 'Save & Use'}
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* Floating Trigger if closed */}
            {!isOpen && (
                <div className="fixed bottom-4 left-4 z-50">
                    <Button variant="outline" size="sm" onClick={() => setIsOpen(true)}>
                        <Lock className="w-4 h-4 mr-2" /> Settings
                    </Button>
                </div>
            )}
        </div>
    );
}

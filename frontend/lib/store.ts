import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface UserSettings {
    apiKeys: {
        openai: string | null;
        gemini: string | null;
    };
    selectedProvider: 'openai' | 'gemini';
    setApiKey: (provider: 'openai' | 'gemini', key: string) => void;
    setProvider: (provider: 'openai' | 'gemini') => void;
}

interface PersonaState {
    // Basic
    name: string;
    age: number;
    gender: 'male' | 'female';
    job: string;

    // Personality
    mbti: string; // e.g. "INFP"
    egenTeto: 'egen-male' | 'egen-female' | 'teto-male' | 'teto-female';
    big5Openness: number; // 1-10

    // Config
    setPersona: (data: Partial<PersonaState>) => void;
}

interface AppState extends UserSettings, Omit<PersonaState, 'setPersona'> {
    setPersona: (data: Partial<PersonaState>) => void;
}

export const useAppStore = create<AppState>()(
    persist(
        (set) => ({
            // User Settings
            apiKeys: { openai: null, gemini: null },
            selectedProvider: 'openai',
            setApiKey: (provider, key) => set((state) => ({
                apiKeys: { ...state.apiKeys, [provider]: key }
            })),
            setProvider: (provider) => set({ selectedProvider: provider }),

            // Default Persona (Ji-min)
            name: 'Ji-min',
            age: 24,
            gender: 'female',
            job: 'Graphic Designer',
            mbti: 'INFP',
            egenTeto: 'egen-female',
            big5Openness: 7,

            setPersona: (data) => set((state) => ({ ...state, ...data })),
        }),
        {
            name: 'sst-trainer-storage',
            partialize: (state) => ({
                apiKeys: state.apiKeys,
                selectedProvider: state.selectedProvider,
                name: state.name,
                age: state.age,
                gender: state.gender,
                mbti: state.mbti,
                egenTeto: state.egenTeto
            }),
        }
    )
);

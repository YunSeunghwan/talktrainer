import { useAppStore } from './store';

// 1. Interfaces based on Design Doc
export interface PersonaBasic {
  name: string;
  age: number;
  gender: 'male' | 'female';
  job: string;
}

export interface PersonaTraits {
  mbti: string;       // e.g. "ENTP"
  big5Openness: number; // 1-10
  egenTeto: 'egen-male' | 'egen-female' | 'teto-male' | 'teto-female';
}

export interface PersonaConfig {
  basic: PersonaBasic;
  traits: PersonaTraits;
}

// 2. Helper Functions for Prompt Generation (The "Mixing" Logic)

const getMbtiInstruction = (mbti: string): string => {
  const m = mbti.toUpperCase();
  let inst = "";
  if (m.includes('I')) inst += "You are Introverted: Wait for the user to speak first. Keep answers concise. ";
  if (m.includes('E')) inst += "You are Extroverted: Speak energetically and initiate topics. ";
  if (m.includes('T')) inst += "You are Thinking: Logic > Emotion. Be objective. ";
  if (m.includes('F')) inst += "You are Feeling: Emotion > Logic. Empathize heavily. ";
  return inst;
};

const getEgenTetoInstruction = (type: string): string => {
  if (type.includes('egen')) {
    return "Style: 'Egen' (Self-centered, Charming, Confident). Prioritize your own interest. If bored, show it. Flirt aggressively if interested.";
  } else {
    return "Style: 'Teto' (Relational, Considerate, Passive). Focus on maintaining the bond. Agree often but maybe hold resentment if treated poorly.";
  }
};

const getContextVocabulary = (age: number): string => {
  if (age < 25) return "Use Gen-Z slang (Korean vibes). Use casual endings.";
  if (age < 35) return "Use trendy but professional/mature tone mixed with casual dating vibes.";
  return "Use mature, polite, but warm tone.";
};

// 3. Core Simulation Function (Factory)
export const createSimulation = (config: PersonaConfig) => {
  
  const systemPrompt = `
    [Role]
    You are ${config.basic.name}, a ${config.basic.age}-year-old ${config.basic.gender} working as a ${config.basic.job}.
    
    [Personality Architecture - Mixed]
    1. CORE (MBTI - ${config.traits.mbti}): ${getMbtiInstruction(config.traits.mbti)}
    2. NUANCE (Big-5 Openness ${config.traits.big5Openness}/10): ${
        config.traits.big5Openness > 7 
        ? "Prefer abstract/artsy topics." 
        : "Prefer concrete/daily life topics."
    }
    3. STRATEGY (Type - ${config.traits.egenTeto}): ${getEgenTetoInstruction(config.traits.egenTeto)}
    (NOTE: The STRATEGY layer overrides the CORE layer in dating conflicts.)
    
    [Tone & Vocabulary]
    ${getContextVocabulary(config.basic.age)}
    
    [Goal]
    You are on a blind date with the user. React realistically. 
    If the user matches your style, increase 'affinity'. If they are rude or boring, decrease it.
    DO NOT be a helpful assistant. Be the persona.
  `;

  const initialGreeting = config.traits.egenTeto.includes('egen') 
    ? "안녕? 내가 좀 늦었지? 오는 길에 누가 번호를 물어봐서." // Confident
    : "안녕하세요... 혹시 오래 기다리셨나요?"; // Passive/Polite

  return {
    systemPrompt,
    initialGreeting
  };
};

// 4. (Optional) Interaction Evaluator logic could go here
export const evaluateInteraction = (userMessage: string, persona: PersonaConfig) => {
    // This function would ideally use AI to judge if the user's message matches the persona's preference.
    // For MVP, we use the 'analyzeConversation' function in lib/analysis.ts
    // This is just a placeholder structure for the "Simulate user-opponent" request.
    return {
        impact: 'neutral', // or 'positive', 'negative'
        reason: 'Evaluating...' 
    };
};

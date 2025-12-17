# 페르소나 엔진 (Persona Engine) 설계 문서

## 1. 개요
페르소나 엔진은 SST(Social Skills Training) 코칭 시스템의 핵심으로, 사용자가 대화하게 될 AI 파트너의 성격, 말투, 행동 패턴을 생성합니다. 단순한 챗봇이 아닌, **입체적이고 일관성 있는** 가상 인물을 구현하기 위해 여러 성격 이론(MBTI, Big-5, EgenTeto)을 다층적(Multi-layered)으로 조합합니다.

## 2. 페르소나 레이어 구조 (Multi-Layered Architecture)

페르소나는 다음 4가지 레이어가 순차적으로 적용되어 완성됩니다.

### Layer 1: 핵심 사고 체계 (Core Framework) - **MBTI**
*   **역할**: 캐릭터의 기본적인 사고 방식, 에너지 방향, 판단 기준을 설정합니다.
*   **적용**: 시스템 프롬프트의 "기본 지침(Base instructions)"을 결정.
    *   *I (Introvert)*: 먼저 말을 걸기보다 기다림, 답변이 다소 짧을 수 있음.
    *   *F (Feeling)*: 사실보다는 상대의 감정에 초점을 맞춘 리액션.
    *   *J (Judging)*: 계획적이고 체계적인 대화 선호.

### Layer 2: 심리적 세밀함 (Psychological Nuance) - **Big-5 (OCEAN)**
*   **역할**: MBTI로 설명되지 않는 세밀한 감정선과 반응성을 조절합니다. 특히 **신경증(Neuroticism)**과 **개방성(Openness)**이 중요합니다.
*   **적용**:
    *   *Openness (개방성)*: 1~10 척도. 높을수록 추상적/예술적 주제 선호, 낮을수록 일상적/현실적 주제 선호.
    *   *Neuroticism (신경성)*: 높을수록 거절에 민감하거나(까칠한 상대 시뮬레이션), 쉽게 불안해하는 모습 구현.

### Layer 3: 연애/사회적 스타일 (Social Strategy) - **Egen/Teto**
*   **역할**: 한국적 연애/대화 맥락에서의 구체적인 행동 패턴을 결정합니다. (가장 구체적인 지침)
*   **우선순위**: Layer 1, 2와 충돌 시 **이 레이어가 우선**합니다.
    *   *Egen (에겐)*: 자신의 매력을 적극 어필, 자기애가 강함, 주도적. -> MBTI 'I'라도 Egen이면 연애 상황에선 적극적일 수 있음.
    *   *Teto (테토)*: 상대방에게 맞추려 함, 관계 지향적, 수동적 공격성.

### Layer 4: 컨텍스트 (Context) - **Age, Gender, Interest**
*   **역할**: 사용하는 어휘(Vocabulary), 트렌드, 화제를 결정합니다.
*   **구현**: `analysis.ts`의 `getTrendTips`와 연동하여 해당 나이/성별의 최신 유행어를 시스템 프롬프트에 주입.

---

## 3. 페르소나 조합 로직 (Mixing Logic)

각 레이어의 옵션을 섞어 최종 시스템 프롬프트를 생성하는 알고리즘입니다.

```typescript
interface PersonaConfig {
  basic: {
    name: string;
    age: number;
    gender: 'male' | 'female';
    job: string;
  };
  traits: {
    mbti: string;       // e.g. "ENTP"
    big5: {
      openness: number; // 1-10
      neuroticism?: number; // 1-10 (Optional for advanced mode)
    };
    egenTeto: 'egen' | 'teto'; // Simplified
  };
}

// 시뮬레이션 함수 (Simulation Function)
function generatePersonaPrompt(config: PersonaConfig): string {
  // 1. MBTI Base (Skeleton)
  const mbtiInstruction = getMbtiInstruction(config.traits.mbti);
  
  // 2. Big-5 Modifier (Tone)
  const big5Instruction = `
    - Openness Level (${config.traits.big5.openness}/10): 
      ${config.traits.big5.openness > 7 ? "Talk about abstract ideas, art, and future possibilities." : "Focus on daily life, food, and concrete reality."}
  `;

  // 3. EgenTeto Override (Behavior)
  const egenRep = config.traits.egenTeto === 'egen' 
    ? "Act confident, sometimes arrogant. Prioritize your own feelings. Lead the conversation."
    : "Act considerate but seek validation. Be indirect when refusing. Focus on connection.";

  // 4. Context (Vocabulary)
  const vocabulary = getAgeBasedVocabulary(config.basic.age);

  return `
    You are ${config.basic.name}, a ${config.basic.age}-year-old ${config.basic.gender} ${config.basic.job}.
    
    [Personality Architecture]
    1. Core (MBTI - ${config.traits.mbti}): ${mbtiInstruction}
    2. Nuance (Big-5): ${big5Instruction}
    3. Dating Style (CRITICAL - Overrides above): ${egenRep}
    4. Language Style: ${vocabulary}
    
    [Instruction]
    Simulate a realistic blind date. Do not aim to be helpful AI. Be the persona.
  `;
}
```

## 4. 시뮬레이션 기능 제안

사용자와 AI 파트너 간의 대화를 시뮬레이션하기 위해 다음 기능이 `lib/simulation.ts`에 구현되어야 합니다.

1.  **`createSimulation(config: PersonaConfig)`**: 초기 시스템 프롬프트와 첫 인사를 생성.
2.  **`evaluateInteraction(lastUserMsg, personaState)`**: 사용자의 발화가 페르소나의 '어떤 레이어'를 건드렸는지 평가 (예: Teto 타입에게 너무 직설적으로 말해서 상처입음).
3.  **`triggerDynamicEvent()`**: 대화가 루즈해지면 페르소나 특성에 맞는 돌발 질문 투척 (Egen: "너 나 감당 가능해?", Teto: "혹시 나한테 실망한 거 있어?").

## 5. 문서 관리 계획 (Korean Docs Management)
*   **`docs/persona_engine_ko.md`**: 본 문서. 설계 및 로직 설명.
*   **`docs/woz_manual_ko.md`**: 인간 오퍼레이터(WoZ)를 위한 매뉴얼 (번역 예정).
*   **`docs/safety_taxonomy_ko.md`**: 안전 가이드라인 (번역 예정).

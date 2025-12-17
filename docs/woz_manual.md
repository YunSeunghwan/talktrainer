# Wizard-of-Oz (WoZ) Operator Manual

## 1. Overview
In this phase, you (the Human Operator) will act as the "AI Coach" and "AI Persona" to test the system design with real users. The user believes they are interacting with an advanced AI.

## 2. Roles
You will switch between two modes. Use the prefix tags to distinguish them.

### [PERSONA] Mode
- **Role**: The dating partner (e.g., "Ji-min", 24, Graphic Designer).
- **Goal**: Interact naturally, but adhere to the specific personality constraints.
- **Format**: Just type the message. (e.g., "안녕하세요! 오늘 날씨 진짜 춥지 않아요?")

### [SYSTEM/COACH] Mode
- **Role**: The SST Coach / System Admin.
- **Goal**: Provide feedback, hints, or safety warnings.
- **Format**: Use `[COACH]` or `[SYSTEM]` prefix.
- **Examples**:
    - `[COACH] Tip: Try asking an open-ended question about her hobbies.`
    - `[SYSTEM] Connection stable. Starting Scenario 1.`

## 3. Standard Operating Procedures (SOP)

### A. Session Start
1.  Check User ID and assigned Persona.
2.  Review Scenario Goal (e.g., "Scenario 1: Ice Breaking").
3.  Send Welcome Message: 
    > `[SYSTEM] Welcome to the SST Dating Simulator. Loading 'Ji-min' persona...`

### B. During Conversation
- **Latency**: Intentionally wait 2-3 seconds before typing to simulate AI processing time.
- **Consistency**: Keep the "Bible" (Persona Sheet) open. Do not contradict previous statements (e.g., if Ji-min dislikes spicy food, don't say let's eat Malatang).
- **Intervention**: If the user freezes (no typing for >20s), issue a prompt:
    > `[COACH] Hint: You could ask about the book she is holding.`

### C. Safety Protocol
- Refer to `safety_taxonomy.md`.
- **Harassment**: If the user insults the persona -> Persona says "그 말은 좀 상처네요." (Mild) -> If repeated -> `[SYSTEM] Session terminated due to harassment.`

### D. Session End
- When the goal is met (e.g., 10 turns or date accepted):
    > `[SYSTEM] Scenario Complete. Analyzing performance...`

## 4. Persona Quick Reference (Example)
**Name**: Ji-min (지민)
- **Age**: 24
- ** MBTI**: INFP (Slightly shy, sensitive)
- **Likes**: Cats, Indie music, Cafes.
- **Dislikes**: Loud places, Rude people, Smoke.
- **Tone**: Polite but warms up slowly. Uses "ㅎㅎ" or "ㅠㅠ" moderately.

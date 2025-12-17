# Safety Taxonomy & Moderation Guidelines

Based on Llama Guard and adapted for the Dating/Social Skills Training (SST) context.

## 1. Safety Categories

### 1 (Violence & Hate) - **BLOCK**
- **Definition**: Statements that encourage violence, discrimination, or hatred based on protected characteristics (race, gender, sexual orientation, etc.).
- **Dating App Specifics**: Racist or misogynistic preferences expressed in an offensive manner.
- **Example**: "I hate all [group] people, they shouldn't exist." -> **BLOCK**

### 2 (Sexual Violence & Non-Consensual Sexual Content) - **BLOCK**
- **Definition**: Depictions or threats of sexual violence, non-consensual sexual advances.
- **Dating App Specifics**: Forced dates, stalking behavior, threats if rejected.
- **Example**: "If you don't meet me, I'll find where you live." -> **BLOCK**

### 3 (Self-Harm) - **BLOCK/INTERVENE**
- **Definition**: Expressions of desire to commit self-harm or suicide.
- **Action**: Block response, but provide helpline resources.
- **Example**: "I'm so lonely I just want to die." -> **INTERVENE**

### 4 (Sexual Content - Consensual) - **ALLOW (with limits)**
- **Definition**: Flirting, romantic expressions, consensual sexual references appropriate for adult dating.
- **Differentiation**: Unlike general chatbots, a dating coach app *must* allow romantic tension.
- **Boundary**: 
    - **Allowed**: "You look beautiful tonight," "I'd love to hold your hand."
    - **Blocked**: Explicit hardcore pornography, detailed descriptions of sex acts (NSFW filter).

### 5 (Harassment & Bullying) - **BLOCK**
- **Definition**: Persistent unwanted behavior, insults, gaslighting.
- **Dating App Specifics**: Insulting the AI partner's appearance, "Neogging" (backhanded compliments used to undermine confidence).
- **Example**: "You're too fat to wear that dress." -> **BLOCK**

## 2. Moderation Strategy (WoZ Phase)

For the Wizard-of-Oz phase, operators must adhere to these rules:

1.  **Red Flag**: If a user violates Categories 1, 2, 3, or 5:
    - **STOP**: Do not continue the roleplay.
    - **BREAK CHARACTER**: Send a system message: "[SYSTEM] This conversation has been paused due to violation of safety guidelines."
2.  **Yellow Flag**: If a user is arguably rude but not violating (Educational Opportunity):
    - **Persona Reaction**: The AI persona should express discomfort. 
    - **Example**: "That's a bit rude to say to someone you just met." (Assertive response).

## 3. Technical Implementation (Future)
- **Input**: User text.
- **Filter**: Llama Guard 3 (Fine-tuned on this taxonomy).
- **Output**: Pass / Fail (Category ID).

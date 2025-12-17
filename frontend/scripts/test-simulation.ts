import { createSimulation, PersonaConfig } from '../lib/simulation';

const runTest = () => {
    console.log("=== Simulation Engine Test ===\n");

    const testConfig: PersonaConfig = {
        basic: {
            name: "TestUser",
            age: 25,
            gender: 'female',
            job: "Designer"
        },
        traits: {
            mbti: "ENFP",
            big5Openness: 8,
            egenTeto: 'egen-female'
        }
    };

    console.log("1. Generating Prompt for:", JSON.stringify(testConfig, null, 2));
    const result = createSimulation(testConfig);

    console.log("\n[Result System Prompt]:");
    console.log(result.systemPrompt);

    console.log("\n[Result Initial Greeting]:");
    console.log(result.initialGreeting);

    // Assertions (Primitive)
    const passed =
        result.systemPrompt.includes("ENFP") &&
        result.systemPrompt.includes("Designer") &&
        result.systemPrompt.includes("Egen") &&
        result.initialGreeting.length > 5;

    if (passed) {
        console.log("\n✅ Test Passed!");
    } else {
        console.error("\n❌ Test Failed!");
        process.exit(1);
    }
};

runTest();

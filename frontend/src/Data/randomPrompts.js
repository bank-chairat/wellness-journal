// predefined prompt categories
export const stressPrompts = [
  "What’s been weighing on your mind lately?",
  "How do you usually deal with stress—and is it working?",
  "What activities help you recharge?",
];

export const goalPrompts = [
  "What are my top 3 goals for the month?",
  "What small step can I take today toward my long-term vision?",
  "What’s one habit I’d like to develop, and why?",
];

export const relationshipPrompts = [
  "Who makes me feel seen and valued?",
  "What’s a difficult conversation I’ve been avoiding?",
  "Who do I want to reconnect with—and why?",
];

export const generalPrompts = [
  "How am I feeling right now—physically, emotionally, mentally?",
  "What are three things I’m grateful for today?",
  "What’s something beautiful I noticed today?",
];

// Function to get 3 random prompts from one of prompt lists
const getRandomPrompts = (promptsArray) => {
  const randomPrompts = [];
  while (randomPrompts.length < 3) {
    // note that math.random return 0 (incl.) to 1 (excl.)
    const randomIndex = Math.floor(Math.random() * promptsArray.length);
    const randomPrompt = promptsArray[randomIndex];
    if (!randomPrompts.includes(randomPrompt)) {
      randomPrompts.push(randomPrompt);
    }
  }
  return randomPrompts;
};

// Check for specific triggers in the input
// or else return 3 random prompts from all available if found none
export function getPromptsFromInput(userInput) {
  const input = userInput.toLowerCase();

  if (input.includes("stress") || input.includes("anxious")) {
    return stressPrompts;
  } else if (input.includes("goal") || input.includes("productivity")) {
    return goalPrompts;
  } else if (input.includes("relationship") || input.includes("friend")) {
    return relationshipPrompts;
  } else {
    const allPrompts = [...stressPrompts, ...goalPrompts, ...relationshipPrompts, ...generalPrompts];
    return getRandomPrompts(allPrompts);
  }
}
const configuredModel = process.env.OPENROUTER_MODEL;

export const chatConfig = {
  model: configuredModel && configuredModel !== "openrouter/free"
    ? configuredModel
    : "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free",
  maxInputLength: 500,
  maxOutputTokens: 240,
  maxRetrievedSections: 5,
};

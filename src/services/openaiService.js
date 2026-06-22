const OpenAI = require("openai");
const { SYSTEM_PROMPT } = require("../prompts/systemPrompt");

function createOpenAIService(config) {
  const client = new OpenAI({
    apiKey: config.openaiApiKey,
  });

  async function generateReplySuggestions({ text, translations = {}, mode = "general" }) {
    const completion = await client.chat.completions.create({
      model: config.openaiModel,
      temperature: 0.65,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: SYSTEM_PROMPT,
        },
        {
          role: "user",
          content: buildReplyPrompt({ text, translations, mode }),
        },
      ],
    });

    const content = completion.choices[0]?.message?.content || "{}";
    return normalizeSuggestions(content);
  }

  return {
    generateReplySuggestions,
  };
}

function buildReplyPrompt({ text, translations, mode }) {
  const modeInstruction =
    mode === "sales"
      ? "Focus on Telegram ads, sales follow-up, price discussion, business negotiation, and closing politely."
      : "Create broadly useful business chat replies.";

  return [
    "Return JSON only with this exact shape:",
    '{"friendly":"...","professional":"...","negotiation":"..."}',
    "",
    modeInstruction,
    "Each reply must be short, natural, and ready to send in Telegram.",
    "Use the best language for replying to the sender. If unclear, use the original message language.",
    "",
    `Original message:\n${text}`,
    translations.en ? `\nEnglish translation:\n${translations.en}` : "",
    translations.zh ? `\nChinese translation:\n${translations.zh}` : "",
    translations.km ? `\nKhmer translation:\n${translations.km}` : "",
  ].join("\n");
}

function normalizeSuggestions(rawContent) {
  try {
    const parsed = JSON.parse(rawContent);
    return {
      friendly: pickString(parsed, ["friendly", "Friendly", "1"]) || "Thanks for your message. I will check and reply soon.",
      professional:
        pickString(parsed, ["professional", "Professional", "2"]) ||
        "Thank you for reaching out. I will review this and get back to you shortly.",
      negotiation:
        pickString(parsed, ["negotiation", "Negotiation", "3"]) ||
        "Thank you. Let me review the details and see what option works best for both sides.",
    };
  } catch (error) {
    return {
      friendly: "Thanks for your message. I will check and reply soon.",
      professional: "Thank you for reaching out. I will review this and get back to you shortly.",
      negotiation: "Thank you. Let me review the details and see what option works best for both sides.",
    };
  }
}

function pickString(source, keys) {
  for (const key of keys) {
    if (typeof source[key] === "string" && source[key].trim()) {
      return source[key].trim();
    }
  }

  return "";
}

module.exports = {
  createOpenAIService,
};

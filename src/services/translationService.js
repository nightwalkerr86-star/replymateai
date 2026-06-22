const { Translate } = require("@google-cloud/translate").v2;
const { createGoogleClientOptions } = require("../config");

const TARGETS = [
  { key: "en", code: "en", label: "EN" },
  { key: "zh", code: "zh-CN", label: "中文" },
  { key: "km", code: "km", label: "ខ្មែរ" },
];

function normalizeLanguage(language) {
  const value = String(language || "").toLowerCase();

  if (value.startsWith("zh")) return "zh";
  if (value.startsWith("km") || value === "kh") return "km";
  if (value.startsWith("en")) return "en";

  return value || "unknown";
}

function createTranslationService(config) {
  const client = new Translate(createGoogleClientOptions(config));

  async function detectLanguage(text) {
    const [detection] = await client.detect(text);
    const result = Array.isArray(detection) ? detection[0] : detection;

    return {
      language: normalizeLanguage(result.language),
      rawLanguage: result.language,
      confidence: result.confidence,
    };
  }

  async function translateToTargets(text) {
    const detected = await detectLanguage(text);
    const translations = {};

    await Promise.all(
      TARGETS.map(async (target) => {
        if (detected.language === target.key) {
          translations[target.key] = text;
          return;
        }

        const [translated] = await client.translate(text, target.code);
        translations[target.key] = translated;
      })
    );

    return {
      detected,
      translations,
    };
  }

  return {
    detectLanguage,
    translateToTargets,
  };
}

module.exports = {
  TARGETS,
  createTranslationService,
};

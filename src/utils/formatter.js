function formatFullResponse({ original, translations, suggestions }) {
  return [
    "📥 Original:",
    original,
    "",
    "🌐 Translation:",
    `EN: ${translations.en || "-"}`,
    `中文: ${translations.zh || "-"}`,
    `ខ្មែរ: ${translations.km || "-"}`,
    "",
    "💬 Suggested Replies:",
    `1. Friendly: ${suggestions.friendly || "-"}`,
    `2. Professional: ${suggestions.professional || "-"}`,
    `3. Negotiation: ${suggestions.negotiation || "-"}`,
  ].join("\n");
}

function formatTranslationOnly({ original, translations }) {
  return [
    "📥 Original:",
    original,
    "",
    "🌐 Translation:",
    `EN: ${translations.en || "-"}`,
    `中文: ${translations.zh || "-"}`,
    `ខ្មែរ: ${translations.km || "-"}`,
  ].join("\n");
}

function formatRepliesOnly(suggestions) {
  return [
    "💬 Suggested Replies:",
    `1. Friendly: ${suggestions.friendly || "-"}`,
    `2. Professional: ${suggestions.professional || "-"}`,
    `3. Negotiation: ${suggestions.negotiation || "-"}`,
  ].join("\n");
}

function splitTelegramMessage(text, maxLength = 3900) {
  if (text.length <= maxLength) {
    return [text];
  }

  const chunks = [];
  let remaining = text;

  while (remaining.length > maxLength) {
    const slice = remaining.slice(0, maxLength);
    const breakAt = Math.max(slice.lastIndexOf("\n\n"), slice.lastIndexOf("\n"), slice.lastIndexOf(" "));
    const index = breakAt > 500 ? breakAt : maxLength;

    chunks.push(remaining.slice(0, index).trim());
    remaining = remaining.slice(index).trim();
  }

  if (remaining) {
    chunks.push(remaining);
  }

  return chunks;
}

module.exports = {
  formatFullResponse,
  formatRepliesOnly,
  formatTranslationOnly,
  splitTelegramMessage,
};

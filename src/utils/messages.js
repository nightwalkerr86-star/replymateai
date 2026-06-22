const WELCOME_MESSAGE = [
  "👋 Welcome to ReplyMate AI.",
  "",
  "I help you translate messages and write natural replies for business chat.",
  "",
  "Features:",
  "• Auto-detect language",
  "• Translate between English, Chinese, and Khmer",
  "• Generate Friendly, Professional, and Negotiation replies",
  "• OCR screenshots/images and reply to the extracted text",
  "• Sales-focused replies for Telegram ads and business negotiation",
  "",
  "Commands:",
  "/translate Your message",
  "/reply Customer message",
  "/sales Customer asks for discount",
  "",
  "You can also send any text or image directly.",
].join("\n");

const HELP_TRANSLATE = "Send `/translate your text` or reply to a message with `/translate`.";
const HELP_REPLY = "Send `/reply customer message` or reply to a message with `/reply`.";
const HELP_SALES = "Send `/sales customer message` for Telegram ad or business negotiation replies.";
const LIMIT_MESSAGE = (limit) => `Daily limit reached: ${limit} requests per day. Please try again tomorrow.`;
const GENERIC_ERROR = "Sorry, something went wrong while processing your request. Please try again.";
const OCR_EMPTY = "I could not find readable text in this image. Please send a clearer screenshot.";
const UNSUPPORTED_IMAGE = "Please send a photo or an image file for OCR.";
const VOICE_TODO =
  "Voice support is coming later. TODO: integrate Google Speech-to-Text, then translate and generate replies from the transcript.";

module.exports = {
  GENERIC_ERROR,
  HELP_REPLY,
  HELP_SALES,
  HELP_TRANSLATE,
  LIMIT_MESSAGE,
  OCR_EMPTY,
  UNSUPPORTED_IMAGE,
  VOICE_TODO,
  WELCOME_MESSAGE,
};

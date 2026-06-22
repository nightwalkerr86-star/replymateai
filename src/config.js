require("dotenv").config();

function normalizeUrl(url) {
  if (!url) {
    return "";
  }

  return url.replace(/\/+$/, "");
}

function normalizeWebhookPath(path) {
  if (!path) {
    return "/telegram/webhook";
  }

  return path.startsWith("/") ? path : `/${path}`;
}

const config = {
  botToken: process.env.BOT_TOKEN || "",
  openaiApiKey: process.env.OPENAI_API_KEY || "",
  googleProjectId: process.env.GOOGLE_PROJECT_ID || "",
  googleApplicationCredentials: process.env.GOOGLE_APPLICATION_CREDENTIALS || "",
  googleCredentialsJson: process.env.GOOGLE_CREDENTIALS_JSON || "",
  webhookUrl: normalizeUrl(process.env.WEBHOOK_URL || ""),
  webhookPath: normalizeWebhookPath(process.env.WEBHOOK_PATH || "/telegram/webhook"),
  port: Number(process.env.PORT || 3000),
  openaiModel: process.env.OPENAI_MODEL || "gpt-4o-mini",
  rateLimitPerDay: Number(process.env.RATE_LIMIT_PER_DAY || 30),
};

function validateConfig() {
  const missing = [];

  if (!config.botToken) missing.push("BOT_TOKEN");
  if (!config.openaiApiKey) missing.push("OPENAI_API_KEY");
  if (!config.googleProjectId) missing.push("GOOGLE_PROJECT_ID");
  if (!config.googleApplicationCredentials && !config.googleCredentialsJson) {
    missing.push("GOOGLE_APPLICATION_CREDENTIALS or GOOGLE_CREDENTIALS_JSON");
  }

  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(", ")}`);
  }
}

function createGoogleClientOptions(settings = config) {
  const options = {
    projectId: settings.googleProjectId,
  };

  if (!settings.googleCredentialsJson) {
    return options;
  }

  try {
    options.credentials = JSON.parse(settings.googleCredentialsJson);
    return options;
  } catch (error) {
    throw new Error("GOOGLE_CREDENTIALS_JSON is not valid JSON. Paste the full Google service account JSON.");
  }
}

module.exports = {
  config,
  createGoogleClientOptions,
  validateConfig,
};

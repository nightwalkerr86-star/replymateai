const express = require("express");
const { createBot } = require("./bot");
const { config, validateConfig } = require("./config");

async function main() {
  validateConfig();

  const bot = createBot(config);
  const app = express();

  app.use(express.json());

  app.get("/", (req, res) => {
    res.json({
      name: "ReplyMate AI",
      status: "ok",
      mode: config.webhookUrl ? "webhook" : "polling",
    });
  });

  app.get("/health", (req, res) => {
    res.json({ status: "healthy" });
  });

  if (config.webhookUrl) {
    app.use(bot.webhookCallback(config.webhookPath));
  }

  let pollingEnabled = false;
  const server = app.listen(config.port, () => {
    console.log(`ReplyMate AI health server listening on port ${config.port}`);
  });

  if (config.webhookUrl) {
    const webhookUrl = `${config.webhookUrl}${config.webhookPath}`;
    await bot.telegram.setWebhook(webhookUrl);
    console.log(`Telegram webhook enabled at ${config.webhookPath}`);
  } else {
    await bot.telegram.deleteWebhook({ drop_pending_updates: true });
    await bot.launch();
    pollingEnabled = true;
    console.log("Telegram polling enabled for local development");
  }


  const shutdown = async (signal) => {
    console.log(`Received ${signal}. Shutting down ReplyMate AI...`);
    if (pollingEnabled) {
      bot.stop(signal);
    }

    server.close(() => {
      process.exit(0);
    });
  };

  process.once("SIGINT", () => shutdown("SIGINT"));
  process.once("SIGTERM", () => shutdown("SIGTERM"));
}

main().catch((error) => {
  console.error("ReplyMate AI failed to start", {
    message: error.message,
    stack: error.stack,
  });
  process.exit(1);
});

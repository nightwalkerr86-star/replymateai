const { Telegraf } = require("telegraf");
const { getCommandPayload, isProcessableMessage } = require("./utils/command");
const {
  formatFullResponse,
  formatRepliesOnly,
  formatTranslationOnly,
  splitTelegramMessage,
} = require("./utils/formatter");
const {
  GENERIC_ERROR,
  HELP_REPLY,
  HELP_SALES,
  HELP_TRANSLATE,
  LIMIT_MESSAGE,
  OCR_EMPTY,
  UNSUPPORTED_IMAGE,
  VOICE_TODO,
  WELCOME_MESSAGE,
} = require("./utils/messages");
const { createOpenAIService } = require("./services/openaiService");
const { createOcrService } = require("./services/ocrService");
const { DailyRateLimiter } = require("./services/rateLimiter");
const { createTranslationService } = require("./services/translationService");

function createBot(config) {
  const bot = new Telegraf(config.botToken);
  const rateLimiter = new DailyRateLimiter(config.rateLimitPerDay);
  const translationService = createTranslationService(config);
  const openAIService = createOpenAIService(config);
  const ocrService = createOcrService(config);

  bot.use(async (ctx, next) => {
    if (!isProcessableMessage(ctx)) {
      return next();
    }

    const userId = ctx.from?.id;
    if (!userId) {
      return ctx.reply("Could not identify the Telegram user for rate limiting.");
    }

  const result = rateLimiter.consume(userId);
    if (!result.allowed) {
      return ctx.reply(LIMIT_MESSAGE(result.limit));
    }

    return next();
  });

  bot.start((ctx) => ctx.reply(WELCOME_MESSAGE));

  bot.command("translate", async (ctx) => {
    await withErrorHandling(ctx, async () => {
      const text = getCommandPayload(ctx, "translate");
      if (!text) {
        return ctx.reply(HELP_TRANSLATE);
      }

      await ctx.sendChatAction("typing");
      const { translations } = await translationService.translateToTargets(text);
      await replyLong(ctx, formatTranslationOnly({ original: text, translations }));
    });
  });

  bot.command("reply", async (ctx) => {
    await withErrorHandling(ctx, async () => {
      const text = getCommandPayload(ctx, "reply");
      if (!text) {
        return ctx.reply(HELP_REPLY);
      }

      await ctx.sendChatAction("typing");
      const suggestions = await openAIService.generateReplySuggestions({ text, mode: "general" });
      await replyLong(ctx, formatRepliesOnly(suggestions));
    });
  });

  bot.command("sales", async (ctx) => {
    await withErrorHandling(ctx, async () => {
      const text = getCommandPayload(ctx, "sales");
      if (!text) {
        return ctx.reply(HELP_SALES);
      }

      await ctx.sendChatAction("typing");
      const suggestions = await openAIService.generateReplySuggestions({ text, mode: "sales" });
      await replyLong(ctx, formatRepliesOnly(suggestions));
    });
  });

  bot.on("photo", async (ctx) => {
    await withErrorHandling(ctx, async () => {
      await handleImageMessage(ctx, { ocrService, openAIService, translationService });
    });
  });

  bot.on("document", async (ctx) => {
    await withErrorHandling(ctx, async () => {
      const mimeType = ctx.message.document?.mime_type || "";
      if (!mimeType.startsWith("image/")) {
        return ctx.reply(UNSUPPORTED_IMAGE);
      }

      await handleImageMessage(ctx, { ocrService, openAIService, translationService });
    });
  });

  bot.on("voice", async (ctx) => {
    // TODO: Download the voice file, send it to Google Speech-to-Text, then reuse the text pipeline.
    await ctx.reply(VOICE_TODO);
  });

  bot.on("text", async (ctx) => {
    await withErrorHandling(ctx, async () => {
      const text = ctx.message.text.trim();
      await handleTextPipeline(ctx, text, { openAIService, translationService });
    });
  });

  bot.catch((error, ctx) => {
    console.error("Unhandled bot error", {
      updateId: ctx.update?.update_id,
      message: error.message,
      stack: error.stack,
    });
  });

  return bot;
}

async function handleTextPipeline(ctx, text, services) {
  await ctx.sendChatAction("typing");
  const { translations } = await services.translationService.translateToTargets(text);
  const suggestions = await services.openAIService.generateReplySuggestions({
    text,
    translations,
    mode: "general",
  });

  await replyLong(ctx, formatFullResponse({ original: text, translations, suggestions }));
}

async function handleImageMessage(ctx, services) {
  await ctx.sendChatAction("typing");
  const imageBuffer = await downloadTelegramImage(ctx);
  const extractedText = await services.ocrService.extractTextFromImage(imageBuffer);

  if (!extractedText) {
    return ctx.reply(OCR_EMPTY);
  }

  const { translations } = await services.translationService.translateToTargets(extractedText);
  const suggestions = await services.openAIService.generateReplySuggestions({
    text: extractedText,
    translations,
    mode: "general",
  });

  await replyLong(
    ctx,
    formatFullResponse({
      original: extractedText,
      translations,
      suggestions,
    })
  );
}

async function downloadTelegramImage(ctx) {
  const fileId = getImageFileId(ctx);
  const fileLink = await ctx.telegram.getFileLink(fileId);
  const fileUrl = typeof fileLink === "string" ? fileLink : fileLink.href;
  const response = await fetch(fileUrl);

  if (!response.ok) {
    throw new Error(`Failed to download Telegram image: ${response.status} ${response.statusText}`);
  }

  const arrayBuffer = await response.arrayBuffer();
  return Buffer.from(arrayBuffer);
}

function getImageFileId(ctx) {
  if (ctx.message.photo?.length) {
    const largestPhoto = ctx.message.photo[ctx.message.photo.length - 1];
    return largestPhoto.file_id;
  }

  if (ctx.message.document?.file_id) {
    return ctx.message.document.file_id;
  }

  throw new Error("No image file id found in Telegram message.");
}

async function withErrorHandling(ctx, handler) {
  try {
    return await handler();
  } catch (error) {
    console.error("Request failed", {
      userId: ctx.from?.id,
      updateId: ctx.update?.update_id,
      message: error.message,
      stack: error.stack,
    });

    return ctx.reply(GENERIC_ERROR);
  }
}

async function replyLong(ctx, text) {
  const chunks = splitTelegramMessage(text);

  for (const chunk of chunks) {
    await ctx.reply(chunk);
  }
}

module.exports = {
  createBot,
};

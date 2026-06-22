function getCommandPayload(ctx, commandName) {
  const text = ctx.message?.text || "";
  const commandPattern = new RegExp(`^/${commandName}(?:@\\w+)?\\s*`, "i");
  const directText = text.replace(commandPattern, "").trim();

  if (directText) {
    return directText;
  }

  const replied = ctx.message?.reply_to_message;
  return (replied?.text || replied?.caption || "").trim();
}

function isStartCommand(ctx) {
  const text = ctx.message?.text || "";
  return /^\/start(?:@\w+)?(?:\s|$)/i.test(text);
}

function isProcessableMessage(ctx) {
  const message = ctx.message;

  if (!message || isStartCommand(ctx)) {
    return false;
  }

  if (message.text || message.photo || message.voice) {
    return true;
  }

  return Boolean(message.document?.mime_type?.startsWith("image/"));
}

module.exports = {
  getCommandPayload,
  isProcessableMessage,
};

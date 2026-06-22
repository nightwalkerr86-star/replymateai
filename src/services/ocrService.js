const vision = require("@google-cloud/vision");
const { createGoogleClientOptions } = require("../config");

function createOcrService(config) {
  const client = new vision.ImageAnnotatorClient(createGoogleClientOptions(config));

  async function extractTextFromImage(imageBuffer) {
    const [result] = await client.textDetection({
      image: {
        content: imageBuffer,
      },
    });

    const fullText = result.fullTextAnnotation?.text || result.textAnnotations?.[0]?.description || "";
    return fullText.trim();
  }

  return {
    extractTextFromImage,
  };
}

module.exports = {
  createOcrService,
};

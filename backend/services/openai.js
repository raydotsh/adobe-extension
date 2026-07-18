const OpenAI = require("openai");
const { toFile } = require("openai");

const STYLE_PROMPTS = {
  centered: {
    label: "Make it Intentional",
    prompt:
      "Recompose this photo so it looks intentionally designed. Reposition the main subject using balanced composition and clear visual hierarchy. Keep the subject, identity, colors, and style exactly the same — only improve framing, spacing, and balance so it no longer looks off-center or cramped."
  },
  "text-friendly": {
    label: "Make Room for Text",
    prompt:
      "Recompose this photo to leave clean, uncluttered negative space suitable for a headline or marketing copy. Shift the main subject to one side using the rule of thirds so text has room to breathe. Preserve the subject, identity, colors, and overall style — only change the layout and spacing."
  },
  cinematic: {
    label: "Cinematic",
    prompt:
      "Recompose this photo into a cinematic, movie-poster style frame with dramatic, balanced composition and professional framing. Keep the same subject, identity, and colors — reposition and reframe the subject for a polished, intentional cinematic look."
  },
  "social-post": {
    label: "Social Post",
    prompt:
      "Recompose this photo into a modern, Instagram-ready social post with balanced spacing and eye-catching, well-framed composition. Keep the subject, identity, colors, and style intact — only improve framing and layout so it looks professionally designed."
  }
};

let aiClient = null;

function getClient() {
  const apiKey = process.env.OPENAI_API_KEY?.trim();

  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is not configured.");
  }

  if (!aiClient) {
    aiClient = new OpenAI({ apiKey });
  }

  return aiClient;
}

function resolveStyle(style) {
  const normalized = String(style || "centered").trim().toLowerCase();
  return STYLE_PROMPTS[normalized] || STYLE_PROMPTS.centered;
}

function resolveExtension(mimeType) {
  if (mimeType === "image/png") {
    return "png";
  }
  if (mimeType === "image/webp") {
    return "webp";
  }
  return "jpg";
}

function mapUserError(error) {
  const message = String(error?.message || "");
  const lowerMessage = message.toLowerCase();
  const status = error?.status || error?.statusCode;

  if (lowerMessage.includes("openai_api_key is not configured")) {
    return "OpenAI API key is missing. Add OPENAI_API_KEY to backend/.env.";
  }

  if (status === 401 || lowerMessage.includes("incorrect api key") || lowerMessage.includes("invalid api key")) {
    return "OpenAI API credentials are invalid. Check OPENAI_API_KEY.";
  }

  if (status === 429 || lowerMessage.includes("quota") || lowerMessage.includes("rate limit") || lowerMessage.includes("billing")) {
    return "OpenAI quota or rate limit exceeded. Check your billing and try again later.";
  }

  if (lowerMessage.includes("safety") || lowerMessage.includes("content policy") || lowerMessage.includes("moderation")) {
    return "This image couldn't be processed. Please try another image.";
  }

  return "Failed to generate image.";
}

async function generateComposition({ imageBuffer, mimeType, style }) {
  const ai = getClient();
  const styleConfig = resolveStyle(style);
  const extension = resolveExtension(mimeType);

  const imageFile = await toFile(imageBuffer, `upload.${extension}`, {
    type: mimeType || "image/png"
  });

  const response = await ai.images.edit({
    model: process.env.OPENAI_IMAGE_MODEL || "gpt-image-1",
    image: imageFile,
    prompt: styleConfig.prompt,
    size: "1024x1024"
  });

  const imageBase64 = response?.data?.[0]?.b64_json;

  if (!imageBase64) {
    throw new Error("OpenAI returned no image data.");
  }

  return {
    imageBase64,
    mimeType: "image/png",
    style: styleConfig.label
  };
}

module.exports = {
  generateComposition,
  resolveStyle,
  STYLE_PROMPTS,
  mapUserError
};

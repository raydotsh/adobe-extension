const { GoogleGenAI } = require("@google/genai");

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
  const apiKey = process.env.GOOGLE_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("GOOGLE_API_KEY is not configured.");
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({ apiKey });
  }
  return aiClient;
}

function resolveStyle(style) {
  const normalized = String(style || "centered").trim().toLowerCase();
  return STYLE_PROMPTS[normalized] || STYLE_PROMPTS.centered;
}

function mapUserError(error) {
  const message = String(error?.message || "");
  const lowerMessage = message.toLowerCase();
  const status = error?.status || error?.statusCode;

  if (lowerMessage.includes("google_api_key is not configured")) {
    return "Gemini API key is missing. Add GOOGLE_API_KEY to backend/.env.";
  }
  if (status === 401 || status === 403 || lowerMessage.includes("api key not valid") || lowerMessage.includes("invalid api key")) {
    return "Gemini API credentials are invalid. Check GOOGLE_API_KEY.";
  }
  if (status === 429 || lowerMessage.includes("quota") || lowerMessage.includes("rate limit")) {
    return "Gemini quota or rate limit exceeded. Try again later.";
  }
  if (lowerMessage.includes("safety") || lowerMessage.includes("blocked") || lowerMessage.includes("policy")) {
    return "This image couldn't be processed. Please try another image.";
  }
  return "Failed to generate image.";
}

async function generateComposition({ imageBuffer, mimeType, style }) {
  const ai = getClient();
  const styleConfig = resolveStyle(style);

  const response = await ai.models.generateContent({
    model: process.env.GEMINI_MODEL || "gemini-2.5-flash-image",
    contents: [
      {
        role: "user",
        parts: [
          { text: styleConfig.prompt },
          {
            inlineData: {
              mimeType: mimeType || "image/png",
              data: imageBuffer.toString("base64")
            }
          }
        ]
      }
    ]
  });

  const parts = response?.candidates?.[0]?.content?.parts || [];
  const imagePart = parts.find((part) => part.inlineData?.data);

  if (!imagePart) {
    throw new Error("Gemini returned no image data.");
  }

  return {
    imageBase64: imagePart.inlineData.data,
    mimeType: imagePart.inlineData.mimeType || "image/png",
    style: styleConfig.label
  };
}

module.exports = {
  generateComposition,
  resolveStyle,
  STYLE_PROMPTS,
  mapUserError
};

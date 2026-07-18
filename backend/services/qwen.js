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

const HF_ROUTER_URL = "https://router.huggingface.co/fal-ai";

function resolveStyle(style) {
  const normalized = String(style || "centered").trim().toLowerCase();
  return STYLE_PROMPTS[normalized] || STYLE_PROMPTS.centered;
}

function getToken() {
  const token = process.env.HF_TOKEN?.trim();
  if (!token) {
    throw new Error("HF_TOKEN is not configured.");
  }
  return token;
}

function getModel() {
  return process.env.HF_MODEL?.trim() || "Qwen/Qwen-Image-Edit-2511";
}

function mapUserError(error) {
  const message = String(error?.message || "");
  const lowerMessage = message.toLowerCase();
  const status = error?.status || error?.statusCode;

  if (lowerMessage.includes("hf_token is not configured")) {
    return "Hugging Face API token is missing. Add HF_TOKEN to backend/.env.";
  }
  if (status === 401 || lowerMessage.includes("invalid credentials") || lowerMessage.includes("invalid token")) {
    return "Hugging Face API credentials are invalid. Check HF_TOKEN.";
  }
  if (status === 429 || lowerMessage.includes("rate limit") || lowerMessage.includes("credits") || lowerMessage.includes("quota")) {
    return "Hugging Face quota or rate limit exceeded. Try again later.";
  }
  if (status === 503 || lowerMessage.includes("loading") || lowerMessage.includes("cold start")) {
    return "The model is warming up on Hugging Face's servers. Wait a bit and try again.";
  }
  if (lowerMessage.includes("safety") || lowerMessage.includes("nsfw") || lowerMessage.includes("blocked")) {
    return "This image couldn't be processed. Please try another image.";
  }
  return "Failed to generate image.";
}

async function generateComposition({ imageBuffer, mimeType, style }) {
  const token = getToken();
  const model = getModel();
  const styleConfig = resolveStyle(style);

  const imageBase64 = imageBuffer.toString("base64");
  const dataUri = `data:${mimeType || "image/png"};base64,${imageBase64}`;

  const response = await fetch(`${HF_ROUTER_URL}/${model}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      prompt: styleConfig.prompt,
      image_url: dataUri
    })
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => "");
    const error = new Error(errorText || `Hugging Face request failed with status ${response.status}`);
    error.status = response.status;
    throw error;
  }

  const result = await response.json();

  const imageUrl = result?.images?.[0]?.url || result?.image?.url;

  if (!imageUrl) {
    throw new Error("Hugging Face returned no image data.");
  }

  const imageResponse = await fetch(imageUrl);
  if (!imageResponse.ok) {
    throw new Error("Failed to download generated image from Hugging Face.");
  }
  const arrayBuffer = await imageResponse.arrayBuffer();
  const outputBase64 = Buffer.from(arrayBuffer).toString("base64");
  const outputMimeType = imageResponse.headers.get("content-type") || "image/png";

  return {
    imageBase64: outputBase64,
    mimeType: outputMimeType,
    style: styleConfig.label
  };
}

module.exports = {
  generateComposition,
  resolveStyle,
  STYLE_PROMPTS,
  mapUserError
};

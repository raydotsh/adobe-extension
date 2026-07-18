const express = require("express");
const multer = require("multer");
const { generateComposition, mapUserError } = require("../services/openai");

const router = express.Router();

const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024
  },
  fileFilter(_request, file, callback) {
    if (ALLOWED_MIME_TYPES.has(file.mimetype)) {
      callback(null, true);
    } else {
      callback(new Error("Upload a JPEG, PNG, or WebP image."));
    }
  }
});

router.post(
  "/",
  (request, response, next) => {
    upload.single("image")(request, response, (err) => {
      if (err instanceof multer.MulterError) {
        if (err.code === "LIMIT_FILE_SIZE") {
          return response.status(400).json({ error: "Image is too large. Maximum upload size is 10MB." });
        }
        return response.status(400).json({ error: err.message });
      }
      if (err) {
        return response.status(400).json({ error: err.message });
      }
      next();
    });
  },
  async (request, response) => {
    if (!request.file || !request.file.buffer) {
      return response.status(400).json({ error: "Image upload is required." });
    }

    const style = String(request.body.style || "centered").trim().toLowerCase();

    try {
      const result = await generateComposition({
        imageBuffer: request.file.buffer,
        mimeType: request.file.mimetype,
        style
      });

      return response.json(result);
    } catch (error) {
      console.error("Generate request failed:", error.message || error);
      return response.status(500).json({
        error: mapUserError(error)
      });
    }
  }
);

module.exports = router;

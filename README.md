# Smart Crop Recomposer

AI-powered image composition generator for Adobe Express, using **Google Gemini 2.5 Flash Image**.

## Project Structure

```text
smart-crop-recomposer/
├── backend/      # Express API + Gemini image editing
└── hello-world/  # Adobe Express panel add-on (React)
```

## Environment Variables

**Put your API key in `backend/.env` only:**

```bash
cd backend
cp .env.example .env
```

```env
PORT=3000
GOOGLE_API_KEY=your_google_api_key_here
GEMINI_MODEL=gemini-2.5-flash-image
```

Get a key from: https://aistudio.google.com/apikey

The add-on does **not** need its own `.env`.

## Quick Start

**Terminal 1 — Backend:**
```bash
cd backend
npm install
npm start
```

**Terminal 2 — Add-on:**
```bash
cd hello-world
npm install
npm run build
npm run start
```

Load the add-on in Adobe Express from `https://localhost:5241/`.

## Flow

```text
Upload image → POST /generate → Gemini 2.5 Flash Image → Before/After preview in panel
```

No canvas integration. No Document Sandbox.

## API

`POST /generate`

FormData:
- `image` — JPEG, PNG, or WebP (max 10MB)
- `style` — `centered`, `text-friendly`, `cinematic`, `social-post`

Response:
```json
{
  "imageBase64": "...",
  "mimeType": "image/png",
  "style": "Make it Intentional"
}
```

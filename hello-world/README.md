# Smart Crop Recomposer (AI Panel Add-on)

Standalone AI composition generator inside Adobe Express. Upload an image, pick a style, and preview before/after — no canvas changes.

## Setup

```bash
npm install
npm run build
npm run start
```

## Backend

Requires `backend/` running with MiniMax credentials. See `backend/.env.example`.

```bash
cd ../backend
cp .env.example .env
# edit .env and add MINIMAX_API_KEY
npm start
```

## Flow

```text
Upload image → POST /generate → MiniMax API → Before/After preview in panel
```

No Document Sandbox. No canvas modification.

# BiteFlow Burgers — Restaurant ERP & Ordering Platform

Separated **Frontend** (React + Vite + Tailwind CSS) and **Backend** (Node.js + Express + Gemini AI Voice & TTS API).

## Project Structure

```text
biteflow-burgers/
├── backend/                  # Express API server (port 3000)
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── config/env.js
│       ├── middleware/errorHandler.js
│       ├── routes/
│       │   ├── health.routes.js
│       │   └── voice.routes.js
│       ├── services/gemini.service.js
│       └── server.js
├── frontend/                 # React + Vite SPA (port 5173)
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── public/assets/
│   └── src/
│       ├── components/
│       ├── data/
│       ├── services/voiceApi.js
│       └── utils/
└── package.json              # Root scripts & shared dependencies
```

## Setup & Run Separately

1. **Install dependencies** (from project root):
   ```bash
   npm install --legacy-peer-deps
   ```
2. **Configure environment** (optional, required for AI Voice Agent & TTS):
   Copy `backend/.env.example` to `backend/.env.local` and set `GEMINI_API_KEY`.

3. **Run Backend** (Terminal 1 — `http://localhost:3000`):
   ```bash
   npm run dev:backend
   ```
   *(Or `cd backend && npm run dev`)*

4. **Run Frontend** (Terminal 2 — `http://localhost:5173`):
   ```bash
   npm run dev:frontend
   ```
   *(Or `cd frontend && npm run dev`)*

## Verification

```bash
npm test
npm run lint
npm run build
```

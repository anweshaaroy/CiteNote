# CiteNote

> Full-stack AI research workspace that transforms complex queries into real-time, inline-cited Markdown reports backed by live web retrieval, streaming Gemini synthesis, and MongoDB Atlas persistence.

## Features

- **Real-Time Web Retrieval (`Tavily Search API`):** Supports **Quick** (`basic`, 5 sources) and **Deep** (`advanced`, 8 sources) search modes with normalized 1-indexed source metadata and relevance scores.
- **Grounded Streaming AI Synthesis (`@google/genai`):** Streams structured GitHub-Flavored Markdown reports (`Executive Summary`, `Key Findings`, `Detailed Analysis`) with inline citations (`[1]`, `[2]`) grounded strictly in retrieved sources.
- **Live SSE Progress Pipeline (`POST /api/research`):** Uses `fetch()` + `ReadableStream` over Server-Sent Events (`status`, `sources`, `chunk`, `result`, `error`) with `AbortController` cancellation.
- **Interactive Citations & Source Verification:** Clicking inline `[n]` citation badges smoothly scrolls to and highlights the corresponding numbered Source Card; hovering displays a quick source preview.
- **Research History Management:** Collapsible sidebar powered by MongoDB Atlas with keyword search filtering, instant session reloading, and session deletion.
- **Rich Multi-Format Exports:** One-click **Copy Markdown**, **Export `.md`** (with appended `## References`), **Export `.docx`** (client-side Word generation with tables and clickable links), and print-optimized **PDF** output.

## Tech Stack

- **Frontend (`/client`):** React 19, Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`, `@tailwindcss/typography`), `react-markdown`, `remark-gfm`, `lucide-react`, `axios`, `docx`
- **Backend (`/server`):** Node.js (>= 22), Express 5 (CommonJS), Mongoose 9, `@google/genai`, `axios`, `cors`, `dotenv`
- **External Services:** Tavily Search API, Google Gemini (`gemini-3.5-flash-lite`), MongoDB Atlas

## Project Structure

```text
CiteNote/
├── client/
│   ├── vite.config.js               # Vite dev server (5174) & /api SSE proxy -> :5000
│   └── src/
│       ├── index.css                # Tailwind v4 theme & print-PDF styles
│       ├── pages/Home.jsx           # Workspace state, SSE lifecycle & layout
│       ├── services/api.js          # fetch() SSE stream parser & Axios history API
│       ├── utils/exportDocx.js      # Client-side Markdown-to-DOCX generator
│       └── components/
│           ├── Sidebar.jsx          # Collapsible research history & search filter
│           ├── SearchBar.jsx        # Multi-line prompt, Quick/Deep toggle & starter chips
│           ├── ReportViewer.jsx     # GFM Markdown, interactive [n] citations & exports
│           └── SourceCards.jsx      # Numbered, clickable source verification cards
└── server/
    ├── index.js                     # Express 5 app, CORS, routes & error middleware
    ├── .env.example                 # Environment variable template
    ├── config/db.js                 # MongoDB Atlas connection helper
    ├── models/Research.js           # Research & embedded Source Mongoose schema
    ├── routes/researchRoutes.js     # /api/research Express router
    ├── controllers/
    │   └── researchController.js    # SSE orchestration & history CRUD handlers
    └── services/
        ├── tavilyService.js         # Tavily /search client & snippet normalization
        └── geminiService.js         # @google/genai grounded synthesis & streaming
```

## Getting Started

### Prerequisites

- **Node.js** `>= 22.0.0`
- **MongoDB Atlas** cluster & connection string
- **Tavily API Key** (`https://tavily.com`)
- **Google Gemini API Key** (`https://aistudio.google.com`)

### 1. Clone & Install Dependencies

```bash
git clone https://github.com/anweshaaroy/CiteNote.git
cd CiteNote

cd server && npm install
cd ../client && npm install
```

### 2. Configure Backend Environment

Copy `server/.env.example` to `server/.env` and fill in your credentials:

```env
PORT=5000
CLIENT_URL=http://localhost:5174
MONGO_URI=your_mongodb_atlas_connection_string
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
TAVILY_API_KEY=your_tavily_api_key
```

### 3. Run Locally

Start the backend and frontend in two separate terminals:

```bash
# Terminal 1 — Backend (http://localhost:5000)
cd server
npm run dev
```

```bash
# Terminal 2 — Frontend (http://localhost:5174)
cd client
npm run dev
```

Open `http://localhost:5174` in your browser.

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Server health check (`{ "status": "ok" }`) |
| `POST` | `/api/research` | Streams SSE (`status`, `sources`, `chunk`, `result`, `error`) and saves report to MongoDB |
| `GET` | `/api/research` | Lists saved research sessions (newest first) |
| `GET` | `/api/research/:id` | Fetches full saved report and sources by ObjectId |
| `DELETE` | `/api/research/:id` | Deletes a saved research session by ObjectId |

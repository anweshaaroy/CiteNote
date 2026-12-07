<div align="center">

<img src="./docs/banner.svg" alt="CiteNote Banner" width="100%" />

<br />

# 📚 CiteNote

**AI-Powered Research Portal with Real-Time Web Retrieval, Streaming Synthesis & Citation Verification**

[![Live Demo](https://img.shields.io/badge/%F0%9F%9A%80_Live_Demo-cite--note.vercel.app-2563EB?style=for-the-badge&logo=vercel&logoColor=white)](https://cite-note.vercel.app)

[![React](https://img.shields.io/badge/React-19.3-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8.4-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.3-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Node.js-%E2%89%A522-339933?style=flat-square&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-5.3-000000?style=flat-square&logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=flat-square&logo=mongodb&logoColor=white)](https://www.mongodb.com/atlas)
[![Google Gemini](https://img.shields.io/badge/Google_Gemini-3.5_Flash_Lite-4285F4?style=flat-square&logo=googlegemini&logoColor=white)](https://ai.google.dev/)
[![Tavily](https://img.shields.io/badge/Tavily-Search_API-FF6B35?style=flat-square)](https://tavily.com/)

A full-stack research portal that queries live web sources, streams structured GitHub-Flavored Markdown reports via Server-Sent Events (SSE), links every factual claim to verifiable inline citations (`[1]`, `[2]`), and archives sessions in MongoDB Atlas.

</div>

---

## 🌍 Overview

**CiteNote** turns complex research topics into structured, verifiable academic reports instead of ungrounded chat responses. When a user submits a query, the backend retrieves real-time web snippets from the **Tavily Search API**, isolates untrusted web text safely for **Google Gemini** synthesis, streams the Markdown report live to the browser over **SSE**, and persists the completed report and source metadata in **MongoDB Atlas** for instant recall, citation inspection, and multi-format export.

---

## ✨ Key Features

| Feature | Description |
| :--- | :--- |
| **Quick & Deep Research Modes** | Switch between **Quick** (`basic`, 4–5 sources) for rapid lookups and **Deep** (`advanced`, 8–10 sources) for comprehensive multi-source synthesis |
| **Real-Time Web Retrieval** | Queries the Tavily Search REST API server-side, validates `http`/`https` URLs, normalizes 1-indexed sources, and strips raw markdown/TOC artifacts from snippets |
| **Grounded Streaming Synthesis** | Wraps retrieved snippets inside `<web_sources>` delimiters and streams structured Markdown (`Executive Summary`, `Key Findings`, `Detailed Analysis`) via `@google/genai` |
| **Live SSE Pipeline** | Streams incremental `status`, `sources`, `chunk`, and `result` events over `POST /api/research` using native `fetch()` + `ReadableStream` with `AbortController` cancellation |
| **Interactive Citation Verification** | Clicking inline `[n]` citation badges smoothly scrolls to and highlights the matching card in the sticky right-hand **Sources** rail; hovering shows a source preview tooltip |
| **Research Library & History** | Collapsible Midnight Slate sidebar backed by MongoDB Atlas with live keyword filtering, `Sample` badges for shared demos, instant reload, and owner-only deletion |
| **Zero-Login Session Isolation** | Generates a browser-persistent anonymous client ID (`X-Client-Id`) so each visitor sees only their own saved searches alongside read-only public sample reports |
| **Multi-Format Exports** | One-click **Copy Markdown**, **`.md` download** (with appended `## References`), client-side **`.docx`** Word generation (tables & hyperlinks), and print-optimized **PDF** |
| **Offline Preview Fallback** | Graceful local demo stream fallback in `client/src/services/api.js` when the backend server is offline |

---

## 🔍 Research Modes: Quick vs Deep

| Mode | Tavily `search_depth` | Retrieved Sources | Best For |
| :--- | :--- | :--- | :--- |
| **⚡ Quick** | `basic` | 4–5 curated sources | Fast factual answers, definitions, and brief overviews |
| **🧭 Deep** | `advanced` | 8–10 deep sources | Comparative research, technical evaluations, and multi-source reports |

---

## 📱 Responsive Design

<div align="center">

### 🧩 Optimized For All Devices

| 📱 Mobile | 📟 Tablet | 💻 Laptop | 🖥️ Desktop | 🖥️ 4K Display |
| :---: | :---: | :---: | :---: | :---: |
| `320px+` | `768px+` | `1024px+` | `1440px+` | `2560px+` |
| ✅ Optimized | ✅ Responsive | ✅ Enhanced | ✅ Full Experience | ✅ Ultra HD Ready |

</div>

### 📐 Breakpoint Strategy

- **Small Mobile (`320px – 639px`):** Single-column portal layout, `100dvh` mobile-safe height, compact saved-report header badge, slide-over Library drawer, `Jump to Sources` pill, and centered mobile footer.
- **Tablet (`640px – 1023px`):** Two-column Suggested Queries and Source Cards grid with touch-friendly wrapped export toolbars.
- **Laptop (`1024px – 1279px`):** Persistent collapsible Midnight Slate sidebar alongside the centered Research Portal workspace.
- **Desktop & Wide (`1280px – 2560px+`):** Split-pane report reading with the sticky right-hand **Sources** verification rail and `1180px` reading container.

---

## 🏗️ Architecture Overview

CiteNote uses a layered MERN + SSE architecture connecting a React 19 Vite portal to an Express 5 backend orchestrator:

```text
+-----------------------------------------------------------------------+
|                    Client Layer (React 19 + Vite 8)                   |
|   SearchBar  -->  fetch() + ReadableStream (POST /api/research SSE)   |
|   ReportViewer + Sticky SourceCards  <--  Sidebar (X-Client-Id CRUD)  |
+-----------------------------------+-----------------------------------+
                                    |  /api + X-Client-Id (Proxy/CORS)
                                    v
+-----------------------------------------------------------------------+
|                Server Layer (Node >= 22 + Express 5 CJS)              |
|        controllers/researchController.js (Visitor-Scoped CRUD)        |
+---------+-------------------------+-------------------------+---------+
          |                         |                         |
          v                         v                         v
+-------------------+     +-------------------+     +-------------------+
|  tavilyService.js | --> |  geminiService.js | --> | models/Research.js|
|  Tavily /search   |     |  @google/genai    |     |  MongoDB Atlas    |
|  1-indexed sources|     |  stream + [n] cite|     |  clientId + Demo  |
+-------------------+     +-------------------+     +-------------------+
```

### Live Research Pipeline (`POST /api/research`)

1. **Pre-Stream Validation:** Validates `query` (non-empty, max `2000` chars) and `searchDepth` (`basic` | `advanced`) before flushing SSE headers (`400` JSON on invalid input).
2. **Web Retrieval (`status` -> `sources`):** Emits `"Searching web sources..."`, fetches and normalizes 1-indexed sources from Tavily, then emits `sources` immediately.
3. **Grounded Synthesis (`status` -> `chunk`):** Emits `"Found N sources, synthesizing report..."` and streams Markdown tokens from `@google/genai` (`generateContentStream`).
4. **Atomic Persistence (`result`):** Persists `{ query, reportMarkdown, sources, searchDepth, durationMs, clientId, isPublicDemo: false, createdAt }` to MongoDB Atlas prior to emitting `result`, while `res.on('close')` aborts upstream requests if the user clicks **Stop**.

---

## 🧩 Tech Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend UI** | [React](https://react.dev/) `^19.3.1` + [Vite](https://vite.dev/) `^8.4.0` | Research portal interface, state lifecycle, and `/api` SSE dev proxy |
| **Styling** | [Tailwind CSS](https://tailwindcss.com/) `^4.3.5` + `@tailwindcss/typography` | Midnight Slate & Cobalt-Teal portal theme, prose styling, and `@media print` PDF rules |
| **Markdown & Export** | `react-markdown` `^10.1.0`, `remark-gfm` `^4.0.1`, [`docx`](https://docx.js.org/) `9.16.2` | Safe GFM rendering, `[n]` citation links, and lazy-loaded client-side `.docx` export |
| **Backend Server** | [Express](https://expressjs.com/) `^5.3.0` (Node.js `>=22`, CommonJS) | REST API, SSE orchestration, CORS middleware, and centralized error handling |
| **AI Synthesis** | [`@google/genai`](https://www.npmjs.com/package/@google/genai) `^3.7.0` (`gemini-3.5-flash-lite`) | Grounded streaming Markdown generation with `systemInstruction` and `abortSignal` |
| **Web Search** | [Tavily Search API](https://tavily.com/) via `axios` `^1.22.0` | Real-time web search (`basic` / `advanced`) and relevance-scored snippets |
| **Database** | [Mongoose](https://mongoosejs.com/) `^9.13.2` + [MongoDB Atlas](https://www.mongodb.com/atlas) | Persistent research report storage and newest-first indexing |
| **Icons & Config** | `lucide-react` `^1.88.0`, `dotenv` `^18.0.10`, `cors` `^2.8.6` | UI iconography and server-side environment configuration |

---

## 🛠️ Prerequisites

### Software Requirements

- **Node.js `>= 22.0.0`** (required by `@google/genai@3.7.0` and built-in `fetch` / `--watch`)
- **npm** (bundled with Node.js)
- **Git** (for cloning and version control)
- **VS Code** (recommended for local development)

### Cloud & API Accounts

- **MongoDB Atlas** cluster & connection string (with Database User & IP Access List configured)
- **Tavily API Key** (`https://tavily.com`)
- **Google Gemini API Key** (`https://aistudio.google.com`)

### Core Libraries

- **Backend (`/server`):** `express`, `mongoose`, `@google/genai`, `axios`, `cors`, `dotenv`
- **Frontend (`/client`):** `react`, `react-dom`, `axios`, `lucide-react`, `react-markdown`, `remark-gfm`, `docx`, `tailwindcss`, `@tailwindcss/vite`, `@tailwindcss/typography`

---

## 🚀 Getting Started

### 1. Clone & Install Dependencies

```bash
git clone https://github.com/anweshaaroy/CiteNote.git
cd CiteNote

# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ../client
npm install
```

### 2. Configure Backend Environment

Create `server/.env` from `server/.env.example` and add your credentials:

```env
PORT=5000
CLIENT_URL=http://localhost:5174
MONGO_URI=your_mongodb_atlas_connection_string
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
TAVILY_API_KEY=your_tavily_api_key
```

> **Notes:**
> - `server/.env` is excluded by `.gitignore` and is never tracked by Git.
> - `CLIENT_URL` supports comma-separated origins (e.g., `http://localhost:5174,https://cite-note.vercel.app`) for CORS.
> - When hosting the frontend separately (e.g., Vercel → Render), configure `VITE_API_URL` on the client build so API & SSE requests target the deployed backend directly.

### 3. Run Locally

Start the backend and frontend in two separate terminals:

```bash
# Terminal 1 — Express Backend (http://localhost:5000)
cd server
npm run dev
```

```bash
# Terminal 2 — React + Vite Frontend (http://localhost:5174)
cd client
npm run dev
```

Open **`http://localhost:5174`** in your browser.

---

## 📡 API Reference

All `/api/research` endpoints accept an optional `X-Client-Id` header (automatically sent by the frontend) to isolate visitor libraries without requiring login:

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Server health check (`{ "status": "ok" }`) |
| `POST` | `/api/research` | Runs Tavily search + Gemini stream, persists with `clientId`, and emits SSE events |
| `GET` | `/api/research` | Lists shared `Sample` demos plus sessions matching `X-Client-Id` (newest-first) |
| `GET` | `/api/research/:id` | Returns a public demo or matching `clientId` report (`400` / `404` validated) |
| `DELETE` | `/api/research/:id` | Deletes a visitor's own saved session (`403` on public demos or mismatched `clientId`) |

### SSE Event Contract (`POST /api/research`)

| Event | Payload | Purpose |
| :--- | :--- | :--- |
| `status` | `{ step, message }` | Live progress updates (`searching` → `synthesizing`) |
| `sources` | `{ sources }` | Normalized 1-indexed Tavily sources emitted before synthesis finishes |
| `chunk` | `{ text }` | Incremental Markdown report tokens streamed from Gemini |
| `result` | `{ _id, query, reportMarkdown, sources, searchDepth, durationMs, createdAt }` | Final MongoDB-persisted session document |
| `error` | `{ message }` | Graceful error event emitted without crashing Express 5 |

---

## 🗄️ Database Schema

Each research session is stored in MongoDB Atlas (`server/models/Research.js`) with `{ timestamps: true }` and indexes on `createdAt`, `clientId`, and `isPublicDemo`:

```javascript
{
  query: String,            // Original research prompt (trimmed, required)
  reportMarkdown: String,   // Synthesized GFM Markdown with [1], [2] citations
  searchDepth: String,      // 'basic' (Quick) | 'advanced' (Deep)
  durationMs: Number,       // Total end-to-end execution duration in ms
  clientId: String | null,  // Browser X-Client-Id for per-visitor isolation
  isPublicDemo: Boolean,    // True for shared read-only Sample reports
  sources: [
    {
      index: Number,        // 1-based citation index matching [n]
      title: String,        // Source title or hostname fallback
      url: String,          // Validated http/https URL
      snippet: String,      // Cleaned web excerpt
      score: Number         // Tavily relevance score (0..1)
    }
  ],
  createdAt: Date,
  updatedAt: Date
}
```

---

## 📤 Export Formats

| Format | Method | Highlights |
| :--- | :--- | :--- |
| **📋 Copy** | Clipboard API | Copies clean Markdown report with an appended `## References` URL list |
| **⬇️ `.md`** | Client-side Blob | Downloads a slugified `.md` file (`<topic-slug>.md`) ready for Notion, Obsidian, or GitHub |
| **📄 `.docx`** | Lazy-loaded `docx` | Generates a formatted Microsoft Word document with headings, styled tables, superscript citations, and clickable reference hyperlinks |
| **🖨️ PDF** | `@media print` CSS | Hides sidebar/toolbars cleanly, preserves typography & tables, and prints full source URLs for archiving |

---

## 🛡️ Security & Grounding

- **Server-Side Credentials:** `TAVILY_API_KEY`, `GEMINI_API_KEY`, and `MONGO_URI` stay strictly on the Express backend (`server/.env`) and are never exposed to the browser bundle.
- **Prompt-Injection Isolation:** Retrieved web snippets are stripped of delimiter tags and wrapped in `<web_sources><source index="n">...</source></web_sources>` with instructions treating snippets strictly as untrusted reference data.
- **Safe URL & Bounds Validation:** Only `http://` and `https://` links are rendered as clickable links, citation badges `[n]` are validated against `1..sources.length` outside code blocks, and `:id` routes validate Mongoose ObjectIds before querying.
- **Visitor Privacy & Demo Protection (`X-Client-Id`):** Visitor-created sessions are scoped to their anonymous `clientId` on list/read/delete routes, CORS explicitly whitelists `CLIENT_URL` origins and the `X-Client-Id` header, and shared `isPublicDemo` sample reports return `403` on delete.

---

## 📁 Project Structure

```text
CiteNote/
├── docs/
│   └── banner.svg                   # Header banner used in README
├── client/
│   ├── index.html                   # Page title, fonts (Inter, Newsreader, JetBrains Mono)
│   ├── package.json                 # Frontend dependencies & scripts (lint, build, dev)
│   ├── vite.config.js               # Vite dev server (:5174) & /api SSE proxy -> :5000
│   └── src/
│       ├── index.css                # Tailwind v4 theme, scrollbars & @media print rules
│       ├── main.jsx                 # React root mount
│       ├── App.jsx                  # Root application shell
│       ├── pages/
│       │   └── Home.jsx             # Portal layout, SSE lifecycle, sticky Sources rail & footer
│       ├── services/
│       │   └── api.js               # Persistent clientId, SSE stream parser & Axios CRUD
│       ├── utils/
│       │   └── exportDocx.js        # Client-side Markdown-to-DOCX generator
│       └── components/
│           ├── Sidebar.jsx          # Collapsible library, Sample badges, search filter & delete
│           ├── SearchBar.jsx        # Query composer, Quick/Deep toggle & SSE stepper
│           ├── ReportViewer.jsx     # GFM prose, [n] citations & Copy/PDF/.docx/.md bar
│           └── SourceCards.jsx      # Numbered, clickable source cards with clean snippets
├── server/
│   ├── .env.example                 # Environment variable template
│   ├── package.json                 # Backend dependencies & start/dev scripts
│   ├── index.js                     # Express 5 bootstrap, CORS (X-Client-Id) & error middleware
│   ├── config/
│   │   └── db.js                    # MongoDB Atlas Mongoose connection helper
│   ├── models/
│   │   └── Research.js              # Research & Source schema (clientId, isPublicDemo, createdAt)
│   ├── routes/
│   │   └── researchRoutes.js        # /api/research Express router
│   ├── controllers/
│   │   └── researchController.js    # SSE pipeline orchestration & visitor-scoped CRUD handlers
│   └── services/
│       ├── tavilyService.js         # Tavily /search client, URL validation & snippet cleaner
│       └── geminiService.js         # @google/genai grounded synthesis & streaming
└── README.md
```

---

## 🌐 Live Deployment

| Service | Platform | Details / Live Link |
| :--- | :--- | :--- |
| **Frontend Portal** | Vercel | [https://cite-note.vercel.app](https://cite-note.vercel.app) |
| **Backend API & SSE** | Render | Express 5 + SSE API (`citenote.onrender.com`) |
| **Database** | MongoDB Atlas | Cloud-hosted cluster (`Research` collection) |

> **Note:** On the Render Free tier, the backend spins down after 15 minutes of inactivity, so the very first request after idle time may take ~30–50 seconds to wake up.

---

## 🗺️ Future Enhancements

- **Source-Grounded Follow-Up Q&A:** Ask targeted follow-up questions scoped to an existing saved report and its retrieved sources.
- **Session Tagging & Folders:** Group saved reports by research domain or project tag inside the Library sidebar.
- **Saved Report Search Inside Content:** Extend library search beyond query titles to full report Markdown text.

---

## 👤 Author

**Anwesha Roy**

- GitHub: [@anweshaaroy](https://github.com/anweshaaroy)
- Repository: [anweshaaroy/CiteNote](https://github.com/anweshaaroy/CiteNote)

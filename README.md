# CiteNote — AI Research Assistant

**CiteNote** is a full-stack AI research workspace that transforms complex topics and questions into structured, inline-cited Markdown reports backed by real-time web retrieval. Built with **React 19**, **Tailwind CSS v4**, **Node.js / Express 5**, and **MongoDB Atlas**, it queries the **Tavily Search API** for live web sources and synthesizes findings using **Google Gemini** over **Server-Sent Events (SSE)**.

---

## Key Features

- **Real-Time Web Retrieval (`Quick` & `Deep` Modes):** Queries the Tavily Search API (`basic` or `advanced` depth) to gather live web articles, snippets, relevance scores, and source URLs.
- **Live SSE Streaming Synthesis:** Streams pipeline progress (`Searching web sources...` → `Found N sources, synthesizing report...`), discovered sources, and token-by-token Markdown output directly to the browser via `fetch()` + `ReadableStream`.
- **Structured Grounded Reports:** Generates GitHub-Flavored Markdown reports organized into **Executive Summary**, **Key Findings**, and **Detailed Analysis** with inline citations (`[1]`, `[2]`) and section jump pills.
- **Interactive Citation Badges & Source Cards:** Hover over any `[1]` citation badge for a source preview, or click it to smoothly scroll to and highlight the corresponding verified source card.
- **Persistent Research History:** Saves completed reports, queries, search depth, duration, and sources in **MongoDB Atlas** with a collapsible dark sidebar supporting instant search filtering, revisiting, and deletion.
- **Export & Refinement Tools:** One-click **Copy Markdown**, **Export `.md`** (with auto-appended `## References`), **Print / Save as PDF** (`@media print` styling), and **Refine** to edit and re-run a query.

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`, `@tailwindcss/typography`), `react-markdown`, `remark-gfm`, Lucide Icons, Axios |
| **Backend** | Node.js (`>=22`), Express 5, Mongoose 9, `@google/genai`, Axios, CORS, Dotenv |
| **AI & Search** | Google Gemini API (`GEMINI_MODEL`, default `gemini-3.5-flash-lite`), Tavily Search REST API |
| **Database** | MongoDB Atlas |

---

## Project Structure

```text
CiteNote/
├── client/                            # React 19 + Vite + Tailwind CSS v4 frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── ReportViewer.jsx       # GFM renderer, citation popovers, Copy / .md / PDF / Refine
│   │   │   ├── SearchBar.jsx          # Multi-line prompt, Quick/Deep toggle, starter cards, SSE stepper
│   │   │   ├── Sidebar.jsx            # Collapsible history sidebar, filter, session delete
│   │   │   └── SourceCards.jsx        # Numbered clickable web source cards
│   │   ├── pages/
│   │   │   └── Home.jsx               # Workspace state & AbortController stream lifecycle
│   │   ├── services/
│   │   │   └── api.js                 # ReadableStream SSE parser + Axios history client
│   │   ├── App.jsx
│   │   ├── index.css                  # Tailwind v4 + Typography + print styles
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js                 # Runs on port 5174 with /api proxy to :5000
│
├── server/                            # Node.js + Express 5 + Mongoose 9 backend
│   ├── config/
│   │   └── db.js                      # MongoDB Atlas connection
│   ├── controllers/
│   │   └── researchController.js      # SSE research orchestration + history CRUD
│   ├── models/
│   │   └── Research.js                # Mongoose schema & createdAt index
│   ├── routes/
│   │   └── researchRoutes.js          # /api/research endpoints
│   ├── services/
│   │   ├── geminiService.js           # @google/genai streaming synthesis & prompt grounding
│   │   └── tavilyService.js           # Tavily Search API client & source normalization
│   ├── .env.example
│   ├── index.js                       # Express 5 server & error handling
│   └── package.json
│
└── .gitignore
```

---

## API Reference

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Server health check (`{ status: "ok" }`) |
| `POST` | `/api/research` | Runs Tavily search + Gemini streaming synthesis over SSE (`status`, `sources`, `chunk`, `result`, `error` events) |
| `GET` | `/api/research` | Lists saved research sessions sorted newest-first |
| `GET` | `/api/research/:id` | Fetches a full saved research report and its sources |
| `DELETE` | `/api/research/:id` | Deletes a saved research session |

---

## Local Setup

### Prerequisites
- **Node.js `>=22`**
- **MongoDB Atlas** connection string
- **Google Gemini API key**
- **Tavily API key**

### 1. Clone the repository
```bash
git clone https://github.com/anweshaaroy/CiteNote.git
cd CiteNote
```

### 2. Configure and start the backend (`/server`)
```bash
cd server
npm install
```

Create `server/.env` from `server/.env.example`:
```env
PORT=5000
CLIENT_URL=http://localhost:5174
MONGO_URI=your_mongodb_atlas_connection_string
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
TAVILY_API_KEY=your_tavily_api_key
```

Start the backend server:
```bash
npm run dev
```

### 3. Start the frontend (`/client`)
Open a second terminal:
```bash
cd client
npm install
npm run dev
```

Open **`http://localhost:5174`** in your browser.

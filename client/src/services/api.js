import axios from 'axios';

const BASE_URL = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
const CLIENT_ID_STORAGE_KEY = 'citenote_client_id_v1';
const DEMO_STORAGE_KEY = 'citenote_demo_sessions_v1';

function generateClientId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `cn-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Get or create the browser's persistent anonymous client ID.
 */
export function getClientId() {
  try {
    const existing = localStorage.getItem(CLIENT_ID_STORAGE_KEY);
    if (existing && existing.trim()) {
      return existing.trim();
    }
    const created = generateClientId();
    localStorage.setItem(CLIENT_ID_STORAGE_KEY, created);
    return created;
  } catch {
    return null;
  }
}

const apiClient = axios.create({
  baseURL: BASE_URL,
});

apiClient.interceptors.request.use((config) => {
  const clientId = getClientId();
  if (clientId) {
    config.headers = config.headers || {};
    config.headers['X-Client-Id'] = clientId;
  }
  return config;
});

const INITIAL_DEMO_SESSIONS = [
  {
    _id: 'demo-solid-state-batteries',
    query: 'Impact of solid-state batteries on EV range and charging speed in 2026',
    searchDepth: 'advanced',
    durationMs: 6420,
    createdAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    sources: [
      {
        index: 1,
        title: 'Solid-State Battery Commercialization Roadmap 2025–2028',
        url: 'https://www.iea.org/reports/global-ev-outlook',
        snippet:
          'Semi-solid and early all-solid-state cells are targeting 350–450 Wh/kg pack-level gains while improving thermal stability under ultra-fast DC charging.',
        score: 0.96,
      },
      {
        index: 2,
        title: 'Toyota & Idemitsu Advance Sulfide Electrolyte Pilot Lines',
        url: 'https://global.toyota/en/newsroom/corporate/',
        snippet:
          'Pilot production targets 10-minute 10%–80% fast charging with reduced dendrite formation compared with conventional liquid lithium-ion anodes.',
        score: 0.93,
      },
      {
        index: 3,
        title: 'QuantumScape QSE-5 Cell Energy Density and Cycle Testing',
        url: 'https://www.quantumscape.com/technology/',
        snippet:
          'Anode-free lithium-metal ceramic separator designs demonstrate >800 cycles with >80% capacity retention in independent lab evaluations.',
        score: 0.91,
      },
      {
        index: 4,
        title: 'Manufacturing Bottlenecks in Dry-Room Sulfide Processing',
        url: 'https://www.nature.com/subjects/batteries',
        snippet:
          'Moisture sensitivity and stack-pressure mechanical fixtures remain the primary cost barriers delaying mass-market sub-$100/kWh parity.',
        score: 0.88,
      },
    ],
    reportMarkdown: `## Executive Summary

Solid-state battery (SSB) architectures are transitioning from laboratory validation to limited pilot-line automotive integration in 2026, promising **30%–50% higher gravimetric energy density** and substantially faster DC charging windows than conventional liquid-electrolyte lithium-ion packs [1], [2]. While semi-solid hybrid chemistries are entering early commercial fleets first, full sulfide and oxide all-solid-state packs remain constrained by dry-room manufacturing complexity and stack-pressure engineering [4].

## Key Findings

- **Energy Density Gains:** Leading lithium-metal and ceramic-separator designs achieve **350–450 Wh/kg** at the cell level, enabling 900+ km WLTP range targets without enlarging vehicle battery footprints [1], [3].
- **Rapid Fast-Charging Profiles:** Eliminating volatile organic carbonate solvents lowers thermal runaway risk and supports **10–15 minute (10%–80%)** charging curves in pilot validation [2].
- **Cycle-Life Milestone:** Next-generation anode-free architectures now sustain **>800 full charge-discharge cycles** above 80% capacity retention [3].
- **Primary Bottleneck:** Cost parity with LFP and NMC packs depends on scaling moisture-controlled sulfide electrolyte fabrication and uniform cell-stack pressure mechanisms [4].

## Detailed Analysis

### 1. Range & Packaging Efficiency
Conventional graphite-anode lithium-ion cells are approaching theoretical energy-density ceilings around 260–290 Wh/kg. Replacing liquid electrolytes and porous polymer separators with dense solid ceramic or sulfide separators allows lithium-metal or high-silicon anodes, raising volumetric efficiency [1], [3]. Automakers can either extend real-world highway range or shrink battery mass by 20%–25% for improved vehicle efficiency [1].

### 2. Charging Speed vs. Thermal Management
High-power DC fast charging often triggers lithium plating and localized heating in liquid cells. Solid-state architectures demonstrate wider operating temperature windows and lower cooling overhead [2]. However, maintaining tight interfacial contact between solid electrodes and solid electrolytes during repeated expansion/contraction remains a critical engineering challenge [4].

| Metric | Conventional Li-Ion (NMC) | Solid-State Pilot (2026) |
|--------|---------------------------|--------------------------|
| Cell Energy Density | 250–290 Wh/kg | 350–450 Wh/kg [1] |
| 10%–80% Fast Charge | 22–32 min | 10–15 min [2] |
| Thermal Stability | Moderate (flammable liquid) | High (non-volatile solid) [1], [2] |
| Mass-Market Cost | Mature (<$100/kWh pack) | Pilot premium [4] |

### 3. Commercialization Outlook
Rather than an overnight replacement of lithium-ion, 2026–2028 marks a tiered rollout: semi-solid packs in flagship trims first, followed by scaled all-solid-state production once dry-coating and sulfide handling costs decline [1], [4].`,
  },
  {
    _id: 'demo-rag-vs-long-context',
    query: 'RAG vs Long-Context LLMs for enterprise document intelligence',
    searchDepth: 'basic',
    durationMs: 4850,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
    sources: [
      {
        index: 1,
        title: 'Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks',
        url: 'https://arxiv.org/abs/2005.11401',
        snippet:
          'Separating parametric memory from non-parametric document indices improves factual grounding, provenance tracking, and dynamic knowledge updates.',
        score: 0.95,
      },
      {
        index: 2,
        title: 'Long-Context Benchmarks and "Lost in the Middle" Attention Degradation',
        url: 'https://aclanthology.org/',
        snippet:
          'Model accuracy drops noticeably when relevant evidence sits in the middle of very long prompts, while per-query token costs scale linearly.',
        score: 0.9,
      },
      {
        index: 3,
        title: 'Hybrid Search & Reranking in Production AI Pipelines',
        url: 'https://www.pinecone.io/learn/retrieval-augmented-generation/',
        snippet:
          'Combining BM25 lexical matching with dense vector retrieval and cross-encoder reranking reduces latency and keeps citations auditable.',
        score: 0.89,
      },
    ],
    reportMarkdown: `## Executive Summary

Enterprise document intelligence increasingly relies on a **hybrid combination of Retrieval-Augmented Generation (RAG) and selective long-context synthesis** rather than treating the two approaches as mutually exclusive [1], [3]. While 1M+ token context windows simplify single-document analysis, RAG remains essential for multi-thousand-document corpora due to lower per-query latency, predictable cost, and deterministic source provenance [1], [2].

## Key Findings

- **Cost & Latency:** Stuffing 500k tokens into every request multiplies inference cost and time-to-first-token compared to retrieving the top 5–10 ranked chunks [2], [3].
- **Attention Reliability:** Long-context models still exhibit attention degradation when critical facts are buried mid-prompt [2].
- **Auditability & Freshness:** Non-parametric retrieval indices update in seconds without retraining and provide exact chunk-level citations [1], [3].

## Detailed Analysis

### When to Choose RAG
Use hybrid RAG (lexical + vector + reranker) when querying dynamic, permission-scoped knowledge bases exceeding a single context window or requiring strict per-claim citations [1], [3].

### When Long-Context Shines
Use large context windows *after* coarse retrieval—feeding 5–15 full retrieved documents or complete contracts directly to the synthesizer eliminates chunk-boundary fragmentation while keeping token budgets bounded [2], [3].`,
  },
];

function loadDemoSessions() {
  try {
    const raw = localStorage.getItem(DEMO_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(INITIAL_DEMO_SESSIONS));
      return INITIAL_DEMO_SESSIONS;
    }
    return JSON.parse(raw);
  } catch {
    return INITIAL_DEMO_SESSIONS;
  }
}

function saveDemoSessions(sessions) {
  try {
    localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(sessions));
  } catch {
    // Ignore storage quota errors in demo mode
  }
}

function isBackendUnavailable(error) {
  if (!error) return false;
  if (!error.response) return true; // Network / connection refused
  const status = error.response.status;
  return status === 501 || status === 502 || status === 503 || status === 404;
}

function sleep(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('Aborted', 'AbortError'));
      return;
    }
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener(
      'abort',
      () => {
        clearTimeout(timer);
        reject(new DOMException('Aborted', 'AbortError'));
      },
      { once: true }
    );
  });
}

function buildDemoResearch(query, searchDepth) {
  const depthCount = searchDepth === 'advanced' ? 6 : 4;
  const sources = Array.from({ length: depthCount }, (_, idx) => {
    const n = idx + 1;
    return {
      index: n,
      title: `Source ${n}: Comprehensive Overview of "${query.slice(0, 48)}${query.length > 48 ? '…' : ''}"`,
      url: `https://example.org/research-source-${n}`,
      snippet: `Preview snippet #${n} gathered in ${searchDepth} mode. Connect the Express + Tavily + Gemini backend on the backend branch for live web results.`,
      score: Number((0.95 - idx * 0.04).toFixed(2)),
    };
  });

  const reportMarkdown = `## Executive Summary

This is an interactive **Frontend Preview Report** for **"${query}"** running in **${searchDepth === 'advanced' ? 'Deep' : 'Quick'}** mode (${depthCount} preview sources) [1], [2]. Once the \`/server\` API (\`POST /api/research\`) is connected, this exact workspace streams live Tavily web results and \`gemini-3.5-flash-lite\` synthesis directly from your backend [3].

## Key Findings

- **Real-Time Pipeline Ready:** The UI consumed multi-stage progress events (\`"Searching web sources..."\` → \`"Synthesizing report..."\`) cleanly via the SSE client [1].
- **Interactive Citations:** Click any inline badge such as [1], [2], or [3] to smoothly scroll to and highlight its matching Source Card below [2], [3].
- **Export & History Ready:** Copy Markdown or download a self-contained \`.md\` file with appended references, or switch between saved sessions in the left sidebar [${depthCount}].

## Detailed Analysis

### Architecture Verification
The frontend uses \`react-markdown\` with \`remark-gfm\` and Tailwind Typography for academic readability, clean tables, and code formatting [1], [4].

| Component | Responsibility | Status |
|-----------|----------------|--------|
| \`SearchBar.jsx\` | Multi-line prompt, Quick/Deep toggle, starter chips | Ready [1] |
| \`ReportViewer.jsx\` | GFM prose, interactive \`[n]\` citations, Copy & Export | Ready [2] |
| \`SourceCards.jsx\` | Clickable numbered source verification cards | Ready [3] |
| \`Sidebar.jsx\` | Collapsible history, search filter, session CRUD | Ready [${depthCount}] |

### Next Step
Finish the \`backend\` branch (\`tavilyService.js\`, \`geminiService.js\`, \`researchController.js\`) to replace this preview fallback with live MongoDB Atlas persistence and real web citations [4].`;

  return {
    _id: `demo-${Date.now()}`,
    query,
    reportMarkdown,
    sources,
    searchDepth,
    durationMs: searchDepth === 'advanced' ? 2150 : 1450,
    createdAt: new Date().toISOString(),
    isDemo: true,
  };
}

/**
 * Fetch saved research history list (newest first).
 * Falls back to local demo sessions if backend is not yet running.
 */
export async function fetchHistory() {
  try {
    const { data } = await apiClient.get('/api/research');
    return { items: data, isDemo: false };
  } catch (err) {
    if (isBackendUnavailable(err)) {
      const sessions = loadDemoSessions();
      return {
        items: sessions.map(({ _id, query, searchDepth, createdAt, durationMs }) => ({
          _id,
          query,
          searchDepth,
          createdAt,
          durationMs,
        })),
        isDemo: true,
      };
    }
    throw new Error(err.response?.data?.error || err.message || 'Failed to load research history', {
      cause: err,
    });
  }
}

/**
 * Fetch a full saved research report by ID.
 */
export async function fetchResearchById(id) {
  try {
    const { data } = await apiClient.get(`/api/research/${id}`);
    return data;
  } catch (err) {
    if (isBackendUnavailable(err)) {
      const found = loadDemoSessions().find((item) => item._id === id);
      if (!found) throw new Error('Research session not found', { cause: err });
      return { ...found, isDemo: true };
    }
    throw new Error(err.response?.data?.error || err.message || 'Failed to load research report', {
      cause: err,
    });
  }
}

/**
 * Delete a saved research session by ID.
 */
export async function deleteResearchById(id) {
  try {
    const { data } = await apiClient.delete(`/api/research/${id}`);
    return data;
  } catch (err) {
    if (isBackendUnavailable(err)) {
      const next = loadDemoSessions().filter((item) => item._id !== id);
      saveDemoSessions(next);
      return { deleted: true, id };
    }
    throw new Error(err.response?.data?.error || err.message || 'Failed to delete session', {
      cause: err,
    });
  }
}

/**
 * Stream a live research query over POST /api/research via fetch() + ReadableStream.
 * Automatically falls back to simulated SSE stages when backend is offline/501.
 */
export async function streamResearch({
  query,
  searchDepth = 'basic',
  signal,
  onStatus,
  onSources,
  onChunk,
  onResult,
  onError,
}) {
  let response;
  const clientId = getClientId();
  const headers = {
    'Content-Type': 'application/json',
    Accept: 'text/event-stream',
  };
  if (clientId) {
    headers['X-Client-Id'] = clientId;
  }

  try {
    response = await fetch(`${BASE_URL}/api/research`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ query, searchDepth }),
      signal,
    });
  } catch (networkErr) {
    if (networkErr.name === 'AbortError') throw networkErr;
    // Backend unreachable -> run demo fallback stream
    await runDemoStream({ query, searchDepth, signal, onStatus, onSources, onChunk, onResult });
    return;
  }

  // If backend stub returns 501/502/404 during frontend-only development, run demo fallback
  if ([404, 501, 502, 503].includes(response.status)) {
    await runDemoStream({ query, searchDepth, signal, onStatus, onSources, onChunk, onResult });
    return;
  }

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const errJson = await response.json();
      if (errJson?.error) message = errJson.error;
    } catch {
      // Ignore non-JSON error bodies
    }
    throw new Error(message);
  }

  if (!response.body) {
    throw new Error('Streaming response body is unavailable in this browser');
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let receivedTerminalEvent = false;

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const frames = buffer.split(/\r?\n\r?\n/);
    buffer = frames.pop() ?? '';

    for (const frame of frames) {
      if (!frame.trim()) continue;
      let eventType = 'message';
      const dataLines = [];

      for (const line of frame.split(/\r?\n/)) {
        if (line.startsWith('event:')) {
          eventType = line.slice(6).trim();
        } else if (line.startsWith('data:')) {
          dataLines.push(line.slice(5).trimStart());
        }
      }

      if (!dataLines.length) continue;
      let payload;
      try {
        payload = JSON.parse(dataLines.join('\n'));
      } catch {
        continue;
      }

      if (eventType === 'status') {
        onStatus?.(payload);
      } else if (eventType === 'sources') {
        onSources?.(payload);
      } else if (eventType === 'chunk') {
        onChunk?.(payload);
      } else if (eventType === 'result') {
        receivedTerminalEvent = true;
        onResult?.(payload);
      } else if (eventType === 'error') {
        const msg = payload?.message || payload?.error || 'Research synthesis failed';
        onError?.(new Error(msg));
        throw new Error(msg);
      }
    }
  }

  if (!receivedTerminalEvent && !signal?.aborted) {
    throw new Error('Research stream ended before completing');
  }
}

async function runDemoStream({ query, searchDepth, signal, onStatus, onSources, onChunk, onResult }) {
  onStatus?.({ step: 'searching', message: 'Searching web sources...' });
  await sleep(600, signal);

  const demoDoc = buildDemoResearch(query, searchDepth);
  onSources?.({ sources: demoDoc.sources });
  onStatus?.({
    step: 'synthesizing',
    message: `Found ${demoDoc.sources.length} sources, synthesizing report...`,
  });

  // Stream demo markdown in small word chunks so live SSE rendering is visible in preview
  const tokens = demoDoc.reportMarkdown.match(/\S+\s*/g) || [demoDoc.reportMarkdown];
  const chunkSize = 3;
  for (let i = 0; i < tokens.length; i += chunkSize) {
    const text = tokens.slice(i, i + chunkSize).join('');
    onChunk?.({ text });
    await sleep(30, signal);
  }

  const existing = loadDemoSessions();
  saveDemoSessions([demoDoc, ...existing]);
  onResult?.(demoDoc);
}

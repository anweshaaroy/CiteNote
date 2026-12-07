const mongoose = require('mongoose');
const Research = require('../models/Research');
const { searchSources } = require('../services/tavilyService');
const { synthesizeReportStream } = require('../services/geminiService');

const MAX_QUERY_LENGTH = 2000;
const MAX_CLIENT_ID_LENGTH = 128;
const VALID_SEARCH_DEPTHS = new Set(['basic', 'advanced']);

/**
 * Extract normalized visitor identifier from X-Client-Id request header.
 */
function extractClientId(req) {
  const raw =
    typeof req.get === 'function' ? req.get('x-client-id') : req.headers?.['x-client-id'];
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > MAX_CLIENT_ID_LENGTH) return null;
  return trimmed;
}

/**
 * Build MongoDB filter limiting sessions to public demos plus the caller's own clientId.
 */
function buildVisibilityFilter(clientId) {
  if (!clientId) {
    return { isPublicDemo: true };
  }
  return {
    $or: [{ isPublicDemo: true }, { clientId }],
  };
}

/**
 * Validate and normalize POST /api/research input prior to SSE header flush.
 */
function parseResearchInput(body) {
  const query = typeof body?.query === 'string' ? body.query.trim() : '';
  if (!query) {
    return { error: 'Research query is required.' };
  }
  if (query.length > MAX_QUERY_LENGTH) {
    return { error: `Research query must be ${MAX_QUERY_LENGTH} characters or fewer.` };
  }

  const rawDepth = body?.searchDepth;
  if (rawDepth !== undefined && !VALID_SEARCH_DEPTHS.has(rawDepth)) {
    return { error: 'searchDepth must be "basic" or "advanced".' };
  }

  return {
    query,
    searchDepth: rawDepth || 'basic',
  };
}

/**
 * Stream a live research run (Tavily search -> Gemini synthesis -> MongoDB save) over SSE.
 */
async function runResearch(req, res) {
  const parsed = parseResearchInput(req.body);
  if (parsed.error) {
    return res.status(400).json({ error: parsed.error });
  }

  const { query, searchDepth } = parsed;
  const clientId = extractClientId(req);
  const startedAt = Date.now();
  const abortController = new AbortController();
  let clientClosed = false;

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders();

  const handleClose = () => {
    if (!res.writableEnded) {
      clientClosed = true;
      abortController.abort();
    }
  };
  res.on('close', handleClose);

  function sendEvent(eventName, payload) {
    if (clientClosed || res.writableEnded) return;
    res.write(`event: ${eventName}\n`);
    res.write(`data: ${JSON.stringify(payload)}\n\n`);
  }

  try {
    sendEvent('status', {
      step: 'searching',
      message: 'Searching web sources...',
    });

    const sources = await searchSources(query, {
      searchDepth,
      signal: abortController.signal,
    });
    if (clientClosed) return;

    sendEvent('sources', { sources });
    sendEvent('status', {
      step: 'synthesizing',
      message: `Found ${sources.length} sources, synthesizing report...`,
    });

    const reportMarkdown = await synthesizeReportStream(query, sources, {
      signal: abortController.signal,
      onChunk: (text) => sendEvent('chunk', { text }),
    });
    if (clientClosed) return;

    const durationMs = Date.now() - startedAt;
    const savedDoc = await Research.create({
      query,
      reportMarkdown,
      sources,
      searchDepth,
      durationMs,
      clientId,
      isPublicDemo: false,
    });

    sendEvent('result', savedDoc.toObject());
  } catch (err) {
    if (err.name === 'AbortError' || clientClosed) {
      return;
    }
    sendEvent('error', {
      message: err.message || 'Research synthesis failed.',
    });
  } finally {
    res.off('close', handleClose);
    if (!res.writableEnded) {
      res.end();
    }
  }
}

/**
 * List saved research sessions visible to this visitor (public demos + own sessions).
 */
async function listResearch(req, res) {
  const clientId = extractClientId(req);
  const sessions = await Research.find(
    buildVisibilityFilter(clientId),
    'query searchDepth durationMs isPublicDemo createdAt'
  )
    .sort({ createdAt: -1 })
    .lean();
  res.json(sessions);
}

/**
 * Fetch a single saved research report by ObjectId if visible to this visitor.
 */
async function getResearchById(req, res) {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ error: 'Invalid research session ID.' });
  }

  const clientId = extractClientId(req);
  const session = await Research.findOne({
    _id: id,
    ...buildVisibilityFilter(clientId),
  }).lean();
  if (!session) {
    return res.status(404).json({ error: 'Research session not found.' });
  }

  res.json(session);
}

/**
 * Delete a visitor-owned saved research session by ObjectId (protects public demos).
 */
async function deleteResearch(req, res) {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ error: 'Invalid research session ID.' });
  }

  const clientId = extractClientId(req);
  if (!clientId) {
    return res.status(403).json({ error: 'Client identifier is required to delete a session.' });
  }

  const target = await Research.findById(id, 'clientId isPublicDemo').lean();
  if (!target) {
    return res.status(404).json({ error: 'Research session not found.' });
  }
  if (target.isPublicDemo) {
    return res.status(403).json({ error: 'Sample reports are shared demos and cannot be deleted.' });
  }
  if (target.clientId !== clientId) {
    return res.status(403).json({ error: 'You can only delete your own research sessions.' });
  }

  await Research.deleteOne({ _id: id });
  res.json({ deleted: true, id: String(id) });
}

module.exports = {
  runResearch,
  listResearch,
  getResearchById,
  deleteResearch,
};

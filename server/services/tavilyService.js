const axios = require('axios');

const TAVILY_SEARCH_URL = 'https://api.tavily.com/search';
const DEFAULT_TIMEOUT_MS = 20000;

function cleanSnippet(rawSnippet) {
  return String(rawSnippet || '')
    .replace(/\|?\s*:?-{2,}:?\s*(?:\|\s*:?-{2,}:?\s*)+\|?/g, ' ')
    .replace(/(?:^|\s)#{1,6}\s+/g, ' ')
    .replace(/\s*\|+\s*/g, ' · ')
    .replace(/\s*-{3,}\s*/g, ' ')
    .replace(/[*_`~]+/g, '')
    .replace(/^(?:目錄|目次|Table of Contents|Skip to (?:main )?content)\s*[:：·\-–]?\s*/i, '')
    .replace(/(?:\s*·\s*)+/g, ' · ')
    .replace(/\s*·\s*[-–—•]+\s*/g, ' · ')
    .replace(/\s{2,}/g, ' ')
    .replace(/^(?:\s*[·\-–—•]+\s*)+|(?:\s*[·\-–—•]+\s*)+$/g, '')
    .trim();
}

function isSafeHttpUrl(rawUrl) {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) return false;
  try {
    const parsed = new URL(rawUrl.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Query Tavily Search API and return normalized 1-indexed web sources.
 *
 * @param {string} query
 * @param {object} [options]
 * @param {'basic'|'advanced'} [options.searchDepth='basic']
 * @param {number} [options.maxResults]
 * @param {AbortSignal} [options.signal]
 * @returns {Promise<Array<{index: number, title: string, url: string, snippet: string, score: number}>>}
 */
async function searchSources(query, options = {}) {
  const trimmedQuery = typeof query === 'string' ? query.trim() : '';
  if (!trimmedQuery) {
    const err = new Error('Research query is required for web search.');
    err.status = 400;
    throw err;
  }

  const apiKey = process.env.TAVILY_API_KEY?.trim();
  if (!apiKey) {
    const err = new Error('TAVILY_API_KEY is not configured on the server.');
    err.status = 500;
    throw err;
  }

  const searchDepth = options.searchDepth === 'advanced' ? 'advanced' : 'basic';
  const defaultMax = searchDepth === 'advanced' ? 8 : 5;
  const maxResults =
    Number.isInteger(options.maxResults) && options.maxResults > 0
      ? Math.min(options.maxResults, 10)
      : defaultMax;

  let response;
  try {
    response = await axios.post(
      TAVILY_SEARCH_URL,
      {
        query: trimmedQuery,
        search_depth: searchDepth,
        topic: 'general',
        max_results: maxResults,
        include_answer: false,
        include_raw_content: false,
        include_images: false,
      },
      {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        timeout: DEFAULT_TIMEOUT_MS,
        signal: options.signal,
      }
    );
  } catch (err) {
    if (axios.isCancel(err) || err.name === 'CanceledError' || err.name === 'AbortError') {
      const abortErr = new Error('Web search was aborted.');
      abortErr.name = 'AbortError';
      throw abortErr;
    }

    const status = err.response?.status;
    if (status === 401 || status === 403) {
      const authErr = new Error('Tavily API authentication failed. Check TAVILY_API_KEY.');
      authErr.status = 502;
      throw authErr;
    }
    if (status === 429) {
      const rateErr = new Error('Tavily API rate limit exceeded. Please try again shortly.');
      rateErr.status = 429;
      throw rateErr;
    }

    const detail = err.response?.data?.detail || err.response?.data?.error || err.message;
    const netErr = new Error(`Tavily search request failed: ${detail}`);
    netErr.status = 502;
    throw netErr;
  }

  const rawResults = Array.isArray(response.data?.results) ? response.data.results : [];
  const validResults = rawResults.filter((item) => isSafeHttpUrl(item?.url));

  if (validResults.length === 0) {
    const emptyErr = new Error('No relevant web sources were found for this query.');
    emptyErr.status = 404;
    emptyErr.code = 'NO_SOURCES';
    throw emptyErr;
  }

  return validResults.map((item, idx) => ({
    index: idx + 1,
    title: (item.title || '').trim() || new URL(item.url.trim()).hostname,
    url: item.url.trim(),
    snippet: cleanSnippet(item.content || item.snippet || ''),
    score: typeof item.score === 'number' && Number.isFinite(item.score) ? item.score : 0,
  }));
}

module.exports = { searchSources };

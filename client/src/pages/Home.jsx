import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  ExternalLink,
  FileText,
  PanelLeftOpen,
  RotateCcw,
} from 'lucide-react';
import Sidebar from '../components/Sidebar';
import SearchBar from '../components/SearchBar';
import ReportViewer from '../components/ReportViewer';
import SourceCards from '../components/SourceCards';
import {
  deleteResearchById,
  fetchHistory,
  fetchResearchById,
  streamResearch,
} from '../services/api';

export default function Home() {
  const [sessions, setSessions] = useState([]);
  const [activeSession, setActiveSession] = useState(null);
  const [streamingSession, setStreamingSession] = useState(null);
  const [query, setQuery] = useState('');
  const [searchDepth, setSearchDepth] = useState('basic');

  const [isSidebarOpen, setIsSidebarOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const [isLoadingList, setIsLoadingList] = useState(true);
  const [isLoadingResearch, setIsLoadingResearch] = useState(false);
  const [loadingStep, setLoadingStep] = useState(null);
  const [error, setError] = useState(null);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [highlightedSourceIndex, setHighlightedSourceIndex] = useState(null);

  const abortControllerRef = useRef(null);
  const highlightTimerRef = useRef(null);

  useEffect(() => {
    let active = true;

    async function loadInitialHistory() {
      try {
        const { items, isDemo } = await fetchHistory();
        if (!active) return;
        setSessions(items);
        setIsDemoMode(isDemo);
      } catch (err) {
        if (!active) return;
        setError(err.message || 'Failed to load history');
      } finally {
        if (active) setIsLoadingList(false);
      }
    }

    loadInitialHistory();

    return () => {
      active = false;
      abortControllerRef.current?.abort();
      if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
    };
  }, []);

  async function refreshHistory() {
    try {
      const { items, isDemo } = await fetchHistory();
      setSessions(items);
      setIsDemoMode(isDemo);
    } catch {
      // Preserve existing list if refresh fails silently
    }
  }

  async function runQuery(targetQuery) {
    const trimmed = targetQuery.trim();
    if (!trimmed || isLoadingResearch) return;

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setError(null);
    setActiveSession(null);
    setStreamingSession({
      query: trimmed,
      reportMarkdown: '',
      sources: [],
      searchDepth,
    });
    setIsLoadingResearch(true);
    setLoadingStep({ step: 'searching', message: 'Searching web sources...' });
    setHighlightedSourceIndex(null);

    try {
      await streamResearch({
        query: trimmed,
        searchDepth,
        signal: controller.signal,
        onStatus: (statusPayload) => {
          setLoadingStep(statusPayload);
        },
        onSources: ({ sources = [] }) => {
          setStreamingSession((prev) => (prev ? { ...prev, sources } : prev));
        },
        onChunk: ({ text = '' }) => {
          if (!text) return;
          setStreamingSession((prev) =>
            prev
              ? { ...prev, reportMarkdown: `${prev.reportMarkdown}${text}` }
              : prev
          );
        },
        onResult: (savedDoc) => {
          setStreamingSession(null);
          setActiveSession(savedDoc);
          setIsDemoMode(Boolean(savedDoc.isDemo));
          setSessions((prev) => {
            const withoutDup = prev.filter((item) => item._id !== savedDoc._id);
            return [
              {
                _id: savedDoc._id,
                query: savedDoc.query,
                searchDepth: savedDoc.searchDepth,
                isPublicDemo: Boolean(savedDoc.isPublicDemo),
                createdAt: savedDoc.createdAt,
                durationMs: savedDoc.durationMs,
              },
              ...withoutDup,
            ];
          });
        },
      });
      await refreshHistory();
    } catch (err) {
      if (err.name === 'AbortError') {
        setLoadingStep(null);
        setStreamingSession(null);
        return;
      }
      setStreamingSession(null);
      setError(err.message || 'Unable to complete research request.');
    } finally {
      setIsLoadingResearch(false);
      setLoadingStep(null);
      abortControllerRef.current = null;
    }
  }

  function handleCancel() {
    abortControllerRef.current?.abort();
    setIsLoadingResearch(false);
    setLoadingStep(null);
    setStreamingSession(null);
  }

  function handleNewResearch() {
    abortControllerRef.current?.abort();
    setIsLoadingResearch(false);
    setLoadingStep(null);
    setError(null);
    setStreamingSession(null);
    setActiveSession(null);
    setQuery('');
    setHighlightedSourceIndex(null);
    if (window.innerWidth < 1024) {
      setIsSidebarOpen(false);
    }
  }

  async function handleSelectSession(id) {
    if (isLoadingResearch) return;
    setError(null);
    setHighlightedSourceIndex(null);

    try {
      const fullDoc = await fetchResearchById(id);
      setActiveSession(fullDoc);
      setQuery(fullDoc.query || '');
      if (fullDoc.searchDepth) setSearchDepth(fullDoc.searchDepth);
      if (window.innerWidth < 1024) {
        setIsSidebarOpen(false);
      }
    } catch (err) {
      setError(err.message || 'Failed to load saved report');
    }
  }

  async function handleDeleteSession(id) {
    setError(null);
    try {
      await deleteResearchById(id);
      setSessions((prev) => prev.filter((item) => item._id !== id));
      if (activeSession?._id === id) {
        setActiveSession(null);
        setQuery('');
      }
    } catch (err) {
      setError(err.message || 'Failed to delete session');
    }
  }

  function handleCitationClick(indexNum) {
    setHighlightedSourceIndex(indexNum);
    const el = document.getElementById(`source-card-${indexNum}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
    highlightTimerRef.current = setTimeout(() => {
      setHighlightedSourceIndex(null);
    }, 2000);
  }

  function handleSelectStarter(promptText) {
    setQuery(promptText);
    runQuery(promptText);
  }

  function handleRefineQuery(targetQuery) {
    setQuery(targetQuery || '');
    requestAnimationFrame(() => {
      const input = document.getElementById('research-query-input');
      if (input) {
        input.scrollIntoView({ behavior: 'smooth', block: 'center' });
        input.focus();
        const len = input.value.length;
        input.setSelectionRange(len, len);
      }
    });
  }

  const displaySession = streamingSession || activeSession;
  const isStreamingReport = Boolean(streamingSession && isLoadingResearch);
  const isEmptyLanding = !displaySession && !isLoadingResearch;

  return (
    <div className="flex h-screen supports-[height:100dvh]:h-dvh w-full overflow-hidden bg-[#F8FAFC] print:block print:h-auto print:overflow-visible print:bg-white">
      <div data-no-print="true" className="contents">
        <Sidebar
          sessions={sessions}
          activeId={activeSession?._id}
          isOpen={isSidebarOpen}
          isDemoMode={isDemoMode}
          isLoadingList={isLoadingList}
          onClose={() => setIsSidebarOpen(false)}
          onNewResearch={handleNewResearch}
          onSelectSession={handleSelectSession}
          onDeleteSession={handleDeleteSession}
        />
      </div>

      <div className="flex flex-1 flex-col min-w-0 overflow-hidden print:block print:overflow-visible">
        {/* Glassmorphic Top Header */}
        <header
          data-no-print="true"
          className="flex h-14 shrink-0 items-center justify-between border-b border-slate-200/80 bg-white/85 px-4 backdrop-blur-md sm:px-6"
        >
          <div className="flex items-center gap-3 min-w-0">
            {!isSidebarOpen && (
              <button
                type="button"
                onClick={() => setIsSidebarOpen(true)}
                aria-label="Open sidebar"
                className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 shadow-2xs hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
              >
                <PanelLeftOpen className="h-4 w-4" />
              </button>
            )}
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white lg:hidden">
                <BookOpen className="h-3.5 w-3.5" />
              </div>
              <div className="min-w-0">
                <p className="block text-[11px] font-bold uppercase tracking-[0.12em] text-blue-700">
                  CiteNote Portal
                </p>
                <span className="block truncate text-[13px] font-semibold text-slate-900 sm:text-sm">
                  {displaySession ? displaySession.query : 'New Research'}
                </span>
              </div>
            </div>
          </div>

          {isDemoMode ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/80 bg-amber-50 px-2.5 py-1 text-[11px] font-medium text-amber-900 sm:px-3 sm:text-xs">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
              <span className="sm:hidden">Preview</span>
              <span className="hidden sm:inline">UI Preview Mode</span>
            </span>
          ) : (
            <div className="flex shrink-0 items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 font-medium text-slate-600 sm:px-3">
                <FileText className="h-3.5 w-3.5 text-slate-400" />
                <span>{sessions.length}</span>
                <span className="hidden sm:inline">
                  Saved {sessions.length === 1 ? 'Report' : 'Reports'}
                </span>
              </span>
            </div>
          )}
        </header>

        {/* Main Workspace Canvas */}
        <main className="custom-scrollbar flex flex-1 flex-col overflow-x-hidden overflow-y-auto print:block print:overflow-visible print:p-0">
          <div className="flex-1 px-3 pt-3.5 pb-4 sm:px-6 sm:pt-5 sm:pb-4 print:p-0">
            <div
              className={`mx-auto w-full space-y-4 sm:space-y-5 print:max-w-none ${
                isEmptyLanding
                  ? 'flex min-h-full max-w-3xl flex-col justify-center pb-1'
                  : 'max-w-[1180px]'
              }`}
            >
            {isEmptyLanding && (
              <div className="space-y-2.5 text-center">
                <h2 className="font-serif text-3xl font-semibold tracking-tight text-slate-900 sm:text-[42px] leading-tight">
                  What would you like to research?
                </h2>
                <p className="mx-auto max-w-xl text-[15px] leading-relaxed text-slate-500 sm:text-base">
                  Search live web sources, synthesize cited Markdown reports, and manage your research library.
                </p>
              </div>
            )}

            <div data-no-print="true">
              <SearchBar
                query={query}
                onQueryChange={setQuery}
                searchDepth={searchDepth}
                onSearchDepthChange={setSearchDepth}
                isLoading={isLoadingResearch}
                loadingStep={loadingStep}
                hasActiveReport={Boolean(displaySession)}
                onSubmit={() => runQuery(query)}
                onCancel={handleCancel}
                onSelectStarter={handleSelectStarter}
              />
            </div>

            {error && (
              <div className="flex flex-col gap-3 rounded-2xl border border-rose-200 bg-rose-50/90 px-4 py-3.5 text-sm text-rose-900 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                  <span>{error}</span>
                </div>
                {query.trim() && !isLoadingResearch && (
                  <button
                    type="button"
                    onClick={() => runQuery(query)}
                    className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100/60 transition-colors cursor-pointer sm:self-auto"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Retry
                  </button>
                )}
              </div>
            )}

            {/* Shimmer Skeleton While Waiting for First Report Token */}
            {isLoadingResearch && !displaySession?.reportMarkdown && (
              <div className="space-y-4 rounded-2xl border border-stone-200/80 bg-white p-6 shadow-2xs sm:p-8">
                <div className="h-7 w-2/3 animate-pulse rounded-lg bg-stone-200/80" />
                <div className="flex gap-2">
                  <div className="h-5 w-24 animate-pulse rounded-full bg-stone-100" />
                  <div className="h-5 w-20 animate-pulse rounded-full bg-stone-100" />
                </div>
                <div className="space-y-2.5 pt-4">
                  <div className="h-4 w-full animate-pulse rounded bg-stone-100" />
                  <div className="h-4 w-11/12 animate-pulse rounded bg-stone-100" />
                  <div className="h-4 w-4/5 animate-pulse rounded bg-stone-100" />
                </div>
              </div>
            )}

            {displaySession &&
              (displaySession.reportMarkdown ||
                displaySession.sources?.length > 0) && (
                <div className="grid gap-5 pb-10 xl:grid-cols-[minmax(0,1fr)_310px] 2xl:grid-cols-[minmax(0,1fr)_340px] xl:items-start print:block print:space-y-6">
                  <div className="min-w-0">
                    {displaySession.reportMarkdown && (
                      <ReportViewer
                        session={displaySession}
                        isStreaming={isStreamingReport}
                        onCitationClick={handleCitationClick}
                        onRefine={handleRefineQuery}
                      />
                    )}
                  </div>
                  {displaySession.sources?.length > 0 && (
                    <aside className="xl:sticky xl:top-0 print:static">
                      <SourceCards
                        sources={displaySession.sources}
                        highlightedIndex={highlightedSourceIndex}
                      />
                    </aside>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Full-Width Moderate Portal Footer */}
          <footer
            data-no-print="true"
            className="mt-auto w-full shrink-0 border-t border-slate-200/90 bg-white/90 px-4 py-4 text-center text-xs text-slate-500 backdrop-blur-sm sm:px-6 sm:text-left sm:text-[13px]"
          >
            <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-2.5 sm:gap-2">
              <div className="flex flex-col items-center gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start sm:gap-2.5">
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                    <BookOpen className="h-4 w-4 text-blue-600" />
                    CiteNote
                  </span>
                  <span className="text-slate-300">•</span>
                  <span className="text-slate-600">
                    AI Research Portal
                  </span>
                  <a
                    href="https://github.com/anweshaaroy/CiteNote"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium text-slate-700 hover:border-blue-300 hover:text-blue-600 transition-colors sm:hidden"
                  >
                    GitHub
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>

                <div className="hidden flex-wrap items-center gap-x-3.5 gap-y-1 text-[13px] text-slate-500 sm:flex">
                  <span>Tavily Web Search</span>
                  <span className="text-slate-300">·</span>
                  <span>Gemini 3.5</span>
                  <span className="text-slate-300">·</span>
                  <span>MongoDB Atlas</span>
                  <span className="text-slate-300">·</span>
                  <a
                    href="https://github.com/anweshaaroy/CiteNote"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-slate-700 hover:text-blue-600 transition-colors"
                  >
                    GitHub
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>

              <div className="flex flex-col items-center gap-1 border-t border-slate-100 pt-2 text-[11.5px] text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:text-xs">
                <p className="max-w-md sm:max-w-none">
                  Synthesized from live web sources — verify critical claims against primary citations.
                </p>
                <p className="shrink-0 font-medium text-slate-500">
                  © {new Date().getFullYear()} CiteNote · Built by Anwesha Roy
                </p>
              </div>
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
}

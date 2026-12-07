import { useEffect, useRef } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  Compass,
  Globe,
  Loader2,
  Sparkles,
  Square,
  Zap,
} from 'lucide-react';

const STARTER_PROMPTS = [
  {
    category: 'EV & Energy',
    prompt: 'Impact of solid-state batteries on EV range and charging speed in 2026',
  },
  {
    category: 'Cloud & Edge',
    prompt: 'How WebAssembly and WASI are changing edge serverless architectures',
  },
  {
    category: 'AI Systems',
    prompt: 'RAG vs Long-Context LLMs for enterprise document intelligence',
  },
  {
    category: 'Biotech',
    prompt: 'Recent breakthroughs in CRISPR base editing clinical trials',
  },
];

export default function SearchBar({
  query,
  onQueryChange,
  searchDepth,
  onSearchDepthChange,
  isLoading,
  loadingStep,
  hasActiveReport,
  onSubmit,
  onCancel,
  onSelectStarter,
}) {
  const textareaRef = useRef(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  }, [query]);

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!isLoading && query.trim()) {
        onSubmit();
      }
    }
  }

  function handleFormSubmit(e) {
    e.preventDefault();
    if (!isLoading && query.trim()) {
      onSubmit();
    }
  }

  const isSynthesizing = loadingStep?.step === 'synthesizing';
  const showEmptySuggestions = !hasActiveReport && !isLoading;

  return (
    <div className="w-full space-y-5">
      {/* Focused Research Query Composer */}
      <form
        onSubmit={handleFormSubmit}
        className={`group relative rounded-2xl border border-slate-200/90 bg-white shadow-[0_4px_20px_rgba(15,23,42,0.04)] transition-all focus-within:border-blue-500/70 focus-within:shadow-[0_10px_28px_rgba(37,99,235,0.08)] focus-within:ring-4 focus-within:ring-blue-500/10 ${
          showEmptySuggestions ? 'p-4 sm:p-5' : 'px-4 py-3'
        }`}
      >
        {showEmptySuggestions && (
          <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">
            <span>Research Query</span>
            <span className="font-mono text-[11px] font-normal tracking-normal text-slate-400">
              {query.length}/2000
            </span>
          </div>
        )}

        <textarea
          id="research-query-input"
          ref={textareaRef}
          rows={showEmptySuggestions ? 3 : 2}
          maxLength={2000}
          value={query}
          disabled={isLoading}
          onChange={(e) => onQueryChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask a research question or enter a topic to investigate..."
          className="w-full resize-none bg-transparent py-1 text-base leading-relaxed text-slate-900 placeholder:text-slate-400 focus:outline-none disabled:cursor-not-allowed disabled:opacity-65"
        />

        <div
          className={`flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-100 ${
            showEmptySuggestions ? 'mt-3 pt-3' : 'mt-2 pt-2.5'
          }`}
        >
          {/* Search Depth Segmented Control */}
          <div className="flex items-center gap-2.5">
            <div className="inline-flex items-center rounded-xl bg-slate-100 p-1 text-[13px]">
              <button
                type="button"
                disabled={isLoading}
                onClick={() => onSearchDepthChange('basic')}
                title="Fast synthesis using ~5 web sources"
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium transition-all cursor-pointer disabled:cursor-not-allowed ${
                  searchDepth === 'basic'
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Zap className="h-3.5 w-3.5 text-amber-500" />
                Quick
              </button>
              <button
                type="button"
                disabled={isLoading}
                onClick={() => onSearchDepthChange('advanced')}
                title="Comprehensive synthesis using 8–10 web sources"
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium transition-all cursor-pointer disabled:cursor-not-allowed ${
                  searchDepth === 'advanced'
                    ? 'bg-white text-blue-700 shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Compass className="h-3.5 w-3.5 text-blue-600" />
                Deep
              </button>
            </div>
            <span className="hidden text-xs text-slate-400 sm:inline whitespace-nowrap">
              {searchDepth === 'advanced' ? '8–10 sources' : '4–5 sources'}
            </span>
          </div>

          {/* Submit / Stop Controls */}
          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-slate-400 md:inline whitespace-nowrap">
              <kbd className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[11px] text-slate-500">
                Enter
              </kbd>{' '}
              to submit
            </span>

            {isLoading ? (
              <button
                type="button"
                onClick={onCancel}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-[13px] font-semibold text-rose-700 hover:bg-rose-100 transition-colors cursor-pointer"
              >
                <Square className="h-3 w-3 fill-current" />
                Stop
              </button>
            ) : (
              <button
                type="submit"
                disabled={!query.trim()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-[13px] font-semibold text-white shadow-xs hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none transition-colors cursor-pointer"
              >
                Research
                <ArrowUpRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </form>

      {/* Live 2-Stage SSE Pipeline Stepper (Shown Only While Active) */}
      {isLoading && (
        <div className="rounded-2xl border border-blue-200/80 bg-blue-50/50 px-4 py-3.5 shadow-2xs">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-600/10 text-blue-600">
                <Loader2 className="h-4 w-4 animate-spin" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-900">
                  {loadingStep?.message || 'Searching web sources...'}
                </p>
                <p className="text-[11px] text-slate-500">
                  Retrieving sources and synthesizing cited report
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-[11px]">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 border ${
                  isSynthesizing
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700 font-medium'
                    : 'border-blue-200 bg-white text-blue-700 font-semibold shadow-2xs'
                }`}
              >
                {isSynthesizing ? (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                ) : (
                  <Globe className="h-3.5 w-3.5 animate-pulse" />
                )}
                1. Web Search
              </span>

              <span className="text-slate-300">→</span>

              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 border ${
                  isSynthesizing
                    ? 'border-blue-200 bg-white text-blue-700 font-semibold shadow-2xs'
                    : 'border-slate-200 bg-slate-50 text-slate-400'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                2. Gemini Synthesis
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Clean Suggested Queries Grid (Empty Portal State Only) */}
      {showEmptySuggestions && (
        <div className="space-y-2.5 pt-1">
          <p className="px-0.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
            Suggested Queries
          </p>

          <div className="grid gap-2.5 sm:grid-cols-2">
            {STARTER_PROMPTS.map((item) => (
              <button
                key={item.prompt}
                type="button"
                onClick={() => onSelectStarter(item.prompt)}
                className="group flex flex-col justify-between gap-1.5 rounded-xl border border-slate-200/90 bg-white px-4 py-3 text-left shadow-2xs hover:border-blue-400/70 hover:bg-blue-50/20 transition-all cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-teal-700">
                    {item.category}
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-slate-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-blue-600 transition-transform" />
                </div>
                <p className="line-clamp-2 text-[13px] font-medium leading-relaxed text-slate-700 group-hover:text-slate-950">
                  {item.prompt}
                </p>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

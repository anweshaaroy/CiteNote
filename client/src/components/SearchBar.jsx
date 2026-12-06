import { useEffect, useRef } from 'react';
import {
  ArrowRight,
  ArrowUp,
  BatteryCharging,
  CheckCircle2,
  Compass,
  Cpu,
  Dna,
  Globe,
  Layers,
  Loader2,
  Sparkles,
  Square,
  Zap,
} from 'lucide-react';

const STARTER_PROMPTS = [
  {
    category: 'EV & Energy',
    icon: BatteryCharging,
    accent: 'text-emerald-600 bg-emerald-50 border-emerald-200/70',
    prompt: 'Impact of solid-state batteries on EV range and charging speed in 2026',
  },
  {
    category: 'Cloud & Edge',
    icon: Cpu,
    accent: 'text-sky-600 bg-sky-50 border-sky-200/70',
    prompt: 'How WebAssembly and WASI are changing edge serverless architectures',
  },
  {
    category: 'AI Systems',
    icon: Layers,
    accent: 'text-indigo-600 bg-indigo-50 border-indigo-200/70',
    prompt: 'RAG vs Long-Context LLMs for enterprise document intelligence',
  },
  {
    category: 'Biotech',
    icon: Dna,
    accent: 'text-violet-600 bg-violet-50 border-violet-200/70',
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

  return (
    <div className="w-full space-y-5">
      {/* Search Composer */}
      <form
        onSubmit={handleFormSubmit}
        className="group relative rounded-2xl border border-stone-200/90 bg-white p-4 shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all focus-within:border-indigo-400 focus-within:shadow-[0_12px_36px_rgba(79,70,229,0.09)] focus-within:ring-4 focus-within:ring-indigo-500/10"
      >
        <textarea
          id="research-query-input"
          ref={textareaRef}
          rows={2}
          value={query}
          disabled={isLoading}
          onChange={(e) => onQueryChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask any complex research question or enter a topic to investigate..."
          className="w-full resize-none bg-transparent px-1 py-1 text-[15px] leading-relaxed text-slate-900 placeholder:text-slate-400 focus:outline-none disabled:cursor-not-allowed disabled:opacity-65"
        />

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5 border-t border-stone-100 pt-3">
          {/* Search Depth Segmented Control */}
          <div className="flex items-center gap-2">
            <div className="inline-flex items-center rounded-xl bg-stone-100/90 p-1 text-xs">
              <button
                type="button"
                disabled={isLoading}
                onClick={() => onSearchDepthChange('basic')}
                title="Fast synthesis using ~5 web sources"
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium transition-all cursor-pointer disabled:cursor-not-allowed ${
                  searchDepth === 'basic'
                    ? 'bg-white text-slate-900 shadow-xs'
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
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Compass className="h-3.5 w-3.5 text-indigo-600" />
                Deep
              </button>
            </div>
            <span className="hidden text-[11px] text-slate-400 md:inline">
              {searchDepth === 'advanced' ? '8–10 deep sources' : '4–5 quick sources'}
            </span>
          </div>

          {/* Submit / Stop Controls */}
          <div className="flex items-center gap-2.5">
            <span className="hidden text-[11px] text-slate-400 sm:inline">
              <kbd className="rounded border border-stone-200 bg-stone-50 px-1.5 py-0.5 font-mono text-[10px] text-slate-500">
                Enter
              </kbd>{' '}
              to run ·{' '}
              <kbd className="rounded border border-stone-200 bg-stone-50 px-1.5 py-0.5 font-mono text-[10px] text-slate-500">
                Shift+Enter
              </kbd>{' '}
              newline
            </span>

            {isLoading ? (
              <button
                type="button"
                onClick={onCancel}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition-colors cursor-pointer"
              >
                <Square className="h-3 w-3 fill-current" />
                Stop
              </button>
            ) : (
              <button
                type="submit"
                disabled={!query.trim()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-600 disabled:cursor-not-allowed disabled:bg-stone-200 disabled:text-slate-400 disabled:shadow-none transition-colors cursor-pointer"
              >
                Research
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </form>

      {/* Live 3-Stage SSE Pipeline Stepper */}
      {isLoading && (
        <div className="rounded-2xl border border-indigo-200/70 bg-gradient-to-r from-indigo-50/80 via-white to-violet-50/70 px-4 py-3.5 shadow-xs">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-600/10 text-indigo-600">
                <Loader2 className="h-4 w-4 animate-spin" />
              </div>
              <div>
                <p className="text-xs font-semibold text-indigo-950">
                  {loadingStep?.message || 'Searching web sources...'}
                </p>
                <p className="text-[11px] text-slate-500">
                  Real-time SSE pipeline active
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-[11px]">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 border ${
                  isSynthesizing
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700 font-medium'
                    : 'border-indigo-200 bg-white text-indigo-700 font-semibold shadow-2xs'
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
                    ? 'border-indigo-200 bg-white text-indigo-700 font-semibold shadow-2xs'
                    : 'border-stone-200 bg-stone-50 text-slate-400'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                2. Gemini Synthesis
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Categorized Curated Starter Prompt Cards */}
      {!hasActiveReport && !isLoading && (
        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Explore Starter Topics
            </p>
            <span className="text-[11px] text-slate-400">
              Click any topic to run live synthesis
            </span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {STARTER_PROMPTS.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.prompt}
                  type="button"
                  onClick={() => onSelectStarter(item.prompt)}
                  className="group flex flex-col justify-between gap-2.5 rounded-2xl border border-stone-200/90 bg-white p-4 text-left shadow-2xs hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md transition-all cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-0.5 text-[11px] font-semibold ${item.accent}`}
                    >
                      <Icon className="h-3 w-3" />
                      {item.category}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-slate-300 group-hover:translate-x-0.5 group-hover:text-indigo-600 transition-all" />
                  </div>
                  <p className="line-clamp-2 text-xs font-medium leading-relaxed text-slate-700 group-hover:text-slate-950">
                    {item.prompt}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

import { ExternalLink, Link2 } from 'lucide-react';

const BADGE_COLORS = [
  'bg-indigo-100 text-indigo-700',
  'bg-violet-100 text-violet-700',
  'bg-sky-100 text-sky-700',
  'bg-emerald-100 text-emerald-700',
  'bg-amber-100 text-amber-700',
  'bg-rose-100 text-rose-700',
];

function getHostname(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return 'source';
  }
}

function getSafeHref(url) {
  return /^https?:\/\//i.test(url || '') ? url : '#';
}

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

export default function SourceCards({ sources = [], highlightedIndex = null }) {
  if (!sources.length) return null;

  return (
    <section id="sources-section" className="scroll-mt-6 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-[13px] font-semibold uppercase tracking-wider text-slate-700">
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
            <Link2 className="h-3.5 w-3.5" />
          </span>
          Sources ({sources.length})
        </h3>
        <span className="text-xs text-slate-400 print:hidden">
          Click to open
        </span>
      </div>

      <div className="custom-scrollbar grid gap-3 p-1 sm:grid-cols-2 xl:max-h-[calc(100vh-11rem)] xl:grid-cols-1 xl:overflow-y-auto xl:px-1.5 xl:py-1.5 print:max-h-none print:grid-cols-2 print:overflow-visible print:p-0">
        {sources.map((source) => {
          const isHighlighted = highlightedIndex === source.index;
          const safeHref = getSafeHref(source.url);
          const domain = getHostname(source.url);
          const initial = domain.charAt(0).toUpperCase() || 'S';
          const badgeColor = BADGE_COLORS[(source.index - 1) % BADGE_COLORS.length];
          const matchPercent =
            typeof source.score === 'number' && source.score > 0
              ? `${Math.round(source.score * 100)}% match`
              : null;
          const displaySnippet = cleanSnippet(source.snippet);

          return (
            <a
              key={`${source.index}-${source.url}`}
              id={`source-card-${source.index}`}
              href={safeHref}
              target="_blank"
              rel="noopener noreferrer"
              className={`group flex flex-col justify-between rounded-2xl border bg-white p-4 transition-all hover:-translate-y-0.5 hover:border-blue-400/70 hover:shadow-md print:break-inside-avoid print:rounded-xl print:shadow-none ${
                isHighlighted
                  ? 'source-card-highlight border-blue-600 ring-2 ring-blue-500/20'
                  : 'border-slate-200/90 shadow-2xs'
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-[#0F172A] px-1.5 text-[11px] font-semibold text-white">
                      {source.index}
                    </span>
                    <span
                      className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[10px] font-bold ${badgeColor}`}
                    >
                      {initial}
                    </span>
                    <span className="truncate text-xs font-medium text-slate-500">
                      {domain}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {matchPercent && (
                      <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                        {matchPercent}
                      </span>
                    )}
                    <ExternalLink className="h-3.5 w-3.5 text-slate-300 group-hover:text-blue-600 transition-colors" />
                  </div>
                </div>

                <h4 className="line-clamp-2 text-[14.5px] font-semibold leading-snug text-slate-900 group-hover:text-blue-700 transition-colors">
                  {source.title}
                </h4>

                {displaySnippet && (
                  <p className="line-clamp-3 text-[13px] leading-relaxed text-slate-600 print:line-clamp-none">
                    {displaySnippet}
                  </p>
                )}

                <p className="hidden break-all text-[10px] text-blue-700 print:block">
                  {safeHref}
                </p>
              </div>
            </a>
          );
        })}
      </div>
    </section>
  );
}

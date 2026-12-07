import { useMemo, useState } from 'react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  Check,
  Clock,
  Copy,
  Download,
  ExternalLink,
  FileDown,
  FileText,
  Globe,
  ListTree,
  Pencil,
  Printer,
} from 'lucide-react';

/**
 * Normalize bare [1] or [1, 2] citation markers into internal #source-n links
 * outside fenced/inline code blocks and only for valid 1..sourceCount indices.
 */
function linkifyCitations(markdown, sourceCount) {
  if (!markdown || sourceCount <= 0) return markdown || '';

  const segments = markdown.split(/(```[\s\S]*?```|`[^`\n]+`)/g);
  return segments
    .map((segment, idx) => {
      if (idx % 2 === 1) return segment;

      return segment
        .replace(/\[(\d+(?:\s*,\s*\d+)*)\](?!\()/g, (match, nums) => {
          const parts = nums.split(',').map((n) => Number(n.trim()));
          if (parts.some((n) => !Number.isInteger(n) || n < 1 || n > sourceCount)) {
            return match;
          }
          return parts.map((n) => `[${n}](#source-${n})`).join(' ');
        })
        .replace(/(\[\d+\]\(#source-\d+\))\s+([,.;:!?])/g, '$1$2');
    })
    .join('');
}

function slugifyId(text) {
  return (text || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function extractSections(markdown) {
  if (!markdown) return [];
  const sections = [];
  const lines = markdown.split(/\r?\n/);
  let inCode = false;

  for (const line of lines) {
    if (line.trim().startsWith('```')) {
      inCode = !inCode;
      continue;
    }
    if (inCode) continue;
    const match = /^##\s+(.+)$/.exec(line.trim());
    if (match) {
      const title = match[1].trim();
      sections.push({ title, id: `section-${slugifyId(title)}` });
    }
  }
  return sections;
}

function getPlainText(node) {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(getPlainText).join('');
  if (node?.props?.children) return getPlainText(node.props.children);
  return '';
}

function slugifyFilename(text, ext = 'md') {
  const slug = slugifyId(text).slice(0, 60);
  return `${slug || 'research-report'}.${ext}`;
}

function buildExportMarkdown(session) {
  const base = (session.reportMarkdown || '').trim();
  const sources = session.sources || [];
  if (!sources.length) return `# ${session.query}\n\n${base}\n`;

  const hasReferences = /^##\s+(references|sources)\b/im.test(base);
  if (hasReferences) return `# ${session.query}\n\n${base}\n`;

  const refs = sources
    .map((s) => `${s.index}. [${s.title}](${s.url})`)
    .join('\n');

  return `# ${session.query}\n\n${base}\n\n## References\n\n${refs}\n`;
}

export default function ReportViewer({
  session,
  isStreaming = false,
  onCitationClick,
  onRefine,
}) {
  const [copied, setCopied] = useState(false);
  const [exportingDocx, setExportingDocx] = useState(false);
  const [exportedType, setExportedType] = useState(null);

  const sources = useMemo(() => session?.sources || [], [session]);
  const preparedMarkdown = useMemo(
    () => linkifyCitations(session?.reportMarkdown, sources.length),
    [session?.reportMarkdown, sources.length]
  );
  const sections = useMemo(
    () => (isStreaming ? [] : extractSections(session?.reportMarkdown)),
    [session?.reportMarkdown, isStreaming]
  );

  if (!session) return null;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(buildExportMarkdown(session));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  }

  function handleExport() {
    const content = buildExportMarkdown(session);
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = slugifyFilename(session.query, 'md');
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setExportedType('md');
    setTimeout(() => setExportedType((prev) => (prev === 'md' ? null : prev)), 2000);
  }

  async function handleExportDocx() {
    if (exportingDocx) return;
    setExportingDocx(true);
    try {
      const { downloadResearchDocx } = await import('../utils/exportDocx');
      await downloadResearchDocx(session, slugifyFilename(session.query, 'docx'));
      setExportedType('docx');
      setTimeout(() => setExportedType((prev) => (prev === 'docx' ? null : prev)), 2000);
    } finally {
      setExportingDocx(false);
    }
  }

  function scrollToSection(id) {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  const formattedDate = session.createdAt
    ? new Date(session.createdAt).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : '';

  const durationSeconds = session.durationMs
    ? `${(session.durationMs / 1000).toFixed(1)}s`
    : null;

  const wordCount = (session.reportMarkdown || '').trim().split(/\s+/).filter(Boolean).length;
  const readMinutes = Math.max(1, Math.round(wordCount / 220));

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_6px_28px_rgba(15,23,42,0.03)] print:overflow-visible print:rounded-none print:border-0 print:shadow-none">
      {/* Subtle Top Editorial Accent Strip */}
      <div className="h-1 w-full bg-gradient-to-r from-blue-600 via-sky-500 to-teal-500 print:hidden" />

      {/* Report Header & Export Toolbar */}
      <div className="border-b border-slate-100 px-4 py-4 sm:px-7 sm:py-6">
        <div className="space-y-3">
          <h2 className="font-serif text-[22px] font-semibold tracking-tight text-slate-900 sm:text-[28px] leading-snug">
            {session.query}
          </h2>

          <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
            {/* Metadata Pill Strip */}
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-600 sm:gap-2 sm:text-xs">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 font-medium">
                <Globe className="h-3.5 w-3.5 text-blue-600" />
                {sources.length} sources
              </span>

              {durationSeconds && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5">
                  <Clock className="h-3.5 w-3.5 text-slate-400" />
                  {durationSeconds}
                </span>
              )}

              {session.searchDepth && (
                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 font-medium ${
                    session.searchDepth === 'advanced'
                      ? 'border border-blue-200 bg-blue-50 text-blue-700'
                      : 'border border-slate-200 bg-slate-50 text-slate-600'
                  }`}
                >
                  {session.searchDepth === 'advanced' ? 'Deep Search' : 'Quick Search'}
                </span>
              )}

              {formattedDate && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5">
                  <FileText className="h-3.5 w-3.5 text-slate-400" />
                  {formattedDate}
                </span>
              )}

              {wordCount > 0 && !isStreaming && (
                <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-slate-500">
                  ~{readMinutes} min read
                </span>
              )}

              {sources.length > 0 && (
                <button
                  type="button"
                  onClick={() => scrollToSection('sources-section')}
                  className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 font-medium text-blue-700 hover:bg-blue-100 transition-colors cursor-pointer xl:hidden"
                >
                  Jump to Sources ↓
                </button>
              )}

              {isStreaming && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 font-semibold text-blue-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-blue-600 animate-pulse" />
                  Streaming live...
                </span>
              )}
            </div>

            {/* Export & Refine Actions */}
            <div
              data-no-print="true"
              className="flex w-full flex-wrap items-center gap-2 sm:w-auto"
            >
              {onRefine && (
                <button
                  type="button"
                  disabled={isStreaming}
                  onClick={() => onRefine(session.query)}
                  title="Edit and re-run this research query"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 shadow-2xs hover:bg-slate-50 hover:border-slate-300 disabled:cursor-not-allowed disabled:opacity-50 transition-all cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5 text-slate-500" />
                  Refine
                </button>
              )}

              <button
                type="button"
                disabled={isStreaming}
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 shadow-2xs hover:bg-slate-50 hover:border-slate-300 disabled:cursor-not-allowed disabled:opacity-50 transition-all cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-slate-500" />
                    Copy
                  </>
                )}
              </button>

              <div className="inline-flex items-center overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
                <button
                  type="button"
                  disabled={isStreaming}
                  onClick={() => window.print()}
                  title="Print or Save as PDF"
                  className="inline-flex items-center gap-1.5 border-r border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 transition-colors cursor-pointer"
                >
                  <Printer className="h-3.5 w-3.5 text-slate-500" />
                  PDF
                </button>

                <button
                  type="button"
                  disabled={isStreaming || exportingDocx}
                  onClick={handleExportDocx}
                  title="Download as Word document (.docx)"
                  className="inline-flex items-center gap-1.5 border-r border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 transition-colors cursor-pointer"
                >
                  {exportedType === 'docx' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      Saved!
                    </>
                  ) : (
                    <>
                      <FileDown className="h-3.5 w-3.5 text-blue-600" />
                      {exportingDocx ? 'Exporting...' : '.docx'}
                    </>
                  )}
                </button>

                <button
                  type="button"
                  disabled={isStreaming}
                  onClick={handleExport}
                  title="Download as Markdown (.md)"
                  className="inline-flex items-center gap-1.5 bg-[#0F172A] px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-50 transition-colors cursor-pointer"
                >
                  {exportedType === 'md' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      Saved!
                    </>
                  ) : (
                    <>
                      <Download className="h-3.5 w-3.5" />
                      .md
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Section Jump Pills */}
        {sections.length > 1 && (
          <div
            data-no-print="true"
            className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-3.5"
          >
            <span className="mr-1 inline-flex items-center gap-1 text-[11px] font-medium text-slate-400">
              <ListTree className="h-3.5 w-3.5" />
              Sections:
            </span>
            {sections.map((sec) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => scrollToSection(sec.id)}
                className="rounded-lg border border-slate-200 bg-slate-50/90 px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:border-blue-300 hover:bg-blue-50/70 hover:text-blue-700 transition-colors cursor-pointer"
              >
                {sec.title}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Rendered GFM Markdown Prose */}
      <div className="px-4 py-5 sm:px-7 sm:py-7">
        <article className="prose prose-slate max-w-none prose-headings:scroll-mt-20 prose-headings:font-semibold prose-headings:tracking-tight prose-h2:mt-8 prose-h2:mb-3 prose-h2:border-b prose-h2:border-slate-100 prose-h2:pb-2 prose-h2:text-[19px] prose-h3:text-base prose-h3:text-slate-800 prose-p:leading-[1.75] prose-p:text-slate-700 prose-li:leading-[1.7] prose-li:text-slate-700 prose-strong:text-slate-900 prose-blockquote:rounded-r-xl prose-blockquote:border-l-blue-600 prose-blockquote:bg-blue-50/40 prose-blockquote:py-1 prose-blockquote:pr-4 prose-th:bg-slate-50 prose-th:px-3.5 prose-th:py-2.5 prose-th:text-slate-800 prose-td:border-t prose-td:border-slate-100 prose-td:px-3.5 prose-td:py-2.5 prose-code:rounded-md prose-code:bg-slate-100 prose-code:px-1.5 prose-code:py-0.5 prose-code:font-mono prose-code:text-[13px] prose-code:font-normal prose-code:text-blue-950 prose-code:before:content-none prose-code:after:content-none">
          <Markdown
            remarkPlugins={[remarkGfm]}
            components={{
              table: ({ children, ...props }) => (
                <div className="my-5 w-full overflow-x-auto rounded-xl border border-slate-200 print:overflow-visible">
                  <table className="m-0 w-full border-collapse text-sm" {...props}>
                    {children}
                  </table>
                </div>
              ),
              h2: ({ children, ...props }) => {
                const id = `section-${slugifyId(getPlainText(children))}`;
                return (
                  <h2 id={id} {...props}>
                    {children}
                  </h2>
                );
              },
              a: ({ href = '', children, ...props }) => {
                if (href.startsWith('#source-')) {
                  const indexNum = Number(href.replace('#source-', ''));
                  const matchedSource = sources.find((s) => s.index === indexNum);
                  return (
                    <span className="group/cite relative inline-block">
                      <button
                        type="button"
                        onClick={() => onCitationClick?.(indexNum)}
                        className="ml-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-50 px-1.5 align-super text-[11px] font-semibold text-blue-700 ring-1 ring-inset ring-blue-600/20 hover:bg-blue-600 hover:text-white transition-colors cursor-pointer"
                      >
                        {children}
                      </button>
                      {matchedSource && (
                        <span className="pointer-events-none invisible absolute bottom-full left-1/2 z-20 mb-2 w-60 -translate-x-1/2 rounded-xl border border-slate-800 bg-[#0F172A] px-3 py-2 text-left text-[11px] leading-snug text-slate-100 opacity-0 shadow-lg transition-all group-hover/cite:visible group-hover/cite:opacity-100 print:hidden">
                          <span className="block font-semibold text-sky-400">
                            Source [{indexNum}]
                          </span>
                          <span className="mt-0.5 line-clamp-2 block text-slate-200">
                            {matchedSource.title}
                          </span>
                        </span>
                      )}
                    </span>
                  );
                }

                const isSafeExternal = /^https?:\/\//i.test(href);
                if (!isSafeExternal) {
                  return <span className="text-slate-700">{children}</span>;
                }

                return (
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-0.5 font-medium text-blue-600 underline decoration-blue-300 underline-offset-2 hover:text-blue-800"
                    {...props}
                  >
                    {children}
                    <ExternalLink className="h-3 w-3 inline shrink-0" />
                  </a>
                );
              },
            }}
          >
            {preparedMarkdown}
          </Markdown>
        </article>
        {isStreaming && (
          <span
            aria-label="Streaming response"
            className="mt-2 inline-block h-4 w-1.5 animate-pulse rounded-xs bg-blue-600 align-middle"
          />
        )}
      </div>
    </section>
  );
}

import { useMemo, useState } from 'react';
import {
  BookOpen,
  Clock,
  PanelLeftClose,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';

function formatRelativeTime(isoString) {
  if (!isoString) return '';
  const diffMs = Date.now() - new Date(isoString).getTime();
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(isoString).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

export default function Sidebar({
  sessions,
  activeId,
  isOpen,
  isDemoMode,
  isLoadingList,
  onClose,
  onNewResearch,
  onSelectSession,
  onDeleteSession,
}) {
  const [filterText, setFilterText] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  const filteredSessions = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    if (!q) return sessions;
    return sessions.filter((s) => s.query.toLowerCase().includes(q));
  }, [sessions, filterText]);

  async function handleDelete(e, id) {
    e.stopPropagation();
    setDeletingId(id);
    try {
      await onDeleteSession(id);
    } finally {
      setDeletingId(null);
    }
  }

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#0F172A] text-slate-200 border-r border-slate-800">
      {/* Brand Header */}
      <div className="flex items-center justify-between px-4 py-3.5 border-b border-slate-800/90">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white ring-1 ring-inset ring-white/15 shadow-xs">
            <BookOpen className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <h1 className="truncate font-serif text-[17px] font-semibold tracking-tight text-white">
              CiteNote
            </h1>
            <p className="truncate text-[10.5px] font-semibold uppercase tracking-wider text-sky-300">
              Research Portal
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Collapse sidebar"
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
        >
          <PanelLeftClose className="hidden h-4 w-4 lg:block" />
          <X className="h-4 w-4 lg:hidden" />
        </button>
      </div>

      {/* Primary Action + Quick Filter */}
      <div className="p-3.5 space-y-2.5">
        <button
          type="button"
          onClick={onNewResearch}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-3.5 py-2.5 text-sm font-medium text-white ring-1 ring-inset ring-blue-400/25 shadow-xs hover:bg-blue-500 active:scale-[0.99] transition-all cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          New Research
        </button>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            placeholder="Filter research library..."
            className="w-full rounded-lg border border-slate-800 bg-slate-900/90 py-1.5 pl-8 pr-7 text-[13px] text-slate-200 placeholder:text-slate-500 focus:border-blue-500/70 focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
          {filterText && (
            <button
              type="button"
              onClick={() => setFilterText('')}
              aria-label="Clear filter"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Session List */}
      <div className="custom-scrollbar flex-1 overflow-y-auto px-2.5 pb-3">
        <div className="flex items-center justify-between px-2 pb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">
          <span>Library</span>
          <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[11px] font-semibold text-slate-300">
            {filteredSessions.length}
          </span>
        </div>

        {isLoadingList ? (
          <div className="space-y-2 px-1.5 py-2">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-14 animate-pulse rounded-xl bg-slate-800/70"
              />
            ))}
          </div>
        ) : filteredSessions.length === 0 ? (
          <div className="mx-1.5 rounded-xl border border-dashed border-slate-800 bg-slate-900/40 px-3 py-8 text-center text-xs leading-relaxed text-slate-400">
            {sessions.length === 0
              ? 'No saved reports yet. Start a query to build your library.'
              : 'No matching sessions found.'}
          </div>
        ) : (
          <ul className="space-y-1">
            {filteredSessions.map((session) => {
              const isActive = session._id === activeId;
              const isDeleting = deletingId === session._id;

              return (
                <li key={session._id}>
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => onSelectSession(session._id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectSession(session._id);
                      }
                    }}
                    className={`group relative flex items-start justify-between gap-2 rounded-xl px-3 py-2.5 text-left transition-all cursor-pointer border ${
                      isActive
                        ? 'bg-slate-800/90 border-slate-700 border-l-[3px] border-l-sky-400 text-white shadow-2xs'
                        : 'border-transparent hover:bg-slate-800/50 hover:border-slate-800 text-slate-300'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-[13px] font-medium leading-snug">
                        {session.query}
                      </p>
                      <div className="mt-1.5 flex items-center gap-2 text-[11.5px] text-slate-400">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {formatRelativeTime(session.createdAt)}
                        </span>
                        {session.isPublicDemo && (
                          <span className="inline-flex items-center rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-semibold text-slate-300 ring-1 ring-inset ring-slate-700">
                            Sample
                          </span>
                        )}
                        {session.searchDepth === 'advanced' && (
                          <span className="inline-flex items-center rounded bg-sky-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-sky-300 ring-1 ring-inset ring-sky-400/25">
                            Deep
                          </span>
                        )}
                      </div>
                    </div>

                    {!session.isPublicDemo && (
                      <button
                        type="button"
                        disabled={isDeleting}
                        onClick={(e) => handleDelete(e, session._id)}
                        aria-label={`Delete "${session.query}"`}
                        title="Delete session"
                        className="mt-0.5 shrink-0 rounded-md p-1 text-slate-500 opacity-0 group-hover:opacity-100 focus:opacity-100 hover:bg-rose-500/15 hover:text-rose-400 transition-all disabled:opacity-40 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Footer Status */}
      <div className="border-t border-slate-800 bg-[#0B1120] px-4 py-3">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span className="inline-flex items-center gap-2 font-medium">
            <span
              className={`h-2 w-2 rounded-full ${
                isDemoMode
                  ? 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.5)]'
                  : 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.5)]'
              }`}
            />
            {isDemoMode ? 'Preview Mode' : 'MongoDB Live'}
          </span>
          <span className="inline-flex items-center gap-1 font-medium text-slate-300">
            <Sparkles className="h-3 w-3 text-sky-400" />
            Gemini 3.5
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside
        className={`hidden lg:block shrink-0 transition-all duration-200 overflow-hidden ${
          isOpen ? 'w-64 2xl:w-72' : 'w-0'
        }`}
      >
        <div className="h-full w-64 2xl:w-72">{sidebarContent}</div>
      </aside>

      {isOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-[2px]"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-76 max-w-[85vw] shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}

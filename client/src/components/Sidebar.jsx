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
    <div className="flex h-full flex-col bg-slate-950 text-slate-200 border-r border-slate-800/80">
      {/* Brand Header */}
      <div className="flex items-center justify-between px-4 py-4 border-b border-slate-800/80">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-sm shadow-indigo-500/30">
            <BookOpen className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-sm font-semibold tracking-tight text-white">
              CiteNote
            </h1>
            <p className="truncate text-[11px] text-slate-400">
              AI Research Notes
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Collapse sidebar"
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800/80 hover:text-white transition-colors cursor-pointer"
        >
          <PanelLeftClose className="hidden h-4 w-4 lg:block" />
          <X className="h-4 w-4 lg:hidden" />
        </button>
      </div>

      {/* Primary Action + Quick Filter */}
      <div className="p-3.5 space-y-3">
        <button
          type="button"
          onClick={onNewResearch}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-3.5 py-2.5 text-sm font-medium text-white shadow-sm shadow-indigo-950/50 hover:from-indigo-500 hover:to-violet-500 active:scale-[0.99] transition-all cursor-pointer"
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
            placeholder="Search saved sessions..."
            className="w-full rounded-lg border border-slate-800 bg-slate-900/90 py-1.5 pl-8 pr-7 text-xs text-slate-200 placeholder:text-slate-500 focus:border-indigo-500/70 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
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
      <div className="flex-1 overflow-y-auto px-2.5 pb-3">
        <div className="flex items-center justify-between px-2 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          <span>History</span>
          <span className="rounded-full bg-slate-900 px-2 py-0.5 text-[10px] text-slate-400">
            {filteredSessions.length}
          </span>
        </div>

        {isLoadingList ? (
          <div className="space-y-2 px-1.5 py-2">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-14 animate-pulse rounded-xl bg-slate-900/80"
              />
            ))}
          </div>
        ) : filteredSessions.length === 0 ? (
          <div className="mx-1.5 rounded-xl border border-dashed border-slate-800 px-3 py-8 text-center text-xs text-slate-500">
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
                        ? 'bg-slate-900 border-indigo-500/50 text-white shadow-xs'
                        : 'border-transparent hover:bg-slate-900/60 hover:border-slate-800 text-slate-300'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-xs font-medium leading-snug">
                        {session.query}
                      </p>
                      <div className="mt-1.5 flex items-center gap-2 text-[11px] text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {formatRelativeTime(session.createdAt)}
                        </span>
                        {session.searchDepth === 'advanced' && (
                          <span className="inline-flex items-center rounded-md bg-indigo-500/15 px-1.5 py-0.5 text-[10px] font-medium text-indigo-300 ring-1 ring-inset ring-indigo-500/30">
                            Deep
                          </span>
                        )}
                      </div>
                    </div>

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
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Footer Status */}
      <div className="border-t border-slate-800/80 bg-slate-950/80 px-4 py-3">
        <div className="flex items-center justify-between text-[11px] text-slate-400">
          <span className="inline-flex items-center gap-2">
            <span
              className={`h-2 w-2 rounded-full ${
                isDemoMode
                  ? 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.6)]'
                  : 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)]'
              }`}
            />
            {isDemoMode ? 'Preview Mode' : 'MongoDB Live'}
          </span>
          <span className="inline-flex items-center gap-1 text-slate-400">
            <Sparkles className="h-3 w-3 text-indigo-400" />
            Gemini 2.5
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside
        className={`hidden lg:block shrink-0 transition-all duration-200 overflow-hidden ${
          isOpen ? 'w-76' : 'w-0'
        }`}
      >
        <div className="h-full w-76">{sidebarContent}</div>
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

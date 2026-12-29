import React, { useMemo, useState } from 'react';
import { Pencil, Search, Trash2, X } from 'lucide-react';
import { DiaryEntry, MOOD_OPTIONS, MoodValue } from '../types';
import { formatLongDate, formatMediumDate } from '../lib/dates';

interface DiaryViewProps {
  entries: Record<string, DiaryEntry>;
  onOpenInEditor: (dateId: string) => void;
  onDeleteEntry: (dateId: string) => Promise<void>;
}

export function DiaryView({ entries, onOpenInEditor, onDeleteEntry }: DiaryViewProps) {
  const [queryText, setQueryText] = useState('');
  const [moodFilter, setMoodFilter] = useState<'all' | Exclude<MoodValue, ''>>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const sortedEntries = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    return Object.values(entries)
      .filter((e) => {
        if (moodFilter !== 'all' && e.mood !== moodFilter) return false;
        if (!q) return true;
        return (
          e.title.toLowerCase().includes(q) ||
          e.content.toLowerCase().includes(q) ||
          e.gratitude.toLowerCase().includes(q) ||
          e.date.includes(q)
        );
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [entries, queryText, moodFilter]);

  const activeEntry = useMemo(() => {
    if (selectedId && entries[selectedId]) return entries[selectedId];
    return sortedEntries[0] ?? null;
  }, [selectedId, entries, sortedEntries]);

  const moodLabel = (mood: MoodValue) =>
    MOOD_OPTIONS.find((m) => m.value === mood)?.label ?? '';

  const handleConfirmDelete = async (dateId: string) => {
    await onDeleteEntry(dateId);
    setConfirmDeleteId(null);
    if (selectedId === dateId) setSelectedId(null);
  };

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-fluid-greeting font-medium text-db-ink">Past pages</h1>
          <p className="text-sm text-db-muted mt-1 tabular-nums">
            {sortedEntries.length} {sortedEntries.length === 1 ? 'entry' : 'entries'} saved
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-db-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder="Search entries..."
            aria-label="Search diary entries"
            className="w-full min-h-[42px] pl-10 pr-4 rounded-db-control bg-db-paper border border-db-hairline text-sm text-db-ink placeholder:text-db-muted/65 focus:outline-none focus:ring-2 focus:ring-db-accent/35"
          />
        </div>
      </header>

      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        <button
          type="button"
          onClick={() => setMoodFilter('all')}
          className={`min-h-[36px] px-3.5 rounded-db-control text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
            moodFilter === 'all'
              ? 'bg-db-accent text-db-accent-ink'
              : 'bg-db-paper border border-db-hairline text-db-muted'
          }`}
        >
          All
        </button>
        {MOOD_OPTIONS.map((m) => (
          <button
            key={m.value}
            type="button"
            onClick={() => setMoodFilter(m.value)}
            className={`min-h-[36px] px-3.5 rounded-db-control text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              moodFilter === m.value
                ? 'bg-db-accent text-db-accent-ink'
                : 'bg-db-paper border border-db-hairline text-db-muted hover:text-db-ink'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {sortedEntries.length === 0 ? (
        <div className="bg-db-paper border border-db-hairline rounded-db-card p-10 text-center flex flex-col items-center gap-3">
          <h2 className="font-display text-xl font-medium text-db-ink">No entries match yet</h2>
          <p className="text-sm text-db-muted max-w-sm">
            {queryText || moodFilter !== 'all'
              ? 'Try clearing your search or choosing another mood filter.'
              : 'Whenever you write a line on Today, it will appear right here.'}
          </p>
          {(queryText || moodFilter !== 'all') && (
            <button
              type="button"
              onClick={() => {
                setQueryText('');
                setMoodFilter('all');
              }}
              className="mt-1 min-h-[40px] px-4 rounded-db-control text-xs font-medium text-db-accent hover:bg-db-accent-soft transition-colors"
            >
              Reset filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-3">
            {sortedEntries.map((entry) => {
              const isSelected = activeEntry?.id === entry.id;
              return (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => setSelectedId(entry.id)}
                  className={`w-full text-left p-5 rounded-db-card border transition-colors flex flex-col gap-2 ${
                    isSelected
                      ? 'lg:bg-db-accent-soft lg:border-db-accent/45 bg-db-paper border-db-hairline'
                      : 'bg-db-paper border-db-hairline hover:border-db-accent/45'
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs text-db-muted">
                    <span className="tabular-nums">{formatMediumDate(entry.date)}</span>
                    {entry.mood && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{moodLabel(entry.mood)}</span>
                      </>
                    )}
                    {entry.wordCount > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{entry.wordCount}w</span>
                      </>
                    )}
                  </div>
                  <h3 className="font-display text-base font-medium text-db-ink line-clamp-1">
                    {entry.title || formatLongDate(entry.date)}
                  </h3>
                  {entry.content && (
                    <p className="text-sm text-db-muted line-clamp-2 leading-relaxed">
                      {entry.content}
                    </p>
                  )}
                </button>
              );
            })}
          </div>

          {activeEntry && (
            <article className="hidden lg:flex lg:col-span-7 bg-db-paper border border-db-hairline rounded-db-card p-8 flex-col gap-6 sticky top-8">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-xs text-db-muted tabular-nums">
                    {formatLongDate(activeEntry.date)}
                    {activeEntry.mood ? ` · ${moodLabel(activeEntry.mood)}` : ''}
                  </p>
                  <h2 className="font-display text-2xl font-medium text-db-ink">
                    {activeEntry.title || formatMediumDate(activeEntry.date)}
                  </h2>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenInEditor(activeEntry.date)}
                    className="min-h-[38px] px-3 rounded-db-control text-xs font-medium text-db-accent hover:bg-db-accent-soft flex items-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(activeEntry.id)}
                    aria-label="Delete entry"
                    className="min-h-[38px] min-w-[38px] rounded-db-control flex items-center justify-center text-db-muted hover:text-[#8a3a3e] dark:hover:text-[#d99396] hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="h-px bg-db-hairline" />

              <div className="text-[15px] leading-[1.8] text-db-ink whitespace-pre-wrap max-w-[65ch]">
                {activeEntry.content || (
                  <span className="text-db-muted italic">No written notes for this day.</span>
                )}
              </div>

              {activeEntry.gratitude && (
                <div className="pt-5 border-t border-db-hairline">
                  <p className="text-xs font-medium text-db-muted mb-1">One good thing</p>
                  <p className="text-sm text-db-ink leading-relaxed">{activeEntry.gratitude}</p>
                </div>
              )}

              {confirmDeleteId === activeEntry.id && (
                <div className="pt-4 border-t border-db-hairline flex items-center justify-between gap-4">
                  <span className="text-xs text-[#8a3a3e] dark:text-[#d99396]">
                    Delete this entry permanently?
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="px-3 py-1.5 text-xs font-medium text-db-muted rounded-lg hover:bg-black/5 dark:hover:bg-white/5"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleConfirmDelete(activeEntry.id)}
                      className="px-3 py-1.5 text-xs font-medium bg-[#8a3a3e] text-white rounded-lg hover:opacity-90"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              )}
            </article>
          )}
        </div>
      )}

      {selectedId && entries[selectedId] && (
        <div
          className="lg:hidden fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-[2px] p-0 sm:p-6"
          onClick={() => {
            setSelectedId(null);
            setConfirmDeleteId(null);
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-xl max-h-[85vh] flex flex-col bg-db-paper rounded-t-3xl sm:rounded-db-card border-t sm:border border-db-hairline animate-sheet-up sm:animate-dialog-in pb-safe overflow-hidden"
          >
            <div className="sm:hidden pt-3 pb-1 flex justify-center shrink-0" aria-hidden="true">
              <div className="w-10 h-1 rounded-full bg-db-hairline" />
            </div>

            <div className="px-6 py-4 border-b border-db-hairline flex items-center justify-between gap-3 shrink-0">
              <p className="text-xs text-db-muted tabular-nums truncate">
                {formatLongDate(entries[selectedId].date)}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedId(null);
                  setConfirmDeleteId(null);
                }}
                aria-label="Close entry"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-db-control text-db-muted"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto calm-scroll flex-1 flex flex-col gap-4">
              <h2 className="font-display text-2xl font-medium text-db-ink">
                {entries[selectedId].title || formatMediumDate(entries[selectedId].date)}
              </h2>
              {entries[selectedId].mood && (
                <p className="text-xs text-db-muted">Mood · {moodLabel(entries[selectedId].mood)}</p>
              )}
              <div className="text-[15px] leading-[1.75] text-db-ink whitespace-pre-wrap">
                {entries[selectedId].content || (
                  <span className="text-db-muted italic">No written notes for this day.</span>
                )}
              </div>
              {entries[selectedId].gratitude && (
                <div className="pt-4 border-t border-db-hairline">
                  <p className="text-xs font-medium text-db-muted mb-1">One good thing</p>
                  <p className="text-sm text-db-ink">{entries[selectedId].gratitude}</p>
                </div>
              )}
            </div>

            <div className="px-6 py-4 border-t border-db-hairline flex items-center justify-between gap-3 shrink-0">
              {confirmDeleteId === selectedId ? (
                <div className="w-full flex items-center justify-between gap-2">
                  <span className="text-xs text-[#8a3a3e] dark:text-[#d99396]">Delete entry?</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="min-h-[38px] px-3 text-xs text-db-muted"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleConfirmDelete(selectedId)}
                      className="min-h-[38px] px-3.5 rounded-db-control bg-[#8a3a3e] text-white text-xs font-medium"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(selectedId)}
                    className="min-h-[42px] px-3 rounded-db-control text-xs font-medium text-[#8a3a3e] dark:text-[#d99396]"
                  >
                    Delete
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const id = selectedId;
                      setSelectedId(null);
                      onOpenInEditor(id);
                    }}
                    className="min-h-[42px] px-5 rounded-db-control bg-db-accent text-db-accent-ink text-xs font-medium whitespace-nowrap"
                  >
                    Edit entry
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

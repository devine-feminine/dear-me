import React, { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { DiaryEntry, Habit, HabitLog, MOOD_OPTIONS, ThemeMode } from '../types';
import { formatMediumDate, getLastNDates, getTodayId } from '../lib/dates';
import { buildLogId } from '../lib/validators';
import { exportJournalJson, exportJournalMarkdown } from '../lib/storage';

interface ReflectViewProps {
  entries: Record<string, DiaryEntry>;
  habits: Habit[];
  activeHabits: Habit[];
  habitLogs: Record<string, HabitLog>;
  onOpenDate: (dateId: string) => void;
  theme: ThemeMode;
}

const REFLECT_IMG = '/src/assets/images/reflect_botanical_1798463444585.jpg';

export function ReflectView({
  entries,
  habits,
  activeHabits,
  habitLogs,
  onOpenDate,
  theme,
}: ReflectViewProps) {
  const [imgError, setImgError] = useState(false);
  const todayId = getTodayId();
  const last28 = useMemo(() => getLastNDates(todayId, 28), [todayId]);

  const entryList = useMemo(() => Object.values(entries), [entries]);
  const totalWords = useMemo(
    () => entryList.reduce((sum, e) => sum + (e.wordCount || 0), 0),
    [entryList]
  );

  const daysWithEntries28 = useMemo(
    () =>
      last28.filter((d) => {
        const e = entries[d];
        return e && (e.content.trim() || e.title.trim() || e.mood);
      }).length,
    [last28, entries]
  );

  const totalCheckIns28 = useMemo(() => {
    let count = 0;
    last28.forEach((d) => {
      activeHabits.forEach((h) => {
        if (habitLogs[buildLogId(d, h.id)]?.completed) count += 1;
      });
    });
    return count;
  }, [last28, activeHabits, habitLogs]);

  const moodCounts = useMemo(() => {
    const map: Record<string, number> = {};
    last28.forEach((d) => {
      const m = entries[d]?.mood;
      if (m) map[m] = (map[m] || 0) + 1;
    });
    return MOOD_OPTIONS.map((opt) => ({
      ...opt,
      count: map[opt.value] || 0,
    })).filter((m) => m.count > 0);
  }, [last28, entries]);

  const maxMoodCount = Math.max(1, ...moodCounts.map((m) => m.count));

  const getIntensityStyle = (dateId: string): React.CSSProperties => {
    const hasEntry = Boolean(entries[dateId]?.content.trim() || entries[dateId]?.mood);
    const habitDone = activeHabits.filter((h) => habitLogs[buildLogId(dateId, h.id)]?.completed).length;
    const totalSignals = (hasEntry ? 1 : 0) + habitDone;
    const maxSignals = Math.max(1, 1 + activeHabits.length);
    const ratio = totalSignals / maxSignals;

    if (totalSignals === 0) {
      return { backgroundColor: 'color-mix(in srgb, var(--db-hairline) 75%, transparent)' };
    }
    if (ratio < 0.35) {
      return { backgroundColor: 'color-mix(in srgb, var(--db-accent) 28%, var(--db-paper))' };
    }
    if (ratio < 0.7) {
      return { backgroundColor: 'color-mix(in srgb, var(--db-accent) 62%, var(--db-paper))' };
    }
    return { backgroundColor: 'var(--db-accent)' };
  };

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      <header className="flex flex-col gap-1">
        <h1 className="font-display text-fluid-greeting font-medium text-db-ink">Reflect</h1>
        <p className="text-sm text-db-muted">
          A gentle look at the last four weeks. No scores, just patterns.
        </p>
      </header>

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-db-paper border border-db-hairline rounded-db-card p-5">
          <p className="text-xs text-db-muted">Diary entries (28 days)</p>
          <p className="font-display text-3xl font-medium tabular-nums text-db-ink mt-1">
            {daysWithEntries28}
          </p>
        </div>
        <div className="bg-db-paper border border-db-hairline rounded-db-card p-5">
          <p className="text-xs text-db-muted">Habit check-ins (28 days)</p>
          <p className="font-display text-3xl font-medium tabular-nums text-db-ink mt-1">
            {totalCheckIns28}
          </p>
        </div>
        <div className="bg-db-paper border border-db-hairline rounded-db-card p-5">
          <p className="text-xs text-db-muted">Total words written</p>
          <p className="font-display text-3xl font-medium tabular-nums text-db-ink mt-1">
            {totalWords.toLocaleString()}
          </p>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <section className="lg:col-span-7 bg-db-paper border border-db-hairline rounded-db-card p-6 sm:p-7 flex flex-col gap-5">
          <div>
            <h2 className="font-display text-lg font-medium text-db-ink">Four-week rhythm</h2>
            <p className="text-xs text-db-muted mt-0.5">
              Tap any square to open that day&apos;s page.
            </p>
          </div>

          <div className="grid grid-cols-7 gap-2">
            {last28.map((d) => {
              const hasEntry = Boolean(entries[d]?.content.trim() || entries[d]?.mood);
              const done = activeHabits.filter((h) => habitLogs[buildLogId(d, h.id)]?.completed).length;
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => onOpenDate(d)}
                  style={getIntensityStyle(d)}
                  title={`${formatMediumDate(d)} — ${done} habits${hasEntry ? ', entry saved' : ''}`}
                  aria-label={`${formatMediumDate(d)}: ${done} habits completed${hasEntry ? ', diary entry saved' : ''}`}
                  className="aspect-square rounded-db-control transition-transform hover:scale-[1.06] focus:outline-none focus-visible:ring-2 focus-visible:ring-db-accent"
                />
              );
            })}
          </div>

          <div className="flex items-center justify-between text-xs text-db-muted">
            <span>{formatMediumDate(last28[0])}</span>
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span>Quiet</span>
              <span
                className="w-3 h-3 rounded"
                style={{ backgroundColor: 'color-mix(in srgb, var(--db-hairline) 75%, transparent)' }}
              />
              <span
                className="w-3 h-3 rounded"
                style={{ backgroundColor: 'color-mix(in srgb, var(--db-accent) 28%, var(--db-paper))' }}
              />
              <span
                className="w-3 h-3 rounded"
                style={{ backgroundColor: 'color-mix(in srgb, var(--db-accent) 62%, var(--db-paper))' }}
              />
              <span className="w-3 h-3 rounded bg-db-accent" />
              <span>Full</span>
            </div>
            <span>Today</span>
          </div>
        </section>

        <section className="lg:col-span-5 bg-db-paper border border-db-hairline rounded-db-card p-6 sm:p-7 flex flex-col gap-5">
          <div>
            <h2 className="font-display text-lg font-medium text-db-ink">Mood balance</h2>
            <p className="text-xs text-db-muted mt-0.5">Recorded over the past 28 days</p>
          </div>

          {moodCounts.length === 0 ? (
            <p className="text-sm text-db-muted leading-relaxed my-auto">
              Once you log a mood on your Today page, your gentle balance will show up here.
            </p>
          ) : (
            <div className="flex flex-col gap-3.5 my-auto">
              {moodCounts.map((m) => (
                <div key={m.value} className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-db-ink">{m.label}</span>
                    <span className="text-db-muted tabular-nums">
                      {m.count} {m.count === 1 ? 'day' : 'days'}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-db-hairline overflow-hidden">
                    <div
                      className="h-full rounded-full transition-[width] duration-300"
                      style={{
                        width: `${Math.round((m.count / maxMoodCount) * 100)}%`,
                        backgroundColor: theme === 'dark' ? m.swatchDark : m.swatchLight,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <section className="bg-db-paper border border-db-hairline rounded-db-card overflow-hidden grid grid-cols-1 md:grid-cols-12 items-stretch">
        {!imgError && (
          <div className="md:col-span-5 h-44 md:h-auto bg-db-accent-soft overflow-hidden">
            <img
              src={REFLECT_IMG}
              alt="Soft morning shadow of a eucalyptus branch on a pale plaster wall"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover"
            />
          </div>
        )}
        <div
          className={`${
            imgError ? 'md:col-span-12' : 'md:col-span-7'
          } p-6 sm:p-8 flex flex-col justify-center gap-4`}
        >
          <div>
            <h2 className="font-display text-xl font-medium text-db-ink">
              Your words are always yours
            </h2>
            <p className="text-sm text-db-muted mt-1 leading-relaxed max-w-md">
              Download your full diary anytime for free as clean Markdown or a complete JSON backup.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => exportJournalMarkdown(entryList, habits)}
              className="min-h-[42px] px-4 rounded-db-control bg-db-accent text-db-accent-ink text-xs font-medium flex items-center gap-2 hover:opacity-90 transition-opacity whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Markdown</span>
            </button>
            <button
              type="button"
              onClick={() => exportJournalJson(entryList, habits, habitLogs)}
              className="min-h-[42px] px-4 rounded-db-control border border-db-hairline text-db-ink text-xs font-medium hover:bg-db-accent-soft transition-colors whitespace-nowrap"
            >
              Backup JSON
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

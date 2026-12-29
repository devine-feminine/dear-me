import React, { useEffect, useRef, useState } from 'react';
import { Check, Minus, Plus } from 'lucide-react';
import {
  CATEGORY_OPTIONS,
  DiaryEntry,
  Habit,
  HabitLog,
  LIMITS,
  MOOD_OPTIONS,
  MoodValue,
  ThemeMode,
} from '../types';
import { EntryDraftInput, SaveState } from '../hooks/useDaybookData';
import {
  formatLongDate,
  formatRelativeDayLabel,
  getGreeting,
  getTodayId,
} from '../lib/dates';
import { buildLogId, countWords } from '../lib/validators';
import { DateStrip } from './DateStrip';

interface TodayViewProps {
  selectedDate: string;
  onSelectDate: (dateId: string) => void;
  entries: Record<string, DiaryEntry>;
  activeHabits: Habit[];
  habitLogs: Record<string, HabitLog>;
  onSaveEntry: (draft: EntryDraftInput) => Promise<void>;
  onToggleHabit: (date: string, habit: Habit) => Promise<void>;
  onSetHabitCount: (date: string, habit: Habit, count: number) => Promise<void>;
  onOpenNewHabit: () => void;
  onSeedStarters: () => Promise<void>;
  saveState: SaveState;
  userName?: string;
  theme: ThemeMode;
}

const BANNER_IMG = '/src/assets/images/diary_paper_banner_1798463445473.jpg';
const ENERGY_LABELS = ['Unset', 'Low', 'Gentle', 'Steady', 'Good', 'Full'];

export function TodayView({
  selectedDate,
  onSelectDate,
  entries,
  activeHabits,
  habitLogs,
  onSaveEntry,
  onToggleHabit,
  onSetHabitCount,
  onOpenNewHabit,
  onSeedStarters,
  saveState,
  userName,
  theme,
}: TodayViewProps) {
  const existing = entries[selectedDate];
  const [title, setTitle] = useState(existing?.title ?? '');
  const [content, setContent] = useState(existing?.content ?? '');
  const [gratitude, setGratitude] = useState(existing?.gratitude ?? '');
  const [mood, setMood] = useState<MoodValue>(existing?.mood ?? '');
  const [energy, setEnergy] = useState<number>(existing?.energy ?? 0);
  const [bannerError, setBannerError] = useState(false);

  const hydratedDateRef = useRef<string>(selectedDate);
  const dirtyRef = useRef<boolean>(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    const dateChanged = hydratedDateRef.current !== selectedDate;
    if (dateChanged || !dirtyRef.current) {
      hydratedDateRef.current = selectedDate;
      dirtyRef.current = false;
      setTitle(existing?.title ?? '');
      setContent(existing?.content ?? '');
      setGratitude(existing?.gratitude ?? '');
      setMood(existing?.mood ?? '');
      setEnergy(existing?.energy ?? 0);
    }
  }, [selectedDate, existing]);

  useEffect(() => {
    if (!dirtyRef.current) return;
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      dirtyRef.current = false;
      void onSaveEntry({ date: selectedDate, title, content, gratitude, mood, energy });
    }, 1200);
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [selectedDate, title, content, gratitude, mood, energy, onSaveEntry]);

  const flushNow = () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    dirtyRef.current = false;
    void onSaveEntry({ date: selectedDate, title, content, gratitude, mood, energy });
  };

  const handleMoodPick = (val: Exclude<MoodValue, ''>) => {
    const nextMood: MoodValue = mood === val ? '' : val;
    setMood(nextMood);
    dirtyRef.current = false;
    if (timerRef.current) window.clearTimeout(timerRef.current);
    void onSaveEntry({ date: selectedDate, title, content, gratitude, mood: nextMood, energy });
  };

  const handleEnergyPick = (level: number) => {
    const nextEnergy = energy === level ? 0 : level;
    setEnergy(nextEnergy);
    dirtyRef.current = false;
    if (timerRef.current) window.clearTimeout(timerRef.current);
    void onSaveEntry({ date: selectedDate, title, content, gratitude, mood, energy: nextEnergy });
  };

  const isToday = selectedDate === getTodayId();
  const completedToday = activeHabits.filter(
    (h) => habitLogs[buildLogId(selectedDate, h.id)]?.completed
  ).length;
  const wordCount = countWords(content);

  const getCategoryLabel = (val: string) =>
    CATEGORY_OPTIONS.find((c) => c.value === val)?.label ?? '';

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      <section className="flex flex-col gap-5">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
          <div>
            <p className="text-xs sm:text-sm text-db-muted">
              {formatRelativeDayLabel(selectedDate)} · {formatLongDate(selectedDate)}
            </p>
            <h1 className="font-display text-fluid-greeting font-medium text-db-ink mt-1">
              {isToday ? getGreeting(userName) : formatRelativeDayLabel(selectedDate)}
            </h1>
          </div>

          <div className="text-xs text-db-muted tabular-nums whitespace-nowrap">
            {saveState === 'saving'
              ? 'Saving...'
              : saveState === 'saved'
              ? 'Saved'
              : saveState === 'error'
              ? 'Could not save'
              : wordCount > 0
              ? `${wordCount} ${wordCount === 1 ? 'word' : 'words'}`
              : 'Blank page ready'}
          </div>
        </div>

        <DateStrip
          selectedDate={selectedDate}
          onSelectDate={(d) => {
            if (dirtyRef.current) flushNow();
            onSelectDate(d);
          }}
          entries={entries}
          habits={activeHabits}
          habitLogs={habitLogs}
        />
      </section>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-8 items-start">
        <section
          aria-label="Daily diary entry"
          className="md:col-span-7 lg:col-span-7 xl:col-span-8 order-2 md:order-2 lg:order-1 bg-db-paper border border-db-hairline rounded-db-card overflow-hidden flex flex-col"
        >
          {!bannerError && (
            <div className="hidden lg:block h-32 w-full overflow-hidden border-b border-db-hairline bg-db-accent-soft">
              <img
                src={BANNER_IMG}
                alt="Soft morning light across a stone desk with an open journal and cup of tea"
                referrerPolicy="no-referrer"
                onError={() => setBannerError(true)}
                className="w-full h-full object-cover object-center opacity-85 dark:opacity-50"
              />
            </div>
          )}

          <div className="p-5 sm:p-7 lg:p-9 flex flex-col gap-5">
            <input
              type="text"
              value={title}
              maxLength={LIMITS.TITLE_MAX}
              onChange={(e) => {
                setTitle(e.target.value);
                dirtyRef.current = true;
              }}
              onBlur={flushNow}
              placeholder="Give today a quiet title..."
              aria-label="Entry title"
              className="w-full bg-transparent font-display text-fluid-title font-medium text-db-ink placeholder:text-db-muted/55 focus:outline-none"
            />

            <div className="h-px bg-db-hairline" />

            <textarea
              value={content}
              maxLength={LIMITS.CONTENT_MAX}
              onChange={(e) => {
                setContent(e.target.value);
                dirtyRef.current = true;
              }}
              onBlur={flushNow}
              rows={9}
              placeholder="Write whatever is on your mind. A sentence is plenty."
              aria-label="Diary prose"
              className="w-full bg-transparent text-[15px] sm:text-base leading-[1.75] text-db-ink placeholder:text-db-muted/55 resize-y min-h-[210px] lg:min-h-[300px] focus:outline-none max-w-[70ch]"
            />

            <div className="pt-4 border-t border-db-hairline flex flex-col gap-1.5">
              <label htmlFor="gratitude-input" className="text-xs font-medium text-db-muted">
                One good thing today
              </label>
              <input
                id="gratitude-input"
                type="text"
                maxLength={LIMITS.GRATITUDE_MAX}
                value={gratitude}
                onChange={(e) => {
                  setGratitude(e.target.value);
                  dirtyRef.current = true;
                }}
                onBlur={flushNow}
                placeholder="A warm drink, a kind message, a moment of quiet..."
                className="w-full bg-transparent text-sm text-db-ink placeholder:text-db-muted/55 py-1 focus:outline-none"
              />
            </div>

            <div className="pt-2 flex items-center justify-between gap-4">
              <span className="text-xs text-db-muted tabular-nums">
                {wordCount} {wordCount === 1 ? 'word' : 'words'}
              </span>
              <button
                type="button"
                onClick={flushNow}
                className="min-h-[40px] px-4 rounded-db-control bg-db-accent hover:opacity-90 text-db-accent-ink text-xs font-medium transition-opacity whitespace-nowrap"
              >
                Save entry
              </button>
            </div>
          </div>
        </section>

        <div className="md:col-span-5 lg:col-span-5 xl:col-span-4 order-1 md:order-1 lg:order-2 flex flex-col gap-6">
          <section
            aria-label="Mood check-in"
            className="bg-db-paper border border-db-hairline rounded-db-card p-5 sm:p-6 flex flex-col gap-5"
          >
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="font-display text-lg font-medium text-db-ink">How today feels</h2>
              {mood && (
                <span className="text-xs text-db-muted">
                  {MOOD_OPTIONS.find((m) => m.value === mood)?.label}
                </span>
              )}
            </div>

            <div className="grid grid-cols-3 gap-2">
              {MOOD_OPTIONS.map((item) => {
                const active = mood === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => handleMoodPick(item.value)}
                    aria-pressed={active}
                    className={`min-h-[44px] px-2.5 py-2 rounded-db-control border text-xs font-medium transition-colors flex items-center justify-center gap-2 whitespace-nowrap ${
                      active
                        ? 'bg-db-accent-soft border-db-accent text-db-ink'
                        : 'bg-db-canvas border-transparent text-db-muted hover:text-db-ink'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{
                        backgroundColor: theme === 'dark' ? item.swatchDark : item.swatchLight,
                      }}
                    />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="pt-4 border-t border-db-hairline flex flex-col gap-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-db-muted">Energy</span>
                <span className="text-db-ink tabular-nums">{ENERGY_LABELS[energy] ?? 'Unset'}</span>
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {[1, 2, 3, 4, 5].map((level) => {
                  const filled = energy >= level;
                  return (
                    <button
                      key={level}
                      type="button"
                      onClick={() => handleEnergyPick(level)}
                      aria-label={`Set energy to ${level} of 5`}
                      aria-pressed={energy === level}
                      className="min-h-[34px] flex items-center"
                    >
                      <span
                        className={`block w-full h-2 rounded-full transition-colors ${
                          filled ? 'bg-db-accent' : 'bg-db-hairline'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          <section
            aria-label="Daily habits"
            className="bg-db-paper border border-db-hairline rounded-db-card p-5 sm:p-6 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-medium text-db-ink">Daily habits</h2>
                {activeHabits.length > 0 && (
                  <p className="text-xs text-db-muted tabular-nums mt-0.5">
                    {completedToday} of {activeHabits.length} completed
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={onOpenNewHabit}
                className="min-h-[38px] px-3 rounded-db-control text-xs font-medium text-db-accent hover:bg-db-accent-soft transition-colors flex items-center gap-1 whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </div>

            {activeHabits.length === 0 ? (
              <div className="py-5 flex flex-col items-start gap-3">
                <p className="text-sm text-db-muted leading-relaxed">
                  Keep it light. Track just two or three small rituals that ground your day.
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={onSeedStarters}
                    className="min-h-[40px] px-4 rounded-db-control bg-db-accent hover:opacity-90 text-db-accent-ink text-xs font-medium transition-opacity whitespace-nowrap"
                  >
                    Add 4 starter habits
                  </button>
                  <button
                    type="button"
                    onClick={onOpenNewHabit}
                    className="min-h-[40px] px-4 rounded-db-control border border-db-hairline text-db-ink text-xs font-medium hover:border-db-accent/45 transition-colors whitespace-nowrap"
                  >
                    Create your own
                  </button>
                </div>
              </div>
            ) : (
              <ul className="divide-y divide-db-hairline">
                {activeHabits.map((habit) => {
                  const log = habitLogs[buildLogId(selectedDate, habit.id)];
                  const count = log?.count ?? 0;
                  const done = Boolean(log?.completed);
                  const isCounter = habit.targetCount > 1;

                  return (
                    <li key={habit.id} className="py-3 first:pt-1 last:pb-1">
                      <div className="flex items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => void onToggleHabit(selectedDate, habit)}
                          className="flex-1 min-w-0 min-h-[44px] flex items-center gap-3 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-db-accent/40 rounded-db-control"
                        >
                          <span
                            className={`w-6 h-6 rounded-full flex items-center justify-center border shrink-0 transition-colors ${
                              done
                                ? 'bg-db-accent border-transparent text-db-accent-ink'
                                : 'border-db-hairline bg-transparent'
                            }`}
                          >
                            {done && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                          </span>

                          <div className="min-w-0 flex-1">
                            <p
                              className={`text-sm font-medium truncate transition-colors ${
                                done
                                  ? 'text-db-muted line-through decoration-current/40'
                                  : 'text-db-ink'
                              }`}
                            >
                              {habit.name}
                            </p>
                            <p className="text-xs text-db-muted tabular-nums">
                              {getCategoryLabel(habit.category)}
                              {isCounter && (
                                <>
                                  {' · '}
                                  {count}/{habit.targetCount}
                                  {habit.unit ? ` ${habit.unit}` : ''}
                                </>
                              )}
                            </p>
                          </div>
                        </button>

                        {isCounter && (
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                void onSetHabitCount(selectedDate, habit, Math.max(0, count - 1))
                              }
                              disabled={count <= 0}
                              aria-label={`Decrease ${habit.name}`}
                              className="w-9 h-9 rounded-lg flex items-center justify-center text-db-muted hover:bg-black/5 dark:hover:bg-white/5 disabled:opacity-30 transition-colors"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                void onSetHabitCount(selectedDate, habit, count + 1)
                              }
                              aria-label={`Increase ${habit.name}`}
                              className="w-9 h-9 rounded-lg flex items-center justify-center text-db-accent bg-db-accent-soft hover:opacity-85 transition-opacity"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

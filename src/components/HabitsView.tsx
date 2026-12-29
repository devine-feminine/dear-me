import React, { useState } from 'react';
import { Archive, Check, Pencil, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { CATEGORY_OPTIONS, Habit, HabitLog } from '../types';
import {
  calculateHabitStreak,
  formatDayInitial,
  getLastNDates,
  getTodayId,
} from '../lib/dates';
import { buildLogId } from '../lib/validators';

interface HabitsViewProps {
  activeHabits: Habit[];
  archivedHabits: Habit[];
  habitLogs: Record<string, HabitLog>;
  onToggleHabit: (date: string, habit: Habit) => Promise<void>;
  onOpenNewHabit: () => void;
  onEditHabit: (habit: Habit) => void;
  onArchiveHabit: (habitId: string, archived: boolean) => Promise<void>;
  onDeleteHabit: (habitId: string) => Promise<void>;
  onSeedStarters: () => Promise<void>;
}

export function HabitsView({
  activeHabits,
  archivedHabits,
  habitLogs,
  onToggleHabit,
  onOpenNewHabit,
  onEditHabit,
  onArchiveHabit,
  onDeleteHabit,
  onSeedStarters,
}: HabitsViewProps) {
  const todayId = getTodayId();
  const last7 = getLastNDates(todayId, 7);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [showArchived, setShowArchived] = useState(false);

  const getCategoryLabel = (val: string) =>
    CATEGORY_OPTIONS.find((c) => c.value === val)?.label ?? '';

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-fluid-greeting font-medium text-db-ink">Daily habits</h1>
          <p className="text-sm text-db-muted mt-1">
            Tap any day below to check off gently without losing your rhythm.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenNewHabit}
          className="min-h-[44px] px-5 rounded-db-control bg-db-accent hover:opacity-90 text-db-accent-ink text-sm font-medium transition-opacity flex items-center justify-center gap-2 whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>New habit</span>
        </button>
      </header>

      {activeHabits.length === 0 ? (
        <div className="bg-db-paper border border-db-hairline rounded-db-card p-8 sm:p-10 flex flex-col items-start gap-4">
          <h2 className="font-display text-xl font-medium text-db-ink">Start gently</h2>
          <p className="text-sm text-db-muted max-w-md leading-relaxed">
            You do not need a long checklist. Pick a few small habits worth showing up for on most days.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onSeedStarters}
              className="min-h-[44px] px-5 rounded-db-control bg-db-accent text-db-accent-ink text-sm font-medium hover:opacity-90 transition-opacity whitespace-nowrap"
            >
              Add 4 starter habits
            </button>
            <button
              type="button"
              onClick={onOpenNewHabit}
              className="min-h-[44px] px-5 rounded-db-control border border-db-hairline text-sm font-medium text-db-ink whitespace-nowrap"
            >
              Create custom habit
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-5">
          {activeHabits.map((habit) => {
            const streak = calculateHabitStreak(habit.id, habitLogs, todayId);
            const weekDone = last7.filter((d) => habitLogs[buildLogId(d, habit.id)]?.completed).length;

            return (
              <section
                key={habit.id}
                className="bg-db-paper border border-db-hairline rounded-db-card p-5 sm:p-6 flex flex-col gap-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="font-display text-lg font-medium text-db-ink truncate">
                      {habit.name}
                    </h2>
                    <p className="text-xs text-db-muted mt-0.5 tabular-nums">
                      {getCategoryLabel(habit.category)}
                      {habit.targetCount > 1
                        ? ` · Goal ${habit.targetCount}${habit.unit ? ` ${habit.unit}` : ''}`
                        : ''}
                      {' · '}
                      {weekDone}/7 this week
                      {streak > 0 ? ` · ${streak}d streak` : ''}
                    </p>
                  </div>

                  <div className="flex items-center gap-0.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onEditHabit(habit)}
                      aria-label={`Edit ${habit.name}`}
                      className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-db-control text-db-muted hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void onArchiveHabit(habit.id, true)}
                      aria-label={`Pause ${habit.name}`}
                      title="Pause habit"
                      className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-db-control text-db-muted hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                    >
                      <Archive className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-7 gap-1.5">
                  {last7.map((d) => {
                    const done = Boolean(habitLogs[buildLogId(d, habit.id)]?.completed);
                    const isToday = d === todayId;
                    return (
                      <button
                        key={d}
                        type="button"
                        onClick={() => void onToggleHabit(d, habit)}
                        aria-label={`${habit.name} on ${d}: ${done ? 'completed' : 'not completed'}`}
                        aria-pressed={done}
                        className="flex flex-col items-center gap-1.5 min-h-[54px] justify-center rounded-db-control hover:bg-black/3 dark:hover:bg-white/3 transition-colors"
                      >
                        <span
                          className={`text-[11px] leading-none ${
                            isToday ? 'text-db-ink font-semibold' : 'text-db-muted'
                          }`}
                        >
                          {formatDayInitial(d)}
                        </span>
                        <span
                          className={`w-8 h-8 rounded-full flex items-center justify-center border transition-colors ${
                            done
                              ? 'bg-db-accent border-transparent text-db-accent-ink'
                              : isToday
                              ? 'border-db-accent/50 bg-db-accent-soft'
                              : 'border-db-hairline bg-transparent'
                          }`}
                        >
                          {done && <Check className="w-4 h-4 stroke-[2.5]" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {archivedHabits.length > 0 && (
        <section className="pt-4 border-t border-db-hairline flex flex-col gap-4">
          <button
            type="button"
            onClick={() => setShowArchived((s) => !s)}
            className="text-sm font-medium text-db-muted hover:text-db-ink self-start transition-colors tabular-nums"
          >
            {showArchived ? 'Hide paused habits' : `Show paused habits (${archivedHabits.length})`}
          </button>

          {showArchived && (
            <ul className="divide-y divide-db-hairline bg-db-paper border border-db-hairline rounded-db-card px-5">
              {archivedHabits.map((h) => (
                <li key={h.id} className="py-3.5 flex items-center justify-between gap-3">
                  <span className="text-sm text-db-muted truncate">{h.name}</span>
                  <div className="flex items-center gap-1 shrink-0">
                    {confirmDeleteId === h.id ? (
                      <>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2.5 py-1.5 text-xs text-db-muted"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            void onDeleteHabit(h.id);
                            setConfirmDeleteId(null);
                          }}
                          className="px-3 py-1.5 text-xs font-medium bg-[#8a3a3e] text-white rounded-lg"
                        >
                          Delete
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => void onArchiveHabit(h.id, false)}
                          className="min-h-[36px] px-3 rounded-lg text-xs font-medium text-db-accent hover:bg-db-accent-soft flex items-center gap-1"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Restore</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(h.id)}
                          aria-label={`Delete ${h.name}`}
                          className="min-h-[36px] min-w-[36px] rounded-lg flex items-center justify-center text-db-muted hover:text-[#8a3a3e] dark:hover:text-[#d99396]"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}

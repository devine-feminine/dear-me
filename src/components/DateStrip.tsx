import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { DiaryEntry, Habit, HabitLog } from '../types';
import {
  formatDayInitial,
  formatDayNumber,
  formatMonthYear,
  getTodayId,
  getWeekDates,
  shiftDate,
} from '../lib/dates';
import { buildLogId } from '../lib/validators';

interface DateStripProps {
  selectedDate: string;
  onSelectDate: (dateId: string) => void;
  entries: Record<string, DiaryEntry>;
  habits: Habit[];
  habitLogs: Record<string, HabitLog>;
}

export function DateStrip({
  selectedDate,
  onSelectDate,
  entries,
  habits,
  habitLogs,
}: DateStripProps) {
  const todayId = getTodayId();
  const weekDates = getWeekDates(selectedDate);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-db-muted whitespace-nowrap">
          {formatMonthYear(selectedDate)}
        </span>

        <div className="flex items-center gap-1 shrink-0">
          {selectedDate !== todayId && (
            <button
              type="button"
              onClick={() => onSelectDate(todayId)}
              className="px-2.5 py-1 text-xs font-medium text-db-accent hover:bg-db-accent-soft rounded-db-control transition-colors whitespace-nowrap"
            >
              Today
            </button>
          )}
          <button
            type="button"
            onClick={() => onSelectDate(shiftDate(selectedDate, -7))}
            aria-label="Previous week"
            className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-db-control text-db-muted hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onSelectDate(shiftDate(selectedDate, 7))}
            aria-label="Next week"
            className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-db-control text-db-muted hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 sm:gap-2">
        {weekDates.map((d) => {
          const isSelected = d === selectedDate;
          const isToday = d === todayId;
          const entry = entries[d];
          const hasEntry = Boolean(entry && (entry.content.trim() || entry.title.trim() || entry.mood));
          const completedCount = habits.filter((h) => habitLogs[buildLogId(d, h.id)]?.completed).length;
          const allDone = habits.length > 0 && completedCount === habits.length;

          return (
            <button
              key={d}
              type="button"
              onClick={() => onSelectDate(d)}
              aria-label={`${formatDayInitial(d)} ${formatDayNumber(d)}${isToday ? ', today' : ''}`}
              aria-pressed={isSelected}
              className={`min-h-[58px] sm:min-h-[64px] rounded-db-card flex flex-col items-center justify-center gap-1 transition-colors border ${
                isSelected
                  ? 'bg-db-accent text-db-accent-ink border-transparent'
                  : isToday
                  ? 'bg-db-accent-soft text-db-ink border-db-accent/35'
                  : 'bg-db-paper text-db-ink border-db-hairline hover:border-db-accent/45'
              }`}
            >
              <span
                className={`text-[11px] font-medium leading-none ${
                  isSelected ? 'opacity-80' : 'text-db-muted'
                }`}
              >
                {formatDayInitial(d)}
              </span>
              <span className="text-sm sm:text-base font-semibold tabular-nums leading-none">
                {formatDayNumber(d)}
              </span>
              <span className="h-1.5 flex items-center justify-center gap-1" aria-hidden="true">
                {hasEntry && (
                  <span
                    className={`w-1 h-1 rounded-full ${
                      isSelected ? 'bg-current opacity-90' : 'bg-db-accent'
                    }`}
                  />
                )}
                {allDone && (
                  <span
                    className={`w-1 h-1 rounded-full ${
                      isSelected ? 'bg-current opacity-55' : 'bg-db-accent opacity-55'
                    }`}
                  />
                )}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

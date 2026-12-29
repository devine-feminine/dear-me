import { HabitLog } from '../types';
import { buildLogId } from './validators';

export function toDateId(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseDateId(dateId: string): Date {
  const [y, m, d] = dateId.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function shiftDate(dateId: string, deltaDays: number): string {
  const dt = parseDateId(dateId);
  dt.setDate(dt.getDate() + deltaDays);
  return toDateId(dt);
}

export function getTodayId(): string {
  return toDateId(new Date());
}

/** Returns 7 dates (Mon–Sun) containing the given dateId. */
export function getWeekDates(anchorDateId: string): string[] {
  const dt = parseDateId(anchorDateId);
  const jsDay = dt.getDay(); // 0 = Sun, 1 = Mon ...
  const offsetToMonday = jsDay === 0 ? -6 : 1 - jsDay;
  dt.setDate(dt.getDate() + offsetToMonday);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(dt);
    d.setDate(dt.getDate() + i);
    return toDateId(d);
  });
}

/** Returns last N dates ending at endDateId, oldest first. */
export function getLastNDates(endDateId: string, count: number): string[] {
  const dates: string[] = [];
  for (let i = count - 1; i >= 0; i--) {
    dates.push(shiftDate(endDateId, -i));
  }
  return dates;
}

export function formatLongDate(dateId: string): string {
  const dt = parseDateId(dateId);
  return dt.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatMediumDate(dateId: string): string {
  const dt = parseDateId(dateId);
  return dt.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function formatMonthYear(dateId: string): string {
  const dt = parseDateId(dateId);
  return dt.toLocaleDateString(undefined, {
    month: 'long',
    year: 'numeric',
  });
}

export function formatDayInitial(dateId: string): string {
  const dt = parseDateId(dateId);
  return dt.toLocaleDateString(undefined, { weekday: 'short' }).slice(0, 3);
}

export function formatDayNumber(dateId: string): string {
  const dt = parseDateId(dateId);
  return String(dt.getDate());
}

export function formatRelativeDayLabel(dateId: string): string {
  const today = getTodayId();
  if (dateId === today) return 'Today';
  if (dateId === shiftDate(today, -1)) return 'Yesterday';
  if (dateId === shiftDate(today, 1)) return 'Tomorrow';
  return formatMediumDate(dateId);
}

export function getGreeting(name?: string): string {
  const hour = new Date().getHours();
  let prefix = 'Good morning';
  if (hour >= 12 && hour < 17) prefix = 'Good afternoon';
  else if (hour >= 17 && hour < 22) prefix = 'Good evening';
  else if (hour >= 22 || hour < 5) prefix = 'Quiet night';

  const first = name?.trim().split(/\s+/)[0];
  return first ? `${prefix}, ${first}` : prefix;
}

export function calculateHabitStreak(
  habitId: string,
  logs: Record<string, HabitLog>,
  referenceDateId: string
): number {
  let streak = 0;
  let cursor = referenceDateId;
  // If today is not yet completed, check starting from yesterday so streaks don't feel harsh mid-day
  if (!logs[buildLogId(cursor, habitId)]?.completed) {
    cursor = shiftDate(cursor, -1);
  }
  while (streak < 365) {
    if (logs[buildLogId(cursor, habitId)]?.completed) {
      streak += 1;
      cursor = shiftDate(cursor, -1);
    } else {
      break;
    }
  }
  return streak;
}

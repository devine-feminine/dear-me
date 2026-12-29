import { DATE_PATTERN, HabitLog, ID_PATTERN, LIMITS, MoodValue } from '../types';

export function clampInt(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, Math.round(value)));
}

export function sanitizeText(value: string, maxLength: number): string {
  return value.slice(0, maxLength);
}

export function isValidId(id: string): boolean {
  return id.length >= 1 && id.length <= LIMITS.ID_MAX && ID_PATTERN.test(id);
}

export function isValidDateId(date: string): boolean {
  return date.length === 10 && DATE_PATTERN.test(date);
}

const VALID_MOODS = new Set<MoodValue>([
  '',
  'calm',
  'grateful',
  'energized',
  'quiet',
  'tired',
  'heavy',
]);

export function sanitizeMood(value: string): MoodValue {
  return VALID_MOODS.has(value as MoodValue) ? (value as MoodValue) : '';
}

export function generateSafeId(prefix = 'h'): string {
  const randomPart = Math.random().toString(36).slice(2, 10);
  const timePart = Date.now().toString(36);
  return `${prefix}_${timePart}_${randomPart}`.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48);
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return Math.min(LIMITS.WORD_COUNT_MAX, trimmed.split(/\s+/).length);
}

export function buildLogId(date: string, habitId: string): string {
  return `${date}_${habitId}`;
}

export function isHabitCompletedOnDate(
  logs: Record<string, HabitLog>,
  date: string,
  habitId: string
): boolean {
  return Boolean(logs[buildLogId(date, habitId)]?.completed);
}

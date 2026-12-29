import { FontScale } from './lib/vibes';

export type NavView = 'today' | 'diary' | 'habits' | 'reflect' | 'account';

export type MoodValue = '' | 'calm' | 'grateful' | 'energized' | 'quiet' | 'tired' | 'heavy';

export type HabitCategory = 'mind' | 'body' | 'craft' | 'rest' | 'care';

export type ThemeMode = 'light' | 'dark';

export const LIMITS = {
  ID_MAX: 128,
  DISPLAY_NAME_MAX: 80,
  EMAIL_MAX: 160,
  VIBE_ID_MAX: 40,
  TITLE_MAX: 140,
  CONTENT_MAX: 20000,
  GRATITUDE_MAX: 400,
  ENERGY_MIN: 0,
  ENERGY_MAX: 5,
  WORD_COUNT_MAX: 10000,
  HABIT_NAME_MAX: 80,
  HABIT_UNIT_MAX: 24,
  HABIT_TARGET_MIN: 1,
  HABIT_TARGET_MAX: 50,
  HABIT_SORT_MAX: 1000,
  LOG_COUNT_MAX: 100,
} as const;

export const ID_PATTERN = /^[a-zA-Z0-9_-]+$/;
export const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export interface UserProfile {
  ownerId: string;
  displayName: string;
  email: string;
  themePreference: 'light' | 'dark' | 'system';
  vibeId: string;
  fontScale: FontScale;
  showTexture: boolean;
  starterSeeded: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface DiaryEntry {
  id: string; // YYYY-MM-DD
  ownerId: string;
  date: string; // YYYY-MM-DD
  title: string;
  content: string;
  gratitude: string;
  mood: MoodValue;
  energy: number;
  wordCount: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Habit {
  id: string;
  ownerId: string;
  name: string;
  category: HabitCategory;
  targetCount: number;
  unit: string;
  sortOrder: number;
  archived: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface HabitLog {
  id: string; // `${date}_${habitId}`
  ownerId: string;
  date: string;
  habitId: string;
  count: number;
  completed: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface MoodOption {
  value: Exclude<MoodValue, ''>;
  label: string;
  shortNote: string;
  swatchLight: string;
  swatchDark: string;
}

export const MOOD_OPTIONS: MoodOption[] = [
  {
    value: 'calm',
    label: 'Calm',
    shortNote: 'Steady and unhurried',
    swatchLight: '#2A5748',
    swatchDark: '#7AB09B',
  },
  {
    value: 'grateful',
    label: 'Grateful',
    shortNote: 'Warm and appreciative',
    swatchLight: '#4F6D4F',
    swatchDark: '#95B893',
  },
  {
    value: 'energized',
    label: 'Bright',
    shortNote: 'Clear and motivated',
    swatchLight: '#8E6A2D',
    swatchDark: '#D1B172',
  },
  {
    value: 'quiet',
    label: 'Quiet',
    shortNote: 'Reflective and inward',
    swatchLight: '#4C5E6B',
    swatchDark: '#94AAB8',
  },
  {
    value: 'tired',
    label: 'Tired',
    shortNote: 'Low on energy today',
    swatchLight: '#6E6659',
    swatchDark: '#AFA799',
  },
  {
    value: 'heavy',
    label: 'Heavy',
    shortNote: 'Carrying a lot right now',
    swatchLight: '#6B4F55',
    swatchDark: '#B5969D',
  },
];

export const CATEGORY_OPTIONS: { value: HabitCategory; label: string }[] = [
  { value: 'mind', label: 'Mind' },
  { value: 'body', label: 'Body' },
  { value: 'craft', label: 'Focus' },
  { value: 'rest', label: 'Rest' },
  { value: 'care', label: 'Care' },
];

export const STARTER_HABITS: Array<{
  name: string;
  category: HabitCategory;
  targetCount: number;
  unit: string;
}> = [
  { name: 'Drink water', category: 'body', targetCount: 6, unit: 'glasses' },
  { name: 'Unplug and step outside', category: 'rest', targetCount: 1, unit: '' },
  { name: 'Read a few pages', category: 'mind', targetCount: 1, unit: '' },
  { name: 'Short evening reflection', category: 'care', targetCount: 1, unit: '' },
];

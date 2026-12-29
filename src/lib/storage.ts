import { DiaryEntry, Habit, HabitLog, ThemeMode } from '../types';
import { formatLongDate } from './dates';
import { DEFAULT_VIBE_ID, FontScale } from './vibes';

const THEME_KEY = 'daybook_theme_v1';
const VIBE_KEY = 'daybook_vibe_v1';
const FONT_SCALE_KEY = 'daybook_font_scale_v1';
const TEXTURE_KEY = 'daybook_texture_v1';
const DISPLAY_NAME_KEY = 'daybook_display_name_v1';
const LOCAL_MODE_KEY = 'daybook_local_mode_v1';
const LOCAL_DATA_KEY = 'daybook_local_data_v1';

export interface LocalDaybookData {
  entries: Record<string, DiaryEntry>;
  habits: Habit[];
  habitLogs: Record<string, HabitLog>;
}

export function loadStoredTheme(): ThemeMode {
  try {
    const val = localStorage.getItem(THEME_KEY);
    if (val === 'light' || val === 'dark') return val;
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch {
    // ignore storage errors
  }
  return 'light';
}

export function saveStoredTheme(theme: ThemeMode): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // ignore storage errors
  }
}

export function loadStoredVibeId(): string {
  try {
    return localStorage.getItem(VIBE_KEY) || DEFAULT_VIBE_ID;
  } catch {
    return DEFAULT_VIBE_ID;
  }
}

export function saveStoredVibeId(vibeId: string): void {
  try {
    localStorage.setItem(VIBE_KEY, vibeId);
  } catch {
    // ignore storage errors
  }
}

export function loadStoredFontScale(): FontScale {
  try {
    const v = localStorage.getItem(FONT_SCALE_KEY);
    if (v === 'compact' || v === 'comfortable' || v === 'spacious') return v;
  } catch {
    // ignore storage errors
  }
  return 'comfortable';
}

export function saveStoredFontScale(scale: FontScale): void {
  try {
    localStorage.setItem(FONT_SCALE_KEY, scale);
  } catch {
    // ignore storage errors
  }
}

export function loadStoredShowTexture(): boolean {
  try {
    const v = localStorage.getItem(TEXTURE_KEY);
    if (v === 'false') return false;
  } catch {
    // ignore storage errors
  }
  return true;
}

export function saveStoredShowTexture(show: boolean): void {
  try {
    localStorage.setItem(TEXTURE_KEY, show ? 'true' : 'false');
  } catch {
    // ignore storage errors
  }
}

export function loadStoredDisplayName(): string {
  try {
    return localStorage.getItem(DISPLAY_NAME_KEY) || '';
  } catch {
    return '';
  }
}

export function saveStoredDisplayName(name: string): void {
  try {
    localStorage.setItem(DISPLAY_NAME_KEY, name);
  } catch {
    // ignore storage errors
  }
}

export function loadLocalModeFlag(): boolean {
  try {
    return localStorage.getItem(LOCAL_MODE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function saveLocalModeFlag(enabled: boolean): void {
  try {
    localStorage.setItem(LOCAL_MODE_KEY, enabled ? 'true' : 'false');
  } catch {
    // ignore storage errors
  }
}

export function loadLocalData(): LocalDaybookData {
  try {
    const raw = localStorage.getItem(LOCAL_DATA_KEY);
    if (!raw) return { entries: {}, habits: [], habitLogs: {} };
    const parsed = JSON.parse(raw) as Partial<LocalDaybookData>;
    return {
      entries: parsed.entries ?? {},
      habits: Array.isArray(parsed.habits) ? parsed.habits : [],
      habitLogs: parsed.habitLogs ?? {},
    };
  } catch {
    return { entries: {}, habits: [], habitLogs: {} };
  }
}

export function saveLocalData(data: LocalDaybookData): void {
  try {
    localStorage.setItem(LOCAL_DATA_KEY, JSON.stringify(data));
  } catch {
    // ignore storage errors
  }
}

export function clearLocalData(): void {
  try {
    localStorage.removeItem(LOCAL_DATA_KEY);
  } catch {
    // ignore storage errors
  }
}

export function exportJournalMarkdown(entries: DiaryEntry[], habits: Habit[]): void {
  const sorted = [...entries].sort((a, b) => b.date.localeCompare(a.date));
  const lines: string[] = [
    '# Dear Me Journal',
    '',
    `Exported on ${new Date().toLocaleDateString()}`,
    '',
  ];

  if (habits.length > 0) {
    lines.push('## Tracked Habits', '');
    habits
      .filter((h) => !h.archived)
      .forEach((h) => {
        const goal = h.targetCount > 1 ? ` (${h.targetCount} ${h.unit || 'times'})` : '';
        lines.push(`- ${h.name}${goal}`);
      });
    lines.push('', '---', '');
  }

  sorted.forEach((entry) => {
    lines.push(`## ${entry.title || formatLongDate(entry.date)}`);
    lines.push(`*${formatLongDate(entry.date)}${entry.mood ? ` · ${entry.mood}` : ''}*`);
    lines.push('');
    if (entry.content.trim()) {
      lines.push(entry.content.trim(), '');
    }
    if (entry.gratitude.trim()) {
      lines.push(`> One good thing: ${entry.gratitude.trim()}`, '');
    }
    lines.push('---', '');
  });

  triggerDownload(
    lines.join('\n'),
    `dear-me-journal-${new Date().toISOString().slice(0, 10)}.md`,
    'text/markdown;charset=utf-8'
  );
}

export function exportJournalJson(
  entries: DiaryEntry[],
  habits: Habit[],
  habitLogs: Record<string, HabitLog>
): void {
  const payload = {
    exportedAt: new Date().toISOString(),
    entries,
    habits,
    habitLogs: Object.values(habitLogs),
  };
  triggerDownload(
    JSON.stringify(payload, null, 2),
    `dear-me-backup-${new Date().toISOString().slice(0, 10)}.json`,
    'application/json;charset=utf-8'
  );
}

function triggerDownload(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

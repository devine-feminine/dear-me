import React, { useEffect, useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import {
  Check,
  Cloud,
  Download,
  LogOut,
  Moon,
  Search,
  Shuffle,
  Sun,
  Trash2,
  User as UserIcon,
} from 'lucide-react';
import { DiaryEntry, Habit, HabitLog, LIMITS, ThemeMode } from '../types';
import {
  FontScale,
  getVibeById,
  VIBE_GROUPS,
  VibeDefinition,
  VibeGroup,
  VIBES,
} from '../lib/vibes';
import { exportJournalJson, exportJournalMarkdown } from '../lib/storage';
import { PWAInstallCard } from './PWAInstallButton';

interface AccountViewProps {
  user: User | null;
  displayName: string;
  onSaveDisplayName: (name: string) => void;
  vibeId: string;
  onSelectVibe: (vibe: VibeDefinition) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  fontScale: FontScale;
  onChangeFontScale: (scale: FontScale) => void;
  showTexture: boolean;
  onToggleTexture: () => void;
  entries: Record<string, DiaryEntry>;
  habits: Habit[];
  habitLogs: Record<string, HabitLog>;
  onSignIn: () => void;
  onSignOut: () => void;
  onClearLocal: () => void;
}

const FONT_SCALES: { id: FontScale; label: string }[] = [
  { id: 'compact', label: 'Compact' },
  { id: 'comfortable', label: 'Comfortable' },
  { id: 'spacious', label: 'Spacious' },
];

function getTexturePreviewStyle(vibe: VibeDefinition): React.CSSProperties {
  const p = vibe.palette;
  switch (vibe.texture) {
    case 'dots':
      return {
        backgroundImage: `radial-gradient(${p.ink}18 1px, transparent 1px)`,
        backgroundSize: '12px 12px',
      };
    case 'grid':
      return {
        backgroundImage: `linear-gradient(to right, ${p.accent}1a 1px, transparent 1px), linear-gradient(to bottom, ${p.accent}1a 1px, transparent 1px)`,
        backgroundSize: '14px 14px',
      };
    case 'gingham':
      return {
        backgroundImage: `linear-gradient(to right, ${p.accent}14 50%, transparent 50%), linear-gradient(to bottom, ${p.accent}14 50%, transparent 50%)`,
        backgroundSize: '18px 18px',
      };
    case 'lines':
      return {
        backgroundImage: `linear-gradient(to bottom, transparent 11px, ${p.ink}14 12px)`,
        backgroundSize: '100% 12px',
      };
    case 'stars':
      return {
        backgroundImage: `radial-gradient(${p.accent}70 1.2px, transparent 1.2px), radial-gradient(${p.ink}35 1px, transparent 1px)`,
        backgroundSize: '36px 36px, 22px 22px',
        backgroundPosition: '6px 8px, 14px 16px',
      };
    case 'glow':
      return {
        backgroundImage: `radial-gradient(circle at 18% 18%, ${p.accent}28, transparent 58%), radial-gradient(circle at 86% 82%, ${p.accent}20, transparent 52%)`,
      };
    case 'stripes':
      return {
        backgroundImage: `repeating-linear-gradient(-45deg, transparent, transparent 8px, ${p.accent}12 8px, ${p.accent}12 16px)`,
      };
    default:
      return {};
  }
}

export function AccountView({
  user,
  displayName,
  onSaveDisplayName,
  vibeId,
  onSelectVibe,
  theme,
  onToggleTheme,
  fontScale,
  onChangeFontScale,
  showTexture,
  onToggleTexture,
  entries,
  habits,
  habitLogs,
  onSignIn,
  onSignOut,
  onClearLocal,
}: AccountViewProps) {
  const [nameDraft, setNameDraft] = useState(displayName);
  const [groupFilter, setGroupFilter] = useState<'all' | VibeGroup>('all');
  const [vibeSearch, setVibeSearch] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    setNameDraft(displayName);
  }, [displayName]);

  const currentVibe = getVibeById(vibeId);
  const entryList = useMemo(() => Object.values(entries), [entries]);
  const customInitial = (nameDraft || user?.displayName || user?.email || '').trim()[0]?.toUpperCase();

  const filteredVibes = useMemo(() => {
    const q = vibeSearch.trim().toLowerCase();
    return VIBES.filter((v) => {
      if (groupFilter !== 'all' && v.group !== groupFilter) return false;
      if (!q) return true;
      return (
        v.name.toLowerCase().includes(q) ||
        v.tagline.toLowerCase().includes(q) ||
        v.group.toLowerCase().includes(q)
      );
    });
  }, [groupFilter, vibeSearch]);

  const handleSurprise = () => {
    const pool = VIBES.filter((v) => v.id !== vibeId);
    const pick = pool[Math.floor(Math.random() * pool.length)] ?? VIBES[0];
    onSelectVibe(pick);
  };

  const handleNameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveDisplayName(nameDraft.trim());
  };

  return (
    <div className="flex flex-col gap-8">
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-fluid-greeting font-medium text-db-ink">
            Account &amp; vibes
          </h1>
          <p className="text-sm text-db-muted mt-1">
            Make Dear Me feel completely like yours. Every vibe is free.
          </p>
        </div>

        <p className="text-xs text-db-muted tabular-nums whitespace-nowrap">
          {VIBES.length} vibes · Current: {currentVibe.name}
        </p>
      </header>

      {/* Top Row: Profile + Appearance Comfort */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Profile & Cloud Sync */}
        <section className="lg:col-span-7 bg-db-paper border border-db-hairline rounded-db-card p-6 sm:p-7 flex flex-col justify-between gap-6">
          <div className="flex items-start sm:items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-4 min-w-0">
              {user?.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={displayName || 'Account'}
                  referrerPolicy="no-referrer"
                  className="w-14 h-14 rounded-full object-cover border border-db-hairline shrink-0"
                />
              ) : (
                <div className="w-14 h-14 rounded-full bg-db-accent-soft border border-db-hairline text-db-accent font-display text-xl font-medium flex items-center justify-center shrink-0">
                  {customInitial ?? <UserIcon className="w-6 h-6" />}
                </div>
              )}

              <div className="min-w-0">
                <h2 className="font-display text-xl font-medium text-db-ink truncate">
                  {nameDraft.trim() || user?.displayName || 'Dear Me'}
                </h2>
                <p className="text-xs text-db-muted truncate mt-0.5">
                  {user ? `${user.email || 'Google account'} · Synced across devices` : 'Stored on this device only'}
                </p>
              </div>
            </div>

            {user ? (
              <button
                type="button"
                onClick={onSignOut}
                className="min-h-[40px] px-4 rounded-db-control border border-db-hairline text-xs font-medium text-db-ink hover:bg-db-accent-soft flex items-center gap-2 transition-colors whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign out</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onSignIn}
                className="min-h-[40px] px-4 rounded-db-control bg-db-accent text-db-accent-ink text-xs font-medium hover:opacity-90 flex items-center gap-2 transition-opacity whitespace-nowrap"
              >
                <Cloud className="w-3.5 h-3.5" />
                <span>Sync with Google</span>
              </button>
            )}
          </div>

          <form
            onSubmit={handleNameSubmit}
            className="pt-5 border-t border-db-hairline flex flex-col sm:flex-row sm:items-end gap-3"
          >
            <div className="flex-1 flex flex-col gap-1.5">
              <label htmlFor="display-name-input" className="text-xs font-medium text-db-muted">
                Name used in your daily greeting
              </label>
              <input
                id="display-name-input"
                type="text"
                maxLength={LIMITS.DISPLAY_NAME_MAX}
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                onBlur={() => {
                  if (nameDraft.trim() !== displayName) {
                    onSaveDisplayName(nameDraft.trim());
                  }
                }}
                placeholder="What should we call you?"
                className="w-full min-h-[44px] px-4 rounded-db-control bg-db-canvas border border-db-hairline text-sm text-db-ink placeholder:text-db-muted/60 focus:outline-none focus:ring-2 focus:ring-db-accent/35"
              />
            </div>
            <button
              type="submit"
              className="min-h-[44px] px-5 rounded-db-control bg-db-accent text-db-accent-ink text-xs font-medium hover:opacity-90 transition-opacity whitespace-nowrap"
            >
              Save name
            </button>
          </form>
        </section>

        {/* Appearance & Reading Preferences */}
        <section className="lg:col-span-5 bg-db-paper border border-db-hairline rounded-db-card p-6 sm:p-7 flex flex-col justify-between gap-5">
          <h2 className="font-display text-lg font-medium text-db-ink">Reading &amp; mood</h2>

          {/* Font size comfort */}
          <div className="flex flex-col gap-2">
            <span className="text-xs text-db-muted">Text size</span>
            <div className="grid grid-cols-3 gap-1 p-1 rounded-db-control bg-db-canvas border border-db-hairline">
              {FONT_SCALES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => onChangeFontScale(s.id)}
                  aria-pressed={fontScale === s.id}
                  className={`min-h-[36px] rounded-[calc(var(--db-radius-control)-4px)] text-xs font-medium transition-colors whitespace-nowrap ${
                    fontScale === s.id
                      ? 'bg-db-paper text-db-ink shadow-xs'
                      : 'text-db-muted hover:text-db-ink'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Toggles */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onToggleTheme}
              className="min-h-[44px] px-3.5 rounded-db-control border border-db-hairline bg-db-canvas hover:bg-db-accent-soft text-xs font-medium text-db-ink flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              <span>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleTexture}
              aria-pressed={showTexture}
              className={`min-h-[44px] px-3.5 rounded-db-control border text-xs font-medium transition-colors whitespace-nowrap ${
                showTexture
                  ? 'border-db-accent bg-db-accent-soft text-db-ink'
                  : 'border-db-hairline bg-db-canvas text-db-muted'
              }`}
            >
              {showTexture ? 'Pattern: On' : 'Pattern: Plain'}
            </button>
          </div>
        </section>
      </div>

      {/* VIBE STUDIO */}
      <section className="flex flex-col gap-5" aria-label="Vibe Studio">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-medium text-db-ink">Vibe studio</h2>
            <p className="text-sm text-db-muted mt-0.5">
              Tap any card to transform colors, fonts, corners, and paper texture right away.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap sm:flex-nowrap">
            <div className="relative flex-1 sm:w-56">
              <Search className="w-4 h-4 text-db-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={vibeSearch}
                onChange={(e) => setVibeSearch(e.target.value)}
                placeholder="Search vibes..."
                aria-label="Search aesthetic vibes"
                className="w-full min-h-[40px] pl-9 pr-3 rounded-db-control bg-db-paper border border-db-hairline text-xs text-db-ink placeholder:text-db-muted/65 focus:outline-none focus:ring-2 focus:ring-db-accent/35"
              />
            </div>

            <button
              type="button"
              onClick={handleSurprise}
              className="min-h-[40px] px-4 rounded-db-control border border-db-hairline bg-db-paper hover:bg-db-accent-soft text-xs font-medium text-db-ink flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>Surprise me</span>
            </button>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {VIBE_GROUPS.map((grp) => {
            const count =
              grp.id === 'all' ? VIBES.length : VIBES.filter((v) => v.group === grp.id).length;
            const active = groupFilter === grp.id;
            return (
              <button
                key={grp.id}
                type="button"
                onClick={() => setGroupFilter(grp.id)}
                className={`min-h-[38px] px-3.5 rounded-db-control text-xs font-medium transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                  active
                    ? 'bg-db-accent text-db-accent-ink'
                    : 'bg-db-paper border border-db-hairline text-db-muted hover:text-db-ink'
                }`}
              >
                {grp.label} ({count})
              </button>
            );
          })}
        </div>

        {/* Responsive Vibe Swatch Grid: 2 cols phone, 3 cols tablet, 4 cols laptop */}
        {filteredVibes.length === 0 ? (
          <div className="bg-db-paper border border-db-hairline rounded-db-card p-10 text-center">
            <p className="text-sm text-db-muted">No vibes matched &ldquo;{vibeSearch}&rdquo;.</p>
            <button
              type="button"
              onClick={() => {
                setVibeSearch('');
                setGroupFilter('all');
              }}
              className="mt-3 text-xs font-medium text-db-accent underline underline-offset-4"
            >
              Show all {VIBES.length} vibes
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3.5 sm:gap-4">
            {filteredVibes.map((vibe) => {
              const p = vibe.palette;
              const isSelected = vibe.id === vibeId;
              return (
                <button
                  key={vibe.id}
                  type="button"
                  onClick={() => onSelectVibe(vibe)}
                  aria-pressed={isSelected}
                  className={`group text-left rounded-db-card border transition-transform active:scale-[0.985] overflow-hidden flex flex-col focus:outline-none focus-visible:ring-2 focus-visible:ring-db-accent ${
                    isSelected
                      ? 'border-db-accent ring-1 ring-db-accent'
                      : 'border-db-hairline hover:border-db-accent/55'
                  }`}
                  style={{ backgroundColor: p.canvas }}
                >
                  {/* Live Miniature Diary Preview */}
                  <div
                    className="p-3 sm:p-3.5 flex-1 flex flex-col justify-between gap-3 min-h-[112px]"
                    style={getTexturePreviewStyle(vibe)}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className="text-2xl leading-none font-medium"
                        style={{ color: p.ink, fontFamily: vibe.displayFont }}
                      >
                        Aa
                      </span>
                      <span
                        className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-opacity ${
                          isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-60'
                        }`}
                        style={{ backgroundColor: p.accent, color: p.accentInk }}
                      >
                        <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                      </span>
                    </div>

                    {/* Mini Paper Card inside Preview */}
                    <div
                      className="p-2.5 flex flex-col gap-1.5 border"
                      style={{
                        backgroundColor: p.paper,
                        borderColor: p.hairline,
                        borderRadius: `min(${vibe.radiusCard}, 0.875rem)`,
                      }}
                    >
                      <div
                        className="h-1.5 w-3/4 rounded-full"
                        style={{ backgroundColor: p.ink, opacity: 0.78 }}
                      />
                      <div className="flex items-center justify-between gap-2">
                        <div
                          className="h-1.5 w-1/2 rounded-full"
                          style={{ backgroundColor: p.muted, opacity: 0.45 }}
                        />
                        <span
                          className="w-4 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: p.accent }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Vibe Label Footer */}
                  <div
                    className="px-3 sm:px-3.5 py-2.5 border-t flex flex-col gap-0.5"
                    style={{
                      backgroundColor: p.paper,
                      borderColor: p.hairline,
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="text-xs sm:text-sm font-semibold truncate"
                        style={{ color: p.ink }}
                      >
                        {vibe.name}
                      </span>
                      <span
                        className="text-[11px] shrink-0"
                        style={{ color: p.muted }}
                      >
                        {vibe.polarity === 'dark' ? 'Dark' : 'Light'}
                      </span>
                    </div>
                    <span
                      className="text-[11px] truncate"
                      style={{ color: p.muted }}
                    >
                      {vibe.tagline}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Install Dear Me as an App */}
      <PWAInstallCard />

      {/* Free Data & Export */}
      <section className="bg-db-paper border border-db-hairline rounded-db-card p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div>
          <h2 className="font-display text-lg font-medium text-db-ink">Your data &amp; backup</h2>
          <p className="text-xs text-db-muted mt-1 leading-relaxed">
            {entryList.length} diary {entryList.length === 1 ? 'entry' : 'entries'} · {habits.length}{' '}
            {habits.length === 1 ? 'habit' : 'habits'} tracked. Download anytime for free.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => exportJournalMarkdown(entryList, habits)}
            className="min-h-[40px] px-4 rounded-db-control bg-db-accent text-db-accent-ink text-xs font-medium hover:opacity-90 flex items-center gap-1.5 transition-opacity whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Markdown</span>
          </button>
          <button
            type="button"
            onClick={() => exportJournalJson(entryList, habits, habitLogs)}
            className="min-h-[40px] px-4 rounded-db-control border border-db-hairline bg-db-canvas text-db-ink text-xs font-medium hover:bg-db-accent-soft transition-colors whitespace-nowrap"
          >
            Backup JSON
          </button>

          {!user &&
            (confirmClear ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="min-h-[40px] px-3 text-xs text-db-muted"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClearLocal();
                    setConfirmClear(false);
                  }}
                  className="min-h-[40px] px-3.5 rounded-db-control bg-[#8a3a3e] text-white text-xs font-medium whitespace-nowrap"
                >
                  Confirm clear
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="min-h-[40px] px-3.5 rounded-db-control text-xs font-medium text-[#8a3a3e] dark:text-[#d99396] hover:bg-black/5 dark:hover:bg-white/5 flex items-center gap-1.5 whitespace-nowrap"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear local data</span>
              </button>
            ))}
        </div>
      </section>
    </div>
  );
}

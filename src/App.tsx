import { useCallback, useEffect, useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Navigation } from './components/Navigation';
import { WelcomeView } from './components/WelcomeView';
import { TodayView } from './components/TodayView';
import { DiaryView } from './components/DiaryView';
import { HabitsView } from './components/HabitsView';
import { ReflectView } from './components/ReflectView';
import { AccountView } from './components/AccountView';
import { HabitModal } from './components/HabitModal';
import {
  HabitFormInput,
  RemoteProfilePrefs,
  useDaybookData,
} from './hooks/useDaybookData';
import { getTodayId } from './lib/dates';
import {
  loadStoredDisplayName,
  loadStoredFontScale,
  loadStoredShowTexture,
  loadStoredTheme,
  loadStoredVibeId,
  saveStoredDisplayName,
  saveStoredFontScale,
  saveStoredShowTexture,
  saveStoredTheme,
  saveStoredVibeId,
} from './lib/storage';
import { applyVibeToDocument, FontScale, getVibeById, VibeDefinition } from './lib/vibes';
import { buildLogId } from './lib/validators';
import { Habit, NavView, ThemeMode } from './types';

function DaybookShell() {
  const [theme, setTheme] = useState<ThemeMode>(() => loadStoredTheme());
  const [vibeId, setVibeId] = useState<string>(() => loadStoredVibeId());
  const [fontScale, setFontScale] = useState<FontScale>(() => loadStoredFontScale());
  const [showTexture, setShowTexture] = useState<boolean>(() => loadStoredShowTexture());
  const [localDisplayName, setLocalDisplayName] = useState<string>(() => loadStoredDisplayName());

  const [activeView, setActiveView] = useState<NavView>('today');
  const [selectedDate, setSelectedDate] = useState<string>(() => getTodayId());
  const [habitModalOpen, setHabitModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);

  const handleHydratePrefs = useCallback((prefs: Partial<RemoteProfilePrefs>) => {
    if (prefs.vibeId) {
      setVibeId(prefs.vibeId);
      saveStoredVibeId(prefs.vibeId);
    }
    if (prefs.fontScale) {
      setFontScale(prefs.fontScale);
      saveStoredFontScale(prefs.fontScale);
    }
    if (prefs.showTexture !== undefined) {
      setShowTexture(prefs.showTexture);
      saveStoredShowTexture(prefs.showTexture);
    }
    if (prefs.themePreference) {
      setTheme(prefs.themePreference);
      saveStoredTheme(prefs.themePreference);
    }
  }, []);

  const data = useDaybookData(theme, vibeId, fontScale, showTexture, handleHydratePrefs);

  // Apply chosen vibe palette, typography, radius, and texture directly to <html>
  useEffect(() => {
    const activeVibe = getVibeById(vibeId);
    applyVibeToDocument(activeVibe, theme, fontScale, showTexture);
  }, [vibeId, theme, fontScale, showTexture]);

  const toggleTheme = () => {
    const next: ThemeMode = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    saveStoredTheme(next);
    void data.saveProfilePrefs({ themePreference: next });
  };

  const handleSelectVibe = (vibe: VibeDefinition) => {
    setVibeId(vibe.id);
    setTheme(vibe.polarity);
    saveStoredVibeId(vibe.id);
    saveStoredTheme(vibe.polarity);
    void data.saveProfilePrefs({ vibeId: vibe.id, themePreference: vibe.polarity });
  };

  const handleChangeFontScale = (scale: FontScale) => {
    setFontScale(scale);
    saveStoredFontScale(scale);
    void data.saveProfilePrefs({ fontScale: scale });
  };

  const handleToggleTexture = () => {
    const next = !showTexture;
    setShowTexture(next);
    saveStoredShowTexture(next);
    void data.saveProfilePrefs({ showTexture: next });
  };

  const effectiveDisplayName =
    data.user ? data.profileDisplayName || data.user.displayName || '' : localDisplayName;

  const handleSaveDisplayName = (name: string) => {
    if (data.user) {
      void data.saveProfilePrefs({ displayName: name });
    } else {
      setLocalDisplayName(name);
      saveStoredDisplayName(name);
    }
  };

  const todayId = getTodayId();
  const todayCompleted = data.activeHabits.filter(
    (h) => data.habitLogs[buildLogId(todayId, h.id)]?.completed
  ).length;

  const handleOpenNewHabit = () => {
    setEditingHabit(null);
    setHabitModalOpen(true);
  };

  const handleEditHabit = (habit: Habit) => {
    setEditingHabit(habit);
    setHabitModalOpen(true);
  };

  const handleHabitSubmit = async (input: HabitFormInput, editingId?: string) => {
    if (editingId) {
      await data.updateHabit(editingId, input);
    } else {
      await data.createHabit(input);
    }
  };

  const handleJumpToday = () => {
    setSelectedDate(getTodayId());
    setActiveView('today');
  };

  if (!data.authReady) {
    return (
      <div className="min-h-screen bg-db-canvas flex items-center justify-center">
        <span className="font-display text-xl text-db-muted">Dear Me</span>
      </div>
    );
  }

  if (data.showWelcome) {
    return (
      <WelcomeView
        onSignIn={() => void data.signInWithGoogle()}
        onContinueLocal={data.enterLocalMode}
        signingIn={data.signingIn}
        authError={data.authError}
        theme={theme}
        onToggleTheme={toggleTheme}
      />
    );
  }

  return (
    <div className="min-h-screen text-db-ink">
      <Navigation
        activeView={activeView}
        onSelectView={setActiveView}
        theme={theme}
        onToggleTheme={toggleTheme}
        user={data.user}
        displayName={effectiveDisplayName}
        onSignIn={() => void data.signInWithGoogle()}
        onSignOut={() => void data.handleSignOut()}
        todayCompleted={todayCompleted}
        todayTotal={data.activeHabits.length}
        onJumpToday={handleJumpToday}
      />

      <main className="md:pl-20 lg:pl-60 pb-24 md:pb-12 pt-5 md:pt-8 lg:pt-10 px-4 sm:px-7 lg:px-12">
        <div className="max-w-6xl mx-auto">
          {data.dataLoading ? (
            <div className="py-20 text-center text-sm text-db-muted">Opening your pages...</div>
          ) : (
            <>
              {activeView === 'today' && (
                <TodayView
                  selectedDate={selectedDate}
                  onSelectDate={setSelectedDate}
                  entries={data.entries}
                  activeHabits={data.activeHabits}
                  habitLogs={data.habitLogs}
                  onSaveEntry={data.saveEntry}
                  onToggleHabit={data.toggleHabit}
                  onSetHabitCount={data.setHabitCount}
                  onOpenNewHabit={handleOpenNewHabit}
                  onSeedStarters={data.seedStarterHabits}
                  saveState={data.saveState}
                  userName={effectiveDisplayName || undefined}
                  theme={theme}
                />
              )}

              {activeView === 'diary' && (
                <DiaryView
                  entries={data.entries}
                  onOpenInEditor={(dateId) => {
                    setSelectedDate(dateId);
                    setActiveView('today');
                  }}
                  onDeleteEntry={data.deleteEntry}
                />
              )}

              {activeView === 'habits' && (
                <HabitsView
                  activeHabits={data.activeHabits}
                  archivedHabits={data.archivedHabits}
                  habitLogs={data.habitLogs}
                  onToggleHabit={data.toggleHabit}
                  onOpenNewHabit={handleOpenNewHabit}
                  onEditHabit={handleEditHabit}
                  onArchiveHabit={(id, archived) => data.updateHabit(id, { archived })}
                  onDeleteHabit={data.deleteHabit}
                  onSeedStarters={data.seedStarterHabits}
                />
              )}

              {activeView === 'reflect' && (
                <ReflectView
                  entries={data.entries}
                  habits={data.habits}
                  activeHabits={data.activeHabits}
                  habitLogs={data.habitLogs}
                  onOpenDate={(dateId) => {
                    setSelectedDate(dateId);
                    setActiveView('today');
                  }}
                  theme={theme}
                />
              )}

              {activeView === 'account' && (
                <AccountView
                  user={data.user}
                  displayName={effectiveDisplayName}
                  onSaveDisplayName={handleSaveDisplayName}
                  vibeId={vibeId}
                  onSelectVibe={handleSelectVibe}
                  theme={theme}
                  onToggleTheme={toggleTheme}
                  fontScale={fontScale}
                  onChangeFontScale={handleChangeFontScale}
                  showTexture={showTexture}
                  onToggleTexture={handleToggleTexture}
                  entries={data.entries}
                  habits={data.habits}
                  habitLogs={data.habitLogs}
                  onSignIn={() => void data.signInWithGoogle()}
                  onSignOut={() => void data.handleSignOut()}
                  onClearLocal={data.clearAllLocalData}
                />
              )}
            </>
          )}
        </div>
      </main>

      {data.statusMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-db-control bg-db-ink text-db-canvas text-xs font-medium shadow-lg whitespace-nowrap"
        >
          {data.statusMessage}
        </div>
      )}

      <HabitModal
        open={habitModalOpen}
        editingHabit={editingHabit}
        onClose={() => setHabitModalOpen(false)}
        onSubmit={handleHabitSubmit}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <DaybookShell />
    </ErrorBoundary>
  );
}

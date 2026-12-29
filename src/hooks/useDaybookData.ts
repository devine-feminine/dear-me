import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  DiaryEntry,
  Habit,
  HabitCategory,
  HabitLog,
  LIMITS,
  MoodValue,
  STARTER_HABITS,
  ThemeMode,
} from '../types';
import { getTodayId, shiftDate } from '../lib/dates';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  clearLocalData,
  loadLocalData,
  loadLocalModeFlag,
  saveLocalData,
  saveLocalModeFlag,
} from '../lib/storage';
import { DEFAULT_VIBE_ID, FontScale } from '../lib/vibes';
import {
  buildLogId,
  clampInt,
  countWords,
  generateSafeId,
  isValidDateId,
  sanitizeMood,
  sanitizeText,
} from '../lib/validators';

export type SaveState = 'idle' | 'saving' | 'saved' | 'error';

export interface EntryDraftInput {
  date: string;
  title: string;
  content: string;
  gratitude: string;
  mood: MoodValue;
  energy: number;
}

export interface HabitFormInput {
  name: string;
  category: HabitCategory;
  targetCount: number;
  unit: string;
}

export interface ProfilePrefUpdates {
  displayName?: string;
  themePreference?: ThemeMode;
  vibeId?: string;
  fontScale?: FontScale;
  showTexture?: boolean;
}

export interface RemoteProfilePrefs {
  displayName: string;
  themePreference: ThemeMode;
  vibeId: string;
  fontScale: FontScale;
  showTexture: boolean;
}

export function useDaybookData(
  theme: ThemeMode,
  vibeId: string,
  fontScale: FontScale,
  showTexture: boolean,
  onHydratePrefs?: (prefs: Partial<RemoteProfilePrefs>) => void
) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [localMode, setLocalMode] = useState<boolean>(() => loadLocalModeFlag());
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  const [entries, setEntries] = useState<Record<string, DiaryEntry>>({});
  const [habits, setHabits] = useState<Habit[]>([]);
  const [habitLogs, setHabitLogs] = useState<Record<string, HabitLog>>({});
  const [dataLoading, setDataLoading] = useState(true);
  const [saveState, setSaveState] = useState<SaveState>('idle');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const entriesRef = useRef(entries);
  entriesRef.current = entries;
  const habitLogsRef = useRef(habitLogs);
  habitLogsRef.current = habitLogs;
  const habitsRef = useRef(habits);
  habitsRef.current = habits;

  const isCloudMode = Boolean(user);
  const showWelcome = authReady && !user && !localMode;

  const flashStatus = useCallback((msg: string) => {
    setStatusMessage(msg);
    window.setTimeout(() => {
      setStatusMessage((prev) => (prev === msg ? null : prev));
    }, 2800);
  }, []);

  const prefsRef = useRef({ theme, vibeId, fontScale, showTexture });
  prefsRef.current = { theme, vibeId, fontScale, showTexture };
  const onHydratePrefsRef = useRef(onHydratePrefs);
  onHydratePrefsRef.current = onHydratePrefs;
  const [profileDisplayName, setProfileDisplayName] = useState<string>('');

  // 1. Auth readiness gate
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        setAuthError(null);
        const profilePath = `users/${nextUser.uid}`;
        try {
          const profileRef = doc(db, 'users', nextUser.uid);
          const snap = await getDoc(profileRef);
          const fallbackName = sanitizeText(nextUser.displayName || '', LIMITS.DISPLAY_NAME_MAX);
          if (!snap.exists()) {
            await setDoc(profileRef, {
              ownerId: nextUser.uid,
              displayName: fallbackName,
              email: sanitizeText(nextUser.email || '', LIMITS.EMAIL_MAX),
              themePreference: prefsRef.current.theme,
              vibeId: prefsRef.current.vibeId || DEFAULT_VIBE_ID,
              fontScale: prefsRef.current.fontScale,
              showTexture: prefsRef.current.showTexture,
              starterSeeded: false,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
            setProfileDisplayName(fallbackName);
          } else {
            const d = snap.data() as Record<string, unknown>;
            const nextDisplayName = typeof d.displayName === 'string' ? d.displayName : fallbackName;
            setProfileDisplayName(nextDisplayName);
            const remoteVibe = typeof d.vibeId === 'string' ? d.vibeId : undefined;
            const remoteFontScale =
              d.fontScale === 'compact' || d.fontScale === 'comfortable' || d.fontScale === 'spacious'
                ? (d.fontScale as FontScale)
                : undefined;
            const remoteShowTexture =
              typeof d.showTexture === 'boolean' ? d.showTexture : undefined;
            const remoteTheme =
              d.themePreference === 'light' || d.themePreference === 'dark'
                ? (d.themePreference as ThemeMode)
                : undefined;

            // Backfill new vibe/font fields if existing doc predates this update
            if (!remoteVibe || !remoteFontScale || remoteShowTexture === undefined) {
              await updateDoc(profileRef, {
                displayName: nextDisplayName,
                email: sanitizeText(
                  typeof d.email === 'string' ? d.email : nextUser.email || '',
                  LIMITS.EMAIL_MAX
                ),
                themePreference: remoteTheme ?? prefsRef.current.theme,
                vibeId: remoteVibe ?? prefsRef.current.vibeId ?? DEFAULT_VIBE_ID,
                fontScale: remoteFontScale ?? prefsRef.current.fontScale,
                showTexture: remoteShowTexture ?? prefsRef.current.showTexture,
                updatedAt: serverTimestamp(),
              });
            }

            onHydratePrefsRef.current?.({
              displayName: nextDisplayName,
              vibeId: remoteVibe,
              fontScale: remoteFontScale,
              showTexture: remoteShowTexture,
              themePreference: remoteTheme,
            });
          }
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, profilePath);
        }
      } else {
        setProfileDisplayName('');
      }
    });
    return unsubscribe;
  }, []);

  // 2. Load data from Firestore (authenticated) or localStorage (local preview mode)
  const uid = user?.uid ?? null;
  const logWindowStart = useMemo(() => shiftDate(getTodayId(), -90), []);

  useEffect(() => {
    if (!authReady) return;

    if (!uid) {
      if (localMode) {
        const stored = loadLocalData();
        setEntries(stored.entries);
        setHabits(stored.habits);
        setHabitLogs(stored.habitLogs);
      } else {
        setEntries({});
        setHabits([]);
        setHabitLogs({});
      }
      setDataLoading(false);
      return;
    }

    setDataLoading(true);
    let entriesLoaded = false;
    let habitsLoaded = false;
    let logsLoaded = false;
    const checkDone = () => {
      if (entriesLoaded && habitsLoaded && logsLoaded) {
        setDataLoading(false);
      }
    };

    const entriesPath = `users/${uid}/entries`;
    const entriesQuery = query(
      collection(db, entriesPath),
      where('ownerId', '==', uid),
      limit(120)
    );
    const unsubEntries = onSnapshot(
      entriesQuery,
      (snapshot) => {
        const next: Record<string, DiaryEntry> = {};
        snapshot.forEach((docSnap) => {
          const data = docSnap.data() as Omit<DiaryEntry, 'id'>;
          next[docSnap.id] = { id: docSnap.id, ...data };
        });
        setEntries(next);
        entriesLoaded = true;
        checkDone();
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, entriesPath);
      }
    );

    const habitsPath = `users/${uid}/habits`;
    const habitsQuery = query(
      collection(db, habitsPath),
      where('ownerId', '==', uid),
      limit(60)
    );
    const unsubHabits = onSnapshot(
      habitsQuery,
      (snapshot) => {
        const list: Habit[] = [];
        snapshot.forEach((docSnap) => {
          const data = docSnap.data() as Omit<Habit, 'id'>;
          list.push({ id: docSnap.id, ...data });
        });
        list.sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name));
        setHabits(list);
        habitsLoaded = true;
        checkDone();
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, habitsPath);
      }
    );

    const logsPath = `users/${uid}/habitLogs`;
    const logsQuery = query(
      collection(db, logsPath),
      where('ownerId', '==', uid),
      where('date', '>=', logWindowStart),
      limit(400)
    );
    const unsubLogs = onSnapshot(
      logsQuery,
      (snapshot) => {
        const next: Record<string, HabitLog> = {};
        snapshot.forEach((docSnap) => {
          const data = docSnap.data() as Omit<HabitLog, 'id'>;
          next[docSnap.id] = { id: docSnap.id, ...data };
        });
        setHabitLogs(next);
        logsLoaded = true;
        checkDone();
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, logsPath);
      }
    );

    return () => {
      unsubEntries();
      unsubHabits();
      unsubLogs();
    };
  }, [authReady, uid, localMode, logWindowStart]);

  // Persist local mode changes
  useEffect(() => {
    if (!uid && localMode && !dataLoading) {
      saveLocalData({ entries, habits, habitLogs });
    }
  }, [uid, localMode, dataLoading, entries, habits, habitLogs]);

  // ---- Auth Actions ----
  const signInWithGoogle = useCallback(async () => {
    setSigningIn(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
      saveLocalModeFlag(false);
      setLocalMode(false);
    } catch (error) {
      const code = (error as { code?: string })?.code;
      if (code === 'auth/popup-blocked') {
        setAuthError('Popup was blocked. Please allow popups for this page and try again.');
      } else if (code !== 'auth/popup-closed-by-user') {
        setAuthError('Could not complete Google sign-in. You can also continue on this device.');
      }
    } finally {
      setSigningIn(false);
    }
  }, []);

  const enterLocalMode = useCallback(() => {
    saveLocalModeFlag(true);
    setLocalMode(true);
  }, []);

  const handleSignOut = useCallback(async () => {
    try {
      await signOut(auth);
      saveLocalModeFlag(false);
      setLocalMode(false);
    } catch {
      flashStatus('Could not sign out right now.');
    }
  }, [flashStatus]);

  // ---- Profile & Vibe Preferences ----
  const saveProfilePrefs = useCallback(
    async (updates: ProfilePrefUpdates) => {
      if (updates.displayName !== undefined) {
        setProfileDisplayName(sanitizeText(updates.displayName, LIMITS.DISPLAY_NAME_MAX));
      }
      if (!uid) return;
      const profilePath = `users/${uid}`;
      const payload: Record<string, unknown> = {
        updatedAt: serverTimestamp(),
      };
      if (updates.displayName !== undefined) {
        payload.displayName = sanitizeText(updates.displayName, LIMITS.DISPLAY_NAME_MAX);
      }
      if (updates.themePreference !== undefined) {
        payload.themePreference = updates.themePreference;
      }
      if (updates.vibeId !== undefined) {
        const cleanVibe = updates.vibeId.toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, LIMITS.VIBE_ID_MAX);
        payload.vibeId = cleanVibe || DEFAULT_VIBE_ID;
      }
      if (updates.fontScale !== undefined) {
        payload.fontScale = updates.fontScale;
      }
      if (updates.showTexture !== undefined) {
        payload.showTexture = updates.showTexture;
      }
      try {
        await updateDoc(doc(db, 'users', uid), payload);
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, profilePath);
      }
    },
    [uid]
  );

  const clearAllLocalData = useCallback(() => {
    if (uid) return;
    clearLocalData();
    setEntries({});
    setHabits([]);
    setHabitLogs({});
    flashStatus('Local entries cleared.');
  }, [uid, flashStatus]);

  // ---- Diary Entry CRUD ----
  const saveEntry = useCallback(
    async (draft: EntryDraftInput) => {
      if (!isValidDateId(draft.date)) return;
      const cleanTitle = sanitizeText(draft.title, LIMITS.TITLE_MAX);
      const cleanContent = sanitizeText(draft.content, LIMITS.CONTENT_MAX);
      const cleanGratitude = sanitizeText(draft.gratitude, LIMITS.GRATITUDE_MAX);
      const cleanMood = sanitizeMood(draft.mood);
      const cleanEnergy = clampInt(draft.energy, LIMITS.ENERGY_MIN, LIMITS.ENERGY_MAX);
      const words = countWords(cleanContent);

      const existingEntry = entriesRef.current[draft.date];
      // Skip no-op writes
      if (
        existingEntry &&
        existingEntry.title === cleanTitle &&
        existingEntry.content === cleanContent &&
        existingEntry.gratitude === cleanGratitude &&
        existingEntry.mood === cleanMood &&
        existingEntry.energy === cleanEnergy
      ) {
        return;
      }

      // Skip creating completely empty entry
      if (!existingEntry && !cleanTitle.trim() && !cleanContent.trim() && !cleanGratitude.trim() && !cleanMood && cleanEnergy === 0) {
        return;
      }

      setSaveState('saving');
      if (!uid) {
        const now = new Date().toISOString();
        setEntries((prev) => ({
          ...prev,
          [draft.date]: {
            id: draft.date,
            ownerId: 'local',
            date: draft.date,
            title: cleanTitle,
            content: cleanContent,
            gratitude: cleanGratitude,
            mood: cleanMood,
            energy: cleanEnergy,
            wordCount: words,
            createdAt: existingEntry?.createdAt ?? now,
            updatedAt: now,
          },
        }));
        setSaveState('saved');
        return;
      }

      const path = `users/${uid}/entries/${draft.date}`;
      const docRef = doc(db, 'users', uid, 'entries', draft.date);
      try {
        if (existingEntry) {
          await updateDoc(docRef, {
            title: cleanTitle,
            content: cleanContent,
            gratitude: cleanGratitude,
            mood: cleanMood,
            energy: cleanEnergy,
            wordCount: words,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(docRef, {
            ownerId: uid,
            date: draft.date,
            title: cleanTitle,
            content: cleanContent,
            gratitude: cleanGratitude,
            mood: cleanMood,
            energy: cleanEnergy,
            wordCount: words,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        setSaveState('saved');
      } catch (error) {
        setSaveState('error');
        handleFirestoreError(error, existingEntry ? OperationType.UPDATE : OperationType.CREATE, path);
      }
    },
    [uid]
  );

  const deleteEntry = useCallback(
    async (dateId: string) => {
      if (!isValidDateId(dateId)) return;
      if (!uid) {
        setEntries((prev) => {
          const next = { ...prev };
          delete next[dateId];
          return next;
        });
        flashStatus('Entry removed.');
        return;
      }
      const path = `users/${uid}/entries/${dateId}`;
      try {
        await deleteDoc(doc(db, 'users', uid, 'entries', dateId));
        flashStatus('Entry removed.');
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
      }
    },
    [uid, flashStatus]
  );

  // ---- Habits CRUD ----
  const createHabit = useCallback(
    async (input: HabitFormInput) => {
      const cleanName = sanitizeText(input.name.trim(), LIMITS.HABIT_NAME_MAX);
      if (!cleanName) return;
      const cleanTarget = clampInt(input.targetCount, LIMITS.HABIT_TARGET_MIN, LIMITS.HABIT_TARGET_MAX);
      const cleanUnit = sanitizeText(input.unit.trim(), LIMITS.HABIT_UNIT_MAX);
      const maxOrder = habitsRef.current.reduce((m, h) => Math.max(m, h.sortOrder), -1);
      const sortOrder = clampInt(maxOrder + 1, 0, LIMITS.HABIT_SORT_MAX);
      const id = generateSafeId('h');

      if (!uid) {
        const now = new Date().toISOString();
        const created: Habit = {
          id,
          ownerId: 'local',
          name: cleanName,
          category: input.category,
          targetCount: cleanTarget,
          unit: cleanUnit,
          sortOrder,
          archived: false,
          createdAt: now,
          updatedAt: now,
        };
        setHabits((prev) => [...prev, created]);
        flashStatus('Habit added.');
        return;
      }

      const path = `users/${uid}/habits/${id}`;
      try {
        await setDoc(doc(db, 'users', uid, 'habits', id), {
          ownerId: uid,
          name: cleanName,
          category: input.category,
          targetCount: cleanTarget,
          unit: cleanUnit,
          sortOrder,
          archived: false,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        flashStatus('Habit added.');
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    },
    [uid, flashStatus]
  );

  const updateHabit = useCallback(
    async (habitId: string, input: Partial<HabitFormInput & { archived: boolean; sortOrder: number }>) => {
      const current = habitsRef.current.find((h) => h.id === habitId);
      if (!current) return;

      const nextName =
        input.name !== undefined ? sanitizeText(input.name.trim(), LIMITS.HABIT_NAME_MAX) : current.name;
      if (!nextName) return;
      const nextTarget =
        input.targetCount !== undefined
          ? clampInt(input.targetCount, LIMITS.HABIT_TARGET_MIN, LIMITS.HABIT_TARGET_MAX)
          : current.targetCount;
      const nextUnit =
        input.unit !== undefined ? sanitizeText(input.unit.trim(), LIMITS.HABIT_UNIT_MAX) : current.unit;
      const nextCategory = input.category ?? current.category;
      const nextArchived = input.archived ?? current.archived;
      const nextSortOrder =
        input.sortOrder !== undefined
          ? clampInt(input.sortOrder, 0, LIMITS.HABIT_SORT_MAX)
          : current.sortOrder;

      if (!uid) {
        setHabits((prev) =>
          prev.map((h) =>
            h.id === habitId
              ? {
                  ...h,
                  name: nextName,
                  category: nextCategory,
                  targetCount: nextTarget,
                  unit: nextUnit,
                  archived: nextArchived,
                  sortOrder: nextSortOrder,
                  updatedAt: new Date().toISOString(),
                }
              : h
          )
        );
        return;
      }

      const path = `users/${uid}/habits/${habitId}`;
      try {
        await updateDoc(doc(db, 'users', uid, 'habits', habitId), {
          name: nextName,
          category: nextCategory,
          targetCount: nextTarget,
          unit: nextUnit,
          archived: nextArchived,
          sortOrder: nextSortOrder,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [uid]
  );

  const deleteHabit = useCallback(
    async (habitId: string) => {
      if (!uid) {
        setHabits((prev) => prev.filter((h) => h.id !== habitId));
        setHabitLogs((prev) => {
          const next: Record<string, HabitLog> = {};
          Object.entries(prev).forEach(([k, v]) => {
            if (v.habitId !== habitId) next[k] = v;
          });
          return next;
        });
        flashStatus('Habit deleted.');
        return;
      }
      const habitPath = `users/${uid}/habits/${habitId}`;
      try {
        const logsQuery = query(
          collection(db, `users/${uid}/habitLogs`),
          where('ownerId', '==', uid),
          where('habitId', '==', habitId),
          limit(200)
        );
        const logSnaps = await getDocs(logsQuery);
        const batch = writeBatch(db);
        logSnaps.forEach((s) => batch.delete(s.ref));
        batch.delete(doc(db, 'users', uid, 'habits', habitId));
        await batch.commit();
        flashStatus('Habit deleted.');
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, habitPath);
      }
    },
    [uid, flashStatus]
  );

  // Explicit user-triggered starter habits seeding (never automatic on mount!)
  const seedStarterHabits = useCallback(async () => {
    if (!uid) {
      const now = new Date().toISOString();
      const created: Habit[] = STARTER_HABITS.map((item, idx) => ({
        id: generateSafeId(`st${idx}`),
        ownerId: 'local',
        name: item.name,
        category: item.category,
        targetCount: item.targetCount,
        unit: item.unit,
        sortOrder: idx,
        archived: false,
        createdAt: now,
        updatedAt: now,
      }));
      setHabits((prev) => [...prev, ...created]);
      flashStatus('Added 4 gentle starter habits.');
      return;
    }

    const batch = writeBatch(db);
    STARTER_HABITS.forEach((item, idx) => {
      const id = generateSafeId(`st${idx}`);
      batch.set(doc(db, 'users', uid, 'habits', id), {
        ownerId: uid,
        name: item.name,
        category: item.category,
        targetCount: item.targetCount,
        unit: item.unit,
        sortOrder: idx,
        archived: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });
    batch.update(doc(db, 'users', uid), {
      starterSeeded: true,
      updatedAt: serverTimestamp(),
    });
    try {
      await batch.commit();
      flashStatus('Added 4 gentle starter habits.');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${uid}/habits`);
    }
  }, [uid, flashStatus]);

  // ---- Habit Logging ----
  const setHabitCount = useCallback(
    async (date: string, habit: Habit, nextCountRaw: number) => {
      if (!isValidDateId(date)) return;
      const count = clampInt(nextCountRaw, 0, LIMITS.LOG_COUNT_MAX);
      const completed = count >= habit.targetCount;
      const logId = buildLogId(date, habit.id);
      const existingLog = habitLogsRef.current[logId];

      if (existingLog && existingLog.count === count && existingLog.completed === completed) {
        return;
      }

      if (!uid) {
        const now = new Date().toISOString();
        setHabitLogs((prev) => ({
          ...prev,
          [logId]: {
            id: logId,
            ownerId: 'local',
            date,
            habitId: habit.id,
            count,
            completed,
            createdAt: existingLog?.createdAt ?? now,
            updatedAt: now,
          },
        }));
        return;
      }

      const path = `users/${uid}/habitLogs/${logId}`;
      const docRef = doc(db, 'users', uid, 'habitLogs', logId);
      try {
        if (existingLog) {
          await updateDoc(docRef, {
            count,
            completed,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(docRef, {
            ownerId: uid,
            date,
            habitId: habit.id,
            count,
            completed,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (error) {
        handleFirestoreError(error, existingLog ? OperationType.UPDATE : OperationType.CREATE, path);
      }
    },
    [uid]
  );

  const toggleHabit = useCallback(
    async (date: string, habit: Habit) => {
      const existingLog = habitLogsRef.current[buildLogId(date, habit.id)];
      if (habit.targetCount <= 1) {
        const nextCount = existingLog?.completed ? 0 : 1;
        await setHabitCount(date, habit, nextCount);
      } else {
        const current = existingLog?.count ?? 0;
        const nextCount = current >= habit.targetCount ? 0 : current + 1;
        await setHabitCount(date, habit, nextCount);
      }
    },
    [setHabitCount]
  );

  const activeHabits = useMemo(() => habits.filter((h) => !h.archived), [habits]);
  const archivedHabits = useMemo(() => habits.filter((h) => h.archived), [habits]);

  return {
    user,
    authReady,
    isCloudMode,
    localMode,
    showWelcome,
    authError,
    signingIn,
    entries,
    habits,
    activeHabits,
    archivedHabits,
    habitLogs,
    dataLoading,
    saveState,
    statusMessage,
    profileDisplayName,
    signInWithGoogle,
    enterLocalMode,
    handleSignOut,
    saveProfilePrefs,
    clearAllLocalData,
    saveEntry,
    deleteEntry,
    createHabit,
    updateHabit,
    deleteHabit,
    seedStarterHabits,
    toggleHabit,
    setHabitCount,
  };
}

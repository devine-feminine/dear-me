import React from 'react';
import { User } from 'firebase/auth';
import {
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Cloud,
  Leaf,
  LogOut,
  Moon,
  Sun,
  User as UserIcon,
} from 'lucide-react';
import { NavView, ThemeMode } from '../types';
import { BrandLogo } from './BrandLogo';

interface NavigationProps {
  activeView: NavView;
  onSelectView: (view: NavView) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  user: User | null;
  displayName?: string;
  onSignIn: () => void;
  onSignOut: () => void;
  todayCompleted: number;
  todayTotal: number;
  onJumpToday: () => void;
}

const NAV_ITEMS: { id: NavView; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'today', label: 'Today', icon: CalendarDays },
  { id: 'diary', label: 'Diary', icon: BookOpen },
  { id: 'habits', label: 'Habits', icon: CheckCircle2 },
  { id: 'reflect', label: 'Reflect', icon: Leaf },
  { id: 'account', label: 'Account', icon: UserIcon },
];

export function Navigation({
  activeView,
  onSelectView,
  theme,
  onToggleTheme,
  user,
  displayName,
  onSignIn,
  onSignOut,
  todayCompleted,
  todayTotal,
  onJumpToday,
}: NavigationProps) {
  const customInitial = (displayName || user?.displayName || user?.email || '').trim()[0]?.toUpperCase();

  return (
    <>
      {/* Phone Top App Bar (< 768px): compact 52px */}
      <header className="md:hidden sticky top-0 z-30 h-[52px] pt-safe bg-db-canvas/92 backdrop-blur-md border-b border-db-hairline px-4 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onJumpToday}
          className="flex items-center gap-2.5 font-display text-lg font-medium tracking-tight text-db-ink whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-db-accent rounded-md"
        >
          <BrandLogo size={30} />
          <span>Dear Me</span>
        </button>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-db-control text-db-muted hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
          >
            {theme === 'dark' ? <Sun className="w-[18px] h-[18px]" /> : <Moon className="w-[18px] h-[18px]" />}
          </button>

          <button
            type="button"
            onClick={() => onSelectView('account')}
            aria-label="Open account and vibes"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-db-control"
          >
            {user?.photoURL ? (
              <img
                src={user.photoURL}
                alt={displayName || 'Account'}
                referrerPolicy="no-referrer"
                className="w-7 h-7 rounded-full object-cover border border-db-hairline"
              />
            ) : (
              <span className="w-7 h-7 rounded-full bg-db-accent-soft border border-db-hairline text-db-accent text-xs font-semibold flex items-center justify-center">
                {customInitial ?? <UserIcon className="w-3.5 h-3.5" />}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Phone Bottom Thumb-Zone Tab Bar (< 768px): 64px, 5 balanced tabs */}
      <nav
        aria-label="Primary navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 pb-safe bg-db-canvas/94 backdrop-blur-md border-t border-db-hairline"
      >
        <div className="grid grid-cols-5 h-16 items-center px-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`min-h-[48px] flex flex-col items-center justify-center gap-1 rounded-db-control transition-colors ${
                  active ? 'text-db-accent' : 'text-db-muted'
                }`}
              >
                <Icon className="w-[19px] h-[19px]" />
                <span className={`text-[10px] leading-none whitespace-nowrap ${active ? 'font-semibold' : 'font-medium'}`}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Tablet Slim Vertical Icon Rail (768px – 1023px) */}
      <aside
        aria-label="Tablet navigation"
        className="hidden md:flex lg:hidden fixed top-0 left-0 bottom-0 z-30 w-20 flex-col items-center justify-between py-6 bg-db-canvas/95 backdrop-blur-sm border-r border-db-hairline"
      >
        <div className="flex flex-col items-center gap-6 w-full">
          <button
            type="button"
            onClick={onJumpToday}
            title="Dear Me — Go to today"
            aria-label="Dear Me — Go to today"
            className="rounded-2xl flex items-center justify-center hover:opacity-90 transition-opacity"
          >
            <BrandLogo size={46} className="rounded-2xl" />
          </button>

          <nav className="flex flex-col items-center gap-1.5 w-full px-2">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectView(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`w-full min-h-[52px] flex flex-col items-center justify-center gap-1 rounded-db-control transition-colors ${
                    active
                      ? 'bg-db-accent-soft text-db-accent'
                      : 'text-db-muted hover:bg-black/5 dark:hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-[19px] h-[19px]" />
                  <span className={`text-[10px] leading-none whitespace-nowrap ${active ? 'font-semibold' : 'font-medium'}`}>
                    {item.label}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex flex-col items-center gap-3">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Light theme' : 'Dark theme'}
            className="w-11 h-11 rounded-db-control flex items-center justify-center text-db-muted hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
          >
            {theme === 'dark' ? <Sun className="w-[19px] h-[19px]" /> : <Moon className="w-[19px] h-[19px]" />}
          </button>

          <button
            type="button"
            onClick={() => onSelectView('account')}
            aria-label="Account and vibes"
            title="Account & vibes"
            className="w-11 h-11 rounded-db-control flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
          >
            {user?.photoURL ? (
              <img
                src={user.photoURL}
                alt={displayName || 'Account'}
                referrerPolicy="no-referrer"
                className="w-8 h-8 rounded-full object-cover border border-db-hairline"
              />
            ) : (
              <span className="w-8 h-8 rounded-full bg-db-accent-soft border border-db-hairline text-db-accent text-xs font-semibold flex items-center justify-center">
                {customInitial ?? <UserIcon className="w-4 h-4" />}
              </span>
            )}
          </button>
        </div>
      </aside>

      {/* Laptop / Desktop Full Sidebar (>= 1024px) */}
      <aside
        aria-label="Desktop navigation"
        className="hidden lg:flex fixed top-0 left-0 bottom-0 z-30 w-60 flex-col justify-between px-5 py-7 bg-db-canvas/92 backdrop-blur-sm border-r border-db-hairline"
      >
        <div className="flex flex-col gap-8">
          <button
            type="button"
            onClick={onJumpToday}
            className="flex items-center gap-3 font-display text-2xl font-medium tracking-tight text-left px-1 text-db-ink whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-db-accent rounded-md"
          >
            <BrandLogo size={36} />
            <span>Dear Me</span>
          </button>

          <nav className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectView(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`w-full px-3.5 py-2.5 rounded-db-control flex items-center gap-3 text-sm transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-db-accent-soft text-db-accent font-semibold'
                      : 'text-db-muted hover:bg-black/4 dark:hover:bg-white/4 hover:text-db-ink font-medium'
                  }`}
                >
                  <Icon className="w-[18px] h-[18px] shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {todayTotal > 0 && (
            <div className="px-3.5 pt-5 border-t border-db-hairline">
              <p className="text-xs text-db-muted mb-2 tabular-nums">
                Today · {todayCompleted} of {todayTotal} done
              </p>
              <div className="h-1.5 w-full rounded-full bg-db-hairline overflow-hidden">
                <div
                  className="h-full rounded-full bg-db-accent transition-[width] duration-300"
                  style={{ width: `${Math.round((todayCompleted / todayTotal) * 100)}%` }}
                />
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-2 pt-4 border-t border-db-hairline">
          <button
            type="button"
            onClick={onToggleTheme}
            className="w-full px-3 py-2 rounded-db-control flex items-center gap-3 text-sm text-db-muted hover:bg-black/4 dark:hover:bg-white/4 hover:text-db-ink transition-colors whitespace-nowrap"
          >
            {theme === 'dark' ? <Sun className="w-[17px] h-[17px]" /> : <Moon className="w-[17px] h-[17px]" />}
            <span>{theme === 'dark' ? 'Light theme' : 'Dark theme'}</span>
          </button>

          {user ? (
            <div className="flex items-center justify-between gap-2 px-2 py-1.5 rounded-db-control">
              <button
                type="button"
                onClick={() => onSelectView('account')}
                className="flex items-center gap-2.5 min-w-0 hover:opacity-85 transition-opacity"
              >
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={displayName || 'Account'}
                    referrerPolicy="no-referrer"
                    className="w-7 h-7 rounded-full object-cover border border-db-hairline shrink-0"
                  />
                ) : (
                  <span className="w-7 h-7 rounded-full bg-db-accent-soft border border-db-hairline text-db-accent text-xs font-semibold flex items-center justify-center shrink-0">
                    {customInitial ?? <UserIcon className="w-3.5 h-3.5" />}
                  </span>
                )}
                <span className="text-xs text-db-muted truncate">
                  {displayName?.split(' ')[0] || user.email || 'Account'}
                </span>
              </button>
              <button
                type="button"
                onClick={onSignOut}
                aria-label="Sign out"
                title="Sign out"
                className="p-1.5 rounded-lg text-db-muted hover:text-db-ink hover:bg-black/5 dark:hover:bg-white/5 transition-colors shrink-0"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="w-full px-3.5 py-2.5 rounded-db-control flex items-center gap-2.5 text-sm font-medium text-db-accent hover:bg-db-accent-soft transition-colors whitespace-nowrap"
            >
              <Cloud className="w-[17px] h-[17px] shrink-0" />
              <span>Sync with Google</span>
            </button>
          )}
        </div>
      </aside>
    </>
  );
}

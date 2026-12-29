import React, { useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { ThemeMode } from '../types';
import { BrandLogo } from './BrandLogo';

interface WelcomeViewProps {
  onSignIn: () => void;
  onContinueLocal: () => void;
  signingIn: boolean;
  authError: string | null;
  theme: ThemeMode;
  onToggleTheme: () => void;
}

const WELCOME_IMG = '/assets/aistudio/74bee7f8657adcd133981b24ad5f0adb_fe368be0.jpg';

export function WelcomeView({
  onSignIn,
  onContinueLocal,
  signingIn,
  authError,
  theme,
  onToggleTheme,
}: WelcomeViewProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="min-h-screen bg-db-canvas text-db-ink flex flex-col">
      <header className="w-full max-w-6xl mx-auto px-5 sm:px-8 lg:px-12 py-5 flex items-center justify-between gap-8">
        <span className="flex items-center gap-2.5 font-display text-xl font-medium tracking-tight whitespace-nowrap shrink-0">
          <BrandLogo size={34} />
          <span>Dear Me</span>
        </span>
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-db-control text-db-muted hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
        >
          {theme === 'dark' ? <Sun className="w-[18px] h-[18px]" /> : <Moon className="w-[18px] h-[18px]" />}
        </button>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-5 sm:px-8 lg:px-12 pb-12 pt-2 lg:pt-8 flex items-center bg-[#454c50]">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center gap-6 order-2 lg:order-1">
            <div className="space-y-4">
              <p className="text-xs sm:text-sm text-db-muted">
                Free personal diary · Daily habit tracker · 28 vibes
              </p>
              <h1 className="font-display text-fluid-hero font-medium text-db-ink">
                A quiet place for your days, on any screen.
              </h1>
              <p className="text-[15px] sm:text-base text-db-muted max-w-[48ch] leading-relaxed">
                Write a few honest lines, check off simple daily habits, and pick from 28 vibes—from
                Cottagecore and Coquette to Y2K Chrome and Dark Academia.
              </p>
            </div>

            {authError && (
              <p className="text-sm text-[#8a3a3e] dark:text-[#d99396] max-w-[46ch]" role="alert">
                {authError}
              </p>
            )}

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onSignIn}
                disabled={signingIn}
                className="min-h-[48px] px-6 py-3 rounded-db-control bg-[#7a9ab0] hover:opacity-90 text-db-accent-ink text-sm font-medium transition-opacity whitespace-nowrap disabled:opacity-60"
              >
                {signingIn ? 'Opening Google...' : 'Continue with Google'}
              </button>

              <button
                type="button"
                onClick={onContinueLocal}
                className="min-h-[48px] px-5 py-3 rounded-db-control text-db-ink border border-db-hairline bg-[#607286] hover:border-db-accent/45 text-sm font-medium transition-colors whitespace-nowrap"
              >
                Use on this device
              </button>
            </div>

            <div className="pt-5 border-t border-db-hairline flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-db-muted">
              <span>Always free</span>
              <span aria-hidden="true">·</span>
              <span>Private to you</span>
              <span aria-hidden="true">·</span>
              <span>Export anytime</span>
            </div>
          </div>

          <div className="lg:col-span-6 order-1 lg:order-2 flex">
            <div className="w-full rounded-db-card overflow-hidden border border-db-hairline bg-db-accent-soft aspect-[4/3] lg:aspect-auto lg:min-h-[460px] flex items-center justify-center">
              {!imgFailed ? (
                <img
                  src={WELCOME_IMG}
                  alt="Denim diary cover with gingham ruffles, lace clasp, and cute bunny, star, and berry stickers"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full object-cover object-[50%_55%]"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-10 text-center bg-db-accent-soft">
                  <span className="font-display text-3xl text-db-accent">Dear Me</span>
                  <span className="text-sm text-db-muted mt-2">Your calm daily pages</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

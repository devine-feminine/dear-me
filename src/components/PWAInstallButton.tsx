import { useState } from 'react';
import { Download, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallCard() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  // Already running as an installed standalone app
  if (isInstalled) {
    return null;
  }

  return (
    <>
      <section className="bg-db-paper border border-db-hairline rounded-db-card p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex items-start gap-3.5 min-w-0">
          <div className="w-10 h-10 rounded-db-control bg-db-accent-soft text-db-accent flex items-center justify-center shrink-0">
            <Smartphone className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h2 className="font-display text-lg font-medium text-db-ink">Get Dear Me as an app</h2>
            <p className="text-xs text-db-muted mt-1 leading-relaxed">
              {isInstallable
                ? 'Install it right onto your home screen or desktop so it opens fullscreen like a real app.'
                : 'Add it to your phone home screen or laptop dock once opened on its published link.'}
            </p>
          </div>
        </div>

        <div className="shrink-0 flex items-center gap-2">
          {isInstallable ? (
            <button
              type="button"
              onClick={() => void install()}
              className="min-h-[42px] px-4 rounded-db-control bg-db-accent text-db-accent-ink text-xs font-medium hover:opacity-90 flex items-center gap-2 transition-opacity whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              <span>Install app</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setShowGuide(true)}
              className="min-h-[42px] px-4 rounded-db-control border border-db-hairline bg-db-canvas hover:bg-db-accent-soft text-xs font-medium text-db-ink flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              {isIOS ? <Share className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
              <span>How to install</span>
            </button>
          )}
        </div>
      </section>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="install-guide-title"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-md rounded-db-card bg-db-paper border border-db-hairline p-6 shadow-xl animate-dialog-in flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 id="install-guide-title" className="font-display text-xl font-medium text-db-ink">
                  Install Dear Me
                </h3>
                <p className="text-xs text-db-muted mt-0.5">
                  Open the published app link in your browser, then follow your device below.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close install guide"
                className="p-1.5 rounded-lg text-db-muted hover:text-db-ink hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-col gap-3 text-xs text-db-ink leading-relaxed">
              <div className="p-3.5 rounded-db-control bg-db-canvas border border-db-hairline">
                <p className="font-semibold mb-1">iPhone / iPad (Safari)</p>
                <p className="text-db-muted">
                  Tap the <strong className="text-db-ink">Share</strong> button, scroll down, and tap{' '}
                  <strong className="text-db-ink">Add to Home Screen</strong>.
                </p>
              </div>

              <div className="p-3.5 rounded-db-control bg-db-canvas border border-db-hairline">
                <p className="font-semibold mb-1">Android (Chrome)</p>
                <p className="text-db-muted">
                  Tap the <strong className="text-db-ink">three-dot menu</strong> and choose{' '}
                  <strong className="text-db-ink">Install app</strong> or{' '}
                  <strong className="text-db-ink">Add to Home screen</strong>.
                </p>
              </div>

              <div className="p-3.5 rounded-db-control bg-db-canvas border border-db-hairline">
                <p className="font-semibold mb-1">Laptop / Desktop (Chrome or Edge)</p>
                <p className="text-db-muted">
                  Click the <strong className="text-db-ink">Install</strong> icon on the right side of the
                  address bar to launch it in its own window.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="min-h-[42px] w-full rounded-db-control bg-db-accent text-db-accent-ink text-xs font-medium hover:opacity-90 transition-opacity"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
}

import React, { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import type { Language } from '../types';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  language: Language;
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  language,
  compact = false,
}) => {
  const isRw = language === 'rw';
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) return null;

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => void handleClick()}
        className={
          compact
            ? 'inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border border-sky-500/50 bg-sky-950/50 px-2.5 text-[11px] font-semibold text-sky-200 hover:bg-sky-900/60'
            : 'flex min-h-[40px] w-full items-center justify-center gap-2 rounded-xl border border-sky-500/50 bg-[#0A1E40] px-3 text-xs font-semibold text-sky-200 hover:bg-[#102C5C]'
        }
      >
        {isInstallable ? (
          <Download className="h-3.5 w-3.5 shrink-0" />
        ) : (
          <Smartphone className="h-3.5 w-3.5 shrink-0" />
        )}
        <span>
          {compact
            ? isRw
              ? 'Install App'
              : 'Install'
            : isRw
            ? 'Shyira kuri telefoni · Install App'
            : 'Install App on Phone'}
        </span>
      </button>

      {showGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-blue-500/40 bg-[#071124] p-5 text-white shadow-2xl">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold">
                {isRw
                  ? 'Shyira AI Agent Dieudonne kuri telefoni'
                  : 'Install on Phone / Computer'}
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close"
                className="text-[#8FA5CA] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {isIOS ? (
              <p className="mt-3 text-xs leading-relaxed text-[#C9D7F0]">
                {isRw
                  ? '1. Kanda akamenyetso ka Share hasi muri Safari.\n2. Kanda "Add to Home Screen".\n3. Kanda "Add" — app ihita igaragara kuri screen ya telefoni!'
                  : '1. Tap Share in Safari toolbar.\n2. Scroll and tap "Add to Home Screen".\n3. Tap "Add" to launch like a real app.'}
              </p>
            ) : (
              <p className="mt-3 whitespace-pre-line text-xs leading-relaxed text-[#C9D7F0]">
                {isRw
                  ? '1. Fungura iyi link muri Chrome cyangwa Edge.\n2. Kanda menu (utudomo 3 hejuru).\n3. Hitamo "Install app" cyangwa "Add to Home screen".\n\nIrahita ifunguka vuba nka app nyayo, idafite browser!'
                  : '1. Open this link in Chrome or Edge.\n2. Tap the browser menu (⋮).\n3. Select "Install app" or "Add to Home screen".'}
              </p>
            )}
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-4 min-h-[38px] w-full rounded-xl bg-blue-600 text-xs font-semibold text-white hover:bg-blue-500"
            >
              {isRw ? 'Nabyumvise' : 'Got it'}
            </button>
          </div>
        </div>
      )}
    </>
  );
};

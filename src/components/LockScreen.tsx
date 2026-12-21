import React, { useState } from 'react';
import { Lock, ShieldCheck, ArrowRight } from 'lucide-react';
import type { Language, SecuritySettings } from '../types';
import { APP_IMAGES } from '../data/assets';

interface LockScreenProps {
  language: Language;
  defaultName: string;
  security: SecuritySettings;
  onUnlock: (userName?: string) => void;
}

export const LockScreen: React.FC<LockScreenProps> = ({
  language,
  defaultName,
  security,
  onUnlock,
}) => {
  const isRw = language === 'rw';
  const [step, setStep] = useState<'pin' | 'password' | '2fa'>(
    security.pinEnabled ? 'pin' : 'password'
  );
  const [nameInput, setNameInput] = useState(defaultName || 'Dieudonne');
  const [pinInput, setPinInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [codeInput, setCodeInput] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === (security.pinCode || '2026')) {
      setError(null);
      if (security.twoFactorEnabled) {
        setStep('2fa');
      } else {
        onUnlock(nameInput.trim() || 'Dieudonne');
      }
    } else {
      setError(
        isRw
          ? `PIN si yo. Demo PIN ni "${security.pinCode || '2026'}".`
          : `Incorrect PIN. Demo PIN is "${security.pinCode || '2026'}".`
      );
    }
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput === security.password) {
      setError(null);
      if (security.twoFactorEnabled) {
        setStep('2fa');
      } else {
        onUnlock(nameInput.trim() || 'Dieudonne');
      }
    } else {
      setError(
        isRw
          ? `Password si yo. Demo password ni "${security.password}".`
          : `Incorrect password. Demo password is "${security.password}".`
      );
    }
  };

  const handle2FASubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (codeInput.trim() === security.lastDemo2FACode) {
      setError(null);
      onUnlock(nameInput.trim() || 'Dieudonne');
    } else {
      setError(
        isRw
          ? `Code ya 2FA si yo. Demo code ni "${security.lastDemo2FACode}".`
          : `Incorrect 2FA code. Demo code is "${security.lastDemo2FACode}".`
      );
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#030712] p-4">
      <div className="surface-panel w-full max-w-md rounded-3xl p-6 sm:p-8">
        <div className="flex flex-col items-center text-center">
          <img
            src={APP_IMAGES.agentEmblem}
            alt="App emblem"
            referrerPolicy="no-referrer"
            className="h-16 w-16 rounded-2xl border border-blue-500/30 object-cover"
          />
          <h1 className="mt-4 text-center text-base font-bold leading-snug text-white sm:text-lg">
            AI Agent Dieudonne w'i Rwamagana
          </h1>
          <p className="mt-1 text-xs text-[#8FA5CA]">
            {isRw ? 'Umutekano wa Dieudonne · AES-256 Demo' : 'Protected for Dieudonne · AES-256 Demo'}
          </p>
        </div>

        {step === 'pin' ? (
          <form onSubmit={handlePinSubmit} className="mt-5 space-y-3.5">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#9BB0D3]">
                {isRw ? 'Izina ryawe' : 'Your name'}
              </label>
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="Dieudonne"
                className="min-h-[42px] w-full rounded-xl border border-blue-900/70 bg-[#040914] px-3 text-center text-sm font-medium text-white focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#9BB0D3]">
                {isRw ? 'Andika PIN yo gufungura app' : 'Enter your unlock PIN'}
              </label>
              <input
                type="password"
                inputMode="numeric"
                autoFocus
                maxLength={6}
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
                placeholder="••••"
                className="min-h-[48px] w-full rounded-xl border border-blue-900/70 bg-[#040914] px-4 text-center font-mono text-xl tracking-[0.35em] text-white focus:border-blue-500 focus:outline-none"
              />
              <p className="mt-2 text-center text-[11px] text-[#6F86AE]">
                Demo PIN: <span className="font-mono text-sky-300">{security.pinCode || '2026'}</span>
              </p>
            </div>
            {error && <p className="text-center text-xs text-red-300">{error}</p>}
            <button
              type="submit"
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-blue-600 text-sm font-bold text-white hover:bg-blue-500"
            >
              <Lock className="h-4 w-4" />
              <span>{isRw ? 'Fungura' : 'Unlock'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setError(null);
                setStep('password');
              }}
              className="w-full text-center text-xs text-sky-300 hover:underline"
            >
              {isRw ? 'Koresha Password aho kuba PIN' : 'Use password instead'}
            </button>
          </form>
        ) : step === 'password' ? (
          <form onSubmit={handlePasswordSubmit} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#9BB0D3]">
                {isRw ? 'Andika Password yawe' : 'Enter your password'}
              </label>
              <input
                type="password"
                autoFocus
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="••••"
                className="min-h-[48px] w-full rounded-xl border border-blue-900/70 bg-[#040914] px-4 text-center font-mono text-base text-white focus:border-blue-500 focus:outline-none"
              />
              <p className="mt-2 text-center text-[11px] text-[#6F86AE]">
                {isRw ? 'Demo password:' : 'Demo password:'}{' '}
                <span className="font-mono text-sky-300">{security.password}</span>
              </p>
            </div>
            {error && <p className="text-center text-xs text-red-300">{error}</p>}
            <button
              type="submit"
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-blue-600 text-sm font-bold text-white hover:bg-blue-500"
            >
              <Lock className="h-4 w-4" />
              <span>{isRw ? 'Komeza' : 'Unlock'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            {security.pinEnabled && (
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setStep('pin');
                }}
                className="w-full text-center text-xs text-sky-300 hover:underline"
              >
                {isRw ? 'Koresha PIN' : 'Use PIN instead'}
              </button>
            )}
          </form>
        ) : (
          <form onSubmit={handle2FASubmit} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#9BB0D3]">
                {isRw ? 'Andika Code ya 2FA (imibare 6)' : 'Enter 6-digit 2FA Code'}
              </label>
              <input
                type="text"
                inputMode="numeric"
                autoFocus
                maxLength={6}
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value)}
                placeholder="000000"
                className="min-h-[48px] w-full rounded-xl border border-blue-900/70 bg-[#040914] px-4 text-center font-mono text-xl tracking-[0.25em] text-white focus:border-blue-500 focus:outline-none"
              />
              <p className="mt-2 text-center text-[11px] text-[#6F86AE]">
                {isRw ? 'Demo 2FA code:' : 'Demo 2FA code:'}{' '}
                <span className="font-mono text-sky-300">{security.lastDemo2FACode}</span>
              </p>
            </div>
            {error && <p className="text-center text-xs text-red-300">{error}</p>}
            <button
              type="submit"
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-blue-600 text-sm font-bold text-white hover:bg-blue-500"
            >
              <ShieldCheck className="h-4 w-4" />
              <span>{isRw ? 'Emeza & Injira' : 'Verify & Enter'}</span>
            </button>
          </form>
        )}

        <p className="mt-4 text-center text-[10px] leading-relaxed text-[#7A92B8]">
          {isRw
            ? 'Konti ibikwa kuri iyi telefoni (nta password za Facebook/Instagram/Gmail zibikwa). Koresha Backup JSON muri Settings niba uhinduye telefoni.'
            : 'Local account on this device (never stores Facebook/Instagram/Gmail passwords). Use JSON Backup in Settings to move to a new phone.'}
        </p>

        <p className="mt-3 text-center text-[11px] text-[#6F86AE]">
          Yakozwe na Dieudonne.
        </p>
      </div>
    </div>
  );
};

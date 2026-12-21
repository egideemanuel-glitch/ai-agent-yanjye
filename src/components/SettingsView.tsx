import React, { useState } from 'react';
import {
  Brain,
  Check,
  Crown,
  Download,
  Eye,
  Globe,
  HardDrive,
  Info,
  KeyRound,
  RotateCcw,
  Shield,
  Trash2,
  Upload,
  UserCheck,
  Volume2,
  Zap,
} from 'lucide-react';
import type {
  AppSettings,
  GoogleSearchSetting,
  ReplyLanguageMode,
  ResponseLength,
  SecuritySettings,
} from '../types';
import type { StorageUsageStats } from '../utils/storageManager';
import { APP_IMAGES } from '../data/assets';
import { PWAInstallButton } from './PWAInstallButton';

interface SettingsViewProps {
  settings: AppSettings;
  security: SecuritySettings;
  storageUsage: StorageUsageStats;
  memoriesCount: number;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onUpdateSecurity: (
    patch: Partial<SecuritySettings>,
    auditEventRw?: string,
    auditEventEn?: string
  ) => void;
  onViewMemory: () => void;
  onClearAllMemories: () => void;
  onDownloadMemory: () => void;
  onResetAllData: () => void;
  onOpenSecurity: () => void;
  onOpenAdminDashboard: () => void;
  onBackupDownload?: () => void;
  onBackupImport?: (rawJson: string) => boolean;
}

const SPEED_OPTIONS = [0.75, 1, 1.25, 1.5];

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  security,
  storageUsage,
  memoriesCount,
  onUpdateSettings,
  onUpdateSecurity,
  onViewMemory,
  onClearAllMemories,
  onDownloadMemory,
  onResetAllData,
  onOpenSecurity,
  onOpenAdminDashboard,
  onBackupDownload,
  onBackupImport,
}) => {
  const isRw = settings.language === 'rw';
  const [nameDraft, setNameDraft] = useState(settings.aiName);
  const [savedNotice, setSavedNotice] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmClearMem, setConfirmClearMem] = useState(false);
  const [pinDraft, setPinDraft] = useState('');
  const [pinFeedback, setPinFeedback] = useState<string | null>(null);
  const [backupNotice, setBackupNotice] = useState<string | null>(null);

  const flashSaved = () => {
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 1400);
  };

  const update = (patch: Partial<AppSettings>) => {
    onUpdateSettings(patch);
    flashSaved();
  };

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameDraft.trim()) return;
    update({ aiName: nameDraft.trim() });
  };

  const handleLanguageSelect = (mode: ReplyLanguageMode) => {
    const uiLang = mode === 'en' ? 'en' : 'rw';
    update({ replyLanguage: mode, language: uiLang });
  };

  const handleFastModeToggle = () => {
    const nextFast = !settings.fastMode;
    update(
      nextFast
        ? {
            fastMode: true,
            responseLength: 'short',
            googleSearchMode: 'off',
          }
        : { fastMode: false }
    );
  };

  const handleSavePin = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = pinDraft.replace(/\D/g, '').slice(0, 6);
    if (cleaned.length < 4) {
      setPinFeedback(
        isRw ? 'Andika PIN y’imibare 4 kugeza 6.' : 'Enter a 4 to 6 digit numeric PIN.'
      );
      return;
    }
    const wasEnabled = security.pinEnabled;
    onUpdateSecurity(
      { pinEnabled: true, pinCode: cleaned, requireLoginOnOpen: true },
      wasEnabled ? 'PIN y’umutekano yahinduwe.' : 'PIN y’umutekano yashyizweho.',
      wasEnabled ? 'Security PIN changed.' : 'Security PIN enabled.'
    );
    setPinDraft('');
    setPinFeedback(isRw ? 'PIN yabitswe neza!' : 'PIN saved!');
    window.setTimeout(() => setPinFeedback(null), 2400);
  };

  const handleRemovePin = () => {
    onUpdateSecurity(
      { pinEnabled: false, pinCode: '', requireLoginOnOpen: false },
      'PIN y’umutekano yakuweho.',
      'Security PIN removed.'
    );
    setPinDraft('');
    setPinFeedback(isRw ? 'PIN yakuweho.' : 'PIN removed.');
    window.setTimeout(() => setPinFeedback(null), 2400);
  };

  const storageBarColor =
    storageUsage.percentUsed >= 85
      ? 'bg-red-500'
      : storageUsage.percentUsed >= 60
      ? 'bg-amber-400'
      : 'bg-sky-400';

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-3.5 pb-6">
      {/* Compact Header */}
      <section className="surface-panel flex items-center justify-between gap-2 rounded-2xl px-4 py-3">
        <div>
          <h1 className="text-lg font-bold text-white sm:text-xl">Settings</h1>
          <p className="text-[11px] text-[#8FA5CA]">
            {isRw
              ? 'Bibikwa ako kanya, ntibizima iyo ufunze app.'
              : 'Saved automatically across sessions.'}
          </p>
        </div>
        {savedNotice && (
          <span className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-950/50 px-2.5 py-1 text-[11px] font-semibold text-emerald-300">
            <Check className="h-3.5 w-3.5" />
            {isRw ? 'Byabitswe' : 'Saved'}
          </span>
        )}
      </section>

      <div className="grid gap-3.5 lg:grid-cols-12">
        {/* LEFT: SETTINGS - KWITONDA */}
        <section className="surface-panel space-y-4 rounded-2xl p-4 lg:col-span-7">
          <div className="flex items-center gap-2 border-b border-blue-900/40 pb-2 text-xs font-bold uppercase tracking-wide text-sky-300">
            <Zap className="h-3.5 w-3.5" />
            <span>{isRw ? 'Kwitonda & Ijwi' : 'Speed, Model & Voice'}</span>
          </div>

          {/* Fast Mode Toggle */}
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[13px] font-bold text-white">Fast Mode</p>
              <p className="text-[11px] leading-snug text-[#8FA5CA]">
                {isRw
                  ? 'Gemini Flash-Lite, Google OFF keretse bikenewe, igisubizo gito, streaming ako kanya.'
                  : 'Gemini Flash-Lite, minimal search, short crisp streaming replies.'}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.fastMode}
              onClick={handleFastModeToggle}
              className={`relative flex h-7 w-12 shrink-0 items-center rounded-full px-1 transition-colors ${
                settings.fastMode ? 'justify-end bg-blue-600' : 'justify-start bg-[#101F3A]'
              }`}
            >
              <span className="h-5 w-5 rounded-full bg-white shadow" />
            </button>
          </div>

          {/* Smart Mode Toggle */}
          <div className="flex items-start justify-between gap-3 border-t border-blue-900/35 pt-3">
            <div className="min-w-0">
              <p className="text-[13px] font-bold text-white">Smart Mode</p>
              <p className="text-[11px] leading-snug text-[#8FA5CA]">
                {isRw
                  ? 'Model ikomeye (Gemini Helium) ikoreshwa ku bibazo bigoye gusa: code ndende, imibare, filosofi.'
                  : 'Stronger model used only for hard coding, math, and philosophy questions.'}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.smartMode}
              onClick={() => update({ smartMode: !settings.smartMode })}
              className={`relative flex h-7 w-12 shrink-0 items-center rounded-full px-1 transition-colors ${
                settings.smartMode ? 'justify-end bg-blue-600' : 'justify-start bg-[#101F3A]'
              }`}
            >
              <span className="h-5 w-5 rounded-full bg-white shadow" />
            </button>
          </div>

          {/* Google Search: Auto / ON / OFF */}
          <div className="border-t border-blue-900/35 pt-3">
            <div className="flex items-center gap-1.5 text-[13px] font-bold text-white">
              <Globe className="h-3.5 w-3.5 text-sky-400" />
              <span>Google Search</span>
            </div>
            <p className="mt-0.5 text-[11px] text-[#8FA5CA]">
              {isRw
                ? 'OFF by default — AI ikoresha ubwenge bwayo na Memory gusa keretse uyifunguye.'
                : 'OFF by default — AI uses its own intelligence and Memory unless you turn this ON.'}
            </p>
            <div className="mt-2 grid grid-cols-3 gap-1.5 rounded-xl bg-[#040914] p-1">
              {(['auto', 'on', 'off'] as GoogleSearchSetting[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => update({ googleSearchMode: mode })}
                  className={`min-h-[34px] rounded-lg text-xs font-semibold transition-colors ${
                    settings.googleSearchMode === mode
                      ? 'bg-blue-600 text-white'
                      : 'text-[#9BB0D3] hover:text-white'
                  }`}
                >
                  {mode === 'auto' ? 'Auto' : mode === 'on' ? 'ON' : 'OFF'}
                </button>
              ))}
            </div>
          </div>

          {/* Response Length: Gito / Hagati / Kinini */}
          <div className="border-t border-blue-900/35 pt-3">
            <p className="text-[13px] font-bold text-white">
              {isRw ? 'Uburebure bw’igisubizo' : 'Response length'}
            </p>
            <div className="mt-2 grid grid-cols-3 gap-1.5 rounded-xl bg-[#040914] p-1">
              {(
                [
                  { id: 'short', rw: 'Gito', en: 'Short' },
                  { id: 'medium', rw: 'Hagati', en: 'Medium' },
                  { id: 'long', rw: 'Kinini', en: 'Long' },
                ] as Array<{ id: ResponseLength; rw: string; en: string }>
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => update({ responseLength: opt.id })}
                  className={`min-h-[34px] rounded-lg text-xs font-semibold transition-colors ${
                    settings.responseLength === opt.id
                      ? 'bg-blue-600 text-white'
                      : 'text-[#9BB0D3] hover:text-white'
                  }`}
                >
                  {isRw ? opt.rw : opt.en}
                </button>
              ))}
            </div>
          </div>

          {/* Language: Kinyarwanda / English / Byombi */}
          <div className="border-t border-blue-900/35 pt-3">
            <p className="text-[13px] font-bold text-white">
              {isRw ? 'Ururimi' : 'Language'}
            </p>
            <div className="mt-2 grid grid-cols-3 gap-1.5 rounded-xl bg-[#040914] p-1">
              {(
                [
                  { id: 'rw', label: 'Kinyarwanda' },
                  { id: 'en', label: 'English' },
                  { id: 'both', label: 'Byombi' },
                ] as Array<{ id: ReplyLanguageMode; label: string }>
              ).map((lang) => (
                <button
                  key={lang.id}
                  type="button"
                  onClick={() => handleLanguageSelect(lang.id)}
                  className={`min-h-[34px] rounded-lg text-xs font-semibold transition-colors ${
                    settings.replyLanguage === lang.id
                      ? 'bg-blue-600 text-white'
                      : 'text-[#9BB0D3] hover:text-white'
                  }`}
                >
                  {lang.label}
                </button>
              ))}
            </div>
          </div>

          {/* Voice: ON / OFF + Speed */}
          <div className="border-t border-blue-900/35 pt-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-1.5">
                <Volume2 className="h-3.5 w-3.5 text-sky-400" />
                <div>
                  <p className="text-[13px] font-bold text-white">
                    {isRw ? 'Ijwi (Auto-speak)' : 'Voice (Auto-speak)'}
                  </p>
                  <p className="text-[11px] text-[#8FA5CA]">
                    {settings.autoSpeakReplies ? 'ON' : 'OFF'} · {settings.voiceSpeed}x
                  </p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.autoSpeakReplies}
                onClick={() => update({ autoSpeakReplies: !settings.autoSpeakReplies })}
                className={`relative flex h-7 w-12 shrink-0 items-center rounded-full px-1 transition-colors ${
                  settings.autoSpeakReplies ? 'justify-end bg-blue-600' : 'justify-start bg-[#101F3A]'
                }`}
              >
                <span className="h-5 w-5 rounded-full bg-white shadow" />
              </button>
            </div>

            <div className="mt-2">
              <p className="mb-1.5 text-[11px] text-[#8FA5CA]">
                {isRw ? 'Umuvuduko w’ijwi' : 'Voice speed'}
              </p>
              <div className="grid grid-cols-4 gap-1.5 rounded-xl bg-[#040914] p-1">
                {SPEED_OPTIONS.map((spd) => (
                  <button
                    key={spd}
                    type="button"
                    onClick={() => update({ voiceSpeed: spd })}
                    className={`min-h-[32px] rounded-lg font-mono text-xs font-semibold tabular-nums transition-colors ${
                      settings.voiceSpeed === spd
                        ? 'bg-blue-600 text-white'
                        : 'text-[#9BB0D3] hover:text-white'
                    }`}
                  >
                    {spd}x
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Rename AI */}
          <form onSubmit={handleSaveName} className="border-t border-blue-900/35 pt-3">
            <label className="text-[12px] font-bold text-white">
              {isRw ? 'Izina ry’umufasha (AI)' : 'AI Display Name'}
            </label>
            <div className="mt-1.5 flex gap-2">
              <input
                type="text"
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                className="min-h-[38px] flex-1 rounded-xl border border-blue-900/60 bg-[#040914] px-3 text-xs text-white focus:border-blue-500 focus:outline-none"
              />
              <button
                type="submit"
                className="min-h-[38px] shrink-0 rounded-xl bg-blue-600 px-3.5 text-xs font-semibold text-white hover:bg-blue-500"
              >
                {isRw ? 'Bika' : 'Save'}
              </button>
            </div>
          </form>
        </section>

        {/* RIGHT: SETTINGS - KUBIKA + SECURITY + ABOUT */}
        <div className="flex flex-col gap-3.5 lg:col-span-5">
          {/* Kubika & Memory */}
          <section className="surface-panel space-y-3 rounded-2xl p-4">
            <div className="flex items-center gap-2 border-b border-blue-900/40 pb-2 text-xs font-bold uppercase tracking-wide text-sky-300">
              <Brain className="h-3.5 w-3.5" />
              <span>{isRw ? 'Kubika & Memory' : 'Storage & Memory'}</span>
            </div>

            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[13px] font-bold text-white">Memory</p>
                <p className="text-[11px] text-[#8FA5CA]">
                  {isRw ? `${memoriesCount} bibitswe (nta password)` : `${memoriesCount} saved facts`}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.memoryEnabled}
                onClick={() => update({ memoryEnabled: !settings.memoryEnabled })}
                className={`relative flex h-7 w-12 shrink-0 items-center rounded-full px-1 transition-colors ${
                  settings.memoryEnabled ? 'justify-end bg-blue-600' : 'justify-start bg-[#101F3A]'
                }`}
              >
                <span className="h-5 w-5 rounded-full bg-white shadow" />
              </button>
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-blue-900/35 pt-2.5">
              <div>
                <p className="text-[12px] font-semibold text-white">
                  {isRw ? 'Auto-learn Memory' : 'Auto-learn Memory'}
                </p>
                <p className="text-[11px] text-[#8FA5CA]">
                  {isRw ? 'Bika iby’ingenzi gusa.' : 'Save key facts automatically.'}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.autoLearnMemory}
                onClick={() => update({ autoLearnMemory: !settings.autoLearnMemory })}
                className={`relative flex h-7 w-12 shrink-0 items-center rounded-full px-1 transition-colors ${
                  settings.autoLearnMemory ? 'justify-end bg-blue-600' : 'justify-start bg-[#101F3A]'
                }`}
              >
                <span className="h-5 w-5 rounded-full bg-white shadow" />
              </button>
            </div>

            {/* Storage Usage Meter */}
            <div className="rounded-xl border border-blue-900/50 bg-[#040914] p-2.5">
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="flex items-center gap-1 font-medium text-blue-100">
                  <HardDrive className="h-3.5 w-3.5 text-sky-400" />
                  {isRw ? 'Umwanya ukoreshejwe' : 'Storage used'}
                </span>
                <span className="font-mono text-[#9BB0D3] tabular-nums">
                  {storageUsage.usedLabel} / {storageUsage.remainingLabel} ({storageUsage.percentUsed}%)
                </span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#0E1B36]">
                <div
                  className={`h-full rounded-full ${storageBarColor}`}
                  style={{ width: `${Math.max(2, storageUsage.percentUsed)}%` }}
                />
              </div>
            </div>

            {/* Memory Action Buttons */}
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={onViewMemory}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-blue-800/70 bg-[#0B1730] px-2.5 text-[11px] font-semibold text-blue-100 hover:bg-[#102247]"
              >
                <Eye className="h-3.5 w-3.5 text-sky-300" />
                <span>{isRw ? 'Reba Memory' : 'View Memory'}</span>
              </button>
              <button
                type="button"
                onClick={onDownloadMemory}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-blue-800/70 bg-[#0B1730] px-2.5 text-[11px] font-semibold text-blue-100 hover:bg-[#102247]"
              >
                <Download className="h-3.5 w-3.5 text-sky-300" />
                <span>{isRw ? 'Download' : 'Download'}</span>
              </button>
              <button
                type="button"
                disabled={memoriesCount === 0}
                onClick={() => setConfirmClearMem(true)}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-red-900/60 bg-red-950/30 px-2.5 text-[11px] font-semibold text-red-200 hover:bg-red-950/60 disabled:opacity-40"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>{isRw ? 'Siba Memory' : 'Clear'}</span>
              </button>
            </div>

            {confirmClearMem && (
              <div className="flex items-center justify-between gap-2 rounded-lg border border-red-500/40 bg-red-950/35 px-2.5 py-2 text-[11px] text-red-100">
                <span>{isRw ? 'Siba Memory yose?' : 'Clear all memories?'}</span>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      onClearAllMemories();
                      setConfirmClearMem(false);
                    }}
                    className="rounded-md bg-red-600 px-2 py-1 font-semibold text-white"
                  >
                    {isRw ? 'Yego' : 'Yes'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClearMem(false)}
                    className="rounded-md border border-blue-800/70 bg-[#0B1730] px-2 py-1 text-blue-100"
                  >
                    {isRw ? 'Oya' : 'No'}
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* PIN & Security */}
          <section className="surface-panel space-y-2.5 rounded-2xl p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                <KeyRound className="h-3.5 w-3.5 text-sky-400" />
                <span>{isRw ? 'PIN y’Umutekano' : 'Security PIN'}</span>
              </div>
              <span
                className={`text-[11px] font-semibold ${
                  security.pinEnabled ? 'text-emerald-300' : 'text-[#8FA5CA]'
                }`}
              >
                {security.pinEnabled ? 'ON' : 'OFF'}
              </span>
            </div>
            <form onSubmit={handleSavePin} className="flex flex-wrap gap-1.5">
              <input
                type="password"
                inputMode="numeric"
                maxLength={6}
                value={pinDraft}
                onChange={(e) => setPinDraft(e.target.value.replace(/\D/g, ''))}
                placeholder={isRw ? 'PIN (4-6 imibare)' : 'PIN (4-6 digits)'}
                className="min-h-[36px] flex-1 rounded-lg border border-blue-900/60 bg-[#040914] px-2.5 font-mono text-xs text-white focus:border-blue-500 focus:outline-none"
              />
              <button
                type="submit"
                className="min-h-[36px] rounded-lg bg-blue-600 px-3 text-xs font-semibold text-white hover:bg-blue-500"
              >
                {security.pinEnabled ? (isRw ? 'Hindura' : 'Change') : isRw ? 'Shiraho' : 'Set'}
              </button>
              {security.pinEnabled && (
                <button
                  type="button"
                  onClick={handleRemovePin}
                  className="min-h-[36px] rounded-lg border border-red-500/40 px-2.5 text-xs font-semibold text-red-200 hover:bg-red-950/40"
                >
                  {isRw ? 'Kura' : 'Off'}
                </button>
              )}
            </form>
            {pinFeedback && <p className="text-[11px] text-sky-300">{pinFeedback}</p>}

            <div className="flex flex-wrap items-center gap-2 border-t border-blue-900/35 pt-2.5">
              <button
                type="button"
                onClick={onOpenSecurity}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-blue-800/70 bg-[#0B1730] px-2.5 text-[11px] font-semibold text-blue-100"
              >
                <Shield className="h-3.5 w-3.5 text-sky-400" />
                <span>Security</span>
              </button>

              {/* Dieudonne Admin Dashboard button (Black & Gold) */}
              <button
                type="button"
                onClick={onOpenAdminDashboard}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-amber-500/50 bg-amber-950/40 px-3 text-[11px] font-bold text-amber-200 hover:bg-amber-900/50"
              >
                <Crown className="h-3.5 w-3.5 text-amber-400" />
                <span>Admin Dashboard</span>
              </button>

              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-blue-900/60 px-2.5 text-[11px] text-[#9BB0D3] hover:text-red-300"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>{isRw ? 'Subiza Demo' : 'Reset'}</span>
                </button>
              ) : (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      onResetAllData();
                      setConfirmReset(false);
                    }}
                    className="rounded-lg bg-red-600 px-2.5 py-1 text-[11px] font-bold text-white"
                  >
                    {isRw ? 'Emeza' : 'Confirm'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="rounded-lg border border-blue-900/60 px-2 py-1 text-[11px] text-[#9BB0D3]"
                  >
                    {isRw ? 'Oya' : 'No'}
                  </button>
                </div>
              )}
            </div>
          </section>

          {/* Install App (PWA) & Local Account Backup */}
          <section className="surface-panel space-y-2.5 rounded-2xl p-4">
            <div className="flex items-center gap-1.5 text-xs font-bold text-white">
              <UserCheck className="h-3.5 w-3.5 text-sky-400" />
              <span>
                {isRw
                  ? `Konti ya ${settings.userName || 'Dieudonne'} & App`
                  : `${settings.userName || 'Dieudonne'} Account & App`}
              </span>
            </div>
            <p className="text-[11px] leading-snug text-[#8FA5CA]">
              {isRw
                ? 'Memory, Level, chats na gahunda yawe bibikwa kuri iyi telefoni (nta Firebase cloud login). Koresha Export/Import JSON kugira ngo ubijyane ku yindi telefoni. Nta password za Facebook, Instagram cyangwa Gmail zibikwa.'
                : 'Your Memory, Level, chats, and daily plan stay locally on this device. Use JSON Export/Import to move them to another phone. Social/Gmail passwords are never stored.'}
            </p>
            <PWAInstallButton language={settings.language} />
            {(onBackupDownload || onBackupImport) && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {onBackupDownload && (
                  <button
                    type="button"
                    onClick={() => {
                      onBackupDownload();
                      setBackupNotice(isRw ? 'Backup yamanuwe!' : 'Backup exported!');
                      window.setTimeout(() => setBackupNotice(null), 2200);
                    }}
                    className="inline-flex min-h-[34px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-blue-800/70 bg-[#0B1730] px-2.5 text-[11px] font-semibold text-blue-100 hover:bg-[#102247]"
                  >
                    <Download className="h-3.5 w-3.5 text-sky-300" />
                    <span>{isRw ? 'Bika Backup (JSON)' : 'Export Backup'}</span>
                  </button>
                )}
                {onBackupImport && (
                  <label className="inline-flex min-h-[34px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-blue-800/70 bg-[#0B1730] px-2.5 text-[11px] font-semibold text-blue-100 hover:bg-[#102247]">
                    <Upload className="h-3.5 w-3.5 text-sky-300" />
                    <span>{isRw ? 'Zana Backup' : 'Import Backup'}</span>
                    <input
                      type="file"
                      accept=".json,application/json"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        e.target.value = '';
                        if (!file) return;
                        const text = await file.text();
                        const ok = onBackupImport(text);
                        setBackupNotice(
                          ok
                            ? isRw
                              ? 'Konti yawe yagaruwe neza!'
                              : 'Account restored!'
                            : isRw
                            ? 'File ya backup si yo.'
                            : 'Invalid backup file.'
                        );
                        window.setTimeout(() => setBackupNotice(null), 2800);
                      }}
                    />
                  </label>
                )}
              </div>
            )}
            {backupNotice && <p className="text-[11px] text-emerald-300">{backupNotice}</p>}
          </section>

          {/* About */}
          <section className="surface-panel rounded-2xl p-4">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-blue-300">
              <Info className="h-3.5 w-3.5" />
              <span>About</span>
            </div>
            <div className="mt-2.5 flex items-center gap-3">
              <img
                src={APP_IMAGES.agentEmblem}
                alt="AI Agent Dieudonne w'i Rwamagana"
                referrerPolicy="no-referrer"
                className="h-11 w-11 shrink-0 rounded-xl border border-blue-500/25 object-cover"
              />
              <div className="min-w-0">
                <h2 className="text-sm font-bold leading-snug text-white">
                  AI Agent Dieudonne w'i Rwamagana
                </h2>
                <p className="text-xs font-semibold text-sky-300">Yakozwe na Dieudonne.</p>
              </div>
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-[#9BB0D3]">
              {isRw
                ? 'Yakozwe na Dieudonne. Dieudonne ni we muyobozi wayo.'
                : 'Created by Dieudonne. Dieudonne is its creator and leader.'}
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};

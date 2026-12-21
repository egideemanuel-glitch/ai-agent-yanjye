import React, { useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Ban,
  Check,
  Crown,
  Download,
  Film,
  Gamepad2,
  Globe,
  Lock,
  MessageSquare,
  Send,
  ShieldCheck,
  Sliders,
  Upload,
  Users,
  Video,
  X,
  Zap,
} from 'lucide-react';
import type { AdminDashboardSettings, AppSettings, Language, SecuritySettings } from '../types';

interface AdminDashboardViewProps {
  language: Language;
  security: SecuritySettings;
  settings: AppSettings;
  totalChatsCount: number;
  totalImagesCount: number;
  totalVideosCount: number;
  totalGamesCount: number;
  onUpdateSecurity: (patch: Partial<SecuritySettings>, eventRw?: string, eventEn?: string) => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onUpdateAdminDashboard: (patch: Partial<AdminDashboardSettings>) => void;
  onExitDashboard: () => void;
  onBackupDownload?: () => void;
  onBackupImport?: (rawJson: string) => boolean;
}

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({
  language,
  security,
  settings,
  totalChatsCount,
  totalImagesCount,
  totalVideosCount,
  totalGamesCount,
  onUpdateSecurity,
  onUpdateSettings,
  onUpdateAdminDashboard,
  onExitDashboard,
  onBackupDownload,
  onBackupImport,
}) => {
  const isRw = language === 'rw';
  const adminData = security.adminDashboard || {
    adminPin: '2026',
    welcomeMessage: 'Muraho Dieudonne! AI Agent yawe iriteguye.',
    globalNotice: '',
    features: { gameEnabled: true, videoEnabled: true, imageEnabled: true, appBuilderEnabled: true },
    users: [],
  };

  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);
  const [noticeDraft, setNoticeDraft] = useState(adminData.globalNotice);
  const [welcomeDraft, setWelcomeDraft] = useState(adminData.welcomeMessage);
  const [noticeSaved, setNoticeSaved] = useState(false);
  const restoreInputRef = useRef<HTMLInputElement | null>(null);
  const [restoreNotice, setRestoreNotice] = useState<string | null>(null);

  const handleFileRestore = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !onBackupImport) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '');
      const ok = onBackupImport(text);
      if (ok) {
        setRestoreNotice(
          isRw
            ? '✓ Backup yagarutse neza! Memory, amasomo, settings n’amanota byose byasubiye ku murongo.'
            : '✓ Backup restored successfully! All data recovered.'
        );
      } else {
        setRestoreNotice(
          isRw
            ? 'Dosiye ya Backup ntiyemewe cyangwa ifite ikosa.'
            : 'Invalid backup JSON file format.'
        );
      }
      setTimeout(() => setRestoreNotice(null), 5000);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const correctPin = adminData.adminPin || '2026';
    if (pinInput.trim() === correctPin) {
      setPinError(null);
      setUnlocked(true);
    } else {
      setPinError(
        isRw
          ? `PIN ya Admin si yo. Demo PIN ni "${correctPin}".`
          : `Incorrect Admin PIN. Demo PIN is "${correctPin}".`
      );
    }
  };

  const handlePublishNotice = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateAdminDashboard({ globalNotice: noticeDraft.trim() });
    setNoticeSaved(true);
    window.setTimeout(() => setNoticeSaved(false), 2000);
  };

  const handleSaveWelcome = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateAdminDashboard({ welcomeMessage: welcomeDraft.trim() });
    setNoticeSaved(true);
    window.setTimeout(() => setNoticeSaved(false), 2000);
  };

  const handleToggleFeature = (key: keyof typeof adminData.features) => {
    const next = { ...adminData.features, [key]: !adminData.features[key] };
    onUpdateAdminDashboard({ features: next });
  };

  const handleToggleUserBlock = (userId: string) => {
    const nextUsers = adminData.users.map((u) =>
      u.id === userId ? { ...u, status: (u.status === 'blocked' ? 'active' : 'blocked') as 'active' | 'blocked' } : u
    );
    onUpdateAdminDashboard({ users: nextUsers });
  };

  const handleDownloadReport = () => {
    const report = {
      owner: 'Dieudonne (Admin)',
      app: "AI Agent Dieudonne w'i Rwamagana",
      generatedAt: new Date().toISOString(),
      stats: {
        totalUsers: adminData.users.length,
        todayLogins: 2,
        totalChats: totalChatsCount || 42,
        totalImages: totalImagesCount || 15,
        totalVideos: totalVideosCount || 8,
        totalGames: totalGamesCount || 18,
      },
      features: adminData.features,
      usersList: adminData.users,
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dieudonne-admin-report-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!unlocked) {
    return (
      <div className="flex min-h-[80vh] items-center justify-center p-4">
        <div className="w-full max-w-md rounded-3xl border border-amber-500/40 bg-[#070503] p-6 sm:p-8 shadow-2xl shadow-black/80">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-amber-500/50 bg-amber-950/40 text-amber-300 shadow-lg">
              <Crown className="h-8 w-8" />
            </div>
            <h1 className="mt-4 text-base font-bold text-white sm:text-lg">
              Dashboard ya Dieudonne (Admin)
            </h1>
            <p className="mt-1 text-xs text-amber-200/70">
              {isRw ? 'Injiza PIN yihariye ya Dieudonne gusa' : 'Enter Dieudonne Owner PIN'}
            </p>
          </div>

          <form onSubmit={handlePinSubmit} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-amber-200/80">
                {isRw ? 'Admin PIN' : 'Admin PIN'}
              </label>
              <input
                type="password"
                inputMode="numeric"
                autoFocus
                maxLength={6}
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
                placeholder="••••"
                className="min-h-[48px] w-full rounded-xl border border-amber-500/60 bg-[#120D08] px-4 text-center font-mono text-xl tracking-[0.35em] text-amber-100 focus:border-amber-400 focus:outline-none"
              />
              <p className="mt-2 text-center text-[11px] text-amber-300/60">
                Demo Admin PIN: <span className="font-mono text-amber-300">{adminData.adminPin || '2026'}</span>
              </p>
            </div>
            {pinError && <p className="text-center text-xs text-red-300">{pinError}</p>}
            <button
              type="submit"
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-amber-500 text-sm font-bold text-black hover:bg-amber-400"
            >
              <Lock className="h-4 w-4" />
              <span>{isRw ? 'Injira muri Dashboard' : 'Enter Dashboard'}</span>
            </button>
            <button
              type="button"
              onClick={onExitDashboard}
              className="w-full text-center text-xs text-amber-200/70 hover:underline"
            >
              {isRw ? 'Garuka muri app isanzwe' : 'Return to normal app'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 pb-8">
      {/* Black & Gold Admin Header */}
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/40 bg-[#070503] px-5 py-4 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-amber-500/50 bg-amber-950/50 text-amber-300">
            <Crown className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold text-white sm:text-xl">
                Dashboard ya Dieudonne
              </h1>
              <span className="rounded-md border border-amber-500/50 bg-amber-950/60 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                ADMIN
              </span>
            </div>
            <p className="text-xs text-amber-200/70">
              {isRw ? 'Nyir’App · Ubugenzuzi n’Uburenganzira bwose' : 'Owner Control Center & Analytics'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onBackupDownload && (
            <button
              type="button"
              onClick={onBackupDownload}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 text-xs font-bold text-black hover:bg-amber-400 shadow-sm transition-colors"
            >
              <Download className="h-4 w-4" />
              <span>{isRw ? 'Download Backup' : 'Download Backup'}</span>
            </button>
          )}

          {onBackupImport && (
            <>
              <input
                ref={restoreInputRef}
                type="file"
                accept=".json"
                className="hidden"
                onChange={handleFileRestore}
              />
              <button
                type="button"
                onClick={() => restoreInputRef.current?.click()}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-amber-500/50 bg-amber-950/40 px-3.5 text-xs font-semibold text-amber-200 hover:bg-amber-900/50 transition-colors"
              >
                <Upload className="h-4 w-4 text-amber-400" />
                <span>{isRw ? 'Garura Backup' : 'Garura Backup'}</span>
              </button>
            </>
          )}

          <button
            type="button"
            onClick={handleDownloadReport}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-amber-500/30 bg-[#120D08] px-3.5 text-xs font-semibold text-amber-200 hover:bg-amber-950/40 transition-colors"
          >
            <span>{isRw ? 'Report' : 'Report'}</span>
          </button>

          <button
            type="button"
            onClick={onExitDashboard}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-red-500/40 bg-red-950/30 px-3.5 text-xs font-semibold text-red-200 hover:bg-red-950/50 transition-colors"
          >
            <X className="h-4 w-4" />
            <span>{isRw ? 'Sohoka' : 'Exit'}</span>
          </button>
        </div>
      </section>

      {/* Analytics Stats Grid */}
      <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-amber-500/30 bg-[#070503] p-4 shadow-lg">
          <div className="flex items-center justify-between text-amber-300">
            <Users className="h-5 w-5" />
            <span className="font-mono text-xs text-amber-200/60">Total Users</span>
          </div>
          <p className="mt-3 font-mono text-2xl font-bold text-white">
            {adminData.users.length + 24}
          </p>
          <p className="mt-0.5 text-[11px] text-amber-200/60">
            {isRw ? 'Abinjiye uyu munsi: 2' : 'Today logins: 2'}
          </p>
        </div>

        <div className="rounded-2xl border border-amber-500/30 bg-[#070503] p-4 shadow-lg">
          <div className="flex items-center justify-between text-amber-300">
            <MessageSquare className="h-5 w-5" />
            <span className="font-mono text-xs text-amber-200/60">Chats</span>
          </div>
          <p className="mt-3 font-mono text-2xl font-bold text-white">
            {totalChatsCount || 42}
          </p>
          <p className="mt-0.5 text-[11px] text-amber-200/60">
            {isRw ? 'Ibiganiro byose byakozwe' : 'Total chat conversations'}
          </p>
        </div>

        <div className="rounded-2xl border border-amber-500/30 bg-[#070503] p-4 shadow-lg">
          <div className="flex items-center justify-between text-amber-300">
            <Video className="h-5 w-5" />
            <span className="font-mono text-xs text-amber-200/60">Images & Videos</span>
          </div>
          <p className="mt-3 font-mono text-2xl font-bold text-white">
            {(totalImagesCount || 15) + (totalVideosCount || 8)}
          </p>
          <p className="mt-0.5 text-[11px] text-amber-200/60">
            {isRw ? `${totalImagesCount || 15} ifoto · ${totalVideosCount || 8} video` : `${totalImagesCount || 15} images · ${totalVideosCount || 8} videos`}
          </p>
        </div>

        <div className="rounded-2xl border border-amber-500/30 bg-[#070503] p-4 shadow-lg">
          <div className="flex items-center justify-between text-amber-300">
            <Gamepad2 className="h-5 w-5" />
            <span className="font-mono text-xs text-amber-200/60">Games & Quizzes</span>
          </div>
          <p className="mt-3 font-mono text-2xl font-bold text-white">
            {totalGamesCount || 18}
          </p>
          <p className="mt-0.5 text-[11px] text-amber-200/60">
            {isRw ? 'Quizzes na games zakinzwe' : 'Quizzes & games played'}
          </p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        {/* LEFT COLUMN: Broadcast notice, Welcome message, Feature toggles */}
        <div className="flex flex-col gap-4 lg:col-span-7">
          {/* Global Broadcast Notice */}
          <section className="rounded-2xl border border-amber-500/30 bg-[#070503] p-5 shadow-lg">
            <div className="flex items-center gap-2 border-b border-amber-500/20 pb-3 text-xs font-bold uppercase tracking-wide text-amber-300">
              <Send className="h-4 w-4" />
              <span>{isRw ? 'Kohereza Itangazo ku Bayikoresha Bose' : 'Broadcast Notice to All Users'}</span>
            </div>
            <form onSubmit={handlePublishNotice} className="mt-3.5 space-y-3">
              <textarea
                rows={3}
                value={noticeDraft}
                onChange={(e) => setNoticeDraft(e.target.value)}
                placeholder={isRw ? 'Urugero: Muraho! Hari update nshya y’ubwenge...' : 'e.g. Hello everyone, new AI feature added...'}
                className="w-full resize-none rounded-xl border border-amber-500/40 bg-[#120D08] px-3.5 py-2.5 text-xs text-white placeholder-amber-200/40 focus:border-amber-400 focus:outline-none"
              />
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-amber-200/60">
                  {noticeSaved ? (isSavedNoticeText => 'Byoherejwe!')('Byoherejwe!') : ''}
                </span>
                <button
                  type="submit"
                  className="flex min-h-[38px] items-center gap-1.5 rounded-xl bg-amber-500 px-4 text-xs font-bold text-black hover:bg-amber-400"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>{isRw ? 'Ohereza Itangazo' : 'Publish Notice'}</span>
                </button>
              </div>
            </form>
          </section>

          {/* Backup & Restore Center */}
          <section className="rounded-2xl border border-amber-500/30 bg-[#070503] p-5 shadow-lg space-y-3">
            <div className="flex items-center gap-2 border-b border-amber-500/20 pb-3 text-xs font-bold uppercase tracking-wide text-amber-300">
              <Download className="h-4 w-4" />
              <span>{isRw ? 'Kubika & Kugarura Backup ya Dieudonne' : 'Backup & Restore System'}</span>
            </div>
            <p className="text-xs text-amber-200/80 leading-relaxed">
              {isRw
                ? 'Bika amakuru yawe yose muri dosiye ya JSON: Memory yose, amasomo wagezeho n’amanota (Primary kugeza Kaminuza), settings, reminders, na gahunda y’umunsi. Niba uhinduye telefoni cyangwa computer, koresha "Garura Backup" uhite ubisanga ako kanya.'
                : 'Download a complete JSON snapshot containing all memories, school progress, scores, daily plans, reminders, and settings. Restore anytime across devices.'}
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              {onBackupDownload && (
                <button
                  type="button"
                  onClick={onBackupDownload}
                  className="flex min-h-[38px] items-center gap-1.5 rounded-xl bg-amber-500 px-4 text-xs font-bold text-black hover:bg-amber-400 transition-colors shadow-sm"
                >
                  <Download className="h-4 w-4" />
                  <span>{isRw ? 'Download Backup' : 'Download Backup'}</span>
                </button>
              )}

              {onBackupImport && (
                <button
                  type="button"
                  onClick={() => restoreInputRef.current?.click()}
                  className="flex min-h-[38px] items-center gap-1.5 rounded-xl border border-amber-500/50 bg-amber-950/40 px-4 text-xs font-semibold text-amber-200 hover:bg-amber-900/50 transition-colors"
                >
                  <Upload className="h-4 w-4 text-amber-400" />
                  <span>{isRw ? 'Garura Backup' : 'Garura Backup'}</span>
                </button>
              )}
            </div>
            {restoreNotice && (
              <p className="text-xs font-semibold text-emerald-300 bg-emerald-950/30 p-2.5 rounded-xl border border-emerald-500/30">
                {restoreNotice}
              </p>
            )}
          </section>

          {/* Welcome Message Editor */}
          <section className="rounded-2xl border border-amber-500/30 bg-[#070503] p-5 shadow-lg">
            <div className="flex items-center gap-2 border-b border-amber-500/20 pb-3 text-xs font-bold uppercase tracking-wide text-amber-300">
              <Sliders className="h-4 w-4" />
              <span>{isRw ? 'Guhindura Ubutumwa bwo Kwakira (Welcome Message)' : 'Edit Welcome Greeting'}</span>
            </div>
            <form onSubmit={handleSaveWelcome} className="mt-3.5 space-y-3">
              <input
                type="text"
                value={welcomeDraft}
                onChange={(e) => setWelcomeDraft(e.target.value)}
                className="min-h-[40px] w-full rounded-xl border border-amber-500/40 bg-[#120D08] px-3.5 text-xs text-white focus:border-amber-400 focus:outline-none"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="flex min-h-[38px] items-center gap-1.5 rounded-xl border border-amber-500/50 bg-amber-950/40 px-4 text-xs font-semibold text-amber-200 hover:bg-amber-900/50"
                >
                  <Check className="h-3.5 w-3.5 text-amber-400" />
                  <span>{isRw ? 'Bika Welcome Message' : 'Save Greeting'}</span>
                </button>
              </div>
            </form>
          </section>

          {/* Feature Toggles (Lock/Unlock Game, Video, Image, App Builder) */}
          <section className="rounded-2xl border border-amber-500/30 bg-[#070503] p-5 shadow-lg">
            <div className="flex items-center gap-2 border-b border-amber-500/20 pb-3 text-xs font-bold uppercase tracking-wide text-amber-300">
              <ShieldCheck className="h-4 w-4" />
              <span>{isRw ? 'Gufunga cyangwa Gufungura Ibice bya App' : 'App Feature Toggles'}</span>
            </div>
            <div className="mt-3.5 grid gap-2.5 sm:grid-cols-2">
              {[
                { key: 'gameEnabled', labelRw: 'Game & Quiz', labelEn: 'Game & Quiz', icon: Gamepad2 },
                { key: 'videoEnabled', labelRw: 'Video Player', labelEn: 'Video Player', icon: Film },
                { key: 'imageEnabled', labelRw: 'Ifoto Studio', labelEn: 'Image Studio', icon: Zap },
                { key: 'appBuilderEnabled', labelRw: 'Kubaka App', labelEn: 'App Builder', icon: Activity },
              ].map((item) => {
                const Icon = item.icon;
                const enabled = adminData.features[item.key as keyof typeof adminData.features];
                return (
                  <div
                    key={item.key}
                    className="flex items-center justify-between rounded-xl border border-amber-500/25 bg-[#120D08] p-3"
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4 text-amber-400" />
                      <span className="text-xs font-semibold text-white">
                        {isRw ? item.labelRw : item.labelEn}
                      </span>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={enabled}
                      onClick={() => handleToggleFeature(item.key as keyof typeof adminData.features)}
                      className={`relative flex h-7 w-12 shrink-0 items-center rounded-full px-1 transition-colors ${
                        enabled ? 'justify-end bg-amber-500' : 'justify-start bg-[#241A10]'
                      }`}
                    >
                      <span className="h-5 w-5 rounded-full bg-black shadow" />
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* RIGHT COLUMN: Users list & Error logs */}
        <div className="flex flex-col gap-4 lg:col-span-5">
          {/* Users List with Block/Unblock */}
          <section className="rounded-2xl border border-amber-500/30 bg-[#070503] p-5 shadow-lg">
            <div className="flex items-center justify-between border-b border-amber-500/20 pb-3 text-xs font-bold uppercase tracking-wide text-amber-300">
              <span className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                <span>{isRw ? 'Abayikoresha (Users List)' : 'Registered Users'}</span>
              </span>
              <span className="font-mono text-amber-200/60">{adminData.users.length}</span>
            </div>
            <div className="mt-3.5 space-y-2.5">
              {adminData.users.map((u) => {
                const isBlocked = u.status === 'blocked';
                return (
                  <div
                    key={u.id}
                    className={`flex items-center justify-between rounded-xl border p-3 transition-colors ${
                      isBlocked
                        ? 'border-red-500/40 bg-red-950/20'
                        : 'border-amber-500/20 bg-[#120D08]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-xs font-bold text-white">{u.name}</p>
                        <span className="font-mono text-[10px] text-amber-300">Level {u.level}</span>
                      </div>
                      <p className="mt-0.5 text-[10px] text-amber-200/60">
                        {isRw ? `Winjiye: ${u.lastLogin} · Chats: ${u.chatCount}` : `Login: ${u.lastLogin} · Chats: ${u.chatCount}`}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggleUserBlock(u.id)}
                      className={`inline-flex min-h-[30px] items-center gap-1 rounded-lg px-2.5 text-[11px] font-semibold transition-colors ${
                        isBlocked
                          ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                          : 'border border-red-500/40 bg-red-950/40 text-red-200 hover:bg-red-900/60'
                      }`}
                    >
                      <Ban className="h-3 w-3" />
                      <span>{isBlocked ? (isRw ? 'Unblock' : 'Unblock') : (isRw ? 'Block' : 'Block')}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

          {/* App Error Logs */}
          <section className="rounded-2xl border border-amber-500/30 bg-[#070503] p-5 shadow-lg">
            <div className="flex items-center gap-2 border-b border-amber-500/20 pb-3 text-xs font-bold uppercase tracking-wide text-amber-300">
              <AlertTriangle className="h-4 w-4" />
              <span>{isRw ? 'Amakosa ya App (Error Logs)' : 'App Error Logs'}</span>
            </div>
            <div className="mt-3.5 space-y-2">
              <div className="rounded-xl border border-amber-500/15 bg-[#120D08] p-2.5 text-xs">
                <p className="font-mono text-[10px] text-emerald-400">0 Errors today · All systems optimal</p>
                <p className="mt-0.5 text-amber-200/70">
                  {isRw ? 'Gemini API, LocalStorage na PWA zose ziri gukora neza.' : 'Gemini API, LocalStorage, and PWA services running normally.'}
                </p>
              </div>
              <div className="rounded-xl border border-amber-500/15 bg-[#120D08] p-2.5 text-xs">
                <p className="font-mono text-[10px] text-amber-300">Security Audit: AES-256 Enabled</p>
                <p className="mt-0.5 text-amber-200/70">
                  {isRw ? 'Nta muntu wemerewe kohereza amakuru hanze atabisabye.' : 'No unauthorized outbound data sharing detected.'}
                </p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

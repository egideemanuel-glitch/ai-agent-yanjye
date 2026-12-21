import React, { useState } from 'react';
import {
  ShieldCheck,
  Lock,
  KeyRound,
  Download,
  Upload,
  Check,
  EyeOff,
  Smartphone,
} from 'lucide-react';
import type { Language, SecuritySettings } from '../types';
import { APP_IMAGES } from '../data/assets';

interface SecurityViewProps {
  language: Language;
  security: SecuritySettings;
  onUpdateSecurity: (patch: Partial<SecuritySettings>, auditEventRw?: string, auditEventEn?: string) => void;
  onBackupDownload: () => void;
  onBackupImport: (rawJson: string) => boolean;
  onLockNow: () => void;
}

export const SecurityView: React.FC<SecurityViewProps> = ({
  language,
  security,
  onUpdateSecurity,
  onBackupDownload,
  onBackupImport,
  onLockNow,
}) => {
  const isRw = language === 'rw';
  const [newPass, setNewPass] = useState('');
  const [passNotice, setPassNotice] = useState<string | null>(null);
  const [importText, setImportText] = useState('');
  const [backupNotice, setBackupNotice] = useState<string | null>(null);

  const handleSavePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPass.trim().length < 4) {
      setPassNotice(
        isRw
          ? 'Password igomba kugira nibura inyuguti 4.'
          : 'Password must be at least 4 characters.'
      );
      return;
    }
    onUpdateSecurity(
      { password: newPass.trim() },
      'Password y’umutekano yahinduwe neza.',
      'Security lock password updated.'
    );
    setNewPass('');
    setPassNotice(isRw ? 'Password yahinduwe neza!' : 'Password saved!');
  };

  const generateNew2FA = () => {
    const code = String(Math.floor(100000 + Math.random() * 900000));
    onUpdateSecurity(
      { lastDemo2FACode: code },
      'Code nshya ya 2FA yateguwe.',
      'Generated a fresh demo 2FA code.'
    );
  };

  const handleImport = () => {
    const ok = onBackupImport(importText);
    if (ok) {
      setImportText('');
      setBackupNotice(
        isRw ? 'Backup yasubijwemo neza!' : 'Backup restored successfully!'
      );
    } else {
      setBackupNotice(
        isRw ? 'JSON ya backup ntisobanutse.' : 'Invalid backup JSON format.'
      );
    }
  };

  const ToggleRow: React.FC<{
    title: string;
    desc: string;
    enabled: boolean;
    onToggle: () => void;
    icon: React.ReactNode;
  }> = ({ title, desc, enabled, onToggle, icon }) => (
    <div className="flex items-start justify-between gap-4 py-4 first:pt-0 last:pb-0">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 text-sky-400">{icon}</div>
        <div>
          <h3 className="text-sm font-bold text-white">{title}</h3>
          <p className="mt-0.5 text-xs leading-relaxed text-[#8FA5CA]">{desc}</p>
        </div>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={enabled}
        onClick={onToggle}
        className={`relative flex h-8 w-14 shrink-0 items-center rounded-full px-1 transition-colors ${
          enabled ? 'bg-blue-600 justify-end' : 'bg-[#101F3A] justify-start'
        }`}
      >
        <span className="h-6 w-6 rounded-full bg-white shadow" />
      </button>
    </div>
  );

  return (
    <div className="flex flex-col gap-6 pb-4">
      {/* Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-blue-900/50 bg-[#050C1A]">
        <img
          src={APP_IMAGES.securityBanner}
          alt="Security vault dial"
          referrerPolicy="no-referrer"
          className="h-44 w-full object-cover opacity-65 sm:h-52"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#030712] via-[#030712]/65 to-transparent" />
        <div className="absolute inset-0 flex flex-col justify-end p-5 sm:p-6">
          <p className="text-xs font-medium text-sky-300">
            {isRw ? 'Umutekano wa App · Privacy ya Dieudonne' : 'App Security · Dieudonne Privacy Vault'}
          </p>
          <div className="mt-1 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <h1 className="text-2xl font-bold text-white sm:text-3xl">
              {isRw ? 'Umutekano & Backup' : 'Security & Backup'}
            </h1>
            <button
              type="button"
              onClick={onLockNow}
              className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-xs font-bold text-white whitespace-nowrap hover:bg-blue-500"
            >
              <Lock className="h-4 w-4" />
              <span>{isRw ? 'Funga App (Gerageza Login + 2FA)' : 'Lock App (Test Login + 2FA)'}</span>
            </button>
          </div>
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Core Protection Toggles */}
        <section className="surface-panel rounded-3xl p-5 sm:p-6 lg:col-span-7">
          <h2 className="text-lg font-bold text-white">
            {isRw ? 'Ibirinda Konti Yawe' : 'Protection Controls'}
          </h2>
          <div className="mt-4 divide-y divide-blue-900/40">
            <ToggleRow
              icon={<Smartphone className="h-5 w-5" />}
              title={isRw ? '2FA (Two-Factor Authentication)' : '2FA (Two-Factor Authentication)'}
              desc={
                isRw
                  ? 'Isaba code y’ibanga ya 6 digits nyuma ya password.'
                  : 'Requires a 6-digit demo verification code after password.'
              }
              enabled={security.twoFactorEnabled}
              onToggle={() =>
                onUpdateSecurity(
                  { twoFactorEnabled: !security.twoFactorEnabled },
                  !security.twoFactorEnabled ? '2FA yafunguwe.' : '2FA yafunzwe.',
                  !security.twoFactorEnabled ? '2FA enabled.' : '2FA disabled.'
                )
              }
            />
            <ToggleRow
              icon={<ShieldCheck className="h-5 w-5" />}
              title={isRw ? 'Encryption (AES-256 Demo)' : 'Local Encryption (AES-256 Demo)'}
              desc={
                isRw
                  ? 'Amakuru yawe na memory bibikwa birinzwe kuri telefoni yawe.'
                  : 'Marks your memory and settings as locally encrypted.'
              }
              enabled={security.encryptionEnabled}
              onToggle={() =>
                onUpdateSecurity(
                  { encryptionEnabled: !security.encryptionEnabled },
                  'Igenamiterere rya encryption ryahinduwe.',
                  'Encryption setting updated.'
                )
              }
            />
            <ToggleRow
              icon={<EyeOff className="h-5 w-5" />}
              title={
                isRw
                  ? 'Ntishyire amakuru hanze itambajije'
                  : 'Never share data without asking'
              }
              desc={
                isRw
                  ? 'AI na Social Hub bigomba kubanza kukubaza buri gihe.'
                  : 'Blocks external sharing or publishing until you explicitly confirm.'
              }
              enabled={security.askBeforeExternalShare}
              onToggle={() =>
                onUpdateSecurity(
                  { askBeforeExternalShare: !security.askBeforeExternalShare },
                  'Itegeko ryo kutohereza amakuru hanze ryahinduwe.',
                  'External sharing permission rule updated.'
                )
              }
            />
            <ToggleRow
              icon={<Lock className="h-5 w-5" />}
              title={isRw ? 'PIN yo gufungura App' : 'PIN App Lock'}
              desc={
                isRw
                  ? 'Nuyifungura, ushobora gufungura app ukoresheje PIN ngufi y’imibare 4–6.'
                  : 'Allow fast unlocking with an optional 4–6 digit numeric PIN.'
              }
              enabled={security.pinEnabled}
              onToggle={() =>
                onUpdateSecurity(
                  { pinEnabled: !security.pinEnabled },
                  !security.pinEnabled ? 'PIN yo gufungura app yafunguwe.' : 'PIN yo gufungura app yafunzwe.',
                  !security.pinEnabled ? 'PIN app lock enabled.' : 'PIN app lock disabled.'
                )
              }
            />
            <ToggleRow
              icon={<Lock className="h-5 w-5" />}
              title={isRw ? 'Saba Login buri gihe ufunguye' : 'Require Login on App Open'}
              desc={
                isRw
                  ? 'Nuyifungura, app izajya ibanza igusabe password (na 2FA).'
                  : 'Shows the password & 2FA lock screen on next page reload.'
              }
              enabled={security.requireLoginOnOpen}
              onToggle={() =>
                onUpdateSecurity(
                  { requireLoginOnOpen: !security.requireLoginOnOpen },
                  'Login ku ifungura ryahinduwe.',
                  'Login-on-open preference updated.'
                )
              }
            />
          </div>
        </section>

        {/* Password & 2FA Code Card */}
        <section className="surface-panel rounded-3xl p-5 sm:p-6 lg:col-span-5">
          <h2 className="text-lg font-bold text-white">
            {isRw ? 'Password & Code ya 2FA' : 'Password & 2FA Code'}
          </h2>
          <p className="mt-1 text-xs text-[#8FA5CA]">
            {isRw
              ? `Password y’ubu (demo): "${security.password}"`
              : `Current demo password: "${security.password}"`}
          </p>

          <form onSubmit={handleSavePassword} className="mt-4 space-y-3">
            <input
              type="password"
              value={newPass}
              onChange={(e) => setNewPass(e.target.value)}
              placeholder={isRw ? 'Andika password nshya...' : 'Enter new password...'}
              className="min-h-[44px] w-full rounded-xl border border-blue-900/60 bg-[#040914] px-3.5 text-sm text-white placeholder-[#5F759C] focus:border-blue-500 focus:outline-none"
            />
            <button
              type="submit"
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-xs font-bold text-white hover:bg-blue-500"
            >
              <KeyRound className="h-4 w-4" />
              <span>{isRw ? 'Bika Password Nshya' : 'Save New Password'}</span>
            </button>
            {passNotice && <p className="text-xs text-sky-300">{passNotice}</p>}
          </form>

          <div className="mt-5 border-t border-blue-900/40 pt-4">
            <p className="text-xs font-medium text-[#9BB0D3]">
              {isRw ? 'PIN yo gufungura (4–6 imibare):' : 'App Unlock PIN (4–6 digits):'}
            </p>
            <div className="mt-2 flex items-center gap-2">
              <input
                type="password"
                inputMode="numeric"
                maxLength={6}
                defaultValue={security.pinCode}
                onBlur={(e) => {
                  const clean = e.target.value.replace(/\D/g, '').slice(0, 6);
                  if (clean.length >= 4 && clean !== security.pinCode) {
                    onUpdateSecurity(
                      { pinCode: clean },
                      'PIN yo gufungura app yahinduwe.',
                      'App unlock PIN updated.'
                    );
                  }
                }}
                placeholder="2026"
                className="min-h-[40px] w-32 rounded-xl border border-blue-900/60 bg-[#040914] px-3 text-center font-mono text-sm text-white focus:border-blue-500 focus:outline-none"
              />
              <span className="text-[11px] text-[#6F86AE]">
                {isRw ? `PIN y’ubu: ${security.pinCode}` : `Current: ${security.pinCode}`}
              </span>
            </div>
          </div>

          <div className="mt-5 border-t border-blue-900/40 pt-4">
            <p className="text-xs font-medium text-[#9BB0D3]">
              {isRw ? 'Code ya 2FA (demo):' : 'Demo 2FA Code:'}
            </p>
            <div className="mt-2 flex items-center justify-between rounded-xl border border-blue-500/30 bg-[#040914] px-4 py-3">
              <span className="font-mono text-xl font-bold tracking-[0.2em] text-sky-300 tabular-nums">
                {security.lastDemo2FACode}
              </span>
              <button
                type="button"
                onClick={generateNew2FA}
                className="min-h-[36px] rounded-lg border border-blue-800/70 px-3 text-xs font-semibold text-blue-200 hover:bg-[#0D1E3D]"
              >
                {isRw ? 'Hindura' : 'Refresh'}
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Backup & Restore + Audit Log */}
      <div className="grid gap-5 lg:grid-cols-12">
        <section className="surface-panel rounded-3xl p-5 sm:p-6 lg:col-span-6">
          <h2 className="text-lg font-bold text-white">
            {isRw ? 'Backup ya Memory & Amakuru' : 'Memory & Data Backup'}
          </h2>
          <p className="mt-1 text-xs text-[#8FA5CA]">
            {isRw ? 'Backup iheruka:' : 'Last backup:'}{' '}
            <span className="font-mono text-blue-200 tabular-nums">
              {security.lastBackupAt || (isRw ? 'Ntayo' : 'None yet')}
            </span>
          </p>

          <button
            type="button"
            onClick={() => {
              onBackupDownload();
              setBackupNotice(
                isRw ? 'Backup ya JSON yamanuwe neza!' : 'JSON backup downloaded!'
              );
            }}
            className="mt-4 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-500"
          >
            <Download className="h-4 w-4" />
            <span>{isRw ? 'Manura Backup (JSON)' : 'Download Backup (JSON)'}</span>
          </button>

          <div className="mt-4">
            <label className="mb-1.5 block text-xs font-medium text-[#9BB0D3]">
              {isRw ? 'Subizamo Backup (Paste JSON):' : 'Restore from JSON:'}
            </label>
            <textarea
              rows={3}
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder='{"settings": ...}'
              className="w-full rounded-xl border border-blue-900/60 bg-[#040914] p-3 font-mono text-xs text-white placeholder-[#5F759C] focus:border-blue-500 focus:outline-none"
            />
            <button
              type="button"
              disabled={!importText.trim()}
              onClick={handleImport}
              className="mt-2 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-blue-800/70 bg-[#0B1730] px-4 text-xs font-semibold text-blue-100 hover:bg-[#102247] disabled:opacity-40"
            >
              <Upload className="h-4 w-4" />
              <span>{isRw ? 'Subizamo Amakuru' : 'Restore Backup'}</span>
            </button>
          </div>
          {backupNotice && <p className="mt-2 text-xs text-sky-300">{backupNotice}</p>}
        </section>

        <section className="surface-panel rounded-3xl p-5 sm:p-6 lg:col-span-6">
          <h2 className="text-lg font-bold text-white">
            {isRw ? 'Igenzura ry’Umutekano (Audit Log)' : 'Security Activity Log'}
          </h2>
          <div className="mt-4 divide-y divide-blue-900/40">
            {security.auditLog.slice(0, 6).map((item) => (
              <div key={item.id} className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0">
                <div className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
                  <p className="text-xs leading-relaxed text-[#D8E3F6]">
                    {isRw ? item.eventRw : item.eventEn}
                  </p>
                </div>
                <span className="shrink-0 font-mono text-[11px] text-[#6F86AE] tabular-nums">
                  {item.time}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

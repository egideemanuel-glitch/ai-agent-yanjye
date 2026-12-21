import React, { useState } from 'react';
import {
  ShieldAlert,
  Search,
  Download,
  Copy,
  Check,
  Loader2,
  ExternalLink,
  Lock,
  FileSearch,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { Language } from '../types';
import { MarkdownRenderer } from './MarkdownRenderer';

interface InvestigationViewProps {
  language: Language;
  isOnline: boolean;
}

export const InvestigationView: React.FC<InvestigationViewProps> = ({
  language,
  isOnline,
}) => {
  const isRw = language === 'rw';
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dossierText, setDossierText] = useState<string | null>(null);
  const [sources, setSources] = useState<Array<{ title?: string; url: string }>>([]);
  const [copied, setCopied] = useState(false);

  const presets = [
    {
      labelRw: 'Umuntu Uzwi / Umuyobozi',
      labelEn: 'Public Figure / Leader',
      q: 'Kora iperereza ku buzima n\'amateka ya',
    },
    {
      labelRw: 'Ikigo cyangwa Sosiyete',
      labelEn: 'Company or Institution',
      q: 'Kora iperereza kuikorera ry’ikigo',
    },
    {
      labelRw: 'Inkuru cyangwa Fake News',
      labelEn: 'News / Fake News Check',
      q: 'Genzura niba inkuru ivugwa ari ukuri cyangwa fake news kuri',
    },
    {
      labelRw: 'Science n’Umutekano wa Internet',
      labelEn: 'Science & Cybersecurity',
      q: 'Kora iperereza kuri gahunda n’ikoranabuhanga rya',
    },
  ];

  const handleInvestigate = async (overrideQuery?: string) => {
    const targetQ = overrideQuery || query;
    if (!targetQ.trim()) {
      setError(
        isRw
          ? 'Nyamuneka shyiramo icyo ushaka ko dukorera iperereza.'
          : 'Please enter a topic to investigate.'
      );
      return;
    }

    if (!isOnline) {
      setError(
        isRw
          ? 'Iperereza risaba interineti (Online Mode) kugira ngo rishakishe ku mbuga zose.'
          : 'Investigation requires an active internet connection to search multiple live web sources.'
      );
      return;
    }

    setLoading(true);
    setError(null);
    setDossierText(null);
    setSources([]);

    try {
      const res = await fetch('/api/gemini/investigate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: targetQ, language }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Investigation failed');
      }

      setDossierText(data.dossierText);
      setSources(data.sources || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!dossierText) return;
    navigator.clipboard.writeText(dossierText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleDownload = () => {
    if (!dossierText) return;
    const blob = new Blob([dossierText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `AI_Agent_Dieudonne_Dosiye_Iperereza_${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col gap-4 pb-8">
      {/* Header Banner */}
      <section className="surface-panel relative overflow-hidden rounded-2xl p-4 sm:p-6 border border-amber-500/30 bg-gradient-to-br from-[#0A0E1A] via-[#10172A] to-[#1E1B0E]">
        <div className="absolute right-3 top-3 opacity-10">
          <ShieldAlert className="h-24 w-24 text-amber-400" />
        </div>
        <div className="relative z-10 flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/20 px-2.5 py-1 text-[11px] font-bold text-amber-300 border border-amber-500/30">
              <Lock className="h-3 w-3" /> CIA VERIFIED INTELLIGENCE
            </span>
            <span className="text-xs text-amber-200/70">
              {isRw ? 'Ubutabera n’Iperereza Ryihariye' : 'Advanced Intelligence Dossier'}
            </span>
          </div>
          <h1 className="text-xl font-black tracking-tight text-white sm:text-2xl">
            {isRw ? 'Iperereza Mode · AI Agent Dieudonne' : 'Investigation Mode'}
          </h1>
          <p className="text-xs text-[#9BB0D3] max-w-xl">
            {isRw
              ? 'Shakisha amakuru kuri Google, genzura inkuru (fake news vs ukuri), kora dosiye irimo timeline, 5 Ws, n’ijanisha ry’ukuri mu buryo bwizewe.'
              : 'Search live sources, fact-check stories, generate verified intelligence dossiers with timelines, 5 Ws, and truth scores.'}
          </p>
        </div>
      </section>

      {/* Query Input Section */}
      <section className="surface-panel rounded-2xl p-4 sm:p-5 space-y-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleInvestigate();
          }}
          className="space-y-3"
        >
          <div>
            <label className="block text-xs font-semibold text-amber-300 mb-1.5">
              {isRw ? 'Shyiramo Ingingo y’Iperereza:' : 'Investigation Target / Query:'}
            </label>
            <div className="relative">
              <FileSearch className="absolute left-3.5 top-3.5 h-4 w-4 text-amber-400/70" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  isRw
                    ? 'Urugero: Perezida wa..., Sosiyete..., cyangwa Inkuru y’ibihuha...'
                    : 'e.g. Company name, public leader, or suspicious news claim...'
                }
                className="min-h-[46px] w-full rounded-xl border border-amber-500/40 bg-[#060A14] pl-10 pr-4 text-xs text-white placeholder-amber-200/30 focus:border-amber-400 focus:outline-none"
              />
            </div>
          </div>

          {/* Quick Presets */}
          <div>
            <p className="text-[11px] font-medium text-amber-200/70 mb-2">
              {isRw ? 'Ibyiciro by’Iperereza Byihuse:' : 'Quick Investigation Presets:'}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {presets.map((p, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    const presetText = `${p.q} `;
                    setQuery(presetText);
                  }}
                  className="flex items-center gap-2 rounded-xl border border-amber-500/20 bg-[#080E1B] p-2.5 text-left text-xs text-amber-200/90 hover:border-amber-400/50 hover:bg-amber-950/20 transition-all"
                >
                  <Sparkles className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                  <span>{isRw ? p.labelRw : p.labelEn}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-600 to-amber-500 px-6 text-xs font-bold text-black shadow-lg shadow-amber-600/20 hover:from-amber-500 hover:to-amber-400 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>{isRw ? 'Iperereza ririmo gukorwa...' : 'Investigating...'}</span>
                </>
              ) : (
                <>
                  <Search className="h-4 w-4" />
                  <span>{isRw ? 'Tangira Iperereza' : 'Start Investigation'}</span>
                </>
              )}
            </button>
            {dossierText && (
              <button
                type="button"
                onClick={() => {
                  setDossierText(null);
                  setQuery('');
                  setSources([]);
                }}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-red-500/30 bg-red-950/30 px-3.5 text-xs text-red-300 hover:bg-red-900/40"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>{isRw ? 'Siba Dosiye' : 'Clear Dossier'}</span>
              </button>
            )}
          </div>
        </form>

        {error && (
          <div className="rounded-xl border border-red-500/40 bg-red-950/30 p-3 text-xs text-red-200">
            {error}
          </div>
        )}
      </section>

      {/* Dossier Output Result */}
      {dossierText && (
        <section className="surface-panel rounded-2xl p-4 sm:p-6 border border-amber-500/40 space-y-4 bg-[#070C18]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-500/20 pb-3">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-amber-400" />
              <div>
                <h2 className="text-sm font-bold text-amber-300">
                  {isRw ? 'Dosiye y’Iperereza ya CIA' : 'Verified CIA Dossier'}
                </h2>
                <p className="text-[10px] text-amber-200/60">
                  {isRw ? 'Yakozwe na AI Agent Dieudonne w’i Rwamagana' : 'Prepared by AI Agent Dieudonne'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-950/40 px-3 text-xs font-semibold text-amber-200 hover:bg-amber-900/50"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? (isRw ? 'Byabikwe!' : 'Copied!') : 'Copy'}</span>
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-amber-500 px-3 text-xs font-bold text-black hover:bg-amber-400"
              >
                <Download className="h-3.5 w-3.5" />
                <span>{isRw ? 'Download Dosiye' : 'Download Dossier'}</span>
              </button>
            </div>
          </div>

          {/* Markdown Content */}
          <div className="prose prose-invert max-w-none text-xs sm:text-sm text-slate-200 leading-relaxed overflow-x-auto">
            <MarkdownRenderer content={dossierText} language={language} />
          </div>

          {/* Sources & Citations */}
          {sources.length > 0 && (
            <div className="mt-4 border-t border-amber-500/20 pt-4">
              <p className="text-xs font-bold text-amber-300 mb-2">
                {isRw ? 'Imbuga n’Isoko z’Amakuru (Sources):' : 'Verified Sources & Citations:'}
              </p>
              <div className="flex flex-col gap-1.5">
                {sources.map((src, i) => (
                  <a
                    key={i}
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-xs text-sky-400 hover:underline bg-[#040814] p-2 rounded-xl border border-blue-900/40"
                  >
                    <ExternalLink className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                    <span className="truncate">{src.title || src.url}</span>
                  </a>
                ))}
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
};

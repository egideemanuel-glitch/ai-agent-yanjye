import React, { useState } from 'react';
import {
  Check,
  Copy,
  FileText,
  Loader2,
  Printer,
  Sparkles,
} from 'lucide-react';
import type { CvResultData, Language } from '../types';
import { generateCvAndLetters } from '../utils/geminiClient';

interface CvBuilderViewProps {
  language: Language;
  defaultName: string;
  isOnline: boolean;
}

export const CvBuilderView: React.FC<CvBuilderViewProps> = ({
  language,
  defaultName,
  isOnline,
}) => {
  const isRw = language === 'rw';
  const [fullName, setFullName] = useState(defaultName || 'Dieudonne');
  const [location, setLocation] = useState('Rwamagana, Rwanda');
  const [contact, setContact] = useState('');
  const [education, setEducation] = useState('');
  const [skills, setSkills] = useState('');
  const [experience, setExperience] = useState('');
  const [targetJob, setTargetJob] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CvResultData | null>(null);
  const [copiedKey, setCopiedKey] = useState<'cv' | 'rw' | 'en' | null>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isOnline) {
      setError(
        isRw
          ? 'Uri offline. Fungura internet kugira ngo AI igukorere CV n’ibaruwa.'
          : 'You are offline. Reconnect to generate your CV and cover letters.'
      );
      return;
    }
    if (!targetJob.trim() && !skills.trim()) {
      setError(
        isRw
          ? 'Andika nibura ubumenyi bwawe n’akazi ushaka.'
          : 'Please enter at least your skills and target job.'
      );
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await generateCvAndLetters({
        fullName: fullName.trim() || 'Dieudonne',
        location: location.trim(),
        contact: contact.trim(),
        education: education.trim(),
        skills: skills.trim(),
        experience: experience.trim(),
        targetJob: targetJob.trim(),
        language,
      });
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async (key: 'cv' | 'rw' | 'en', text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey((c) => (c === key ? null : c)), 1800);
    } catch {
      // Ignore clipboard error
    }
  };

  const handlePrintPdf = () => {
    window.print();
  };

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-3.5 pb-6">
      {/* Form Section (hidden when printing CV PDF) */}
      <section className="surface-panel no-print rounded-2xl p-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600/20 text-sky-300">
            <FileText className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-base font-bold text-white sm:text-lg">
              {isRw ? 'Kora CV n’Ibaruwa y’Akazi' : 'CV & Cover Letter Builder'}
            </h1>
            <p className="text-[11px] text-[#8FA5CA]">
              {isRw
                ? 'Uzuza amakuru yawe — AI igukorera CV nziza (PDF) n’ibaruwa mu Kinyarwanda na English.'
                : 'Fill in your real details to build a printable CV plus RW & EN cover letters.'}
            </p>
          </div>
        </div>

        <form onSubmit={handleGenerate} className="mt-3.5 grid gap-2.5 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-[#9BB0D3]">
              {isRw ? 'Izina ryuzuye' : 'Full name'}
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Dieudonne ..."
              className="min-h-[38px] w-full rounded-xl border border-blue-900/60 bg-[#040914] px-3 text-xs text-white focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold text-[#9BB0D3]">
              {isRw ? 'Akazi ushaka' : 'Target job'}
            </label>
            <input
              type="text"
              value={targetJob}
              onChange={(e) => setTargetJob(e.target.value)}
              placeholder={isRw ? 'urugero: IT Support, Developer, Accountant...' : 'e.g. IT Support, Web Developer...'}
              className="min-h-[38px] w-full rounded-xl border border-blue-900/60 bg-[#040914] px-3 text-xs text-white focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold text-[#9BB0D3]">
              {isRw ? 'Telefoni / Email (optional)' : 'Phone / Email (optional)'}
            </label>
            <input
              type="text"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="+250 78... · email@..."
              className="min-h-[38px] w-full rounded-xl border border-blue-900/60 bg-[#040914] px-3 text-xs text-white focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold text-[#9BB0D3]">
              {isRw ? 'Aho utuye' : 'Location'}
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Rwamagana, Rwanda"
              className="min-h-[38px] w-full rounded-xl border border-blue-900/60 bg-[#040914] px-3 text-xs text-white focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block text-[11px] font-semibold text-[#9BB0D3]">
              {isRw ? 'Ishuri / Amashuri wize' : 'School / Education'}
            </label>
            <input
              type="text"
              value={education}
              onChange={(e) => setEducation(e.target.value)}
              placeholder={isRw ? 'urugero: S6 MPC, UR Computer Science, TSS Software...' : 'e.g. BSc Computer Science, High School Diploma...'}
              className="min-h-[38px] w-full rounded-xl border border-blue-900/60 bg-[#040914] px-3 text-xs text-white focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block text-[11px] font-semibold text-[#9BB0D3]">
              {isRw ? 'Ubumenyi (Skills)' : 'Skills'}
            </label>
            <input
              type="text"
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
              placeholder={isRw ? 'urugero: Python, HTML/CSS, Cybersecurity, English, Excel...' : 'e.g. Python, HTML/CSS, Excel, Communication...'}
              className="min-h-[38px] w-full rounded-xl border border-blue-900/60 bg-[#040914] px-3 text-xs text-white focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block text-[11px] font-semibold text-[#9BB0D3]">
              {isRw ? 'Uburambe / Imishinga wakoze (optional)' : 'Experience / Projects (optional)'}
            </label>
            <textarea
              rows={2}
              value={experience}
              onChange={(e) => setExperience(e.target.value)}
              placeholder={isRw ? 'urugero: Nakoze website, nize cybersecurity...' : 'e.g. Built personal web projects, volunteered...'}
              className="w-full resize-none rounded-xl border border-blue-900/60 bg-[#040914] px-3 py-2 text-xs text-white focus:border-blue-500 focus:outline-none"
            />
          </div>

          {error && (
            <p className="rounded-lg border border-red-500/40 bg-red-950/35 px-3 py-2 text-xs text-red-200 sm:col-span-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-xs font-bold text-white hover:bg-blue-500 disabled:opacity-50 sm:col-span-2"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>{isRw ? 'Ndi gukora CV n’ibaruwa...' : 'Building CV & cover letters...'}</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                <span>{isRw ? 'Kora CV & Ibaruwa (RW + EN)' : 'Generate CV & Cover Letters'}</span>
              </>
            )}
          </button>
        </form>
      </section>

      {/* Generated Printable CV + Bilingual Cover Letters */}
      {result && (
        <>
          <div className="no-print flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handlePrintPdf}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-emerald-600 px-4 text-xs font-bold text-white hover:bg-emerald-500"
            >
              <Printer className="h-4 w-4" />
              <span>{isRw ? 'Download PDF (Print)' : 'Download PDF (Print)'}</span>
            </button>
            <button
              type="button"
              onClick={() => void handleCopy('cv', result.cvText)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-blue-800/70 bg-[#0B1730] px-3.5 text-xs font-semibold text-blue-100 hover:bg-[#10254D]"
            >
              {copiedKey === 'cv' ? <Check className="h-4 w-4 text-emerald-300" /> : <Copy className="h-4 w-4" />}
              <span>{copiedKey === 'cv' ? (isRw ? 'Byakopiwe' : 'Copied') : 'Copy CV'}</span>
            </button>
          </div>

          {/* Crisp White-Paper Printable CV Area */}
          <article className="cv-print-area rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-xl sm:p-8">
            <header className="border-b-2 border-blue-700 pb-3">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                {result.structuredCv.fullName}
              </h2>
              <p className="mt-0.5 text-sm font-semibold text-blue-700">
                {result.structuredCv.targetRole}
              </p>
              <p className="mt-1 text-xs text-slate-600">{result.structuredCv.contactLine}</p>
            </header>

            <div className="mt-4 space-y-4 text-sm leading-relaxed">
              <section>
                <h3 className="text-xs font-bold uppercase tracking-wider text-blue-700">
                  {isRw ? 'Incamake (Profile)' : 'Professional Summary'}
                </h3>
                <p className="mt-1 text-slate-700">{result.structuredCv.summary}</p>
              </section>

              <section>
                <h3 className="text-xs font-bold uppercase tracking-wider text-blue-700">
                  {isRw ? 'Amashuri (Education)' : 'Education'}
                </h3>
                <p className="mt-1 whitespace-pre-line text-slate-700">
                  {result.structuredCv.education}
                </p>
              </section>

              <section>
                <h3 className="text-xs font-bold uppercase tracking-wider text-blue-700">
                  {isRw ? 'Ubumenyi (Skills)' : 'Key Skills'}
                </h3>
                <ul className="mt-1.5 flex flex-wrap gap-1.5">
                  {result.structuredCv.skills.map((skill, idx) => (
                    <li
                      key={`${skill}-${idx}`}
                      className="rounded-md bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-800"
                    >
                      {skill}
                    </li>
                  ))}
                </ul>
              </section>

              <section>
                <h3 className="text-xs font-bold uppercase tracking-wider text-blue-700">
                  {isRw ? 'Uburambe & Imishinga (Experience)' : 'Experience & Projects'}
                </h3>
                <p className="mt-1 whitespace-pre-line text-slate-700">
                  {result.structuredCv.experience}
                </p>
              </section>
            </div>
          </article>

          {/* Cover Letters: Kinyarwanda & English */}
          <div className="no-print grid gap-3.5 lg:grid-cols-2">
            <section className="surface-panel space-y-2.5 rounded-2xl p-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-bold text-sky-300">
                  Ibaruwa yo gusaba akazi (Kinyarwanda)
                </h3>
                <button
                  type="button"
                  onClick={() => void handleCopy('rw', result.coverLetterRw)}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-blue-800/70 bg-[#0B1730] px-2.5 text-[11px] font-semibold text-blue-100"
                >
                  {copiedKey === 'rw' ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>Copy</span>
                </button>
              </div>
              <pre className="whitespace-pre-wrap rounded-xl border border-blue-900/40 bg-[#040914] p-3 font-sans text-xs leading-relaxed text-[#E2EBF9]">
                {result.coverLetterRw}
              </pre>
            </section>

            <section className="surface-panel space-y-2.5 rounded-2xl p-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-bold text-sky-300">
                  Cover Letter (English)
                </h3>
                <button
                  type="button"
                  onClick={() => void handleCopy('en', result.coverLetterEn)}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-blue-800/70 bg-[#0B1730] px-2.5 text-[11px] font-semibold text-blue-100"
                >
                  {copiedKey === 'en' ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>Copy</span>
                </button>
              </div>
              <pre className="whitespace-pre-wrap rounded-xl border border-blue-900/40 bg-[#040914] p-3 font-sans text-xs leading-relaxed text-[#E2EBF9]">
                {result.coverLetterEn}
              </pre>
            </section>
          </div>
        </>
      )}
    </div>
  );
};

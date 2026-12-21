import React, { useMemo, useState } from 'react';
import {
  Search,
  Mail,
  Youtube,
  HardDrive,
  MapPin,
  Calendar,
  Languages,
  BrainCircuit,
  ArrowLeftRight,
  ChevronRight,
  FileText,
} from 'lucide-react';
import type { GoogleToolId, Language } from '../types';
import { SCHOOL_TRACKS } from '../data/schoolData';

interface GoogleViewProps {
  language: Language;
  onOpenGeminiAgent: () => void;
}

const PHRASE_DICT: Array<{ rw: string; en: string }> = [
  { rw: 'muraho', en: 'hello' },
  { rw: 'urakoze', en: 'thank you' },
  { rw: 'urakoze cyane', en: 'thank you very much' },
  { rw: 'nakozwe na dieudonne, umuyobozi wanjye', en: 'i was made by dieudonne, my leader' },
  { rw: 'umutekano wa mudasobwa', en: 'cybersecurity' },
  { rw: 'kwiga', en: 'to learn / study' },
  { rw: 'imibare', en: 'mathematics' },
  { rw: 'umushinga', en: 'project' },
  { rw: 'amakuru', en: 'how are you / news' },
  { rw: 'ejo hazaza', en: 'the future' },
  { rw: 'mwaramutse', en: 'good morning' },
];

export const GoogleView: React.FC<GoogleViewProps> = ({ language, onOpenGeminiAgent }) => {
  const isRw = language === 'rw';
  const [activeTool, setActiveTool] = useState<GoogleToolId>('search');
  const [searchQuery, setSearchQuery] = useState('Python');
  const [translateDir, setTranslateDir] = useState<'rw-en' | 'en-rw'>('rw-en');
  const [translateInput, setTranslateInput] = useState('Muraho Dieudonne, urakoze cyane!');

  const tools: Array<{
    id: GoogleToolId;
    name: string;
    descRw: string;
    descEn: string;
    icon: React.ComponentType<{ className?: string }>;
    accent: string;
  }> = [
    {
      id: 'search',
      name: 'Google Search',
      descRw: 'Shakisha mu masomo n’ubumenyi',
      descEn: 'Search lessons & knowledge',
      icon: Search,
      accent: '#60A5FA',
    },
    {
      id: 'gmail',
      name: 'Gmail',
      descRw: 'Ibaruwa n’ubutumwa bw’ingenzi',
      descEn: 'Demo inbox & replies',
      icon: Mail,
      accent: '#F87171',
    },
    {
      id: 'youtube',
      name: 'YouTube',
      descRw: 'Amasomo y’amashusho',
      descEn: 'Curated learning videos',
      icon: Youtube,
      accent: '#EF4444',
    },
    {
      id: 'drive',
      name: 'Drive',
      descRw: 'Amafiles na Backup',
      descEn: 'Files & backups',
      icon: HardDrive,
      accent: '#34D399',
    },
    {
      id: 'maps',
      name: 'Maps',
      descRw: 'Kigali Innovation Spots',
      descEn: 'Kigali landmarks & routes',
      icon: MapPin,
      accent: '#2DD4BF',
    },
    {
      id: 'calendar',
      name: 'Calendar',
      descRw: 'Gahunda y’umunsi ya Dieudonne',
      descEn: 'Dieudonne’s daily schedule',
      icon: Calendar,
      accent: '#818CF8',
    },
    {
      id: 'translate',
      name: 'Translate',
      descRw: 'Kinyarwanda ↔ English',
      descEn: 'Kinyarwanda ↔ English',
      icon: Languages,
      accent: '#38BDF8',
    },
    {
      id: 'gemini',
      name: 'Gemini',
      descRw: 'Fungura AI Agent yawe',
      descEn: 'Launch your AI Agent',
      icon: BrainCircuit,
      accent: '#A78BFA',
    },
  ];

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const allLessons = SCHOOL_TRACKS.flatMap((t) =>
      t.lessons.map((l) => ({ track: t, lesson: l }))
    );
    if (!q) return allLessons.slice(0, 5);
    return allLessons
      .filter(
        ({ lesson, track }) =>
          lesson.titleRw.toLowerCase().includes(q) ||
          lesson.titleEn.toLowerCase().includes(q) ||
          lesson.explanationRw.toLowerCase().includes(q) ||
          track.titleEn.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [searchQuery]);

  const translatedOutput = useMemo(() => {
    const src = translateInput.trim();
    if (!src) return '';
    let result = src;
    for (const pair of PHRASE_DICT) {
      const from = translateDir === 'rw-en' ? pair.rw : pair.en;
      const to = translateDir === 'rw-en' ? pair.en : pair.rw;
      const regex = new RegExp(from, 'gi');
      result = result.replace(regex, to);
    }
    if (result === src) {
      return isRw
        ? `[Demo Translate] "${src}" — (Andika nka: muraho, urakoze cyane, umutekano wa mudasobwa, imibare, ejo hazaza)`
        : `[Demo Translate] "${src}" — (Try phrases like: hello, thank you very much, cybersecurity, mathematics, project)`;
    }
    return result;
  }, [translateInput, translateDir, isRw]);

  const handleSelectTool = (id: GoogleToolId) => {
    if (id === 'gemini') {
      onOpenGeminiAgent();
      return;
    }
    setActiveTool(id);
  };

  return (
    <div className="flex flex-col gap-6 pb-4">
      <section className="surface-panel rounded-3xl p-5 sm:p-6">
        <p className="text-xs font-medium text-blue-300/90">
          {isRw ? 'Google Workspace Prototype · Nta API key ikenewe ubu' : 'Google Workspace Prototype · No real API key yet'}
        </p>
        <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
          {isRw ? 'Google Yose' : 'All Google Tools'}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#9BB0D3]">
          {isRw
            ? 'Kanda kuri buto y’igikoresho icyo ari cyo cyose kugira ngo ukoreshe prototype yacyo hano imbere.'
            : 'Tap any Google button below to explore its interactive prototype workspace right inside your hub.'}
        </p>
      </section>

      {/* 8 Required Google Launcher Buttons */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {tools.map((tool) => {
          const Icon = tool.icon;
          const active = activeTool === tool.id && tool.id !== 'gemini';
          return (
            <button
              key={tool.id}
              type="button"
              onClick={() => handleSelectTool(tool.id)}
              className={`flex min-h-[104px] flex-col items-start justify-between rounded-2xl border p-4 text-left transition-colors ${
                active
                  ? 'border-blue-500 bg-[#0D1E3D]'
                  : 'border-blue-900/40 bg-[#071021] hover:border-blue-500/45 hover:bg-[#0B1730]'
              }`}
            >
              <Icon className="h-6 w-6" />
              <div className="mt-3">
                <p className="text-sm font-bold text-white">{tool.name}</p>
                <p className="mt-0.5 line-clamp-1 text-xs text-[#8FA5CA]">
                  {isRw ? tool.descRw : tool.descEn}
                </p>
              </div>
            </button>
          );
        })}
      </section>

      {/* Active Tool Interactive Workspace */}
      <section className="surface-panel rounded-3xl p-5 sm:p-6">
        {activeTool === 'search' && (
          <div>
            <h2 className="text-lg font-bold text-white">Google Search (Demo)</h2>
            <div className="relative mt-3">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6F86AE]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isRw ? 'Shakisha isomo cyangwa ubumenyi...' : 'Search topics...'}
                className="min-h-[46px] w-full rounded-xl border border-blue-900/60 bg-[#040914] pl-10 pr-4 text-sm text-white placeholder-[#5F759C] focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div className="mt-4 divide-y divide-blue-900/40">
              {searchResults.map(({ lesson, track }) => (
                <div key={lesson.id} className="py-3.5 first:pt-0 last:pb-0">
                  <p className="text-xs text-blue-300">{isRw ? track.titleRw : track.titleEn}</p>
                  <h3 className="mt-0.5 text-sm font-semibold text-white">
                    {isRw ? lesson.titleRw : lesson.titleEn}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#9BB0D3]">
                    {isRw ? lesson.explanationRw : lesson.explanationEn}
                  </p>
                </div>
              ))}
              {searchResults.length === 0 && (
                <p className="py-6 text-sm text-[#7A92B8]">
                  {isRw ? 'Nta gisubizo kibonetse.' : 'No matching results found.'}
                </p>
              )}
            </div>
          </div>
        )}

        {activeTool === 'gmail' && (
          <div>
            <h2 className="text-lg font-bold text-white">Gmail Inbox (Demo)</h2>
            <div className="mt-4 divide-y divide-blue-900/40">
              {[
                {
                  from: 'Kigali Innovation Hub',
                  subject: isRw ? 'Gahunda y’inama y’ejo' : 'Tomorrow’s builder meetup',
                  preview: isRw
                    ? 'Muraho Dieudonne, uratumiwe mu kiganiro ku mutekano wa AI.'
                    : 'Hello Dieudonne, you are invited to the AI security roundtable.',
                  time: '09:15',
                },
                {
                  from: 'Cybersecurity Lab',
                  subject: isRw ? 'Raporo y’umutekano yawe iriteguye' : 'Your security lab report is ready',
                  preview: isRw
                    ? 'Watsinze isuzuma rya SQL Injection & 2FA.'
                    : 'Passed SQL Injection and 2FA defense checks.',
                  time: 'Yesterday',
                },
                {
                  from: 'School Progress',
                  subject: isRw ? 'Urwego rwawe mu mibare na Python' : 'Weekly Math & Python streak',
                  preview: isRw
                    ? 'Komereza aho Dieudonne! Umaze kurangiza amasomo 3.'
                    : 'Keep going Dieudonne! 3 lessons completed so far.',
                  time: 'Dec 19',
                },
              ].map((mail, i) => (
                <div key={i} className="flex items-start justify-between gap-4 py-4 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-blue-300">{mail.from}</p>
                    <h3 className="mt-0.5 text-sm font-bold text-white">{mail.subject}</h3>
                    <p className="mt-1 text-xs text-[#9BB0D3]">{mail.preview}</p>
                  </div>
                  <span className="shrink-0 font-mono text-xs text-[#6F86AE] tabular-nums">
                    {mail.time}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTool === 'youtube' && (
          <div>
            <h2 className="text-lg font-bold text-white">YouTube Learning (Demo)</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {[
                {
                  title: isRw ? 'Linux Terminal mu minota 15' : 'Linux Terminal in 15 Minutes',
                  channel: 'Dieudonne Tech Hub',
                  meta: '14:52 · 8.4K views',
                },
                {
                  title: isRw ? 'Python kuva ku ntangiriro' : 'Python from Zero to Functions',
                  channel: 'Kigali Code Lab',
                  meta: '26:10 · 21K views',
                },
                {
                  title: isRw ? 'Filosofi ya Ubuntu na AI' : 'Ubuntu Philosophy & Modern AI',
                  channel: 'Agaciro Talks',
                  meta: '18:05 · 5.2K views',
                },
              ].map((vid, i) => (
                <div
                  key={i}
                  className="flex flex-col justify-between rounded-2xl border border-blue-900/40 bg-[#040914] p-4"
                >
                  <div>
                    <Youtube className="h-6 w-6 text-red-400" />
                    <h3 className="mt-3 text-sm font-bold text-white">{vid.title}</h3>
                    <p className="mt-1 text-xs text-[#8FA5CA]">{vid.channel}</p>
                  </div>
                  <p className="mt-3 font-mono text-[11px] text-[#6F86AE] tabular-nums">{vid.meta}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTool === 'drive' && (
          <div>
            <h2 className="text-lg font-bold text-white">Google Drive (Demo)</h2>
            <div className="mt-4 divide-y divide-blue-900/40">
              {[
                { name: 'AI_Agent_Memory_Backup.json', size: '42 KB', updated: '2026-12-20' },
                { name: 'Ethical_Hacking_Notes_Dieudonne.pdf', size: '1.8 MB', updated: '2026-12-19' },
                { name: 'Social_Content_Plan_2027.xlsx', size: '310 KB', updated: '2026-12-18' },
              ].map((file, i) => (
                <div key={i} className="flex items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0">
                  <div className="flex min-w-0 items-center gap-3">
                    <FileText className="h-4 w-4 shrink-0 text-sky-400" />
                    <span className="truncate text-sm font-medium text-white">{file.name}</span>
                  </div>
                  <div className="flex shrink-0 items-center gap-2 font-mono text-xs text-[#7A92B8] tabular-nums">
                    <span>{file.size}</span>
                    <ChevronRight className="h-4 w-4 text-[#5F759C]" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTool === 'maps' && (
          <div>
            <h2 className="text-lg font-bold text-white">Google Maps · Kigali (Demo)</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {[
                { place: 'Kigali Convention Centre', note: '1.9441° S, 30.0928° E · Gasabo' },
                { place: 'Norrsken House Kigali', note: '1.9536° S, 30.0606° E · Nyarugenge' },
                { place: 'Kigali Innovation City', note: 'Special Economic Zone · Tech Campus' },
                { place: 'University of Rwanda CST', note: 'Nyarugenge Campus · Engineering' },
              ].map((loc, i) => (
                <div key={i} className="rounded-2xl border border-blue-900/40 bg-[#040914] p-4">
                  <p className="text-sm font-bold text-white">{loc.place}</p>
                  <p className="mt-1 font-mono text-xs text-[#8FA5CA] tabular-nums">{loc.note}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTool === 'calendar' && (
          <div>
            <h2 className="text-lg font-bold text-white">
              {isRw ? 'Gahunda ya Dieudonne (Demo)' : 'Dieudonne’s Schedule (Demo)'}
            </h2>
            <div className="mt-4 divide-y divide-blue-900/40">
              {[
                { time: '08:30', title: isRw ? 'Kwiga Ethical Hacking (Track A)' : 'Study Ethical Hacking (Track A)' },
                { time: '11:00', title: isRw ? 'Gutegura post za Social Hub' : 'Review Social Hub posts' },
                { time: '14:30', title: isRw ? 'Gukora imyitozo ya Python & Math' : 'Python & Math practice' },
                { time: '19:00', title: isRw ? 'Backup ya Memory & Security Audit' : 'Memory backup & security check' },
              ].map((ev, i) => (
                <div key={i} className="flex items-center gap-4 py-3.5 first:pt-0 last:pb-0">
                  <span className="w-14 shrink-0 font-mono text-sm font-semibold text-blue-300 tabular-nums">
                    {ev.time}
                  </span>
                  <span className="text-sm text-white">{ev.title}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTool === 'translate' && (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-white">Google Translate (Demo)</h2>
              <button
                type="button"
                onClick={() =>
                  setTranslateDir((d) => (d === 'rw-en' ? 'en-rw' : 'rw-en'))
                }
                className="flex min-h-[40px] items-center gap-2 rounded-xl border border-blue-900/60 bg-[#040914] px-3.5 text-xs font-semibold text-blue-200 hover:border-blue-500"
              >
                <ArrowLeftRight className="h-3.5 w-3.5" />
                <span>
                  {translateDir === 'rw-en'
                    ? 'Kinyarwanda → English'
                    : 'English → Kinyarwanda'}
                </span>
              </button>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <textarea
                rows={4}
                value={translateInput}
                onChange={(e) => setTranslateInput(e.target.value)}
                className="w-full rounded-2xl border border-blue-900/60 bg-[#040914] p-4 text-sm text-white focus:border-blue-500 focus:outline-none"
              />
              <div className="rounded-2xl border border-blue-500/25 bg-[#0A162C] p-4 text-sm leading-relaxed text-blue-100">
                {translatedOutput}
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};

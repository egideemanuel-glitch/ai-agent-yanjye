import React, { useMemo, useState } from 'react';
import {
  CalendarCheck,
  CheckCircle2,
  Circle,
  Clock,
  Plus,
  Trash2,
  Trophy,
} from 'lucide-react';
import type { DailyPlanCategory, DailyPlanItem, Language } from '../types';

interface DailyPlanViewProps {
  language: Language;
  plans: DailyPlanItem[];
  onAddPlan: (item: { title: string; category: DailyPlanCategory; time: string }) => void;
  onToggleComplete: (id: string) => void;
  onDeletePlan: (id: string) => void;
}

const CATEGORIES: Array<{ id: DailyPlanCategory; rw: string; en: string; color: string }> = [
  { id: 'kwiga', rw: 'Kwiga', en: 'Study', color: 'text-sky-300 border-sky-500/40 bg-sky-950/40' },
  { id: 'sport', rw: 'Sport', en: 'Sport', color: 'text-emerald-300 border-emerald-500/40 bg-emerald-950/40' },
  { id: 'akazi', rw: 'Akazi', en: 'Work', color: 'text-amber-300 border-amber-500/40 bg-amber-950/40' },
  { id: 'gusenga', rw: 'Gusenga', en: 'Prayer', color: 'text-violet-300 border-violet-500/40 bg-violet-950/40' },
  { id: 'ibindi', rw: 'Ibindi', en: 'Other', color: 'text-blue-200 border-blue-700/50 bg-[#0B1730]' },
];

export const DailyPlanView: React.FC<DailyPlanViewProps> = ({
  language,
  plans,
  onAddPlan,
  onToggleComplete,
  onDeletePlan,
}) => {
  const isRw = language === 'rw';
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<DailyPlanCategory>('kwiga');
  const [time, setTime] = useState('18:00');
  const today = new Date().toISOString().slice(0, 10);

  const sortedPlans = useMemo(
    () => [...plans].sort((a, b) => a.time.localeCompare(b.time)),
    [plans]
  );

  const completedCount = sortedPlans.filter((p) => p.completedDate === today).length;
  const earnedToday = sortedPlans
    .filter((p) => p.completedDate === today)
    .reduce((sum, p) => sum + (p.points || 20), 0);
  const progressPct = sortedPlans.length
    ? Math.round((completedCount / sortedPlans.length) * 100)
    : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddPlan({ title: title.trim(), category, time });
    setTitle('');
  };

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-3.5 pb-6">
      {/* Header & Daily Score */}
      <section className="surface-panel rounded-2xl p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600/20 text-sky-300">
              <CalendarCheck className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-bold text-white sm:text-lg">
                {isRw ? 'Gahunda y’Umunsi' : 'Daily Schedule'}
              </h1>
              <p className="text-[11px] text-[#8FA5CA]">
                {isRw
                  ? 'Irakuburira igihe kigeze — ukabona +20 XP kuri buri gikorwa urangije.'
                  : 'Offline-ready schedule with live chime alerts & +20 XP rewards.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-950/35 px-3 py-1.5 text-xs font-bold text-amber-200 tabular-nums">
            <Trophy className="h-3.5 w-3.5" />
            <span>
              {completedCount}/{sortedPlans.length} · +{earnedToday} XP
            </span>
          </div>
        </div>

        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#0E1B36]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-blue-500 to-emerald-400 transition-all"
            style={{ width: `${Math.max(progressPct, completedCount > 0 ? 6 : 0)}%` }}
          />
        </div>
      </section>

      {/* Add Form */}
      <section className="surface-panel rounded-2xl p-4">
        <form onSubmit={handleSubmit} className="space-y-2.5">
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`min-h-[32px] rounded-lg border px-2.5 text-[11px] font-semibold transition-colors ${
                  category === cat.id
                    ? 'border-sky-400 bg-blue-600 text-white'
                    : 'border-blue-900/50 bg-[#040914] text-[#9BB0D3] hover:text-white'
                }`}
              >
                {isRw ? cat.rw : cat.en}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                isRw
                  ? 'Igikorwa (urugero: Kwiga English, Sport...)'
                  : 'Task (e.g. Study English, Workout...)'
              }
              className="min-h-[40px] min-w-[160px] flex-1 rounded-xl border border-blue-900/60 bg-[#040914] px-3 text-xs text-white focus:border-blue-500 focus:outline-none"
            />
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="min-h-[40px] rounded-xl border border-blue-900/60 bg-[#040914] px-3 font-mono text-xs text-white focus:border-blue-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!title.trim()}
              className="flex min-h-[40px] items-center justify-center gap-1 rounded-xl bg-blue-600 px-3.5 text-xs font-bold text-white hover:bg-blue-500 disabled:opacity-40"
            >
              <Plus className="h-4 w-4" />
              <span>{isRw ? 'Ongeraho' : 'Add'}</span>
            </button>
          </div>
        </form>
      </section>

      {/* Today's Plan List */}
      <section className="surface-panel space-y-2 rounded-2xl p-4">
        <p className="text-[11px] font-bold uppercase tracking-wide text-[#7E96BE]">
          {isRw ? 'Iby’uyu munsi' : "Today's schedule"}
        </p>

        {sortedPlans.length === 0 ? (
          <p className="py-6 text-center text-xs text-[#7A92B8]">
            {isRw ? 'Nta gahunda irandikwa uyu munsi.' : 'No tasks planned for today yet.'}
          </p>
        ) : (
          <div className="space-y-2">
            {sortedPlans.map((item) => {
              const done = item.completedDate === today;
              const catMeta = CATEGORIES.find((c) => c.id === item.category) || CATEGORIES[4];
              return (
                <div
                  key={item.id}
                  className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 transition-colors ${
                    done
                      ? 'border-emerald-500/35 bg-emerald-950/20'
                      : 'border-blue-900/45 bg-[#040914]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onToggleComplete(item.id)}
                    className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                  >
                    {done ? (
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
                    ) : (
                      <Circle className="h-5 w-5 shrink-0 text-[#6F86AE]" />
                    )}
                    <div className="min-w-0">
                      <p
                        className={`truncate text-[13px] font-semibold ${
                          done ? 'text-emerald-200 line-through opacity-80' : 'text-white'
                        }`}
                      >
                        {item.title}
                      </p>
                      <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[10px]">
                        <span className={`rounded border px-1.5 py-0.5 font-semibold ${catMeta.color}`}>
                          {isRw ? catMeta.rw : catMeta.en}
                        </span>
                        <span className="inline-flex items-center gap-0.5 font-mono text-[#8FA5CA] tabular-nums">
                          <Clock className="h-3 w-3" />
                          {item.time}
                        </span>
                        <span className="font-mono text-amber-300">+{item.points || 20} XP</span>
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onDeletePlan(item.id)}
                    aria-label={isRw ? 'Siba gahunda' : 'Delete task'}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#6F86AE] hover:bg-red-950/50 hover:text-red-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

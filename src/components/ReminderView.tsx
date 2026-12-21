import React, { useState } from 'react';
import { Bell, Plus, Trash2, Volume2, Repeat, Clock } from 'lucide-react';
import type { Language, ReminderItem } from '../types';

interface ReminderViewProps {
  language: Language;
  reminders: ReminderItem[];
  onAddReminder: (item: { title: string; time: string; daily: boolean }) => void;
  onToggleReminder: (id: string) => void;
  onDeleteReminder: (id: string) => void;
  onTestAlarm: (reminder: ReminderItem) => void;
}

export const ReminderView: React.FC<ReminderViewProps> = ({
  language,
  reminders,
  onAddReminder,
  onToggleReminder,
  onDeleteReminder,
  onTestAlarm,
}) => {
  const isRw = language === 'rw';
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('19:00');
  const [daily, setDaily] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddReminder({
      title: title.trim(),
      time,
      daily,
    });
    setTitle('');
  };

  return (
    <div className="flex flex-col gap-6 pb-6">
      <section className="surface-panel rounded-3xl p-5 sm:p-6">
        <p className="text-xs font-medium text-sky-300">
          {isRw ? 'Urutonde rwo Kwibutsa · Daily Study Alarms' : 'Smart Schedule · Daily Study Alarms'}
        </p>
        <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
          {isRw ? 'Reminders za Dieudonne' : 'Dieudonne Reminders'}
        </h1>
        <p className="mt-1.5 text-sm text-[#9BB0D3]">
          {isRw
            ? 'Ushobora no kuvuga cyangwa kwandika muri Chat ngo: "Nnyibutsa kwiga saa 7" — AI irahita ibyandika hano.'
            : 'You can also say or type in Chat: "Remind me to study at 7 pm" — AI automatically saves it here.'}
        </p>
      </section>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Add Reminder Form */}
        <form
          onSubmit={handleSubmit}
          className="surface-panel space-y-4 rounded-3xl p-5 sm:p-6 lg:col-span-5"
        >
          <div className="flex items-center gap-2 text-base font-bold text-white">
            <Plus className="h-4 w-4 text-sky-400" />
            <span>{isRw ? 'Ongeraho Reminder Nshya' : 'Add New Reminder'}</span>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#9BB0D3]">
              {isRw ? 'Icyo ugomba kwibutswa' : 'What to remember'}
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                isRw ? 'Urugero: Kwiga Python na English' : 'Example: Study Python and English'
              }
              className="min-h-[46px] w-full rounded-xl border border-blue-900/60 bg-[#040914] px-3.5 text-sm text-white placeholder-[#6F86AE] focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#9BB0D3]">
              {isRw ? 'Isaha (HH:mm)' : 'Time (HH:mm)'}
            </label>
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="min-h-[46px] w-full rounded-xl border border-blue-900/60 bg-[#040914] px-3.5 font-mono text-base text-white focus:border-blue-500 focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => setDaily((d) => !d)}
            className="flex min-h-[44px] w-full items-center justify-between rounded-xl border border-blue-900/60 bg-[#040914] px-3.5 text-sm text-blue-100"
          >
            <span className="flex items-center gap-2">
              <Repeat className="h-4 w-4 text-sky-400" />
              <span>{isRw ? 'Isubiremo buri munsi' : 'Repeat every day'}</span>
            </span>
            <span className={daily ? 'font-semibold text-sky-300' : 'text-[#6F86AE]'}>
              {daily ? (isRw ? 'Yego' : 'Yes') : (isRw ? 'Oya' : 'No')}
            </span>
          </button>

          <button
            type="submit"
            disabled={!title.trim()}
            className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl bg-blue-600 px-5 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-40"
          >
            <Bell className="h-4 w-4" />
            <span>{isRw ? 'Bika Reminder' : 'Save Reminder'}</span>
          </button>
        </form>

        {/* Reminders List */}
        <section className="surface-panel rounded-3xl p-5 sm:p-6 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-white">
              {isRw ? 'Urutonde rwa Reminders' : 'Scheduled Reminders'} ({reminders.length})
            </h2>
            {reminders.length > 0 && (
              <button
                type="button"
                onClick={() => onTestAlarm(reminders[0])}
                className="flex min-h-[38px] items-center gap-1.5 rounded-xl border border-blue-800/70 bg-[#0B1730] px-3 text-xs font-semibold text-sky-200 hover:bg-[#102247]"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>{isRw ? 'Gerageza Alarm' : 'Test Alarm'}</span>
              </button>
            )}
          </div>

          {reminders.length === 0 ? (
            <div className="flex min-h-[180px] flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-blue-900/60 bg-[#040914] p-6 text-center">
              <Clock className="h-8 w-8 text-[#6F86AE]" />
              <p className="text-sm text-[#9BB0D3]">
                {isRw
                  ? 'Nta reminder irabikwa. Ongeraho imwe cyangwa ubwire AI muri Chat.'
                  : 'No reminders yet. Add one on the left or ask AI inside Chat.'}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {reminders.map((rem) => (
                <div
                  key={rem.id}
                  className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 transition-colors ${
                    rem.enabled
                      ? 'border-blue-800/60 bg-[#040914]'
                      : 'border-blue-900/35 bg-[#040914]/60 opacity-65'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-lg font-bold text-sky-300 tabular-nums">
                        {rem.time}
                      </span>
                      <span className="text-[11px] font-medium text-[#8FA5CA]">
                        {rem.daily ? (isRw ? 'Buri munsi' : 'Daily') : (isRw ? 'Rimwe' : 'Once')}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-base font-semibold text-white">
                      {rem.title}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={rem.enabled}
                      onClick={() => onToggleReminder(rem.id)}
                      className={`relative flex h-8 w-14 shrink-0 items-center rounded-full px-1 transition-colors ${
                        rem.enabled ? 'bg-blue-600 justify-end' : 'bg-[#101F3A] justify-start'
                      }`}
                    >
                      <span className="h-6 w-6 rounded-full bg-white shadow" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteReminder(rem.id)}
                      aria-label={isRw ? 'Siba reminder' : 'Delete reminder'}
                      className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-900/60 text-[#8FA5CA] hover:border-red-500/40 hover:bg-red-950/30 hover:text-red-300"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

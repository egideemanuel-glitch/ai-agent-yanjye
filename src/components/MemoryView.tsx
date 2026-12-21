import React, { useRef, useState } from 'react';
import {
  Brain,
  Plus,
  Trash2,
  BookOpen,
  MessageSquare,
  HardDrive,
  Download,
  Eye,
  Archive,
} from 'lucide-react';
import type { Language, MemoryCategory, MemoryItem } from '../types';
import type { StorageUsageStats } from '../utils/storageManager';

interface MemoryViewProps {
  language: Language;
  memoryEnabled: boolean;
  memories: MemoryItem[];
  completedLessonsCount: number;
  totalLessons: number;
  conversationCount: number;
  level: number;
  storageUsage: StorageUsageStats;
  oldChatsCount: number;
  archivingChats: boolean;
  onAddMemory: (item: Omit<MemoryItem, 'id' | 'createdAt'>) => void;
  onDeleteMemory: (id: string) => void;
  onClearAllMemories: () => void;
  onDownloadMemory: () => void;
  onArchiveOldChats: () => void;
  onOpenSettings: () => void;
}

export const MemoryView: React.FC<MemoryViewProps> = ({
  language,
  memoryEnabled,
  memories,
  completedLessonsCount,
  totalLessons,
  conversationCount,
  level,
  storageUsage,
  oldChatsCount,
  archivingChats,
  onAddMemory,
  onDeleteMemory,
  onClearAllMemories,
  onDownloadMemory,
  onArchiveOldChats,
  onOpenSettings,
}) => {
  const isRw = language === 'rw';
  const [label, setLabel] = useState('');
  const [value, setValue] = useState('');
  const [category, setCategory] = useState<MemoryCategory>('taught');
  const [confirmClear, setConfirmClear] = useState(false);
  const [showList, setShowList] = useState(true);
  const listRef = useRef<HTMLDivElement | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!value.trim()) return;
    onAddMemory({
      category,
      label: label.trim() || (isRw ? 'Ibyo wanyigishije' : 'Taught note'),
      value: value.trim(),
    });
    setLabel('');
    setValue('');
    setShowList(true);
  };

  const handleViewMemory = () => {
    setShowList(true);
    window.setTimeout(() => {
      listRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 40);
  };

  const categoryLabel = (cat: MemoryCategory) => {
    if (isRw) {
      if (cat === 'identity') return 'Umwirondoro';
      if (cat === 'style') return 'Uko wandika';
      if (cat === 'preference') return 'Ibyo ukunda';
      return 'Ibyo nayigishije';
    }
    if (cat === 'identity') return 'Identity';
    if (cat === 'style') return 'Writing style';
    if (cat === 'preference') return 'Preference';
    return 'Taught';
  };

  const storageBarColor =
    storageUsage.percentUsed >= 85
      ? 'bg-red-500'
      : storageUsage.percentUsed >= 60
      ? 'bg-amber-400'
      : 'bg-sky-400';

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 pb-6">
      <section className="surface-panel rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[11px] font-medium text-sky-300">
              {isRw
                ? 'Memory Ikomeye · Yibuka iby’ingenzi gusa, nta password'
                : 'Persistent Memory · Saves important facts only, never passwords'}
            </p>
            <h1 className="mt-0.5 text-xl font-bold text-white sm:text-2xl">
              {isRw ? 'Memory ya AI ya Dieudonne' : 'AI Memory'}
            </h1>
          </div>
          <button
            type="button"
            onClick={onOpenSettings}
            className="min-h-[36px] self-start rounded-lg border border-blue-800/70 bg-[#0B1730] px-3 text-xs font-semibold text-blue-100 hover:bg-[#102247] sm:self-auto"
          >
            {memoryEnabled
              ? isRw
                ? 'Memory: Ifunguye'
                : 'Memory: Enabled'
              : isRw
              ? 'Memory: Ifunze'
              : 'Memory: Disabled'}
          </button>
        </div>

        {/* Live Context Summary */}
        <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-3">
          <div className="rounded-xl border border-blue-900/50 bg-[#040914] p-3">
            <div className="flex items-center gap-1.5 text-[11px] text-[#8FA5CA]">
              <Brain className="h-3.5 w-3.5 shrink-0 text-sky-400" />
              <span className="truncate">{isRw ? 'Memory' : 'Facts'}</span>
            </div>
            <p className="mt-0.5 font-mono text-lg font-bold text-white tabular-nums sm:text-xl">
              {memories.length}
            </p>
          </div>
          <div className="rounded-xl border border-blue-900/50 bg-[#040914] p-3">
            <div className="flex items-center gap-1.5 text-[11px] text-[#8FA5CA]">
              <BookOpen className="h-3.5 w-3.5 shrink-0 text-sky-400" />
              <span className="truncate">{isRw ? 'Kwiga' : 'School'}</span>
            </div>
            <p className="mt-0.5 font-mono text-lg font-bold text-white tabular-nums sm:text-xl">
              {completedLessonsCount}/{totalLessons} · L{level}
            </p>
          </div>
          <div className="rounded-xl border border-blue-900/50 bg-[#040914] p-3">
            <div className="flex items-center gap-1.5 text-[11px] text-[#8FA5CA]">
              <MessageSquare className="h-3.5 w-3.5 shrink-0 text-sky-400" />
              <span className="truncate">{isRw ? 'Chats' : 'Chats'}</span>
            </div>
            <p className="mt-0.5 font-mono text-lg font-bold text-white tabular-nums sm:text-xl">
              {conversationCount}
            </p>
          </div>
        </div>

        {/* Local Storage Meter */}
        <div className="mt-3 rounded-xl border border-blue-900/50 bg-[#040914] p-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="flex items-center gap-1.5 font-medium text-blue-100">
              <HardDrive className="h-3.5 w-3.5 text-sky-400" />
              {isRw ? 'Umwanya wa Local Storage' : 'Local Storage Space'}
            </span>
            <span className="font-mono text-[11px] text-[#9BB0D3] tabular-nums">
              {isRw
                ? `Ukoreshejwe: ${storageUsage.usedLabel} · Uwasigaye: ${storageUsage.remainingLabel} (${storageUsage.percentUsed}%)`
                : `Used: ${storageUsage.usedLabel} · Left: ${storageUsage.remainingLabel} (${storageUsage.percentUsed}%)`}
            </span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#0E1B36]">
            <div
              className={`h-full rounded-full transition-all ${storageBarColor}`}
              style={{ width: `${Math.max(2, storageUsage.percentUsed)}%` }}
            />
          </div>

          {/* Action Buttons: Reba Memory, Download Memory, Siba Memory, Archive */}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleViewMemory}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-blue-800/70 bg-[#0B1730] px-2.5 text-xs font-semibold text-blue-100 hover:bg-[#102247]"
            >
              <Eye className="h-3.5 w-3.5 text-sky-300" />
              <span>{isRw ? 'Reba Memory' : 'View Memory'}</span>
            </button>

            <button
              type="button"
              onClick={onDownloadMemory}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-blue-800/70 bg-[#0B1730] px-2.5 text-xs font-semibold text-blue-100 hover:bg-[#102247]"
            >
              <Download className="h-3.5 w-3.5 text-sky-300" />
              <span>{isRw ? 'Download Memory' : 'Download Memory'}</span>
            </button>

            <button
              type="button"
              disabled={memories.length === 0}
              onClick={() => setConfirmClear(true)}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-red-900/60 bg-red-950/30 px-2.5 text-xs font-semibold text-red-200 hover:bg-red-950/60 disabled:opacity-40"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>{isRw ? 'Siba Memory' : 'Clear Memory'}</span>
            </button>

            {oldChatsCount > 0 && (
              <button
                type="button"
                disabled={archivingChats}
                onClick={onArchiveOldChats}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-sky-700/60 bg-sky-950/40 px-2.5 text-xs font-semibold text-sky-200 hover:bg-sky-900/50 disabled:opacity-50"
              >
                <Archive className="h-3.5 w-3.5" />
                <span>
                  {archivingChats
                    ? isRw
                      ? 'Ndikora summary...'
                      : 'Summarizing...'
                    : isRw
                    ? `Kora summary (${oldChatsCount} chats)`
                    : `Summarize ${oldChatsCount} old`}
                </span>
              </button>
            )}
          </div>

          {confirmClear && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-red-500/40 bg-red-950/35 px-3 py-2 text-xs text-red-100">
              <span>
                {isRw
                  ? 'Dieudonne, uremeza gusiba Memory yose?'
                  : 'Dieudonne, confirm clearing all saved memories?'}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onClearAllMemories();
                    setConfirmClear(false);
                  }}
                  className="rounded-md bg-red-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-red-500"
                >
                  {isRw ? 'Yego, siba' : 'Yes, clear'}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="rounded-md border border-blue-800/70 bg-[#0B1730] px-2.5 py-1 text-xs font-semibold text-blue-100 hover:bg-[#102247]"
                >
                  {isRw ? 'Oya' : 'Cancel'}
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-12">
        <div className="surface-panel rounded-2xl p-4 sm:p-5 lg:col-span-5">
          <h2 className="text-base font-bold text-white">
            {isRw ? 'Yigishe Ikintu Gishya' : 'Teach a New Fact'}
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[#8FA5CA]">
            {isRw
              ? 'Bika gusa iby’ingenzi kuri Dieudonne. Ntukabike password cyangwa amabanga.'
              : 'Save only important facts about Dieudonne. Never store passwords or secrets.'}
          </p>

          <form onSubmit={handleSubmit} className="mt-3 space-y-2.5">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as MemoryCategory)}
              className="min-h-[40px] w-full rounded-xl border border-blue-900/60 bg-[#040914] px-3 text-sm text-white focus:border-blue-500 focus:outline-none"
            >
              <option value="taught">{isRw ? 'Ibyo nayigishije' : 'Taught fact'}</option>
              <option value="preference">{isRw ? 'Ibyo ukunda' : 'Preference'}</option>
              <option value="style">{isRw ? 'Uko wandika' : 'Writing style'}</option>
              <option value="identity">{isRw ? 'Umwirondoro' : 'Identity'}</option>
            </select>

            <input
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder={isRw ? 'Umutwe mugufi (urugero: Intego)' : 'Label (e.g. Goal)'}
              className="min-h-[40px] w-full rounded-xl border border-blue-900/60 bg-[#040914] px-3 text-sm text-white placeholder-[#5F759C] focus:border-blue-500 focus:outline-none"
            />

            <textarea
              rows={3}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder={
                isRw
                  ? 'Andika icyo AI igomba kwibuka kuri Dieudonne...'
                  : 'Write what your AI should remember about Dieudonne...'
              }
              className="w-full rounded-xl border border-blue-900/60 bg-[#040914] p-3 text-sm text-white placeholder-[#5F759C] focus:border-blue-500 focus:outline-none"
            />

            <button
              type="submit"
              disabled={!memoryEnabled || !value.trim()}
              className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-40"
            >
              <Plus className="h-4 w-4" />
              <span>{isRw ? 'Bika muri Memory' : 'Save to Memory'}</span>
            </button>
          </form>
        </div>

        <div ref={listRef} className="surface-panel rounded-2xl p-4 sm:p-5 lg:col-span-7">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-white">
              {isRw ? 'Urutonde rwa Memory' : 'Stored Memories'}
            </h2>
            <span className="font-mono text-[11px] text-[#7A92B8] tabular-nums">
              {memories.length}
            </span>
          </div>
          {!showList || memories.length === 0 ? (
            <p className="py-8 text-center text-sm text-[#7A92B8]">
              {isRw ? 'Nta memory irabikwa ubu.' : 'No memories saved yet.'}
            </p>
          ) : (
            <div className="divide-y divide-blue-900/40">
              {memories.map((mem) => (
                <div
                  key={mem.id}
                  className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="text-[11px] text-sky-300/90">
                      {categoryLabel(mem.category)}
                      <span className="mx-1.5 text-[#5F759C]" aria-hidden="true">·</span>
                      <span className="font-mono text-[#6F86AE] tabular-nums">{mem.createdAt}</span>
                    </p>
                    <h3 className="mt-0.5 text-sm font-semibold text-white">{mem.label}</h3>
                    <p className="mt-0.5 text-[13px] leading-relaxed text-[#9BB0D3]">{mem.value}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteMemory(mem.id)}
                    aria-label={isRw ? 'Siba memory' : 'Delete memory'}
                    className="flex min-h-[36px] min-w-[36px] shrink-0 items-center justify-center rounded-lg text-[#7A92B8] hover:bg-red-950/40 hover:text-red-300"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

import React, { useState } from 'react';
import {
  Check,
  Code2,
  Copy,
  Download,
  Maximize2,
  Minimize2,
  Pencil,
  Send,
  X,
} from 'lucide-react';
import type { GeneratedAppData, Language } from '../types';

interface AppBuilderCardProps {
  data: GeneratedAppData;
  language: Language;
  disabled?: boolean;
  onEditApp: (baseApp: GeneratedAppData, editInstruction: string) => void;
}

export const AppBuilderCard: React.FC<AppBuilderCardProps> = ({
  data,
  language,
  disabled,
  onEditApp,
}) => {
  const isRw = language === 'rw';
  const [copied, setCopied] = useState(false);
  const [showCode, setShowCode] = useState(false);
  const [showEditBox, setShowEditBox] = useState(false);
  const [editDraft, setEditDraft] = useState('');
  const [fullscreen, setFullscreen] = useState(false);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(data.html);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleDownloadApp = () => {
    const safeName =
      data.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'dieudonne-app';
    const blob = new Blob([data.html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${safeName}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSubmitEdit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = editDraft.trim();
    if (!cleaned || disabled) return;
    onEditApp(data, cleaned);
    setEditDraft('');
    setShowEditBox(false);
  };

  return (
    <>
      <div className="mb-2 w-full overflow-hidden rounded-2xl border border-blue-500/40 bg-[#050C1B]">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b border-blue-900/50 bg-[#09152E] px-3 py-2">
          <div className="min-w-0">
            <p className="truncate text-[13px] font-bold text-white">{data.title}</p>
            <p className="text-[10px] text-sky-300/90">
              {data.appType} · v{data.version} · {isRw ? 'Irakora ako kanya' : 'Live sandbox'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setFullscreen(true)}
            aria-label={isRw ? 'Fungura yose' : 'Fullscreen preview'}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-blue-800/60 bg-[#040914] text-blue-100 hover:bg-[#102247]"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Sandboxed Live Interactive App Preview (strictly NO allow-same-origin) */}
        <div className="relative w-full bg-[#030712]">
          <iframe
            title={data.title}
            srcDoc={data.html}
            sandbox="allow-scripts"
            className="h-[340px] w-full border-0 bg-[#030712] sm:h-[380px]"
          />
        </div>

        {/* Action Buttons: Copy Code, Download App, Hindura App, Code */}
        <div className="flex flex-wrap items-center gap-1.5 border-t border-blue-900/50 bg-[#071022] px-2.5 py-2">
          <button
            type="button"
            onClick={() => void handleCopyCode()}
            className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-blue-800/70 bg-[#0B1730] px-2.5 text-[11px] font-semibold text-blue-100 hover:bg-[#102247]"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <Copy className="h-3.5 w-3.5 text-sky-300" />
            )}
            <span>{copied ? (isRw ? 'Byakopiwe' : 'Copied') : 'Copy Code'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadApp}
            className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-blue-800/70 bg-[#0B1730] px-2.5 text-[11px] font-semibold text-blue-100 hover:bg-[#102247]"
          >
            <Download className="h-3.5 w-3.5 text-sky-300" />
            <span>{isRw ? 'Download App' : 'Download App'}</span>
          </button>

          <button
            type="button"
            disabled={disabled}
            onClick={() => setShowEditBox((v) => !v)}
            className="inline-flex min-h-[32px] items-center gap-1 rounded-lg bg-blue-600 px-2.5 text-[11px] font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
          >
            <Pencil className="h-3 w-3" />
            <span>{isRw ? 'Hindura App' : 'Edit App'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowCode((v) => !v)}
            className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-blue-900/60 px-2 text-[11px] font-medium text-[#9BB0D3] hover:text-white"
          >
            <Code2 className="h-3.5 w-3.5" />
            <span>{showCode ? (isRw ? 'Hisha Code' : 'Hide Code') : 'Code'}</span>
          </button>
        </div>

        {/* Inline Edit Prompt ("hindura iyi app ongeramo...") */}
        {showEditBox && (
          <form
            onSubmit={handleSubmitEdit}
            className="flex items-center gap-1.5 border-t border-blue-900/50 bg-[#040914] p-2"
          >
            <input
              type="text"
              value={editDraft}
              onChange={(e) => setEditDraft(e.target.value)}
              placeholder={
                isRw
                  ? 'Urugero: ongeramo bouton ya reset cyangwa amabara y’umweru...'
                  : 'e.g. add a reset button or dark-gold theme...'
              }
              className="min-h-[36px] flex-1 rounded-lg border border-blue-900/60 bg-[#081226] px-2.5 text-xs text-white placeholder-[#5F759C] focus:border-blue-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!editDraft.trim() || disabled}
              className="flex h-9 shrink-0 items-center gap-1 rounded-lg bg-blue-600 px-3 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-40"
            >
              <Send className="h-3.5 w-3.5" />
              <span>{isRw ? 'Hindura' : 'Update'}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowEditBox(false)}
              aria-label="Close edit"
              className="flex h-9 w-8 shrink-0 items-center justify-center rounded-lg text-[#8FA5CA] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </form>
        )}

        {/* Collapsible HTML/CSS/JS Source */}
        {showCode && (
          <div className="max-h-56 overflow-auto border-t border-blue-900/50 bg-[#02050D] p-3">
            <pre className="whitespace-pre-wrap break-all font-mono text-[11px] leading-relaxed text-sky-100/90">
              {data.html}
            </pre>
          </div>
        )}

        {/* Step-by-step Kinyarwanda Explanation */}
        {data.explanation && (
          <div className="border-t border-blue-900/40 bg-[#060E1F] px-3 py-2.5 text-[12.5px] leading-relaxed text-[#C9D7F0]">
            <p className="mb-1 text-[11px] font-semibold text-sky-300">
              {isRw ? 'Uko iyi app yakozwe (intambwe ku yindi):' : 'How this app was built (step by step):'}
            </p>
            <p className="whitespace-pre-line">{data.explanation}</p>
          </div>
        )}
      </div>

      {/* Fullscreen Live App Modal */}
      {fullscreen && (
        <div className="fixed inset-0 z-50 flex flex-col bg-[#030712]">
          <div className="flex h-[48px] shrink-0 items-center justify-between gap-2 border-b border-blue-900/50 bg-[#060F22] px-3">
            <span className="truncate text-sm font-bold text-white">{data.title}</span>
            <button
              type="button"
              onClick={() => setFullscreen(false)}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-blue-800/70 bg-[#0B1730] px-2.5 text-xs font-semibold text-blue-100 hover:bg-[#102247]"
            >
              <Minimize2 className="h-3.5 w-3.5" />
              <span>{isRw ? 'Funga' : 'Close'}</span>
            </button>
          </div>
          <iframe
            title={`${data.title} fullscreen`}
            srcDoc={data.html}
            sandbox="allow-scripts"
            className="flex-1 border-0 bg-[#030712]"
          />
        </div>
      )}
    </>
  );
};

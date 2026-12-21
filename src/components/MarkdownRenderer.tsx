import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Code2, Eye, HelpCircle, Play, X } from 'lucide-react';
import type { Language } from '../types';

interface MarkdownRendererProps {
  content: string;
  language: Language;
  onExplainCode?: (code: string, lang: string) => void;
}

function sanitizeSvgForImg(rawSvg: string): string {
  const cleaned = rawSvg
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript:/gi, '')
    .replace(/xlink:href\s*=\s*(?:"(?!#)[^"]*"|'(?!#)[^']*')/gi, '')
    .replace(/href\s*=\s*(?:"(?!#)[^"]*"|'(?!#)[^']*')/gi, '');
  return cleaned;
}

function getFileExtensionForLang(lang: string): string {
  const clean = lang.toLowerCase().trim();
  const map: Record<string, string> = {
    html: 'html',
    htm: 'html',
    css: 'css',
    javascript: 'js',
    js: 'js',
    typescript: 'ts',
    ts: 'ts',
    tsx: 'tsx',
    jsx: 'jsx',
    python: 'py',
    py: 'py',
    sql: 'sql',
    json: 'json',
    svg: 'svg',
    bash: 'sh',
    sh: 'sh',
    markdown: 'md',
    md: 'md',
    java: 'java',
    c: 'c',
    cpp: 'cpp',
    xml: 'xml',
    csv: 'csv',
  };
  return map[clean] || 'txt';
}

const CodeCard: React.FC<{
  lang: string;
  code: string;
  language: Language;
  onExplainCode?: (code: string, lang: string) => void;
}> = ({ lang, code, language, onExplainCode }) => {
  const isRw = language === 'rw';
  const [copied, setCopied] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  const normalizedLang = lang.toLowerCase().trim();
  const trimmedCode = code.trim();
  const isSvg =
    normalizedLang === 'svg' &&
    trimmedCode.startsWith('<svg') &&
    trimmedCode.includes('</svg>');
  const isRunnableHtml =
    (normalizedLang === 'html' || normalizedLang === 'htm') &&
    (/<html|<body|<canvas|<script|<div|<style/i.test(trimmedCode));
  const [showSvgCode, setShowSvgCode] = useState(false);

  const svgDataUrl = useMemo(() => {
    if (!isSvg) return '';
    const safe = sanitizeSvgForImg(trimmedCode);
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(safe)}`;
  }, [isSvg, trimmedCode]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const handleDownloadCode = () => {
    const ext = getFileExtensionForLang(lang);
    const mime =
      ext === 'html'
        ? 'text/html;charset=utf-8'
        : ext === 'svg'
        ? 'image/svg+xml;charset=utf-8'
        : 'text/plain;charset=utf-8';
    const contentToSave = isSvg ? sanitizeSvgForImg(trimmedCode) : code;
    const blob = new Blob([contentToSave], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ai-ya-dieudonne-${ext}-${Date.now()}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadPngFromSvg = () => {
    if (!svgDataUrl) return;
    const img = new Image();
    img.onload = () => {
      const width = img.naturalWidth > 0 ? img.naturalWidth : 960;
      const height = img.naturalHeight > 0 ? img.naturalHeight : 640;
      const canvas = document.createElement('canvas');
      canvas.width = Math.min(2048, width);
      canvas.height = Math.min(2048, height);
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        handleDownloadCode();
        return;
      }
      ctx.fillStyle = '#040914';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((blob) => {
        if (!blob) {
          handleDownloadCode();
          return;
        }
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `ai-ya-dieudonne-image-${Date.now()}.png`;
        a.click();
        URL.revokeObjectURL(url);
      }, 'image/png');
    };
    img.onerror = () => {
      handleDownloadCode();
    };
    img.src = svgDataUrl;
  };

  return (
    <>
      <div className="my-3 overflow-hidden rounded-2xl border border-blue-800/55 bg-[#02050B]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-blue-900/50 bg-[#071124] px-3.5 py-2">
          <div className="flex items-center gap-2 text-xs font-medium text-sky-300">
            <Code2 className="h-3.5 w-3.5 shrink-0" />
            <span className="font-mono">{lang || 'code'}</span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {isRunnableHtml && (
              <button
                type="button"
                onClick={() => setPreviewOpen(true)}
                className="flex min-h-[34px] items-center gap-1 rounded-lg bg-emerald-600/25 px-2.5 text-[11px] font-semibold text-emerald-200 ring-1 ring-emerald-500/40 transition-colors hover:bg-emerald-600/40"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>{isRw ? 'Kina / Preview' : 'Play / Preview'}</span>
              </button>
            )}

            {isSvg && (
              <>
                <button
                  type="button"
                  onClick={() => setShowSvgCode((v) => !v)}
                  className="flex min-h-[34px] items-center gap-1 rounded-lg border border-blue-900/70 px-2.5 text-[11px] font-medium text-blue-200 hover:bg-[#0D1E3D]"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>{showSvgCode ? (isRw ? 'Ifoto' : 'Preview') : 'Code'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadPngFromSvg}
                  className="flex min-h-[34px] items-center gap-1 rounded-lg bg-blue-600/25 px-2.5 text-[11px] font-semibold text-sky-200 hover:bg-blue-600/40"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>{isRw ? 'Manura PNG' : 'Save PNG'}</span>
                </button>
              </>
            )}

            {!isSvg && (
              <button
                type="button"
                onClick={handleDownloadCode}
                className="flex min-h-[34px] items-center gap-1 rounded-lg border border-blue-900/70 px-2.5 text-[11px] font-medium text-blue-200 hover:bg-[#0D1E3D]"
              >
                <Download className="h-3.5 w-3.5" />
                <span>{isRw ? 'Download' : 'Download'}</span>
              </button>
            )}

            {isSvg && (
              <button
                type="button"
                onClick={handleDownloadCode}
                className="flex min-h-[34px] items-center gap-1 rounded-lg border border-blue-900/70 px-2.5 text-[11px] font-medium text-blue-200 hover:bg-[#0D1E3D]"
              >
                <span>SVG</span>
              </button>
            )}

            {onExplainCode && !isSvg && (
              <button
                type="button"
                onClick={() => onExplainCode(code, lang)}
                className="flex min-h-[34px] items-center gap-1 rounded-lg border border-blue-900/70 px-2.5 text-[11px] font-medium text-blue-200 hover:bg-[#0D1E3D]"
              >
                <HelpCircle className="h-3.5 w-3.5" />
                <span>{isRw ? 'Sobanura' : 'Explain'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleCopy}
              className="flex min-h-[34px] items-center gap-1 rounded-lg bg-blue-600/20 px-2.5 text-[11px] font-semibold text-sky-200 transition-colors hover:bg-blue-600/35"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-300" />
                  <span className="text-emerald-200">{isRw ? 'Byakopiwe' : 'Copied'}</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
        </div>

        {isSvg && !showSvgCode ? (
          <div className="flex items-center justify-center bg-[#040914] p-4">
            <img
              src={svgDataUrl}
              alt="Generated SVG visual"
              className="max-h-96 w-full rounded-xl object-contain"
            />
          </div>
        ) : (
          <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed text-blue-100">
            <code>{code}</code>
          </pre>
        )}
      </div>

      {/* Sandboxed Live Preview / Game Modal — strictly omit allow-same-origin */}
      {previewOpen && isRunnableHtml && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-6">
          <div className="flex h-[88dvh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-blue-700/60 bg-[#050B18] shadow-2xl">
            <div className="flex items-center justify-between gap-3 border-b border-blue-900/50 bg-[#071124] px-4 py-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-white">
                  {isRw ? 'Preview / Kina Ako Kanya (Sandbox)' : 'Live Preview / Game Sandbox'}
                </p>
                <p className="truncate text-[11px] text-[#8FA5CA]">
                  {isRw
                    ? 'Irakorera mu mutekano — nta burenganzira ifite ku makuru yawe.'
                    : 'Runs safely inside an isolated sandbox with no access to your stored data.'}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownloadCode}
                  className="flex min-h-[38px] items-center gap-1.5 rounded-xl border border-blue-800/70 bg-[#0B1730] px-3 text-xs font-semibold text-blue-100 hover:bg-[#12264A]"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Download .html</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewOpen(false)}
                  aria-label={isRw ? 'Funga preview' : 'Close preview'}
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600/20 text-white hover:bg-red-600/80"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            <iframe
              title="AI ya Dieudonne Live Preview"
              sandbox="allow-scripts"
              srcDoc={code}
              className="h-full w-full flex-1 bg-white"
            />
          </div>
        </div>
      )}
    </>
  );
};

function renderInline(text: string, keyPrefix: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  // Matches inline `code`, **bold**, or *italic*
  const tokenRegex = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let lastIdx = 0;
  let match: RegExpExecArray | null;
  let tokenIdx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIdx) {
      nodes.push(text.slice(lastIdx, match.index));
    }
    const token = match[0];
    const key = `${keyPrefix}-${tokenIdx++}`;
    if (token.startsWith('`') && token.endsWith('`')) {
      nodes.push(
        <code
          key={key}
          className="rounded-md border border-blue-900/50 bg-[#0A1730] px-1.5 py-0.5 font-mono text-[0.86em] text-sky-200"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('**') && token.endsWith('**')) {
      nodes.push(
        <strong key={key} className="font-semibold text-white">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      nodes.push(
        <em key={key} className="italic text-blue-100">
          {token.slice(1, -1)}
        </em>
      );
    }
    lastIdx = tokenRegex.lastIndex;
  }

  if (lastIdx < text.length) {
    nodes.push(text.slice(lastIdx));
  }
  return nodes;
}

function renderProseBlock(block: string, blockKey: string): React.ReactNode {
  const lines = block.split('\n');
  const elements: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Headings
    const headingMatch = trimmed.match(/^(#{1,3})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const content = renderInline(headingMatch[2], `${blockKey}-h-${i}`);
      if (level === 1) {
        elements.push(
          <h2 key={`${blockKey}-${i}`} className="mt-4 mb-2 text-xl font-bold text-white">
            {content}
          </h2>
        );
      } else if (level === 2) {
        elements.push(
          <h3 key={`${blockKey}-${i}`} className="mt-3.5 mb-1.5 text-lg font-bold text-white">
            {content}
          </h3>
        );
      } else {
        elements.push(
          <h4 key={`${blockKey}-${i}`} className="mt-3 mb-1 text-base font-semibold text-sky-200">
            {content}
          </h4>
        );
      }
      i += 1;
      continue;
    }

    // Bullet list
    if (/^[-*•]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*•]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*•]\s+/, ''));
        i += 1;
      }
      elements.push(
        <ul
          key={`${blockKey}-ul-${i}`}
          className="my-2 ml-5 list-disc space-y-1.5 text-[15px] leading-relaxed text-[#E4ECF9]"
        >
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item, `${blockKey}-li-${i}-${idx}`)}</li>
          ))}
        </ul>
      );
      continue;
    }

    // Numbered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i += 1;
      }
      elements.push(
        <ol
          key={`${blockKey}-ol-${i}`}
          className="my-2 ml-5 list-decimal space-y-1.5 text-[15px] leading-relaxed text-[#E4ECF9]"
        >
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item, `${blockKey}-oi-${i}-${idx}`)}</li>
          ))}
        </ol>
      );
      continue;
    }

    // Blockquote
    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i += 1;
      }
      elements.push(
        <blockquote
          key={`${blockKey}-q-${i}`}
          className="my-2.5 rounded-xl border border-blue-800/45 bg-[#081326] px-4 py-2.5 text-sm italic text-blue-100"
        >
          {renderInline(quoteLines.join(' '), `${blockKey}-qt-${i}`)}
        </blockquote>
      );
      continue;
    }

    // Regular paragraph
    elements.push(
      <p
        key={`${blockKey}-p-${i}`}
        className="my-2 text-[15px] leading-relaxed text-[#E4ECF9]"
      >
        {renderInline(trimmed, `${blockKey}-pi-${i}`)}
      </p>
    );
    i += 1;
  }

  return <React.Fragment key={blockKey}>{elements}</React.Fragment>;
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({
  content,
  language,
  onExplainCode,
}) => {
  const segments = useMemo(() => {
    const out: Array<{ type: 'prose' | 'code'; text: string; lang?: string }> = [];
    const regex = /```([a-zA-Z0-9_-]*)\n?([\s\S]*?)```/g;
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = regex.exec(content)) !== null) {
      if (match.index > lastIndex) {
        out.push({ type: 'prose', text: content.slice(lastIndex, match.index) });
      }
      out.push({
        type: 'code',
        lang: (match[1] || 'text').trim(),
        text: match[2].replace(/\n$/, ''),
      });
      lastIndex = regex.lastIndex;
    }

    if (lastIndex < content.length) {
      // Handle unclosed streaming code fence cleanly
      const tail = content.slice(lastIndex);
      const openFence = tail.match(/^([\s\S]*?)```([a-zA-Z0-9_-]*)\n?([\s\S]*)$/);
      if (openFence) {
        if (openFence[1]) out.push({ type: 'prose', text: openFence[1] });
        out.push({
          type: 'code',
          lang: (openFence[2] || 'code').trim(),
          text: openFence[3],
        });
      } else {
        out.push({ type: 'prose', text: tail });
      }
    }

    return out;
  }, [content]);

  return (
    <div className="min-w-0 break-words">
      {segments.map((seg, idx) =>
        seg.type === 'code' ? (
          <CodeCard
            key={idx}
            lang={seg.lang || 'code'}
            code={seg.text}
            language={language}
            onExplainCode={onExplainCode}
          />
        ) : (
          renderProseBlock(seg.text, `seg-${idx}`)
        )
      )}
    </div>
  );
};

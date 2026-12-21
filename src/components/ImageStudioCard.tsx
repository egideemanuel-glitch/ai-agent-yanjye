import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Download, RefreshCw, Code2, Eye, Sliders } from 'lucide-react';
import type { GeneratedImageData, Language, PhotoEditMessageData } from '../types';

function sanitizeSvg(rawSvg: string): string {
  return rawSvg
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript:/gi, '')
    .replace(/xlink:href\s*=\s*(?:"(?!#)[^"]*"|'(?!#)[^']*')/gi, '')
    .replace(/href\s*=\s*(?:"(?!#)[^"]*"|'(?!#)[^']*')/gi, '')
    .trim();
}

export const GeneratedImageCard: React.FC<{
  data: GeneratedImageData;
  language: Language;
  disabled?: boolean;
  onRegenerate: (prompt: string) => void;
}> = ({ data, language, disabled, onRegenerate }) => {
  const isRw = language === 'rw';
  const [showSvgCode, setShowSvgCode] = useState(false);

  const safeSvg = useMemo(() => sanitizeSvg(data.svg), [data.svg]);
  const svgDataUrl = useMemo(
    () => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(safeSvg)}`,
    [safeSvg]
  );

  const handleDownloadSvg = () => {
    const blob = new Blob([safeSvg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ai-ya-dieudonne-${Date.now()}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadPng = () => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth > 0 ? Math.min(1600, img.naturalWidth * 2) : 1200;
      canvas.height = img.naturalHeight > 0 ? Math.min(1200, img.naturalHeight * 2) : 750;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        handleDownloadSvg();
        return;
      }
      ctx.fillStyle = '#040914';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((blob) => {
        if (!blob) {
          handleDownloadSvg();
          return;
        }
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `ai-ya-dieudonne-${Date.now()}.png`;
        a.click();
        URL.revokeObjectURL(url);
      }, 'image/png');
    };
    img.onerror = handleDownloadSvg;
    img.src = svgDataUrl;
  };

  return (
    <div className="my-1.5 overflow-hidden rounded-2xl border border-blue-800/55 bg-[#040914]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-blue-900/45 bg-[#071124] px-3 py-2">
        <p className="truncate text-xs font-semibold text-white">{data.title}</p>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowSvgCode((v) => !v)}
            className="flex h-7 items-center gap-1 rounded-lg border border-blue-900/70 px-2 text-[11px] text-blue-200 hover:bg-[#0D1E3D]"
          >
            {showSvgCode ? <Eye className="h-3 w-3" /> : <Code2 className="h-3 w-3" />}
            <span>{showSvgCode ? (isRw ? 'Ifoto' : 'View') : 'SVG'}</span>
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={() => onRegenerate(data.prompt)}
            className="flex h-7 items-center gap-1 rounded-lg border border-blue-800/70 bg-[#0B1730] px-2 text-[11px] font-medium text-sky-200 hover:bg-[#13264D] disabled:opacity-50"
          >
            <RefreshCw className="h-3 w-3" />
            <span>{isRw ? 'Ongera ukore indi' : 'New'}</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadPng}
            className="flex h-7 items-center gap-1 rounded-lg bg-blue-600 px-2.5 text-[11px] font-semibold text-white hover:bg-blue-500"
          >
            <Download className="h-3 w-3" />
            <span>Download</span>
          </button>
        </div>
      </div>

      {showSvgCode ? (
        <pre className="max-h-60 overflow-auto p-3 font-mono text-[11px] text-blue-100">
          <code>{safeSvg}</code>
        </pre>
      ) : (
        <div className="bg-[#02050B] p-2">
          <img
            src={svgDataUrl}
            alt={data.title}
            className="mx-auto max-h-80 w-full rounded-xl object-contain"
          />
        </div>
      )}

      {data.note && (
        <p className="border-t border-blue-900/35 px-3 py-1.5 text-[11px] text-[#8FA5CA]">
          {data.note}
        </p>
      )}
    </div>
  );
};

export const PhotoEditCard: React.FC<{
  data: PhotoEditMessageData;
  language: Language;
}> = ({ data, language }) => {
  const isRw = language === 'rw';
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [showOriginal, setShowOriginal] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const maxW = 960;
      const scale = img.naturalWidth > maxW ? maxW / img.naturalWidth : 1;
      const w = Math.max(1, Math.round(img.naturalWidth * scale));
      const h = Math.max(1, Math.round(img.naturalHeight * scale));
      canvas.width = w;
      canvas.height = h;
      ctx.clearRect(0, 0, w, h);

      const r = data.recipe;
      if (showOriginal) {
        ctx.filter = 'none';
        ctx.drawImage(img, 0, 0, w, h);
        return;
      }

      ctx.filter = `brightness(${r.brightness ?? 1}) contrast(${r.contrast ?? 1}) saturate(${r.saturate ?? 1}) hue-rotate(${r.hueRotate ?? 0}deg) sepia(${r.sepia ?? 0}) grayscale(${r.grayscale ?? 0}) blur(${r.blur ?? 0}px)`;
      ctx.drawImage(img, 0, 0, w, h);
      ctx.filter = 'none';

      if (r.tintColor && (r.tintOpacity || 0) > 0) {
        ctx.save();
        ctx.globalAlpha = Math.min(0.45, Math.max(0, r.tintOpacity || 0));
        ctx.fillStyle = r.tintColor;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
      }

      if ((r.vignette || 0) > 0) {
        const grad = ctx.createRadialGradient(
          w / 2,
          h / 2,
          Math.min(w, h) * 0.25,
          w / 2,
          h / 2,
          Math.max(w, h) * 0.72
        );
        grad.addColorStop(0, 'rgba(0,0,0,0)');
        grad.addColorStop(1, `rgba(0,0,0,${Math.min(0.75, r.vignette || 0)})`);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
      }

      if (r.captionText && r.captionText.trim()) {
        const fontSize = Math.max(20, Math.round(w * 0.055));
        ctx.font = `700 ${fontSize}px "Plus Jakarta Sans", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const y =
          r.captionPosition === 'top'
            ? fontSize * 1.4
            : r.captionPosition === 'center'
            ? h / 2
            : h - fontSize * 1.4;
        ctx.lineWidth = Math.max(3, fontSize * 0.14);
        ctx.strokeStyle = 'rgba(2, 6, 20, 0.85)';
        ctx.strokeText(r.captionText.trim(), w / 2, y, w - 32);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(r.captionText.trim(), w / 2, y, w - 32);
      }
    };
    img.src = data.sourceImageUrl;
  }, [data, showOriginal]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `edited-${data.sourceName.replace(/\.[^.]+$/, '')}.png`;
      a.click();
      URL.revokeObjectURL(url);
    }, 'image/png');
  };

  return (
    <div className="my-1.5 overflow-hidden rounded-2xl border border-blue-800/55 bg-[#040914]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-blue-900/45 bg-[#071124] px-3 py-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
          <Sliders className="h-3.5 w-3.5 text-sky-400" />
          <span>{isRw ? 'Ifoto yahinduwe' : 'Edited Photo'}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowOriginal((v) => !v)}
            className="h-7 rounded-lg border border-blue-900/70 px-2 text-[11px] font-medium text-blue-200 hover:bg-[#0D1E3D]"
          >
            {showOriginal
              ? isRw
                ? 'Reba Iyahinduwe'
                : 'Edited'
              : isRw
              ? 'Umwimerere'
              : 'Original'}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="flex h-7 items-center gap-1 rounded-lg bg-blue-600 px-2.5 text-[11px] font-semibold text-white hover:bg-blue-500"
          >
            <Download className="h-3 w-3" />
            <span>Download</span>
          </button>
        </div>
      </div>

      <div className="bg-[#02050B] p-2">
        <canvas
          ref={canvasRef}
          className="mx-auto max-h-80 w-full rounded-xl object-contain"
        />
      </div>

      <p className="border-t border-blue-900/35 px-3 py-1.5 text-xs text-[#C8D7F2]">
        {data.recipe.summary}
      </p>
    </div>
  );
};

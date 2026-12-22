import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Play,
  Pause,
  Download,
  Volume2,
  VolumeX,
  Film,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import type { GeneratedVideoData, Language } from '../types';
import { synthesizeSpeech } from '../utils/geminiClient';

function sanitizeSvg(rawSvg: string): string {
  return rawSvg
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript:/gi, '')
    .replace(/xlink:href\s*=\s*(?:"(?!#)[^"]*"|'(?!#)[^']*')/gi, '')
    .replace(/href\s*=\s*(?:"(?!#)[^"]*"|'(?!#)[^']*')/gi, '')
    .trim();
}

export const VideoStoryCard: React.FC<{
  data: GeneratedVideoData;
  language: Language;
  disabled?: boolean;
  onRegenerate: (prompt: string) => void;
}> = ({ data, language, disabled, onRegenerate }) => {
  const isRw = language === 'rw';
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number | null>(null);
  const imagesRef = useRef<HTMLImageElement[]>([]);
  const playStartRef = useRef<number>(0);
  const audioRef = useRef<{ audio: HTMLAudioElement; revoke: () => void } | null>(null);

  const [readyCount, setReadyCount] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [currentSceneIdx, setCurrentSceneIdx] = useState(0);
  const [progressPct, setProgressPct] = useState(0);
  const [exporting, setExporting] = useState(false);
  const [voiceLoading, setVoiceLoading] = useState(false);
  const [voicePlaying, setVoicePlaying] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const scenes = useMemo(
    () =>
      data.scenes.map((s) => ({
        ...s,
        safeSvg: sanitizeSvg(s.svg),
      })),
    [data.scenes]
  );

  const totalDurationSec = useMemo(
    () => scenes.reduce((sum, s) => sum + s.durationSec, 0) || 12,
    [scenes]
  );

  const drawFrameAt = (elapsedSec: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return 0;
    const ctx = canvas.getContext('2d');
    if (!ctx) return 0;

    const w = canvas.width;
    const h = canvas.height;
    ctx.fillStyle = '#030712';
    ctx.fillRect(0, 0, w, h);

    let acc = 0;
    let activeIdx = 0;
    let localT = 0;
    for (let i = 0; i < scenes.length; i++) {
      const dur = scenes[i].durationSec;
      if (elapsedSec < acc + dur || i === scenes.length - 1) {
        activeIdx = i;
        localT = Math.min(1, Math.max(0, (elapsedSec - acc) / Math.max(0.1, dur)));
        break;
      }
      acc += dur;
    }

    const scene = scenes[activeIdx];
    const img = imagesRef.current[activeIdx];
    if (img && img.complete && img.naturalWidth > 0) {
      let scale = 1.08;
      let tx = 0;
      const ty = 0;
      if (scene.motion === 'zoom-in') {
        scale = 1.0 + localT * 0.14;
      } else if (scene.motion === 'zoom-out') {
        scale = 1.14 - localT * 0.14;
      } else if (scene.motion === 'pan-right') {
        scale = 1.12;
        tx = (-0.04 + localT * 0.08) * w;
      } else if (scene.motion === 'pan-left') {
        scale = 1.12;
        tx = (0.04 - localT * 0.08) * w;
      }

      const drawW = w * scale;
      const drawH = h * scale;
      ctx.save();
      ctx.drawImage(img, (w - drawW) / 2 + tx, (h - drawH) / 2 + ty, drawW, drawH);
      ctx.restore();
    }

    // Subtle dark gradient bar + crisp subtitle caption
    const grad = ctx.createLinearGradient(0, h - 105, 0, h);
    grad.addColorStop(0, 'rgba(3, 7, 18, 0)');
    grad.addColorStop(1, 'rgba(3, 7, 18, 0.88)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, h - 105, w, 105);

    if (scene?.caption) {
      ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(scene.caption, w / 2, h - 20, w - 48);
    }

    return activeIdx;
  };

  useEffect(() => {
    let cancelled = false;
    setReadyCount(0);
    imagesRef.current = [];
    scenes.forEach((scene, i) => {
      const img = new Image();
      img.onload = () => {
        if (cancelled) return;
        imagesRef.current[i] = img;
        setReadyCount((c) => {
          const next = c + 1;
          if (i === 0) drawFrameAt(0);
          return next;
        });
      };
      img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(scene.safeSvg)}`;
    });

    return () => {
      cancelled = true;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (audioRef.current) {
        audioRef.current.audio.pause();
        audioRef.current.revoke();
        audioRef.current = null;
      }
    };
  }, [scenes]);

  useEffect(() => {
    if (!playing) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      return;
    }

    const startOffset = (progressPct / 100) * totalDurationSec;
    playStartRef.current = performance.now() - startOffset * 1000;

    const tick = (now: number) => {
      const elapsed = (now - playStartRef.current) / 1000;
      if (elapsed >= totalDurationSec) {
        drawFrameAt(totalDurationSec - 0.01);
        setProgressPct(100);
        setPlaying(false);
        return;
      }
      const idx = drawFrameAt(elapsed);
      setCurrentSceneIdx(idx);
      setProgressPct(Math.min(100, (elapsed / totalDurationSec) * 100));
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [playing, totalDurationSec]);

  const stopVoice = () => {
    if (audioRef.current) {
      audioRef.current.audio.pause();
      audioRef.current.revoke();
      audioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setVoicePlaying(false);
    setVoiceLoading(false);
  };

  const handleToggleVoice = async () => {
    if (voicePlaying || voiceLoading) {
      stopVoice();
      return;
    }
    if (!data.narrationScript.trim()) return;
    setNotice(null);
    setVoiceLoading(true);
    try {
      const { audioUrl, revoke } = await synthesizeSpeech(data.narrationScript, language);
      const audio = new Audio(audioUrl);
      audioRef.current = { audio, revoke };
      audio.onended = stopVoice;
      audio.onerror = () => {
        stopVoice();
        setNotice(isRw ? 'Ntibishoboye gukina ijwi.' : 'Could not play narration.');
      };
      setVoiceLoading(false);
      setVoicePlaying(true);
      await audio.play();
    } catch (err) {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          const utterance = new SpeechSynthesisUtterance(data.narrationScript);
          utterance.lang = language === 'en' ? 'en-US' : 'rw-RW';
          utterance.onend = stopVoice;
          utterance.onerror = stopVoice;
          setVoiceLoading(false);
          setVoicePlaying(true);
          window.speechSynthesis.speak(utterance);
          return;
        } catch {
          // fall through to error notice
        }
      }
      stopVoice();
      setNotice(err instanceof Error ? err.message : String(err));
    }
  };

  const handleTogglePlay = () => {
    if (playing) {
      setPlaying(false);
    } else {
      if (progressPct >= 99) setProgressPct(0);
      setPlaying(true);
    }
  };

  const handleJumpScene = (idx: number) => {
    let startSec = 0;
    for (let i = 0; i < idx; i++) startSec += scenes[i].durationSec;
    setPlaying(false);
    setCurrentSceneIdx(idx);
    setProgressPct((startSec / totalDurationSec) * 100);
    drawFrameAt(startSec + 0.05);
  };

  const handleDownloadVideo = async () => {
    const canvas = canvasRef.current;
    if (!canvas || exporting) return;
    setNotice(null);

    if (typeof canvas.captureStream !== 'function' || typeof MediaRecorder === 'undefined') {
      setNotice(
        isRw
          ? 'Browser yawe ntiyemera gufata video (.webm). Kanda Play uyirebere hano.'
          : 'Your browser cannot export .webm video directly. Play it here directly.'
      );
      return;
    }

    setExporting(true);
    setPlaying(false);

    try {
      const stream = canvas.captureStream(24);
      const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : MediaRecorder.isTypeSupported('video/webm')
        ? 'video/webm'
        : '';
      const recorder = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
      const chunks: Blob[] = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };

      const donePromise = new Promise<Blob>((resolve) => {
        recorder.onstop = () => resolve(new Blob(chunks, { type: mime || 'video/webm' }));
      });

      recorder.start();
      const start = performance.now();
      await new Promise<void>((resolve) => {
        const renderLoop = (now: number) => {
          const elapsed = (now - start) / 1000;
          drawFrameAt(Math.min(elapsed, totalDurationSec));
          if (elapsed >= totalDurationSec) {
            resolve();
            return;
          }
          requestAnimationFrame(renderLoop);
        };
        requestAnimationFrame(renderLoop);
      });

      recorder.stop();
      const blob = await donePromise;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ai-ya-dieudonne-video-${Date.now()}.webm`;
      a.click();
      URL.revokeObjectURL(url);
      drawFrameAt(0);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : String(err));
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="my-1.5 overflow-hidden rounded-2xl border border-blue-800/60 bg-[#040914]">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-blue-900/45 bg-[#071124] px-3 py-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <Film className="h-3.5 w-3.5 shrink-0 text-sky-400" />
          <p className="truncate text-xs font-semibold text-white">{data.title}</p>
        </div>
        <button
          type="button"
          disabled={disabled}
          onClick={() => onRegenerate(data.prompt)}
          className="flex h-7 items-center gap-1 rounded-lg border border-blue-800/70 bg-[#0B1730] px-2 text-[11px] font-medium text-sky-200 hover:bg-[#13264D] disabled:opacity-50"
        >
          <RefreshCw className="h-3 w-3" />
          <span>{isRw ? 'Indi' : 'New'}</span>
        </button>
      </div>

      {/* Honest free-mode note */}
      <p className="border-b border-blue-900/30 bg-[#060E1F] px-3 py-1.5 text-[11px] leading-snug text-[#9BB0D3]">
        {data.honestNote}
      </p>

      {/* Animated Canvas */}
      <div className="relative bg-black">
        <canvas
          ref={canvasRef}
          width={800}
          height={450}
          className="block aspect-video w-full object-contain"
        />
        {readyCount === 0 && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/60 text-xs text-sky-200">
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            <span>{isRw ? 'Gutegura amashusho...' : 'Loading scenes...'}</span>
          </div>
        )}
      </div>

      {/* Progress Bar */}
      <div className="h-1 w-full bg-[#0D1A33]">
        <div
          className="h-full bg-gradient-to-r from-blue-600 to-sky-400 transition-[width] duration-75"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-1.5 p-2.5">
        <button
          type="button"
          onClick={handleTogglePlay}
          className="flex h-8 items-center gap-1.5 rounded-lg bg-blue-600 px-3 text-xs font-semibold text-white hover:bg-blue-500"
        >
          {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 fill-current" />}
          <span>{playing ? (isRw ? 'Pause' : 'Pause') : isRw ? 'Play' : 'Play'}</span>
        </button>

        <button
          type="button"
          onClick={() => void handleToggleVoice()}
          className="flex h-8 items-center gap-1.5 rounded-lg border border-blue-800/70 bg-[#0B1730] px-2.5 text-xs font-medium text-sky-200 hover:bg-[#13264D]"
        >
          {voiceLoading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : voicePlaying ? (
            <VolumeX className="h-3.5 w-3.5 text-amber-300" />
          ) : (
            <Volume2 className="h-3.5 w-3.5" />
          )}
          <span>{voicePlaying ? (isRw ? 'Hagarika ijwi' : 'Stop') : isRw ? 'Ijwi' : 'Voice'}</span>
        </button>

        <button
          type="button"
          disabled={exporting || readyCount < scenes.length}
          onClick={() => void handleDownloadVideo()}
          className="flex h-8 items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-950/35 px-2.5 text-xs font-medium text-emerald-200 hover:bg-emerald-900/45 disabled:opacity-50"
        >
          {exporting ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Download className="h-3.5 w-3.5" />
          )}
          <span>{exporting ? (isRw ? 'Biri gukorwa...' : 'Exporting...') : 'Download .webm'}</span>
        </button>

        <div className="ml-auto flex gap-1">
          {scenes.map((s, idx) => (
            <button
              key={s.index}
              type="button"
              onClick={() => handleJumpScene(idx)}
              className={`h-7 w-7 rounded-md text-[11px] font-bold transition-colors ${
                currentSceneIdx === idx
                  ? 'bg-sky-500 text-[#030712]'
                  : 'bg-[#0B1730] text-[#9BB0D3] hover:text-white'
              }`}
            >
              {s.index}
            </button>
          ))}
        </div>
      </div>

      {/* Narration transcript */}
      {data.narrationScript && (
        <p className="border-t border-blue-900/35 px-3 py-2 text-xs leading-relaxed text-[#C8D7F2]">
          {data.narrationScript}
        </p>
      )}
      {notice && (
        <p className="border-t border-amber-500/30 bg-amber-950/30 px-3 py-1.5 text-[11px] text-amber-200">
          {notice}
        </p>
      )}
    </div>
  );
};

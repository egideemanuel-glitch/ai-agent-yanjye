import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  ExternalLink,
  FastForward,
  Film,
  Loader2,
  Maximize2,
  MessageCircle,
  Pause,
  Play,
  Rewind,
  Search,
  Send,
  ShieldAlert,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { Language, VideoResultItem } from '../types';
import { detectPlatformFromUrl, parseVideoUrl } from '../utils/videoEmbed';
import { explainVideoWithAI, searchVideosWithAI } from '../utils/geminiClient';
import { MarkdownRenderer } from './MarkdownRenderer';

interface VideoPlayerViewProps {
  language: Language;
  savedVideos: VideoResultItem[];
  initialSearchQuery?: string | null;
  initialVideoUrl?: string | null;
  onConsumeInitialRequest?: () => void;
  onSaveVideo: (video: VideoResultItem) => void;
  onRemoveSavedVideo: (url: string) => void;
}

export const VideoPlayerView: React.FC<VideoPlayerViewProps> = ({
  language,
  savedVideos,
  initialSearchQuery,
  initialVideoUrl,
  onConsumeInitialRequest,
  onSaveVideo,
  onRemoveSavedVideo,
}) => {
  const isRw = language === 'rw';
  const [subTab, setSubTab] = useState<'player' | 'saved'>('player');
  const [urlInput, setUrlInput] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [activeVideo, setActiveVideo] = useState<VideoResultItem | null>(null);
  const [searchResults, setSearchResults] = useState<VideoResultItem[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  // MP4 native video control state
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const playerContainerRef = useRef<HTMLDivElement | null>(null);
  const ytIframeRef = useRef<HTMLIFrameElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  // External link confirmation (ask Dieudonne FIRST)
  const [confirmExternalUrl, setConfirmExternalUrl] = useState<string | null>(null);

  // Ask AI about video state
  const [questionInput, setQuestionInput] = useState('');
  const [captionsInput, setCaptionsInput] = useState('');
  const [showCaptionsBox, setShowCaptionsBox] = useState(false);
  const [explaining, setExplaining] = useState(false);
  const [explanation, setExplanation] = useState<string | null>(null);
  const [explainError, setExplainError] = useState<string | null>(null);

  const parsedEmbed = useMemo(
    () => (activeVideo ? parseVideoUrl(activeVideo.url) : null),
    [activeVideo]
  );

  const isSaved = useMemo(
    () => Boolean(activeVideo && savedVideos.some((v) => v.url === activeVideo.url)),
    [activeVideo, savedVideos]
  );

  // Handle initial chat commands ("nshakire video ya..." or pasted video URL)
  useEffect(() => {
    if (initialSearchQuery) {
      setSubTab('player');
      setSearchInput(initialSearchQuery);
      void runSearch(initialSearchQuery);
      onConsumeInitialRequest?.();
    } else if (initialVideoUrl) {
      setSubTab('player');
      setUrlInput(initialVideoUrl);
      playFromUrl(initialVideoUrl);
      onConsumeInitialRequest?.();
    }
  }, [initialSearchQuery, initialVideoUrl]);

  const playFromUrl = (rawUrl: string, meta?: Partial<VideoResultItem>) => {
    const cleaned = rawUrl.trim();
    if (!cleaned) return;
    const candidate = /^https?:\/\//i.test(cleaned) ? cleaned : `https://${cleaned}`;
    const parsed = parseVideoUrl(candidate);
    setActiveVideo({
      id: meta?.id || `vid-${Date.now()}`,
      title: meta?.title || (parsed.platform !== 'Web' ? `${parsed.platform} Video` : candidate),
      url: candidate,
      platform: meta?.platform || parsed.platform || detectPlatformFromUrl(candidate),
      duration: meta?.duration || '',
      thumbnail: meta?.thumbnail || parsed.thumbnail,
      channel: meta?.channel,
    });
    setExplanation(null);
    setExplainError(null);
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setSubTab('player');
  };

  const handleUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    playFromUrl(urlInput);
  };

  const runSearch = async (query: string) => {
    const clean = query.trim();
    if (!clean) return;
    setSearching(true);
    setSearchError(null);
    try {
      const results = await searchVideosWithAI({ query: clean, language });
      setSearchResults(results);
      if (results.length === 0) {
        setSearchError(
          isRw
            ? 'Nta video zibonetse kuri iryo zina. Gerageza amagambo yoroshye.'
            : 'No public videos found for that query. Try simpler keywords.'
        );
      }
    } catch (err) {
      setSearchError(err instanceof Error ? err.message : String(err));
    } finally {
      setSearching(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runSearch(searchInput);
  };

  const sendYouTubeCommand = (func: string, args: unknown[] = []) => {
    try {
      ytIframeRef.current?.contentWindow?.postMessage(
        JSON.stringify({ event: 'command', func, args }),
        '*'
      );
    } catch {
      // Ignore postMessage failures
    }
  };

  const handleTogglePlay = () => {
    if (parsedEmbed?.mode === 'mp4' && videoRef.current) {
      if (videoRef.current.paused) {
        void videoRef.current.play();
        setIsPlaying(true);
      } else {
        videoRef.current.pause();
        setIsPlaying(false);
      }
      return;
    }
    if (parsedEmbed?.mode === 'youtube') {
      sendYouTubeCommand(isPlaying ? 'pauseVideo' : 'playVideo');
      setIsPlaying((p) => !p);
    }
  };

  const handleToggleMute = () => {
    if (parsedEmbed?.mode === 'mp4' && videoRef.current) {
      videoRef.current.muted = !videoRef.current.muted;
      setIsMuted(videoRef.current.muted);
      return;
    }
    if (parsedEmbed?.mode === 'youtube') {
      sendYouTubeCommand(isMuted ? 'unMute' : 'mute');
      setIsMuted((m) => !m);
    }
  };

  const handleSeekBy = (deltaSec: number) => {
    if (parsedEmbed?.mode === 'mp4' && videoRef.current) {
      const next = Math.max(
        0,
        Math.min(videoRef.current.duration || Infinity, videoRef.current.currentTime + deltaSec)
      );
      videoRef.current.currentTime = next;
      setCurrentTime(next);
      return;
    }
    if (parsedEmbed?.mode === 'youtube') {
      sendYouTubeCommand('getCurrentTime');
    }
  };

  const handleFullscreen = () => {
    const el = playerContainerRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => {});
    } else if (el.requestFullscreen) {
      void el.requestFullscreen().catch(() => {});
    }
  };

  const handleAskAboutVideo = async (customQ?: string) => {
    if (!activeVideo) return;
    const q = (
      customQ ||
      questionInput.trim() ||
      (isRw ? 'Iyi video ivuga iki?' : 'What is this video about?')
    ).trim();
    setExplaining(true);
    setExplainError(null);
    try {
      const answer = await explainVideoWithAI({
        title: activeVideo.title,
        url: activeVideo.url,
        question: q,
        captions: captionsInput.trim() || undefined,
        language,
      });
      setExplanation(answer);
      if (!customQ) setQuestionInput('');
    } catch (err) {
      setExplainError(err instanceof Error ? err.message : String(err));
    } finally {
      setExplaining(false);
    }
  };

  const handleToggleSave = (item: VideoResultItem) => {
    if (savedVideos.some((v) => v.url === item.url)) {
      onRemoveSavedVideo(item.url);
    } else {
      onSaveVideo({ ...item, savedAt: new Date().toISOString().slice(0, 10) });
    }
  };

  const fmtTime = (sec: number) => {
    if (!Number.isFinite(sec) || sec <= 0) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  const isVerticalEmbed = parsedEmbed?.mode === 'tiktok' || parsedEmbed?.mode === 'instagram';

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-3 pb-6">
      {/* Compact Header & Sub-tabs */}
      <section className="surface-panel rounded-2xl p-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Film className="h-4 w-4 text-sky-400" />
            <h1 className="text-base font-bold text-white sm:text-lg">
              {isRw ? 'Video Player' : 'Video Player'}
            </h1>
          </div>
          <div className="flex rounded-lg bg-[#040914] p-0.5 text-[11px] font-semibold">
            <button
              type="button"
              onClick={() => setSubTab('player')}
              className={`rounded-md px-2.5 py-1 transition-colors ${
                subTab === 'player' ? 'bg-blue-600 text-white' : 'text-[#9BB0D3] hover:text-white'
              }`}
            >
              {isRw ? 'Reba' : 'Player'}
            </button>
            <button
              type="button"
              onClick={() => setSubTab('saved')}
              className={`rounded-md px-2.5 py-1 transition-colors ${
                subTab === 'saved' ? 'bg-blue-600 text-white' : 'text-[#9BB0D3] hover:text-white'
              }`}
            >
              {isRw ? `Izo nabikiye (${savedVideos.length})` : `Saved (${savedVideos.length})`}
            </button>
          </div>
        </div>

        {/* Play by URL */}
        <form onSubmit={handleUrlSubmit} className="mt-2.5 flex gap-1.5">
          <input
            type="text"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder={
              isRw
                ? 'Shyiramo link: YouTube, TikTok, FB, IG, Vimeo, MP4...'
                : 'Paste link: YouTube, TikTok, FB, IG, Vimeo, MP4...'
            }
            className="min-h-[38px] flex-1 rounded-xl border border-blue-900/60 bg-[#040914] px-3 text-xs text-white placeholder-[#5F759C] focus:border-blue-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!urlInput.trim()}
            className="inline-flex min-h-[38px] shrink-0 items-center gap-1 rounded-xl bg-blue-600 px-3.5 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-40"
          >
            <Play className="h-3.5 w-3.5" />
            <span>{isRw ? 'Kina' : 'Play'}</span>
          </button>
        </form>

        {/* Search Google / YouTube */}
        <form onSubmit={handleSearchSubmit} className="mt-2 flex gap-1.5">
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder={
              isRw
                ? 'Shaka video kuri Google / YouTube (urugero: kwiga Python)...'
                : 'Search Google / YouTube videos...'
            }
            className="min-h-[38px] flex-1 rounded-xl border border-blue-900/60 bg-[#040914] px-3 text-xs text-white placeholder-[#5F759C] focus:border-blue-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!searchInput.trim() || searching}
            className="inline-flex min-h-[38px] shrink-0 items-center gap-1 rounded-xl border border-blue-700/70 bg-[#0B1730] px-3 text-xs font-semibold text-sky-200 hover:bg-[#102247] disabled:opacity-40"
          >
            {searching ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Search className="h-3.5 w-3.5" />}
            <span>{isRw ? 'Shaka' : 'Search'}</span>
          </button>
        </form>

        <p className="mt-2 flex items-center gap-1.5 text-[10.5px] text-[#7A92B8]">
          <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-sky-400/80" />
          <span>
            {isRw
              ? 'Umutekano: Ntitudownload video zifite copyright, kandi Netflix n’izishyurwa zirafunzwe.'
              : 'Safety: No downloading copyrighted videos. Netflix and paid DRM sites are blocked.'}
          </span>
        </p>
      </section>

      {/* External Link Consent Banner (ask Dieudonne FIRST) */}
      {confirmExternalUrl && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-400/50 bg-[#1B1A0B] px-3.5 py-2.5 text-xs text-amber-50">
          <p className="leading-snug">
            {isRw
              ? 'Dieudonne, nshobora gufungura iyi link hanze ya app?'
              : 'Dieudonne, may I open this video link outside the app?'}
          </p>
          <div className="flex items-center gap-2">
            <a
              href={confirmExternalUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setConfirmExternalUrl(null)}
              className="inline-flex min-h-[32px] items-center gap-1 rounded-lg bg-amber-500 px-3 text-xs font-bold text-black hover:bg-amber-400"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>{isRw ? 'Yego, fungura' : 'Yes, open'}</span>
            </a>
            <button
              type="button"
              onClick={() => setConfirmExternalUrl(null)}
              className="min-h-[32px] rounded-lg border border-amber-400/40 px-3 text-xs font-semibold text-amber-100"
            >
              {isRw ? 'Oya' : 'No'}
            </button>
          </div>
        </div>
      )}

      {subTab === 'saved' ? (
        <section className="surface-panel rounded-2xl p-4">
          <h2 className="mb-3 text-sm font-bold text-white">
            {isRw ? 'Video nabikiye nkunda' : 'Saved Favorite Videos'}
          </h2>
          {savedVideos.length === 0 ? (
            <p className="py-8 text-center text-xs text-[#7A92B8]">
              {isRw
                ? 'Nta video urabika. Kanda "Bika video nkunda" igihe ureba video.'
                : 'No saved videos yet. Tap "Save" while watching a video.'}
            </p>
          ) : (
            <div className="space-y-2">
              {savedVideos.map((vid) => (
                <div
                  key={vid.url}
                  className="flex items-center gap-2.5 rounded-xl border border-blue-900/50 bg-[#040914] p-2"
                >
                  <button
                    type="button"
                    onClick={() => playFromUrl(vid.url, vid)}
                    className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                  >
                    {vid.thumbnail ? (
                      <img
                        src={vid.thumbnail}
                        alt={vid.title}
                        referrerPolicy="no-referrer"
                        className="h-14 w-24 shrink-0 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="flex h-14 w-24 shrink-0 items-center justify-center rounded-lg bg-[#0D1E3D] text-sky-300">
                        <Film className="h-5 w-5" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="line-clamp-2 text-xs font-semibold text-white">{vid.title}</p>
                      <p className="mt-0.5 text-[10.5px] text-[#8FA5CA]">
                        {vid.platform} {vid.duration ? `· ${vid.duration}` : ''}
                      </p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveSavedVideo(vid.url)}
                    aria-label={isRw ? 'Kura mu bibitswe' : 'Remove saved video'}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#7A92B8] hover:bg-red-950/50 hover:text-red-300"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      ) : (
        <>
          {/* Large Centered Video Player Stage */}
          {activeVideo && parsedEmbed && (
            <section className="surface-panel overflow-hidden rounded-2xl">
              <div
                ref={playerContainerRef}
                className="relative flex w-full items-center justify-center bg-black"
              >
                {parsedEmbed.ok && parsedEmbed.mode === 'mp4' && parsedEmbed.directMediaUrl ? (
                  <video
                    ref={videoRef}
                    src={parsedEmbed.directMediaUrl}
                    playsInline
                    onPlay={() => setIsPlaying(true)}
                    onPause={() => setIsPlaying(false)}
                    onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                    onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
                    className="aspect-video w-full bg-black object-contain"
                  />
                ) : parsedEmbed.ok && parsedEmbed.embedUrl ? (
                  <iframe
                    ref={parsedEmbed.mode === 'youtube' ? ytIframeRef : undefined}
                    title={activeVideo.title}
                    src={parsedEmbed.embedUrl}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    className={
                      isVerticalEmbed
                        ? 'mx-auto h-[460px] w-full max-w-[360px] border-0 bg-black'
                        : 'aspect-video w-full border-0 bg-black'
                    }
                  />
                ) : (
                  <div className="flex w-full flex-col items-center justify-center gap-3 px-4 py-10 text-center">
                    <ShieldAlert className="h-8 w-8 text-amber-300" />
                    <p className="max-w-md text-xs leading-relaxed text-blue-100">
                      {isRw ? parsedEmbed.reasonRw : parsedEmbed.reasonEn}
                    </p>
                    {!parsedEmbed.blocked && parsedEmbed.originalUrl && (
                      <button
                        type="button"
                        onClick={() => setConfirmExternalUrl(parsedEmbed.originalUrl)}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 text-xs font-semibold text-white hover:bg-blue-500"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        <span>{isRw ? 'Fungura hanze' : 'Open externally'}</span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* MP4 Progress Bar */}
              {parsedEmbed.ok && parsedEmbed.mode === 'mp4' && (
                <div className="flex items-center gap-2 bg-[#060E1E] px-3 pt-2 text-[10px] font-mono text-[#9BB0D3] tabular-nums">
                  <span>{fmtTime(currentTime)}</span>
                  <input
                    type="range"
                    min={0}
                    max={Math.max(1, duration)}
                    step={0.5}
                    value={currentTime}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (videoRef.current) videoRef.current.currentTime = val;
                      setCurrentTime(val);
                    }}
                    className="h-1.5 flex-1 accent-blue-500"
                  />
                  <span>{fmtTime(duration)}</span>
                </div>
              )}

              {/* Player Controls + Meta */}
              <div className="space-y-2 border-t border-blue-900/40 bg-[#071021] p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className="truncate text-sm font-bold text-white">{activeVideo.title}</h2>
                    <p className="text-[11px] text-[#8FA5CA]">
                      {activeVideo.platform}
                      {activeVideo.channel && activeVideo.channel !== activeVideo.platform
                        ? ` · ${activeVideo.channel}`
                        : ''}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleToggleSave(activeVideo)}
                      className={`inline-flex min-h-[32px] items-center gap-1 rounded-lg border px-2.5 text-[11px] font-semibold ${
                        isSaved
                          ? 'border-sky-400 bg-sky-950/60 text-sky-200'
                          : 'border-blue-800/70 bg-[#0B1730] text-blue-100 hover:bg-[#102247]'
                      }`}
                    >
                      {isSaved ? (
                        <BookmarkCheck className="h-3.5 w-3.5 text-sky-300" />
                      ) : (
                        <Bookmark className="h-3.5 w-3.5 text-sky-300" />
                      )}
                      <span>{isSaved ? (isRw ? 'Yabitswe' : 'Saved') : isRw ? 'Bika' : 'Save'}</span>
                    </button>
                    {!parsedEmbed.blocked && (
                      <button
                        type="button"
                        onClick={() => setConfirmExternalUrl(activeVideo.url)}
                        aria-label={isRw ? 'Fungura hanze' : 'Open externally'}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-blue-800/70 bg-[#0B1730] text-blue-100 hover:bg-[#102247]"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Quick Playback Controls */}
                {parsedEmbed.ok && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(parsedEmbed.mode === 'mp4' || parsedEmbed.mode === 'youtube') && (
                      <>
                        <button
                          type="button"
                          onClick={handleTogglePlay}
                          className="inline-flex h-8 items-center gap-1 rounded-lg bg-blue-600 px-2.5 text-[11px] font-semibold text-white hover:bg-blue-500"
                        >
                          {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                          <span>{isPlaying ? 'Pause' : 'Play'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleToggleMute}
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-blue-800/70 bg-[#0B1730] px-2 text-[11px] text-blue-100"
                        >
                          {isMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                          <span>{isRw ? 'Ijwi' : 'Sound'}</span>
                        </button>
                      </>
                    )}
                    {parsedEmbed.mode === 'mp4' && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleSeekBy(-10)}
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-blue-800/70 bg-[#0B1730] px-2 text-[11px] text-blue-100"
                        >
                          <Rewind className="h-3.5 w-3.5" />
                          <span>-10s</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSeekBy(10)}
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-blue-800/70 bg-[#0B1730] px-2 text-[11px] text-blue-100"
                        >
                          <FastForward className="h-3.5 w-3.5" />
                          <span>+10s</span>
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={handleFullscreen}
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-blue-800/70 bg-[#0B1730] px-2 text-[11px] text-blue-100"
                    >
                      <Maximize2 className="h-3.5 w-3.5" />
                      <span>Fullscreen</span>
                    </button>
                  </div>
                )}

                {/* Ask AI About This Video */}
                <div className="space-y-2 border-t border-blue-900/40 pt-2.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      disabled={explaining}
                      onClick={() =>
                        void handleAskAboutVideo(
                          isRw ? 'Iyi video ivuga iki? Kora summary mu Kinyarwanda.' : 'What is this video about? Summarize it.'
                        )
                      }
                      className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg border border-sky-500/50 bg-sky-950/40 px-2.5 text-[11px] font-semibold text-sky-200 hover:bg-sky-900/50 disabled:opacity-50"
                    >
                      {explaining ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <MessageCircle className="h-3.5 w-3.5" />
                      )}
                      <span>{isRw ? 'Iyi video ivuga iki?' : 'What is this video about?'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowCaptionsBox((v) => !v)}
                      className="min-h-[32px] rounded-lg border border-blue-900/60 px-2.5 text-[11px] text-[#9BB0D3] hover:text-white"
                    >
                      {showCaptionsBox
                        ? isRw
                          ? 'Hisha transcript'
                          : 'Hide captions'
                        : isRw
                        ? 'Shyiramo inyandiko (captions)'
                        : 'Paste captions'}
                    </button>
                  </div>

                  {showCaptionsBox && (
                    <textarea
                      rows={3}
                      value={captionsInput}
                      onChange={(e) => setCaptionsInput(e.target.value)}
                      placeholder={
                        isRw
                          ? 'Shyiramo captions / transcript za video, AI izihindure mu Kinyarwanda...'
                          : 'Paste video captions or transcript here to translate and summarize...'
                      }
                      className="w-full rounded-xl border border-blue-900/60 bg-[#040914] p-2.5 text-xs text-white placeholder-[#5F759C] focus:border-blue-500 focus:outline-none"
                    />
                  )}

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!questionInput.trim()) return;
                      void handleAskAboutVideo();
                    }}
                    className="flex gap-1.5"
                  >
                    <input
                      type="text"
                      value={questionInput}
                      onChange={(e) => setQuestionInput(e.target.value)}
                      placeholder={
                        isRw ? 'Baza ikibazo kuri iyi video...' : 'Ask a question about this video...'
                      }
                      className="min-h-[36px] flex-1 rounded-xl border border-blue-900/60 bg-[#040914] px-3 text-xs text-white placeholder-[#5F759C] focus:border-blue-500 focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={explaining}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white hover:bg-blue-500 disabled:opacity-40"
                    >
                      <Send className="h-3.5 w-3.5" />
                    </button>
                  </form>

                  {explainError && (
                    <p className="text-xs text-red-300">{explainError}</p>
                  )}
                  {explanation && (
                    <div className="rounded-xl border border-blue-900/50 bg-[#040914] p-3 text-[13px] text-[#E4ECF9]">
                      <MarkdownRenderer content={explanation} language={language} />
                    </div>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* Search Error */}
          {searchError && (
            <div className="rounded-xl border border-red-500/40 bg-red-950/30 px-3 py-2 text-xs text-red-200">
              {searchError}
            </div>
          )}

          {/* Search Results List (5 videos) */}
          {searchResults.length > 0 && (
            <section className="surface-panel rounded-2xl p-3.5">
              <h2 className="mb-2.5 text-xs font-bold uppercase tracking-wide text-sky-300">
                {isRw ? `Ibyavuye mu gushakisha (${searchResults.length})` : `Search Results (${searchResults.length})`}
              </h2>
              <div className="space-y-2">
                {searchResults.map((vid) => {
                  const saved = savedVideos.some((s) => s.url === vid.url);
                  return (
                    <div
                      key={vid.id}
                      className="flex items-center gap-2.5 rounded-xl border border-blue-900/50 bg-[#040914] p-2 transition-colors hover:border-blue-500/60"
                    >
                      <button
                        type="button"
                        onClick={() => playFromUrl(vid.url, vid)}
                        className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                      >
                        {vid.thumbnail ? (
                          <img
                            src={vid.thumbnail}
                            alt={vid.title}
                            referrerPolicy="no-referrer"
                            className="h-14 w-24 shrink-0 rounded-lg object-cover"
                          />
                        ) : (
                          <div className="flex h-14 w-24 shrink-0 items-center justify-center rounded-lg bg-[#0D1E3D] text-sky-300">
                            <Play className="h-5 w-5" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="line-clamp-2 text-xs font-semibold text-white">{vid.title}</p>
                          <p className="mt-0.5 text-[10.5px] text-[#8FA5CA]">
                            {vid.channel || vid.platform} · {vid.duration}
                          </p>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleSave(vid)}
                        aria-label={isRw ? 'Bika video nkunda' : 'Save video'}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sky-300 hover:bg-[#0D1E3D]"
                      >
                        {saved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Friendly Empty State */}
          {!activeVideo && searchResults.length === 0 && !searching && (
            <section className="surface-panel flex flex-col items-center justify-center gap-2 rounded-2xl px-4 py-10 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0D1E3D] text-sky-300">
                <Film className="h-6 w-6" />
              </div>
              <p className="text-sm font-bold text-white">
                {isRw ? 'Reba video muri app ako kanya' : 'Watch videos right inside the app'}
              </p>
              <p className="max-w-sm text-xs text-[#8FA5CA]">
                {isRw
                  ? 'Shyiramo link ya YouTube, TikTok, Facebook, Instagram, Vimeo, MP4 — cyangwa ushakishe kuri Google/YouTube hejuru.'
                  : 'Paste a YouTube, TikTok, Facebook, Instagram, Vimeo, or MP4 link — or search above.'}
              </p>
            </section>
          )}
        </>
      )}
    </div>
  );
};

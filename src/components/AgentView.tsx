import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Plus,
  Mic,
  MicOff,
  Send,
  Square,
  Copy,
  Check,
  Volume2,
  VolumeX,
  Image as ImageIcon,
  FileText,
  Palette,
  X,
  Loader2,
  AlertCircle,
  Globe,
  ExternalLink,
  RefreshCw,
  ShieldAlert,
  Brain,
  Zap,
  Camera,
  Bell,
  Film,
  Hammer,
  BookOpen,
  Languages,
  CalendarCheck,
  GraduationCap,
  Gamepad2,
  Settings,
  Phone,
} from 'lucide-react';
import type {
  AgentMessage,
  GeneratedAppData,
  Language,
  MessageAttachment,
  NavTab,
  ThinkingMode,
  UploadAttachmentPayload,
} from '../types';
import { APP_IMAGES } from '../data/assets';
import { MarkdownRenderer } from './MarkdownRenderer';
import { GeneratedImageCard, PhotoEditCard } from './ImageStudioCard';
import { VideoStoryCard } from './VideoStoryCard';
import { AppBuilderCard } from './AppBuilderCard';
import { PhoneActionCard } from './PhoneActionCard';
import {
  fileToAttachmentPayload,
  formatBytes,
  synthesizeSpeech,
  transcribeAudioBlob,
} from '../utils/geminiClient';
import { isSafeHttpUrl, scanMessageSecurity } from '../utils/securityScanner';

interface PendingAttachment {
  id: string;
  name: string;
  kind: 'image' | 'pdf' | 'text';
  previewUrl?: string;
  sizeLabel: string;
  payload: UploadAttachmentPayload;
}

interface AgentViewProps {
  language: Language;
  aiName: string;
  messages: AgentMessage[];
  isStreaming: boolean;
  autoSpeakReplies: boolean;
  voiceSpeed: number;
  useGoogleSearch: boolean;
  thinkingMode: ThinkingMode;
  onToggleGoogleSearch: () => void;
  onCycleThinkingMode: () => void;
  onSendMessage: (
    text: string,
    attachments: { display: MessageAttachment[]; payload: UploadAttachmentPayload[] },
    options?: {
      visualMode?: boolean;
      videoMode?: boolean;
      appMode?: boolean;
      securityWarning?: string;
    }
  ) => void;
  onEditApp: (baseApp: GeneratedAppData, editInstruction: string) => void;
  onOpenVideoPlayer: () => void;
  onOpenTab?: (tab: NavTab) => void;
  onStopStreaming: () => void;
  onRetryMessage: (prompt: string) => void;
  onRegenerateImage: (prompt: string) => void;
  onRegenerateVideo: (prompt: string) => void;
}

export const AgentView: React.FC<AgentViewProps> = ({
  language,
  aiName,
  messages,
  isStreaming,
  autoSpeakReplies,
  voiceSpeed,
  useGoogleSearch,
  thinkingMode,
  onToggleGoogleSearch,
  onCycleThinkingMode,
  onSendMessage,
  onEditApp,
  onOpenVideoPlayer,
  onOpenTab,
  onStopStreaming,
  onRetryMessage,
  onRegenerateImage,
  onRegenerateVideo,
}) => {
  const isRw = language === 'rw';
  const [input, setInput] = useState('');
  const [appBuilderOpen, setAppBuilderOpen] = useState(false);
  const [appPromptDraft, setAppPromptDraft] = useState('');
  const [pendingAttachments, setPendingAttachments] = useState<PendingAttachment[]>([]);
  const [plusMenuOpen, setPlusMenuOpen] = useState(false);
  const [visualMode, setVisualMode] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [loadingTtsId, setLoadingTtsId] = useState<string | null>(null);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);

  const endRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordTimerRef = useRef<number | null>(null);
  const activeAudioRef = useRef<{ audio: HTMLAudioElement; revoke: () => void } | null>(null);
  const lastSpokenIdRef = useRef<string | null>(null);

  const liveSecurityCheck = useMemo(
    () => (input.trim() ? scanMessageSecurity(input, language) : { hasWarning: false, reasons: [] }),
    [input, language]
  );

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, messages[messages.length - 1]?.content]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 140)}px`;
  }, [input]);

  useEffect(() => {
    return () => {
      if (recordTimerRef.current) window.clearInterval(recordTimerRef.current);
      if (activeAudioRef.current) {
        activeAudioRef.current.audio.pause();
        activeAudioRef.current.revoke();
      }
      mediaRecorderRef.current?.stream.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const stopAudio = () => {
    if (activeAudioRef.current) {
      activeAudioRef.current.audio.pause();
      activeAudioRef.current.revoke();
      activeAudioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingId(null);
    setLoadingTtsId(null);
  };

  const handleSpeak = async (msg: AgentMessage) => {
    if (speakingId === msg.id || loadingTtsId === msg.id) {
      stopAudio();
      return;
    }
    stopAudio();
    setVoiceNotice(null);
    setLoadingTtsId(msg.id);

    try {
      const { audioUrl, revoke } = await synthesizeSpeech(msg.content, language);
      const audio = new Audio(audioUrl);
      audio.playbackRate = Math.max(0.75, Math.min(1.5, voiceSpeed || 1));
      activeAudioRef.current = { audio, revoke };
      audio.onended = () => {
        if (activeAudioRef.current?.audio === audio) stopAudio();
      };
      audio.onerror = () => {
        stopAudio();
        setVoiceNotice(
          isRw ? 'Ntibishoboye gukina amajwi.' : 'Could not play generated speech.'
        );
      };
      setLoadingTtsId(null);
      setSpeakingId(msg.id);
      await audio.play();
    } catch (err) {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          const clean = msg.content.replace(/```[\s\S]*?```/g, ' ').replace(/[#*_`>~]/g, '').trim();
          const utterance = new SpeechSynthesisUtterance(clean);
          utterance.lang = language === 'en' ? 'en-US' : 'rw-RW';
          utterance.rate = Math.max(0.75, Math.min(1.5, voiceSpeed || 1));
          utterance.onend = () => stopAudio();
          utterance.onerror = () => stopAudio();
          setLoadingTtsId(null);
          setSpeakingId(msg.id);
          window.speechSynthesis.speak(utterance);
          return;
        } catch {
          // fall through to error notice
        }
      }
      stopAudio();
      const msgText = err instanceof Error ? err.message : String(err);
      setVoiceNotice(
        isRw ? `Ikibazo cy’ijwi: ${msgText}` : `Voice playback error: ${msgText}`
      );
    }
  };

  useEffect(() => {
    if (!autoSpeakReplies || isStreaming) return;
    const last = messages[messages.length - 1];
    if (
      last &&
      last.role === 'assistant' &&
      !last.isError &&
      !last.isStreaming &&
      last.content.trim() &&
      lastSpokenIdRef.current !== last.id
    ) {
      lastSpokenIdRef.current = last.id;
      void handleSpeak(last);
    }
  }, [autoSpeakReplies, isStreaming, messages]);

  const handleCopyMessage = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((cur) => (cur === id ? null : cur)), 1800);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const handleFilePicked = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    setPlusMenuOpen(false);
    setVoiceNotice(null);

    const added: PendingAttachment[] = [];
    for (const file of files.slice(0, 4 - pendingAttachments.length)) {
      if (file.size > 10 * 1024 * 1024) {
        setVoiceNotice(
          isRw
            ? `File "${file.name}" ni nini cyane (max 10MB).`
            : `File "${file.name}" is too large (max 10MB).`
        );
        continue;
      }
      try {
        const { payload, previewUrl } = await fileToAttachmentPayload(file);
        added.push({
          id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: file.name,
          kind: payload.kind,
          previewUrl,
          sizeLabel: formatBytes(file.size),
          payload,
        });
      } catch {
        setVoiceNotice(
          isRw
            ? `Ntibishoboye gusoma "${file.name}".`
            : `Could not read "${file.name}".`
        );
      }
    }

    if (added.length > 0) {
      setPendingAttachments((prev) => [...prev, ...added].slice(0, 4));
    }
  };

  const removeAttachment = (id: string) => {
    setPendingAttachments((prev) => {
      const target = prev.find((a) => a.id === id);
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((a) => a.id !== id);
    });
  };

  const handleToggleRecording = async () => {
    setVoiceNotice(null);
    if (isRecording) {
      mediaRecorderRef.current?.stop();
      setIsRecording(false);
      if (recordTimerRef.current) {
        window.clearInterval(recordTimerRef.current);
        recordTimerRef.current = null;
      }
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setVoiceNotice(
        isRw
          ? 'Browser yawe ntiyemera microphone.'
          : 'Microphone recording is not supported in this browser.'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const preferredMime = MediaRecorder.isTypeSupported('audio/webm')
        ? 'audio/webm'
        : MediaRecorder.isTypeSupported('audio/mp4')
        ? 'audio/mp4'
        : '';
      const recorder = preferredMime
        ? new MediaRecorder(stream, { mimeType: preferredMime })
        : new MediaRecorder(stream);

      audioChunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(audioChunksRef.current, {
          type: recorder.mimeType || 'audio/webm',
        });
        if (blob.size < 300) return;

        setIsTranscribing(true);
        try {
          const text = await transcribeAudioBlob(blob, language);
          if (text) {
            setInput((prev) => (prev ? `${prev} ${text}` : text));
          } else {
            setVoiceNotice(
              isRw ? 'Nta majwi yumvikanye neza. Ongera ugerageze.' : 'No clear speech detected.'
            );
          }
        } catch (err) {
          const msg = err instanceof Error ? err.message : String(err);
          setVoiceNotice(
            isRw ? `Ikibazo mu kwandika ijwi: ${msg}` : `Transcription error: ${msg}`
          );
        } finally {
          setIsTranscribing(false);
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecordSeconds(0);
      setIsRecording(true);
      recordTimerRef.current = window.setInterval(() => {
        setRecordSeconds((s) => s + 1);
      }, 1000);
    } catch {
      setVoiceNotice(
        isRw
          ? 'Ntibishoboye gufungura microphone. Emerera microphone muri browser yawe.'
          : 'Microphone access denied. Please allow microphone permission in your browser.'
      );
    }
  };

  const detectVisualIntent = (rawText: string): boolean => {
    return /(kora\s+ifoto|shushanya|igishushanyo|create\s+(?:an?\s+)?image|generate\s+(?:an?\s+)?image|draw\s+(?:a|an|me)?|make\s+a\s+picture)/i.test(
      rawText
    );
  };

  const sendWithPromptOverride = (overrideText?: string) => {
    if (isStreaming) return;
    const textToSend = (overrideText !== undefined ? overrideText : input).trim();
    if (!textToSend && pendingAttachments.length === 0) return;

    const display: MessageAttachment[] = pendingAttachments.map((a) => ({
      id: a.id,
      name: a.name,
      mimeType: a.payload.mimeType,
      kind: a.kind,
      previewUrl: a.previewUrl,
      sizeLabel: a.sizeLabel,
    }));
    const payload = pendingAttachments.map((a) => a.payload);
    const shouldVisual = visualMode || (payload.length === 0 && detectVisualIntent(textToSend));

    onSendMessage(
      textToSend,
      { display, payload },
      {
        visualMode: shouldVisual,
        securityWarning: liveSecurityCheck.hasWarning
          ? liveSecurityCheck.reasons.join(' ')
          : undefined,
      }
    );
    setInput('');
    setPendingAttachments([]);
    setVisualMode(false);
    setPlusMenuOpen(false);
  };

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    sendWithPromptOverride();
  };

  const handleExplainCode = (code: string, lang: string) => {
    const prompt = isRw
      ? `Sobanura iyi code ya ${lang} umurongo ku murongo mu Kinyarwanda cyoroshye:\n\n\`\`\`${lang}\n${code}\n\`\`\``
      : `Explain this ${lang} code line by line clearly:\n\n\`\`\`${lang}\n${code}\n\`\`\``;
    onSendMessage(prompt, { display: [], payload: [] });
  };

  const handleExplainSimpler = () => {
    const prompt = isRw
      ? 'Sinabyumvise neza — nyamuneka ongera ubisobanure mu bundi buryo bworoshye cyane ukoresheje urugero rwo mu Rwanda.'
      : 'Please explain your previous answer again in an even simpler way using a clear everyday example.';
    onSendMessage(prompt, { display: [], payload: [] });
  };

  const starterPrompts = isRw
    ? [
        {
          title: 'Shaka amakuru mashya kuri Google',
          sub: 'Amakuru agezweho y’u Rwanda n’isi afite sources',
          prompt: 'Shaka kuri Google amakuru mashya y’ingenzi ku ikoranabuhanga n’imishinga ya AI mu Rwanda, ungaragarize sources.',
        },
        {
          title: 'Sobanura mu rugero rwo mu Rwanda',
          sub: 'Igisubizo nyamukuru mbere, intambwe ku yindi',
          prompt: 'Nsobanurira uko Mobile Money (MoMo) na API bikorana ukoresheje urugero rworoshye.',
        },
        {
          title: 'Suzuma Phishing / Link mbi',
          sub: 'Umutekano wa Dieudonne & kumenya uburiganya',
          prompt: 'Mbwira uko namenya link y’uburiganya (phishing) yiyitirira MTN MoMo cyangwa Google, n’icyo nakora.',
        },
        {
          title: 'Andika & sobanura code',
          sub: 'Python, JavaScript, imibare, na debug',
          prompt: 'Nyandikira Python function ibara inyungu (profit) mu RWF, unsobanurire umurongo ku murongo.',
        },
      ]
    : [
        {
          title: 'Search latest news on Google',
          sub: 'Live grounded web facts with source links',
          prompt: 'Search Google for the latest technology and AI updates in Rwanda and show the sources.',
        },
        {
          title: 'Explain simply with examples',
          sub: 'Direct main answer first, step by step',
          prompt: 'Explain how Mobile Money (MoMo) and APIs work together using a simple Rwandan example.',
        },
        {
          title: 'Spot phishing & scam links',
          sub: 'Protect accounts from fake links',
          prompt: 'Show me how to spot phishing links pretending to be MTN MoMo or Google and how to stay safe.',
        },
        {
          title: 'Write & explain code',
          sub: 'Python, JS, math, and debugging',
          prompt: 'Write a clean Python function to calculate profit in RWF and explain it line by line.',
        },
      ];

  const formatTimer = (sec: number) =>
    `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;

  const thinkingLabel =
    thinkingMode === 'fast'
      ? isRw
        ? 'Fast'
        : 'Fast'
      : thinkingMode === 'deep'
      ? isRw
        ? 'Deep'
        : 'Deep'
      : thinkingMode === 'search'
      ? 'Google'
      : 'Auto';

  return (
    <div className="flex h-[calc(100dvh-48px)] w-full flex-col overflow-x-hidden lg:h-[calc(100dvh-44px)]">
      {/* Scrollable Chat Thread */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden px-3 pt-2.5 pb-3 sm:px-5">
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-3">
          {messages.length === 0 ? (
            <div className="flex min-h-[56vh] flex-col items-center justify-center px-1 text-center">
              <img
                src={APP_IMAGES.agentEmblem}
                alt={`${aiName} emblem`}
                referrerPolicy="no-referrer"
                className="h-14 w-14 rounded-2xl border border-blue-500/30 object-cover shadow-lg shadow-blue-950/60"
              />
              <h1 className="mt-3 text-lg font-bold text-white sm:text-2xl">
                {isRw ? 'Muraho, Dieudonne!' : 'Hello, Dieudonne!'}
              </h1>
              <p className="mt-1 max-w-sm text-[13px] leading-snug text-[#9BB0D3]">
                {isRw
                  ? 'Ndi AI ya Dieudonne — yihuta cyane, itagira amakosa, ifite ifoto na video y’ubuntu.'
                  : 'Fast AI ya Dieudonne with selective Google Search, free images, photo edits & animated videos.'}
              </p>

              <div className="mt-4 grid w-full max-w-xl grid-cols-1 gap-2 sm:grid-cols-2">
                {starterPrompts.map((item) => (
                  <button
                    key={item.title}
                    type="button"
                    onClick={() =>
                      onSendMessage(item.prompt, { display: [], payload: [] })
                    }
                    className="rounded-xl border border-blue-900/50 bg-[#071021] px-3 py-2.5 text-left transition-colors hover:border-blue-500/55 hover:bg-[#0B1730]"
                  >
                    <p className="text-[13px] font-semibold text-white">{item.title}</p>
                    <p className="mt-0.5 text-[11px] text-[#8FA5CA]">{item.sub}</p>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => {
              const isUser = msg.role === 'user';
              const safeSources = (msg.sources || []).filter((s) => isSafeHttpUrl(s.url));
              return (
                <div
                  key={msg.id}
                  className={`flex min-w-0 flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  {isUser ? (
                    <div className="max-w-[90%] sm:max-w-[78%]">
                      <div className="rounded-2xl rounded-br-md bg-blue-600 px-3 py-2 text-white shadow-sm">
                        {msg.attachments && msg.attachments.length > 0 && (
                          <div className="mb-1.5 flex flex-wrap gap-1.5">
                            {msg.attachments.map((att) =>
                              att.kind === 'image' && att.previewUrl ? (
                                <img
                                  key={att.id}
                                  src={att.previewUrl}
                                  alt={att.name}
                                  className="max-h-36 rounded-xl border border-white/20 object-cover"
                                />
                              ) : (
                                <div
                                  key={att.id}
                                  className="flex items-center gap-1.5 rounded-lg bg-blue-700/70 px-2.5 py-1 text-[11px] text-blue-50"
                                >
                                  <FileText className="h-3.5 w-3.5 shrink-0" />
                                  <span className="max-w-[160px] truncate">{att.name}</span>
                                </div>
                              )
                            )}
                          </div>
                        )}
                        {msg.content && (
                          <p className="whitespace-pre-wrap break-words text-[14px] leading-relaxed">
                            {msg.content}
                          </p>
                        )}
                      </div>
                      {msg.securityWarning && (
                        <div className="mt-1 flex items-start gap-1.5 rounded-lg border border-amber-500/40 bg-amber-950/35 px-2.5 py-1.5 text-[11px] text-amber-100">
                          <ShieldAlert className="mt-0.5 h-3 w-3 shrink-0 text-amber-300" />
                          <span>{msg.securityWarning}</span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="w-full min-w-0">
                      <div className="mb-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px]">
                        <img
                          src={APP_IMAGES.agentEmblem}
                          alt={aiName}
                          referrerPolicy="no-referrer"
                          className="h-5 w-5 rounded-md object-cover"
                        />
                        <span className="font-semibold text-blue-200">{aiName}</span>
                        <span className="font-mono text-[10px] text-[#6F86AE] tabular-nums">
                          {msg.timestamp}
                        </span>
                        {msg.usedGoogleSearch && (
                          <span className="text-[10px] text-sky-300/90">
                            · Google
                          </span>
                        )}
                        {msg.thinkingUsed === 'high' && (
                          <span className="text-[10px] text-[#7A92B8]">
                            · Deep
                          </span>
                        )}
                        {msg.modelUsed === 'cache' && (
                          <span className="text-[10px] text-emerald-300/90">
                            · Cache
                          </span>
                        )}
                      </div>

                      <div
                        className={`min-w-0 rounded-xl ${
                          msg.isError
                            ? 'border border-red-500/40 bg-red-950/30 p-3 text-[13px] text-red-100'
                            : 'text-[14px] text-[#E4ECF9]'
                        }`}
                      >
                        {msg.isError ? (
                          <div className="space-y-2">
                            <div className="flex items-start gap-2">
                              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-300" />
                              <p className="leading-snug">{msg.content}</p>
                            </div>
                            {msg.retryPrompt && (
                              <button
                                type="button"
                                disabled={isStreaming}
                                onClick={() => onRetryMessage(msg.retryPrompt!)}
                                className="flex h-8 items-center gap-1.5 rounded-lg bg-blue-600 px-3 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-40"
                              >
                                <RefreshCw className="h-3.5 w-3.5" />
                                <span>{isRw ? 'Ongera ugerageze' : 'Retry'}</span>
                              </button>
                            )}
                          </div>
                        ) : (
                          <>
                            {msg.generatedImage && (
                              <GeneratedImageCard
                                data={msg.generatedImage}
                                language={language}
                                disabled={isStreaming}
                                onRegenerate={onRegenerateImage}
                              />
                            )}
                            {msg.photoEdit && (
                              <PhotoEditCard
                                data={msg.photoEdit}
                                language={language}
                              />
                            )}
                            {msg.generatedVideo && (
                              <VideoStoryCard
                                data={msg.generatedVideo}
                                language={language}
                                disabled={isStreaming}
                                onRegenerate={onRegenerateVideo}
                              />
                            )}
                            {msg.generatedApp && (
                              <AppBuilderCard
                                data={msg.generatedApp}
                                language={language}
                                disabled={isStreaming}
                                onEditApp={onEditApp}
                              />
                            )}
                            {msg.phoneAction && (
                              <PhoneActionCard
                                data={msg.phoneAction}
                                language={language}
                                onOpenPhoneTab={onOpenTab ? () => onOpenTab('phone') : undefined}
                              />
                            )}
                            {msg.content ? (
                              <MarkdownRenderer
                                content={msg.content}
                                language={language}
                                onExplainCode={handleExplainCode}
                              />
                            ) : !msg.generatedImage &&
                              !msg.photoEdit &&
                              !msg.generatedVideo &&
                              !msg.generatedApp &&
                              !msg.phoneAction ? (
                              <div className="flex items-center gap-1.5 py-1 text-xs text-[#8FA5CA]">
                                <Loader2 className="h-3.5 w-3.5 animate-spin text-sky-400" />
                                <span>...</span>
                              </div>
                            ) : null}
                          </>
                        )}
                        {msg.isStreaming && msg.content && (
                          <span
                            aria-hidden="true"
                            className="ml-0.5 inline-block h-3.5 w-1.5 animate-pulse bg-sky-400 align-middle"
                          />
                        )}
                      </div>

                      {/* Real Google Search Sources */}
                      {safeSources.length > 0 && (
                        <div className="mt-3 rounded-2xl border border-blue-900/50 bg-[#071021] p-3.5">
                          <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-sky-300">
                            <Globe className="h-3.5 w-3.5" />
                            <span>{isRw ? 'Aho amakuru yavuye (Sources)' : 'Sources'}</span>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {safeSources.map((src, idx) => {
                              let hostname = src.url;
                              try {
                                hostname = new URL(src.url).hostname.replace(/^www\./, '');
                              } catch {
                                // Keep raw URL text
                              }
                              return (
                                <a
                                  key={`${src.url}-${idx}`}
                                  href={src.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="flex max-w-full items-center gap-1.5 rounded-xl border border-blue-800/50 bg-[#040914] px-3 py-1.5 text-xs text-blue-100 transition-colors hover:border-sky-400/60 hover:text-white"
                                >
                                  <span className="max-w-[210px] truncate">
                                    {src.title || hostname}
                                  </span>
                                  <ExternalLink className="h-3 w-3 shrink-0 text-sky-400" />
                                </a>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Quiet Reminder Saved Confirmation */}
                      {msg.createdReminder && (
                        <p className="mt-2 flex items-center gap-1.5 text-xs text-emerald-300">
                          <Bell className="h-3.5 w-3.5 shrink-0" />
                          <span>
                            {isRw ? 'Reminder yabitswe:' : 'Reminder saved:'}{' '}
                            {msg.createdReminder}
                          </span>
                        </p>
                      )}

                      {/* Quiet Auto-Learned Memory Notice */}
                      {msg.learnedMemory && (
                        <p className="mt-2 flex items-center gap-1.5 text-xs text-sky-300/90">
                          <Brain className="h-3.5 w-3.5 shrink-0" />
                          <span>
                            {isRw ? 'Nabibitse muri Memory:' : 'Saved to Memory:'}{' '}
                            {msg.learnedMemory}
                          </span>
                        </p>
                      )}

                      {/* Reply Action Bar */}
                      {!msg.isStreaming && !msg.isError && msg.content.trim() && (
                        <div className="mt-2 flex flex-wrap items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleCopyMessage(msg.id, msg.content)}
                            className="flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-[#8FA5CA] transition-colors hover:bg-[#0B1730] hover:text-white"
                          >
                            {copiedId === msg.id ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-emerald-300" />
                                <span className="text-emerald-200">
                                  {isRw ? 'Byakopiwe' : 'Copied'}
                                </span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => void handleSpeak(msg)}
                            className="flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-[#8FA5CA] transition-colors hover:bg-[#0B1730] hover:text-white"
                          >
                            {loadingTtsId === msg.id ? (
                              <>
                                <Loader2 className="h-3.5 w-3.5 animate-spin text-sky-400" />
                                <span>{isRw ? 'Gutegura ijwi...' : 'Preparing...'}</span>
                              </>
                            ) : speakingId === msg.id ? (
                              <>
                                <VolumeX className="h-3.5 w-3.5 text-sky-400" />
                                <span className="text-sky-300">
                                  {isRw ? 'Hagarika ijwi' : 'Stop voice'}
                                </span>
                              </>
                            ) : (
                              <>
                                <Volume2 className="h-3.5 w-3.5" />
                                <span>{isRw ? 'Soma n’ijwi' : 'Listen'}</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            disabled={isStreaming}
                            onClick={handleExplainSimpler}
                            className="flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-[#8FA5CA] transition-colors hover:bg-[#0B1730] hover:text-white disabled:opacity-40"
                          >
                            <RefreshCw className="h-3.5 w-3.5" />
                            <span>
                              {isRw ? 'Sobanura byoroshye' : 'Simpler'}
                            </span>
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
          <div ref={endRef} />
        </div>
      </div>

      {/* Compact Bottom Composer */}
      <div className="shrink-0 border-t border-blue-900/35 bg-[#030712]/95 px-2 pt-1.5 pb-2 backdrop-blur-md sm:px-5 sm:pb-3">
        <div className="relative mx-auto w-full max-w-3xl">
          {/* Live Phishing / Credential Warning BEFORE Sending */}
          {liveSecurityCheck.hasWarning && (
            <div className="mb-1.5 rounded-lg border border-amber-500/45 bg-amber-950/40 px-2.5 py-1.5 text-[11px] text-amber-100">
              <div className="flex items-center gap-1 font-semibold text-amber-300">
                <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                <span>{isRw ? 'Iburira!' : 'Warning!'}</span>
              </div>
              <p className="mt-0.5">{liveSecurityCheck.reasons.join(' ')}</p>
            </div>
          )}

          {/* Voice / File Notice */}
          {voiceNotice && (
            <div className="mb-1.5 flex items-center justify-between gap-2 rounded-lg border border-amber-500/35 bg-amber-950/35 px-2.5 py-1.5 text-[11px] text-amber-100">
              <span className="truncate">{voiceNotice}</span>
              <button
                type="button"
                onClick={() => setVoiceNotice(null)}
                className="p-0.5 hover:text-white"
                aria-label="Close notice"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          )}

          {/* Visual Mode Indicator */}
          {visualMode && (
            <div className="mb-1.5 flex items-center justify-between rounded-lg border border-blue-500/35 bg-[#0B1730] px-2.5 py-1 text-[11px] text-sky-200">
              <div className="flex items-center gap-1.5">
                <Palette className="h-3 w-3" />
                <span>{isRw ? 'Ifoto y’ubuntu (SVG/PNG)' : 'Free Image Mode'}</span>
              </div>
              <button
                type="button"
                onClick={() => setVisualMode(false)}
                className="p-0.5 text-blue-200 hover:text-white"
                aria-label="Cancel visual mode"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          )}

          {/* Compact horizontally scrollable quick actions above composer */}
          <div className="mb-1.5 flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
            <button
              type="button"
              onClick={onCycleThinkingMode}
              className={`flex h-7 shrink-0 items-center gap-1 rounded-lg border px-2 text-[11px] font-medium whitespace-nowrap transition-colors ${
                thinkingMode === 'search'
                  ? 'border-sky-500/60 bg-sky-950/50 text-sky-200'
                  : 'border-blue-900/50 bg-[#071021] text-[#B8CAE8] hover:border-blue-500/50 hover:text-white'
              }`}
            >
              {thinkingMode === 'search' ? (
                <Globe className="h-3 w-3 text-sky-400" />
              ) : thinkingMode === 'deep' ? (
                <Brain className="h-3 w-3 text-sky-400" />
              ) : (
                <Zap className="h-3 w-3 text-sky-400" />
              )}
              <span>{thinkingLabel}</span>
            </button>

            <button
              type="button"
              disabled={isStreaming}
              onClick={() => setAppBuilderOpen((v) => !v)}
              className={`flex h-7 shrink-0 items-center gap-1 rounded-lg border px-2 text-[11px] font-semibold whitespace-nowrap transition-colors disabled:opacity-50 ${
                appBuilderOpen
                  ? 'border-sky-400 bg-blue-600 text-white'
                  : 'border-blue-700/60 bg-[#091833] text-sky-200 hover:bg-[#102652]'
              }`}
            >
              <Hammer className="h-3 w-3" />
              <span>{isRw ? 'Kubaka App' : 'Build App'}</span>
            </button>

            <button
              type="button"
              onClick={onOpenVideoPlayer}
              className="flex h-7 shrink-0 items-center gap-1 rounded-lg border border-blue-700/60 bg-[#091833] px-2 text-[11px] font-semibold whitespace-nowrap text-sky-200 transition-colors hover:bg-[#102652]"
            >
              <Film className="h-3 w-3" />
              <span>Video</span>
            </button>

            {onOpenTab && (
              <>
                <button
                  type="button"
                  onClick={() => onOpenTab('phone')}
                  className="flex h-7 shrink-0 items-center gap-1 rounded-lg border border-emerald-500/45 bg-emerald-950/40 px-2 text-[11px] font-semibold whitespace-nowrap text-emerald-200 transition-colors hover:bg-emerald-900/50"
                >
                  <Phone className="h-3 w-3 text-emerald-400" />
                  <span>{isRw ? 'Telefoni' : 'Phone'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenTab('school')}
                  className="flex h-7 shrink-0 items-center gap-1 rounded-lg border border-blue-700/60 bg-[#091833] px-2 text-[11px] font-semibold whitespace-nowrap text-sky-200 transition-colors hover:bg-[#102652]"
                >
                  <GraduationCap className="h-3 w-3" />
                  <span>School (200)</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenTab('investigation')}
                  className="flex h-7 shrink-0 items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-950/40 px-2 text-[11px] font-semibold whitespace-nowrap text-amber-200 transition-colors hover:bg-amber-900/50"
                >
                  <ShieldAlert className="h-3 w-3 text-amber-400" />
                  <span>{isRw ? 'Iperereza' : 'Intel'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenTab('game')}
                  className="flex h-7 shrink-0 items-center gap-1 rounded-lg border border-blue-700/60 bg-[#091833] px-2 text-[11px] font-semibold whitespace-nowrap text-sky-200 transition-colors hover:bg-[#102652]"
                >
                  <Gamepad2 className="h-3 w-3" />
                  <span>Game</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenTab('book')}
                  className="flex h-7 shrink-0 items-center gap-1 rounded-lg border border-blue-700/60 bg-[#091833] px-2 text-[11px] font-semibold whitespace-nowrap text-sky-200 transition-colors hover:bg-[#102652]"
                >
                  <BookOpen className="h-3 w-3" />
                  <span>{isRw ? 'Igitabo' : 'Book'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenTab('translator')}
                  className="flex h-7 shrink-0 items-center gap-1 rounded-lg border border-blue-700/60 bg-[#091833] px-2 text-[11px] font-semibold whitespace-nowrap text-sky-200 transition-colors hover:bg-[#102652]"
                >
                  <Languages className="h-3 w-3" />
                  <span>{isRw ? 'Umusemuzi' : 'Translate'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenTab('cv')}
                  className="flex h-7 shrink-0 items-center gap-1 rounded-lg border border-blue-700/60 bg-[#091833] px-2 text-[11px] font-semibold whitespace-nowrap text-sky-200 transition-colors hover:bg-[#102652]"
                >
                  <FileText className="h-3 w-3" />
                  <span>{isRw ? 'Kora CV' : 'CV'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenTab('plan')}
                  className="flex h-7 shrink-0 items-center gap-1 rounded-lg border border-blue-700/60 bg-[#091833] px-2 text-[11px] font-semibold whitespace-nowrap text-sky-200 transition-colors hover:bg-[#102652]"
                >
                  <CalendarCheck className="h-3 w-3" />
                  <span>{isRw ? 'Gahunda yanjye' : 'My Plan'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenTab('settings')}
                  className="flex h-7 shrink-0 items-center gap-1 rounded-lg border border-blue-700/60 bg-[#091833] px-2 text-[11px] font-semibold whitespace-nowrap text-sky-200 transition-colors hover:bg-[#102652]"
                >
                  <Settings className="h-3 w-3" />
                  <span>Settings</span>
                </button>
              </>
            )}
          </div>

          {/* Quick Kubaka App Drawer */}
          {appBuilderOpen && (
            <div className="mb-2 space-y-2 rounded-xl border border-blue-500/45 bg-[#061024] p-2.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-bold text-sky-300">
                  {isRw
                    ? 'Kubaka App (HTML + CSS + JS) — irakora ako kanya'
                    : 'Build Live App (HTML + CSS + JS)'}
                </p>
                <button
                  type="button"
                  onClick={() => setAppBuilderOpen(false)}
                  aria-label="Close app builder"
                  className="text-[#8FA5CA] hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: 'Calculator', prompt: 'Nubakire app ya calculator nziza ikora (+, -, ×, ÷, %) kuri telefoni' },
                  { label: 'Quiz', prompt: 'Nubakire app ya quiz ifite amanota, level, n’ibibazo 5 byoroshye' },
                  { label: 'To-Do', prompt: 'Nubakire app ya todo list yo kwandika ibikorwa, guca akamenyetso byarangiye no gusiba' },
                  { label: 'Shop', prompt: 'Nubakire app ya shop igaragaza ibicuruzwa mu RWF, agaseke (cart) na total' },
                  { label: 'Game', prompt: 'Kora game ya Tic Tac Toe cyangwa gufata inyenyeri ikinwa kuri telefoni' },
                  { label: 'Kwiga English', prompt: 'Nubakire app yo kwiga English ifite flashcards Kinyarwanda <-> English na quiz' },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      setAppBuilderOpen(false);
                      onSendMessage(preset.prompt, { display: [], payload: [] }, { appMode: true });
                    }}
                    className="min-h-[30px] rounded-lg border border-blue-800/70 bg-[#0B1730] px-2.5 text-[11px] font-medium text-blue-100 hover:border-sky-400 hover:text-white"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const clean = appPromptDraft.trim();
                  if (!clean) return;
                  setAppPromptDraft('');
                  setAppBuilderOpen(false);
                  onSendMessage(clean, { display: [], payload: [] }, { appMode: true });
                }}
                className="flex gap-1.5"
              >
                <input
                  type="text"
                  value={appPromptDraft}
                  onChange={(e) => setAppPromptDraft(e.target.value)}
                  placeholder={
                    isRw
                      ? 'Andika app ushaka (urugero: Nubakire app ya...)'
                      : 'Describe the app you want to build...'
                  }
                  className="min-h-[34px] flex-1 rounded-lg border border-blue-900/60 bg-[#040914] px-2.5 text-xs text-white placeholder-[#5F759C] focus:border-blue-500 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!appPromptDraft.trim()}
                  className="min-h-[34px] rounded-lg bg-blue-600 px-3 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-40"
                >
                  {isRw ? 'Yubake' : 'Build'}
                </button>
              </form>
            </div>
          )}

          {/* Pending Attachments Strip + 1-Tap OCR/PDF Action Chips */}
          {pendingAttachments.length > 0 && (
            <div className="mb-2 space-y-2">
              <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                {pendingAttachments.map((att) => (
                  <div
                    key={att.id}
                    className="relative flex shrink-0 items-center gap-2 rounded-2xl border border-blue-800/60 bg-[#071021] p-2 pr-8"
                  >
                    {att.kind === 'image' && att.previewUrl ? (
                      <img
                        src={att.previewUrl}
                        alt={att.name}
                        className="h-10 w-10 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#0D1E3D] text-sky-300">
                        <FileText className="h-5 w-5" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="max-w-[140px] truncate text-xs font-medium text-white">
                        {att.name}
                      </p>
                      <p className="font-mono text-[10px] text-[#7A92B8] tabular-nums">
                        {att.sizeLabel}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeAttachment(att.id)}
                      aria-label="Remove attachment"
                      className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-black/60 text-[#C8D7F2] hover:bg-red-600 hover:text-white"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-1.5">
                {pendingAttachments.some((a) => a.kind === 'image') && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        sendWithPromptOverride(
                          isRw
                            ? 'Soma inyandiko yose iri kuri iyi foto (OCR), uyandike neza, unayihindure mu Kinyarwanda cyoroshye.'
                            : 'Read all text in this photo (OCR), transcribe it clearly, and translate it to simple Kinyarwanda.'
                        )
                      }
                      className="min-h-[34px] rounded-xl border border-sky-500/45 bg-sky-950/40 px-3 text-xs font-medium text-sky-200 hover:bg-sky-900/50"
                    >
                      {isRw ? 'Soma inyandiko (OCR → RW)' : 'Read text (OCR → RW)'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        sendWithPromptOverride(
                          isRw
                            ? 'Sobanura ibintu, inyamaswa, ibiryo, code cyangwa ikosa biri kuri iyi foto mu Kinyarwanda cyoroshye.'
                            : 'Identify objects, animals, food, code, or errors in this photo clearly.'
                        )
                      }
                      className="min-h-[34px] rounded-xl border border-blue-800/60 bg-[#071021] px-3 text-xs font-medium text-blue-100 hover:bg-[#0D1E3D]"
                    >
                      {isRw ? 'Sobanura iyi foto' : 'Explain this photo'}
                    </button>
                  </>
                )}

                {pendingAttachments.some((a) => a.kind === 'pdf' || a.kind === 'text') && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        sendWithPromptOverride(
                          isRw
                            ? 'Soma iyi file yose, uyisobanure mu Kinyarwanda cyoroshye, kandi ukore summary y’ingenzi.'
                            : 'Read this entire file, explain it simply in Kinyarwanda, and provide a concise summary.'
                        )
                      }
                      className="min-h-[34px] rounded-xl border border-sky-500/45 bg-sky-950/40 px-3 text-xs font-medium text-sky-200 hover:bg-sky-900/50"
                    >
                      {isRw ? 'Kora Summary' : 'Summarize file'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        sendWithPromptOverride(
                          isRw
                            ? 'Mbaza ibibazo 5 byo kunyigisha no kugenzura ko numvise iyi file neza.'
                            : 'Ask me 5 comprehension quiz questions based directly on this file.'
                        )
                      }
                      className="min-h-[34px] rounded-xl border border-blue-800/60 bg-[#071021] px-3 text-xs font-medium text-blue-100 hover:bg-[#0D1E3D]"
                    >
                      {isRw ? 'Mbaza ibibazo' : 'Quiz me on file'}
                    </button>
                  </>
                )}
              </div>
            </div>
          )}

          {/* + Popover Menu */}
          {plusMenuOpen && (
            <div className="absolute bottom-full left-0 z-30 mb-2 w-64 rounded-2xl border border-blue-800/70 bg-[#071124] p-2 shadow-2xl shadow-black/70">
              <button
                type="button"
                onClick={() => imageInputRef.current?.click()}
                className="flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-medium text-white hover:bg-[#0D1E3D]"
              >
                <ImageIcon className="h-4 w-4 text-sky-400" />
                <span>{isRw ? 'Shyiramo Ifoto' : 'Upload Photo'}</span>
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-medium text-white hover:bg-[#0D1E3D]"
              >
                <FileText className="h-4 w-4 text-sky-400" />
                <span>{isRw ? 'Shyiramo File (PDF, Code, TXT)' : 'Upload File (PDF, Code, TXT)'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setVisualMode(true);
                  setPlusMenuOpen(false);
                  if (!input.trim()) {
                    setInput(
                      isRw
                        ? 'Nkorera igishushanyo cyiza cyerekana '
                        : 'Create a clean dark-blue SVG diagram showing '
                    );
                  }
                  textareaRef.current?.focus();
                }}
                className="flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-medium text-white hover:bg-[#0D1E3D]"
              >
                <Palette className="h-4 w-4 text-sky-400" />
                <span>{isRw ? 'Kora Ifoto y’ubuntu' : 'Create Free Image'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setPlusMenuOpen(false);
                  setInput(isRw ? 'Kora video ya ' : 'Create video about ');
                  textareaRef.current?.focus();
                }}
                className="flex min-h-[40px] w-full items-center gap-2.5 rounded-xl px-3 text-left text-[13px] font-medium text-white hover:bg-[#0D1E3D]"
              >
                <Film className="h-4 w-4 text-sky-400" />
                <span>{isRw ? 'Kora Video (Animation)' : 'Create Video (Free)'}</span>
              </button>
            </div>
          )}

          {/* Hidden File & Camera Inputs */}
          <input
            ref={imageInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            multiple
            onChange={handleFilePicked}
            className="hidden"
          />
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFilePicked}
            className="hidden"
          />
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.txt,.md,.py,.js,.ts,.tsx,.jsx,.html,.css,.json,.csv,.sql,.java,.c,.cpp,.xml"
            multiple
            onChange={handleFilePicked}
            className="hidden"
          />

          {/* Compact Main Input Bar: +, Camera, Mic, Textarea, Send */}
          <form
            onSubmit={handleSubmit}
            className="flex items-end gap-1 rounded-2xl border border-blue-800/60 bg-[#071021] p-1.5 shadow-lg shadow-black/50 focus-within:border-blue-500/80"
          >
            <button
              type="button"
              onClick={() => setPlusMenuOpen((v) => !v)}
              aria-label={isRw ? 'Ongeraho ifoto cyangwa file' : 'Attach photo or file'}
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors ${
                plusMenuOpen
                  ? 'bg-blue-600 text-white'
                  : 'bg-[#0C1933] text-blue-100 hover:bg-[#13264D]'
              }`}
            >
              <Plus className={`h-4 w-4 transition-transform ${plusMenuOpen ? 'rotate-45' : ''}`} />
            </button>

            <button
              type="button"
              onClick={() => cameraInputRef.current?.click()}
              aria-label={isRw ? 'Fata ifoto na camera' : 'Take photo with camera'}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0C1933] text-blue-100 transition-colors hover:bg-[#13264D]"
            >
              <Camera className="h-4 w-4" />
            </button>

            <button
              type="button"
              disabled={isTranscribing}
              onClick={() => void handleToggleRecording()}
              aria-label={
                isRecording
                  ? isRw
                    ? 'Hagarika gufata ijwi'
                    : 'Stop recording'
                  : isRw
                  ? 'Vuga na microphone'
                  : 'Record voice'
              }
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors ${
                isRecording
                  ? 'bg-red-600 text-white'
                  : 'bg-[#0C1933] text-blue-100 hover:bg-[#13264D]'
              } disabled:opacity-50`}
            >
              {isTranscribing ? (
                <Loader2 className="h-4 w-4 animate-spin text-sky-400" />
              ) : isRecording ? (
                <MicOff className="h-4 w-4" />
              ) : (
                <Mic className="h-4 w-4" />
              )}
            </button>

            <textarea
              ref={textareaRef}
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit();
                }
              }}
              placeholder={
                isTranscribing
                  ? isRw
                    ? 'Kwandika ijwi...'
                    : 'Transcribing...'
                  : isRecording
                  ? `${formatTimer(recordSeconds)}...`
                  : isRw
                  ? 'Andika...'
                  : 'Message...'
              }
              className="max-h-28 min-h-[36px] min-w-0 flex-1 resize-none bg-transparent px-1.5 py-2 text-[14px] leading-tight text-white placeholder-[#7A92B8] focus:outline-none"
            />

            {isStreaming ? (
              <button
                type="button"
                onClick={onStopStreaming}
                aria-label={isRw ? 'Hagarika' : 'Stop streaming'}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-[#030712] transition-colors hover:bg-blue-100"
              >
                <Square className="h-3.5 w-3.5 fill-current" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={!input.trim() && pendingAttachments.length === 0}
                aria-label={isRw ? 'Ohereza' : 'Send'}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white transition-colors hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-35"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};

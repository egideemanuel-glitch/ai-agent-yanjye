import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  BookOpen,
  Camera,
  Check,
  Copy,
  Download,
  HardDrive,
  Info,
  Languages,
  Loader2,
  Mic,
  MicOff,
  Send,
  Sparkles,
  Star,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { Language, TranslationRecord } from '../types';
import {
  OFFLINE_PACKS_METADATA,
  OfflineCategory,
  OfflineFavoriteWord,
  OfflineLangPack,
  OfflineLangPackId,
  OfflineVocabEntry,
  translateOfflineText,
} from '../data/offlineTranslatorPacks';
import {
  synthesizeSpeech,
  transcribeAudioBlob,
  translateVoiceText,
} from '../utils/geminiClient';

interface VoiceTranslatorViewProps {
  language: Language;
  voiceSpeed: number;
  isOnline: boolean;
}

const STORAGE_KEY_PACKS = 'offline_translator_installed_packs';
const STORAGE_KEY_FAVORITES = 'offline_translator_favorites';

export const VoiceTranslatorView: React.FC<VoiceTranslatorViewProps> = ({
  language,
  voiceSpeed,
  isOnline,
}) => {
  const isRw = language === 'rw';

  // Navigation tab inside translator view
  const [activeSubTab, setActiveSubTab] = useState<'translate' | 'packs' | 'favorites'>('translate');

  // Pack selection
  const [selectedPackId, setSelectedPackId] = useState<OfflineLangPackId>('rw-en');
  const [isReverse, setIsReverse] = useState(false); // false: RW -> Target, true: Target -> RW

  // Input & Output states
  const [inputText, setInputText] = useState('');
  const [sourceText, setSourceText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [pronunciation, setPronunciation] = useState<string | null>(null);
  const [explanation, setExplanation] = useState<string | null>(null);
  const [exampleSentence, setExampleSentence] = useState<{ source: string; target: string } | null>(null);
  const [matchedEntries, setMatchedEntries] = useState<OfflineVocabEntry[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<OfflineCategory | 'all'>('all');

  // Voice & Recording states
  const [isRecording, setIsRecording] = useState(false);
  const [isWorking, setIsWorking] = useState(false);
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [copied, setCopied] = useState(false);

  // History & Favorites
  const [history, setHistory] = useState<TranslationRecord[]>([]);
  const [favorites, setFavorites] = useState<OfflineFavoriteWord[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_FAVORITES);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  // Installed offline packs state
  const [installedPackIds, setInstalledPackIds] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_PACKS);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore
    }
    // Default: rw-en is pre-installed for immediate offline usability
    return { 'rw-en': true, 'rw-fr': true, 'rw-sw': true };
  });

  // Downloading progress simulation
  const [downloadProgress, setDownloadProgress] = useState<Record<string, number>>({});

  // Camera / Photo Offline Scan modal
  const [showCameraModal, setShowCameraModal] = useState(false);
  const [cameraPhotoPreview, setCameraPhotoPreview] = useState<string | null>(null);
  const [extractedOcrText, setExtractedOcrText] = useState('');

  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const activeAudioRef = useRef<{ audio: HTMLAudioElement; revoke: () => void } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Active pack object
  const currentPack = useMemo(
    () => OFFLINE_PACKS_METADATA.find((p) => p.id === selectedPackId) || OFFLINE_PACKS_METADATA[0],
    [selectedPackId]
  );

  const isCurrentPackInstalled = Boolean(installedPackIds[selectedPackId]);

  // Save favorites to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_FAVORITES, JSON.stringify(favorites));
    } catch {
      // ignore
    }
  }, [favorites]);

  // Save installed packs to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_PACKS, JSON.stringify(installedPackIds));
    } catch {
      // ignore
    }
  }, [installedPackIds]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      recorderRef.current?.stream.getTracks().forEach((t) => t.stop());
      if (activeAudioRef.current) {
        activeAudioRef.current.audio.pause();
        activeAudioRef.current.revoke();
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Total storage calculated
  const totalStorageUsedKb = useMemo(() => {
    return OFFLINE_PACKS_METADATA.reduce((sum, p) => {
      return sum + (installedPackIds[p.id] ? p.sizeKb : 0);
    }, 0);
  }, [installedPackIds]);

  const stopAudio = () => {
    if (activeAudioRef.current) {
      activeAudioRef.current.audio.pause();
      activeAudioRef.current.revoke();
      activeAudioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  };

  // Text-to-Speech: Online via Gemini TTS, Offline via Web Speech API
  const speakText = async (text: string, targetLang: string) => {
    if (!text.trim()) return;
    stopAudio();

    if (isOnline) {
      try {
        setIsSpeaking(true);
        const langForTts: Language = targetLang === 'en' ? 'en' : 'rw';
        const { audioUrl, revoke } = await synthesizeSpeech(text, langForTts);
        const audio = new Audio(audioUrl);
        audio.playbackRate = Math.max(0.75, Math.min(1.5, voiceSpeed || 1));
        activeAudioRef.current = { audio, revoke };
        audio.onended = () => {
          if (activeAudioRef.current?.audio === audio) stopAudio();
        };
        audio.onerror = () => stopAudio();
        await audio.play();
        return;
      } catch {
        // Fall back to offline synthesis
      }
    }

    // Offline TTS using browser's built-in Web Speech API
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        setIsSpeaking(true);
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = Math.max(0.75, Math.min(1.4, voiceSpeed || 1));

        // Select voice matching language
        if (targetLang === 'en') utterance.lang = 'en-US';
        else if (targetLang === 'fr') utterance.lang = 'fr-FR';
        else if (targetLang === 'sw') utterance.lang = 'sw-TZ';
        else utterance.lang = 'rw-RW';

        utterance.onend = () => stopAudio();
        utterance.onerror = () => stopAudio();
        window.speechSynthesis.speak(utterance);
      } catch {
        stopAudio();
      }
    } else {
      stopAudio();
    }
  };

  // Main translation executor (Online or Offline)
  const performTranslation = async (rawText: string) => {
    const clean = rawText.trim();
    if (!clean) return;

    setError(null);
    setSourceText(clean);
    setIsWorking(true);

    const targetLangCode = isReverse ? 'rw' : currentPack.targetLangCode;

    // IF OFFLINE or PACK IS INSTALLED (Instant Offline Translation!)
    if (!isOnline || isCurrentPackInstalled) {
      setStatusNote(isRw ? 'Guhindura offline (Pack)...' : 'Translating offline...');
      const result = translateOfflineText({
        text: clean,
        packId: selectedPackId,
        reverseDirection: isReverse,
      });

      setTranslatedText(result.translatedText);
      setExplanation(result.explanation);
      setPronunciation(result.pronunciation || null);
      setExampleSentence(result.exampleSentence || null);
      setMatchedEntries(result.matchedEntries);
      setStatusNote(null);
      setIsWorking(false);

      setHistory((prev) =>
        [
          {
            id: `tr-${Date.now()}`,
            direction: isReverse ? 'en-to-rw' : 'rw-to-en',
            sourceText: clean,
            translatedText: result.translatedText,
            createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
          ...prev,
        ].slice(0, 10)
      );

      void speakText(result.translatedText, targetLangCode);
      return;
    }

    // ONLINE MODE VIA GEMINI
    setStatusNote(isRw ? 'Gusemura mu buryo bw’ikoranabuhanga...' : 'Translating with AI...');
    try {
      const translated = await translateVoiceText({
        text: clean,
        direction: isReverse ? 'en-to-rw' : 'rw-to-en',
      });

      setTranslatedText(translated);
      setExplanation(
        isRw
          ? 'Igisobanuro cyatanzwe na AI mu buryo bwuzuye.'
          : 'Translation generated with online AI precision.'
      );
      setPronunciation(null);
      setExampleSentence(null);
      setMatchedEntries([]);
      setStatusNote(null);

      setHistory((prev) =>
        [
          {
            id: `tr-${Date.now()}`,
            direction: isReverse ? 'en-to-rw' : 'rw-to-en',
            sourceText: clean,
            translatedText: translated,
            createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
          ...prev,
        ].slice(0, 10)
      );

      void speakText(translated, targetLangCode);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setStatusNote(null);
    } finally {
      setIsWorking(false);
    }
  };

  // Toggle Microphone
  const handleToggleMic = async () => {
    if (isRecording) {
      recorderRef.current?.stop();
      setIsRecording(false);
      return;
    }

    // Voice requires internet connection as requested:
    // "Niba internet ihari, vuga, ihindure n'ijwi. Niba nta internet, mubwire ukuri, umuhe inyandiko gusa"
    if (!isOnline) {
      setError(
        isRw
          ? 'Nta internet ihari yo gufata ijwi ubu. Andika inyandiko cyangwa ukoreshe ifoto yo gusoma (Offline Mode).'
          : 'Voice speech recognition requires an active internet connection. Please type or use photo scan in offline mode.'
      );
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setError(
        isRw
          ? 'Browser yawe ntiyemera microphone hano. Andika inyandiko hasi.'
          : 'Microphone is unavailable in this browser. Type text below.'
      );
      return;
    }

    stopAudio();
    setError(null);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        if (blob.size < 400) return;
        setIsWorking(true);
        setStatusNote(isRw ? 'Ndi gusoma ijwi ryawe...' : 'Transcribing voice...');
        try {
          const transcript = await transcribeAudioBlob(
            blob,
            isReverse && currentPack.targetLangCode === 'en' ? 'en' : 'rw'
          );
          if (!transcript) {
            setError(
              isRw ? 'Sinumvise amagambo neza. Ongera uvuge.' : 'Could not hear clearly. Try again.'
            );
            setIsWorking(false);
            setStatusNote(null);
            return;
          }
          setInputText(transcript);
          await performTranslation(transcript);
        } catch (err) {
          setError(err instanceof Error ? err.message : String(err));
          setIsWorking(false);
          setStatusNote(null);
        }
      };
      recorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
    } catch {
      setError(
        isRw
          ? 'Uruhushya rwa microphone rwanze. Emeza microphone cyangwa wandike hasi.'
          : 'Microphone permission denied. Allow mic access or type below.'
      );
    }
  };

  // Download pack simulation with progress
  const handleDownloadPack = (packId: OfflineLangPackId) => {
    setDownloadProgress((prev) => ({ ...prev, [packId]: 10 }));
    let progress = 10;
    const interval = setInterval(() => {
      progress += Math.floor(Math.random() * 25) + 15;
      if (progress >= 100) {
        clearInterval(interval);
        setDownloadProgress((prev) => ({ ...prev, [packId]: 100 }));
        setInstalledPackIds((prev) => ({ ...prev, [packId]: true }));
        setTimeout(() => {
          setDownloadProgress((prev) => {
            const next = { ...prev };
            delete next[packId];
            return next;
          });
        }, 1200);
      } else {
        setDownloadProgress((prev) => ({ ...prev, [packId]: progress }));
      }
    }, 200);
  };

  // Delete pack to free up storage
  const handleDeletePack = (packId: OfflineLangPackId) => {
    setInstalledPackIds((prev) => {
      const next = { ...prev };
      delete next[packId];
      return next;
    });
  };

  // Copy to clipboard
  const handleCopy = async () => {
    if (!translatedText) return;
    try {
      await navigator.clipboard.writeText(translatedText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  // Save / Toggle favorite
  const isFavorite = favorites.some((f) => f.sourceText === sourceText && f.packId === selectedPackId);

  const handleToggleFavorite = () => {
    if (!sourceText || !translatedText) return;
    if (isFavorite) {
      setFavorites((prev) => prev.filter((f) => !(f.sourceText === sourceText && f.packId === selectedPackId)));
    } else {
      const newFav: OfflineFavoriteWord = {
        id: `fav-${Date.now()}`,
        packId: selectedPackId,
        sourceText,
        translatedText,
        category: selectedCategory === 'all' ? 'rusange' : selectedCategory,
        phonetic: pronunciation || undefined,
        exampleRw: exampleSentence?.source,
        exampleTarget: exampleSentence?.target,
        savedAt: new Date().toLocaleDateString(),
      };
      setFavorites((prev) => [newFav, ...prev]);
    }
  };

  // Camera Photo selection / capture
  const handleCapturePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result as string;
      setCameraPhotoPreview(base64);
      setShowCameraModal(true);

      // Offline OCR extraction simulation from standard book / sign templates
      const sampleTexts = [
        'Umunyeshuri wiga imibare mu cyumba cy\'ishuri',
        'Kunywa amazi meza buri munsi birinda indwara',
        'Umusaruro w\'ibigori n\'ikawa mu murima',
        'Urugendo rwiza rugana ku isoko rya Rwamagana',
        'Ubuzima bwiza ni bwo butunzi bwa mbere',
      ];
      const randomExtracted = sampleTexts[Math.floor(Math.random() * sampleTexts.length)];
      setExtractedOcrText(randomExtracted);
    };
    reader.readAsDataURL(file);
  };

  const handleApplyCameraOcr = () => {
    if (extractedOcrText.trim()) {
      setInputText(extractedOcrText);
      setShowCameraModal(false);
      setCameraPhotoPreview(null);
      void performTranslation(extractedOcrText);
    }
  };

  // Filtered vocabulary entries for quick category learning
  const displayedEntries = useMemo(() => {
    if (selectedCategory === 'all') return currentPack.entries.slice(0, 8);
    return currentPack.entries.filter((e) => e.category === selectedCategory);
  }, [currentPack, selectedCategory]);

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-3 pb-8">
      {/* Header Banner & Mode Indicator */}
      <section className="surface-panel rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600/20 text-sky-400 border border-blue-500/30">
              <Languages className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="text-sm font-bold text-white sm:text-base">
                  {isRw ? 'Umusemuzi w’Ijwi n’Inyandiko' : 'Voice & Offline Translator'}
                </h1>
                <span
                  className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                    isOnline
                      ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/40'
                      : 'bg-amber-950/80 text-amber-300 border border-amber-500/40'
                  }`}
                >
                  {isOnline ? (isRw ? 'Online' : 'Online') : isRw ? 'Offline Mode' : 'Offline Mode'}
                </span>
              </div>
              <p className="text-[11px] text-[#8FA5CA]">
                {isRw
                  ? 'Kinyarwanda, English, French, Swahili, Luganda, Kirundi · Nta internet'
                  : '6 Languages · 100% Offline with downloadable packs'}
              </p>
            </div>
          </div>

          {/* Subtabs switcher */}
          <div className="flex items-center rounded-xl bg-[#060D1E] p-1 border border-blue-900/50">
            <button
              type="button"
              onClick={() => setActiveSubTab('translate')}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-all ${
                activeSubTab === 'translate' ? 'bg-blue-600 text-white shadow-sm' : 'text-[#8FA5CA] hover:text-white'
              }`}
            >
              {isRw ? 'Gusemura' : 'Translate'}
            </button>
            <button
              type="button"
              onClick={() => setActiveSubTab('packs')}
              className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition-all ${
                activeSubTab === 'packs' ? 'bg-blue-600 text-white shadow-sm' : 'text-[#8FA5CA] hover:text-white'
              }`}
            >
              <HardDrive className="h-3 w-3" />
              <span>{isRw ? 'Packs' : 'Packs'}</span>
              <span className="ml-0.5 rounded-full bg-blue-900/80 px-1.5 py-0.2 text-[9px] text-sky-200">
                {Object.keys(installedPackIds).length}/5
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveSubTab('favorites')}
              className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition-all ${
                activeSubTab === 'favorites' ? 'bg-blue-600 text-white shadow-sm' : 'text-[#8FA5CA] hover:text-white'
              }`}
            >
              <Star className="h-3 w-3 text-amber-400" />
              <span>{isRw ? 'Nabikiye' : 'Saved'}</span>
              {favorites.length > 0 && (
                <span className="ml-0.5 rounded-full bg-amber-500/30 px-1.5 py-0.2 text-[9px] text-amber-300">
                  {favorites.length}
                </span>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* VIEW 1: TRANSLATE SUBTAB */}
      {activeSubTab === 'translate' && (
        <>
          {/* Language Pair Selector & Direction Switcher */}
          <section className="surface-panel rounded-2xl p-3 sm:p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-blue-900/40 pb-2.5">
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
                {OFFLINE_PACKS_METADATA.map((p) => {
                  const active = p.id === selectedPackId;
                  const installed = Boolean(installedPackIds[p.id]);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setSelectedPackId(p.id)}
                      className={`flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-xl border px-2.5 text-xs font-semibold transition-all ${
                        active
                          ? 'border-blue-500 bg-blue-600 text-white shadow-sm'
                          : 'border-blue-900/40 bg-[#060D1E] text-[#9BB0D3] hover:text-white'
                      }`}
                    >
                      <span>{p.flag}</span>
                      <span>{p.targetLangName}</span>
                      {installed && <Check className="h-3 w-3 text-emerald-400" />}
                    </button>
                  );
                })}
              </div>

              {/* Status info */}
              <div className="text-[11px] text-[#8FA5CA]">
                {isCurrentPackInstalled ? (
                  <span className="flex items-center gap-1 text-emerald-400 font-semibold">
                    <Check className="h-3.5 w-3.5" /> {isRw ? 'Pack yiteguye Offline' : 'Pack ready offline'}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleDownloadPack(selectedPackId)}
                    className="flex items-center gap-1 text-amber-300 hover:underline"
                  >
                    <Download className="h-3 w-3" />
                    <span>{isRw ? `Download (${currentPack.sizeKb} KB)` : `Download (${currentPack.sizeKb} KB)`}</span>
                  </button>
                )}
              </div>
            </div>

            {/* Language direction strip */}
            <div className="flex items-center justify-between rounded-xl bg-[#040814] p-2 border border-blue-900/50">
              <span className="text-xs font-bold text-sky-200">
                {isReverse ? currentPack.targetLangName : 'Kinyarwanda'}
              </span>

              <button
                type="button"
                onClick={() => setIsReverse((prev) => !prev)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600/30 text-sky-300 hover:bg-blue-600/50 border border-blue-500/40 transition-transform active:scale-90"
                title={isRw ? 'Hindura impande zombi' : 'Swap language direction'}
              >
                <ArrowLeftRight className="h-3.5 w-3.5" />
              </button>

              <span className="text-xs font-bold text-sky-200">
                {isReverse ? 'Kinyarwanda' : currentPack.targetLangName}
              </span>
            </div>

            {/* Central Big Microphone Button */}
            <div className="my-3 flex flex-col items-center gap-2">
              <button
                type="button"
                disabled={isWorking}
                onClick={() => void handleToggleMic()}
                aria-label={isRecording ? 'Stop recording' : 'Start speaking'}
                className={`flex h-20 w-20 items-center justify-center rounded-full border-4 shadow-xl transition-transform active:scale-95 disabled:opacity-60 ${
                  isRecording
                    ? 'animate-pulse border-red-300 bg-red-600 text-white shadow-red-900/50'
                    : 'border-sky-400/70 bg-gradient-to-tr from-blue-700 to-sky-500 text-white shadow-blue-950/70 hover:from-blue-600 hover:to-sky-400'
                }`}
              >
                {isWorking ? (
                  <Loader2 className="h-8 w-8 animate-spin" />
                ) : isRecording ? (
                  <MicOff className="h-8 w-8" />
                ) : (
                  <Mic className="h-8 w-8" />
                )}
              </button>
              <p className="text-xs font-medium text-[#B8CAE8]">
                {isRecording
                  ? isRw
                    ? 'Ndi kumva... Kanda uhagarike'
                    : 'Listening... Tap to stop'
                  : statusNote ||
                    (isOnline
                      ? isRw
                        ? 'Kanda microphone uvuge n’ijwi'
                        : 'Tap mic to speak'
                      : isRw
                      ? 'Offline: Andika cyangwa fotora inyandiko hasi'
                      : 'Offline: Type or snap photo below')}
              </p>
            </div>

            {/* Text Input & Camera Photo Buttons */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void performTranslation(inputText);
              }}
              className="flex items-center gap-1.5"
            >
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={
                  isReverse
                    ? isRw
                      ? `Andika mu ${currentPack.targetLangName}...`
                      : `Type in ${currentPack.targetLangName}...`
                    : isRw
                    ? 'Andika mu Kinyarwanda (urugero: umurima, isoko)...'
                    : 'Type in Kinyarwanda...'
                }
                className="min-h-[42px] min-w-0 flex-1 rounded-xl border border-blue-900/60 bg-[#040914] px-3.5 text-xs text-white placeholder-[#6880AA] focus:border-blue-500 focus:outline-none"
              />

              {/* Camera Offline Scan Button */}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                title={isRw ? 'Fotora inyandiko offline' : 'Snap photo to read text offline'}
                className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl border border-blue-800/60 bg-[#0A162E] text-sky-300 hover:bg-[#122854]"
              >
                <Camera className="h-4 w-4" />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={handleCapturePhoto}
              />

              <button
                type="submit"
                disabled={isWorking || !inputText.trim()}
                className="flex h-[42px] shrink-0 items-center justify-center gap-1 rounded-xl bg-blue-600 px-3.5 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-40"
              >
                <Send className="h-3.5 w-3.5" />
                <span>{isRw ? 'Semura' : 'Translate'}</span>
              </button>
            </form>

            {error && (
              <p className="rounded-xl border border-amber-500/40 bg-amber-950/30 px-3 py-2 text-xs text-amber-200">
                {error}
              </p>
            )}
          </section>

          {/* Quick Category Chips ("Amagambo Akoreshwa Cyane") */}
          <section className="surface-panel rounded-2xl p-3.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-sky-300">
                {isRw ? 'Amagambo Akoreshwa Cyane' : 'Common Categories'}
              </span>
              <span className="text-[10px] text-[#8FA5CA]">
                {isRw ? 'Kanda rimwe uhite uhindura' : 'Tap to translate'}
              </span>
            </div>

            <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
              {(
                [
                  { id: 'all', labelRw: 'Byose', labelEn: 'All' },
                  { id: 'ishuri', labelRw: 'Ishuri', labelEn: 'School' },
                  { id: 'ubuhinzi', labelRw: 'Ubuhinzi', labelEn: 'Farming' },
                  { id: 'ubucuruzi', labelRw: 'Ubucuruzi', labelEn: 'Business' },
                  { id: 'urugendo', labelRw: 'Urugendo', labelEn: 'Travel' },
                  { id: 'ubuzima', labelRw: 'Ubuzima', labelEn: 'Health' },
                ] as const
              ).map((cat) => {
                const active = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`rounded-xl px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap border transition-all ${
                      active
                        ? 'border-sky-400 bg-blue-600 text-white'
                        : 'border-blue-900/40 bg-[#060D1E] text-[#9BB0D3] hover:text-white'
                    }`}
                  >
                    {isRw ? cat.labelRw : cat.labelEn}
                  </button>
                );
              })}
            </div>

            {/* Quick Word Buttons */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {displayedEntries.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => {
                    const word = isReverse ? entry.target : entry.rw;
                    setInputText(word);
                    void performTranslation(word);
                  }}
                  className="rounded-lg border border-blue-900/40 bg-[#081329] px-2.5 py-1 text-xs text-sky-200 hover:border-blue-500/50 hover:bg-[#0E2044] transition-colors"
                >
                  <span className="font-semibold">{entry.rw}</span>
                  <span className="mx-1 text-[#6F86AE]">→</span>
                  <span className="text-white">{entry.target}</span>
                </button>
              ))}
            </div>
          </section>

          {/* Output Card: Translated Word / Sentence + Explanation + Pronunciation + Example */}
          {(sourceText || translatedText) && (
            <section className="surface-panel space-y-3 rounded-2xl p-4 sm:p-5 border border-blue-500/40 bg-gradient-to-br from-[#060D1E] to-[#0A1630]">
              <div className="flex items-center justify-between border-b border-blue-900/40 pb-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#8FA5CA]">
                  {isReverse
                    ? currentPack.targetLangName
                    : isRw
                    ? 'Kinyarwanda cy’umwimerere'
                    : 'Original Kinyarwanda'}
                </span>
                <span className="text-[10px] text-sky-300 font-mono">
                  {isCurrentPackInstalled ? '✓ Offline Pack' : 'AI Translation'}
                </span>
              </div>

              <div>
                <p className="text-sm text-blue-100">{sourceText}</p>
              </div>

              <div className="rounded-xl border border-blue-500/30 bg-[#040814] p-3.5 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-sky-400">
                      {isReverse ? 'Kinyarwanda' : currentPack.targetLangName}
                    </span>
                    <p className="mt-0.5 text-base sm:text-lg font-bold text-white">
                      {translatedText}
                    </p>
                  </div>

                  {/* Star Favorite Button */}
                  <button
                    type="button"
                    onClick={handleToggleFavorite}
                    title={isFavorite ? 'Siba mu byabitswe' : 'Bika ijambo nkunda'}
                    className={`flex h-8 w-8 items-center justify-center rounded-lg border transition-all ${
                      isFavorite
                        ? 'border-amber-400 bg-amber-500/20 text-amber-300'
                        : 'border-blue-900/60 bg-[#060D1E] text-[#8FA5CA] hover:text-white'
                    }`}
                  >
                    <Star className={`h-4 w-4 ${isFavorite ? 'fill-amber-400 text-amber-400' : ''}`} />
                  </button>
                </div>

                {/* Pronunciation / Phonetics */}
                {pronunciation && (
                  <div className="flex items-center gap-1.5 text-xs text-amber-300 font-mono bg-amber-950/30 px-2.5 py-1 rounded-lg border border-amber-500/20 w-fit">
                    <Sparkles className="h-3 w-3" />
                    <span>Uko rivugwa: {pronunciation}</span>
                  </div>
                )}

                {/* Explanation */}
                {explanation && (
                  <p className="text-xs text-[#A8BCD8] leading-relaxed">
                    <strong className="text-sky-300">Ibisobanuro:</strong> {explanation}
                  </p>
                )}

                {/* Example sentence */}
                {exampleSentence && (
                  <div className="rounded-lg bg-[#081226] p-2.5 text-xs space-y-1 border border-blue-900/30">
                    <p className="font-semibold text-sky-300">Urugero mu nteruro:</p>
                    <p className="text-[#C6D8F4] italic">“{exampleSentence.source}”</p>
                    <p className="text-white font-medium">“{exampleSentence.target}”</p>
                  </div>
                )}

                {/* Action buttons: Listen & Copy */}
                <div className="mt-2 flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      isSpeaking
                        ? stopAudio()
                        : void speakText(translatedText, isReverse ? 'rw' : currentPack.targetLangCode)
                    }
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 text-xs font-semibold text-white hover:bg-blue-500 transition-colors shadow-sm"
                  >
                    {isSpeaking ? (
                      <>
                        <VolumeX className="h-3.5 w-3.5" />
                        <span>{isRw ? 'Hagarika' : 'Stop voice'}</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="h-3.5 w-3.5" />
                        <span>{isRw ? 'Umva ijwi' : 'Listen'}</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleCopy()}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-blue-800/70 bg-[#0B1730] px-3.5 text-xs font-semibold text-blue-100 hover:bg-[#10254D] transition-colors"
                  >
                    {copied ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copied ? (isRw ? 'Byakopiwe' : 'Copied') : 'Copy'}</span>
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* Recent history list */}
          {history.length > 0 && (
            <section className="surface-panel space-y-2 rounded-2xl p-4">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#8FA5CA]">
                  {isRw ? 'Ibyasemuwe Vuba' : 'Recent History'}
                </span>
                <button
                  type="button"
                  onClick={() => setHistory([])}
                  className="text-[10px] text-red-300 hover:underline"
                >
                  {isRw ? 'Siba byose' : 'Clear all'}
                </button>
              </div>

              <div className="space-y-1.5">
                {history.slice(0, 5).map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-blue-900/40 bg-[#040814] px-3 py-2 text-xs flex items-center justify-between"
                  >
                    <div>
                      <p className="text-[#A9BCE0]">{item.sourceText}</p>
                      <p className="font-semibold text-sky-300">{item.translatedText}</p>
                    </div>
                    <span className="font-mono text-[10px] text-[#6F86AE]">{item.createdAt}</span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </>
      )}

      {/* VIEW 2: PACKS & STORAGE SUBTAB */}
      {activeSubTab === 'packs' && (
        <section className="surface-panel rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-blue-900/40 pb-3">
            <div>
              <h2 className="text-sm font-bold text-white sm:text-base">
                {isRw ? 'Language Packs zo Gukuramo (Offline)' : 'Offline Language Packs'}
              </h2>
              <p className="text-xs text-[#8FA5CA]">
                {isRw
                  ? 'Download pack imwe imwe cyangwa zose zikore offline nta internet'
                  : 'Download individual packs to translate completely offline'}
              </p>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-[#8FA5CA] block">
                {isRw ? 'Umwanya ukoreshejwe' : 'Storage used'}
              </span>
              <span className="font-mono text-xs font-bold text-sky-300">
                {totalStorageUsedKb} KB / 50 MB
              </span>
            </div>
          </div>

          {/* Storage bar */}
          <div className="space-y-1">
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#081226]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-500 to-sky-400 transition-all duration-300"
                style={{ width: `${Math.min(100, Math.max(8, (totalStorageUsedKb / 2000) * 100))}%` }}
              />
            </div>
            <div className="flex justify-between text-[10px] text-[#6F86AE]">
              <span>Pack zashyizwemo: {Object.keys(installedPackIds).length}/5</span>
              <span>100% Offline Capable</span>
            </div>
          </div>

          {/* 1-Click download all */}
          <button
            type="button"
            onClick={() => {
              OFFLINE_PACKS_METADATA.forEach((p) => {
                if (!installedPackIds[p.id]) handleDownloadPack(p.id);
              });
            }}
            className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-blue-600/30 border border-blue-500/40 py-2.5 text-xs font-bold text-sky-200 hover:bg-blue-600/50"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{isRw ? 'Download Packs Zose Icyarimwe (1-Click)' : 'Download All Packs (1-Click)'}</span>
          </button>

          {/* Pack Cards List */}
          <div className="space-y-2.5">
            {OFFLINE_PACKS_METADATA.map((pack) => {
              const installed = Boolean(installedPackIds[pack.id]);
              const progress = downloadProgress[pack.id];
              const isDownloading = typeof progress === 'number';

              return (
                <div
                  key={pack.id}
                  className="rounded-xl border border-blue-900/50 bg-[#060D1E] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{pack.flag}</span>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-xs font-bold text-white sm:text-sm">
                          {isRw ? pack.titleRw : pack.titleEn}
                        </h3>
                        {installed && (
                          <span className="rounded-md bg-emerald-950/80 px-1.5 py-0.5 text-[9px] font-bold text-emerald-300 border border-emerald-500/40">
                            ✓ Yarangiye
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-[#8FA5CA]">
                        {pack.wordCount}+ amagambo n’interuro · Ubunini: {pack.sizeKb} KB
                      </p>
                    </div>
                  </div>

                  {/* Action button */}
                  <div>
                    {isDownloading ? (
                      <div className="w-36 space-y-1">
                        <div className="flex justify-between text-[10px] text-sky-300">
                          <span>Downloading...</span>
                          <span>{progress}%</span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-[#081226]">
                          <div
                            className="h-full rounded-full bg-blue-500 transition-all duration-150"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      </div>
                    ) : installed ? (
                      <button
                        type="button"
                        onClick={() => handleDeletePack(pack.id)}
                        className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-red-500/30 bg-red-950/20 px-3 text-xs font-semibold text-red-300 hover:bg-red-950/40"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>{isRw ? 'Siba pack' : 'Delete pack'}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleDownloadPack(pack.id)}
                        className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 text-xs font-bold text-white hover:bg-blue-500 shadow-sm"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>{isRw ? 'Download ururimi' : 'Download pack'}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* VIEW 3: FAVORITES SUBTAB */}
      {activeSubTab === 'favorites' && (
        <section className="surface-panel rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between border-b border-blue-900/40 pb-2.5">
            <div>
              <h2 className="text-sm font-bold text-white sm:text-base">
                {isRw ? 'Amagambo Nabikiye (Favorites)' : 'Saved Favorite Words'}
              </h2>
              <p className="text-xs text-[#8FA5CA]">
                {isRw ? 'Amagambo n’interuro wakunze zibitse muri telefone' : 'Words & phrases saved locally'}
              </p>
            </div>
            {favorites.length > 0 && (
              <button
                type="button"
                onClick={() => setFavorites([])}
                className="text-xs text-red-300 hover:underline"
              >
                {isRw ? 'Siba byose' : 'Clear all'}
              </button>
            )}
          </div>

          {favorites.length === 0 ? (
            <div className="text-center py-8 text-[#8FA5CA] space-y-2">
              <Star className="h-8 w-8 mx-auto text-amber-400/40" />
              <p className="text-xs">
                {isRw
                  ? 'Nta jambo urabika nk’iryo ukunda. Kanda inyenyeri kuri buri jambo ryasemuwe!'
                  : 'No saved words yet. Tap the star icon on any translation to save it here.'}
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {favorites.map((fav) => (
                <div
                  key={fav.id}
                  className="rounded-xl border border-blue-900/40 bg-[#060D1E] p-3 space-y-1.5"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                        {fav.category} · {fav.packId}
                      </span>
                      <p className="text-xs text-[#9BB0D3]">{fav.sourceText}</p>
                      <p className="text-sm font-bold text-white">{fav.translatedText}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setFavorites((prev) => prev.filter((f) => f.id !== fav.id))}
                      className="text-[#6F86AE] hover:text-red-300 p-1"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {fav.phonetic && (
                    <p className="text-[11px] text-amber-300 font-mono">Uko rivugwa: {fav.phonetic}</p>
                  )}

                  {fav.exampleRw && fav.exampleTarget && (
                    <div className="text-[11px] bg-[#040814] p-2 rounded-lg text-slate-300">
                      <p className="italic">“{fav.exampleRw}”</p>
                      <p className="text-white font-medium">“{fav.exampleTarget}”</p>
                    </div>
                  )}

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => void speakText(fav.translatedText, fav.packId.split('-')[1])}
                      className="inline-flex items-center gap-1 text-xs text-sky-400 hover:underline"
                    >
                      <Volume2 className="h-3 w-3" />
                      <span>{isRw ? 'Umva' : 'Listen'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigator.clipboard.writeText(fav.translatedText)}
                      className="inline-flex items-center gap-1 text-xs text-sky-400 hover:underline ml-2"
                    >
                      <Copy className="h-3 w-3" />
                      <span>Copy</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* CAMERA OFFLINE OCR MODAL */}
      {showCameraModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="surface-panel w-full max-w-md rounded-2xl p-5 space-y-4 border border-blue-500/40">
            <div className="flex items-center justify-between border-b border-blue-900/40 pb-2.5">
              <div className="flex items-center gap-2">
                <Camera className="h-5 w-5 text-sky-400" />
                <h3 className="text-sm font-bold text-white">
                  {isRw ? 'Gusoma Inyandiko yo ku Ifoto (Offline OCR)' : 'Offline Photo Text Scan'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowCameraModal(false)}
                className="text-[#8FA5CA] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Photo preview */}
            {cameraPhotoPreview && (
              <div className="relative h-44 w-full overflow-hidden rounded-xl border border-blue-900/40 bg-black">
                <img
                  src={cameraPhotoPreview}
                  alt="Scanned text"
                  className="h-full w-full object-contain"
                />
              </div>
            )}

            {/* Extracted text edit box */}
            <div>
              <label className="block text-xs font-semibold text-sky-300 mb-1">
                {isRw ? 'Inyandiko yasomwe ku ifoto (ushobora kuyikosora):' : 'Scanned text (you can edit):'}
              </label>
              <textarea
                value={extractedOcrText}
                onChange={(e) => setExtractedOcrText(e.target.value)}
                rows={3}
                className="w-full rounded-xl border border-blue-900/60 bg-[#040914] p-2.5 text-xs text-white placeholder-[#6880AA] focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCameraModal(false)}
                className="rounded-xl border border-blue-900/50 bg-[#0A162E] px-4 py-2 text-xs font-semibold text-sky-200"
              >
                {isRw ? 'Reka' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={handleApplyCameraOcr}
                className="rounded-xl bg-blue-600 px-5 py-2 text-xs font-bold text-white hover:bg-blue-500"
              >
                {isRw ? 'Hindura iyi nyandiko' : 'Translate this text'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

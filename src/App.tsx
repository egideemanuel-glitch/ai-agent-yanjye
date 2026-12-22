import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Menu,
  X,
  SquarePen,
  MessageSquare,
  Trash2,
  Brain,
  GraduationCap,
  Gamepad2,
  Bell,
  Share2,
  LayoutGrid,
  Shield,
  ShieldAlert,
  Settings,
  Film,
  BookOpen,
  Languages,
  FileText,
  CalendarCheck,
  Crown,
  Wifi,
  WifiOff,
  Phone,
} from 'lucide-react';
import type {
  AgentMessage,
  AppSettings,
  AppState,
  ContactItem,
  Conversation,
  DailyPlanCategory,
  DailyPlanItem,
  GameSubject,
  GeneratedAppData,
  LessonProgress,
  MemoryItem,
  MessageAttachment,
  NavTab,
  ReminderItem,
  SecuritySettings,
  SocialPlatformId,
  SocialPostDraft,
  ThinkingMode,
  UploadAttachmentPayload,
  VideoResultItem,
} from './types';
import {
  STORAGE_KEY,
  createEmptyConversation,
  createInitialState,
  formatNowTime,
  getLevelInfo,
} from './data/initialData';
import { TOTAL_LESSONS } from './data/schoolData';
import {
  buildInteractiveApp,
  composeSmsDraft,
  editPhotoWithAI,
  extractMemoryFromTurn,
  generateFreeImage,
  generateFreeVideoStory,
  streamGeminiChat,
  summarizeOldChat,
} from './utils/geminiClient';
import {
  clearAnswerCache,
  downloadMemoryJson,
  getCachedAnswer,
  getLocalStorageUsage,
  saveCachedAnswer,
} from './utils/storageManager';
import { parseReminderCommand } from './utils/reminderParser';
import {
  buildOfflineSmsFallback,
  findMatchingContacts,
  parsePhoneChatIntent,
  sanitizePhoneNumber,
} from './utils/phoneHelpers';
import { AgentView } from './components/AgentView';
import { MemoryView } from './components/MemoryView';
import { SocialView } from './components/SocialView';
import { GoogleView } from './components/GoogleView';
import { SchoolView } from './components/SchoolView';
import { GameView } from './components/GameView';
import { ReminderView } from './components/ReminderView';
import { SecurityView } from './components/SecurityView';
import { SettingsView } from './components/SettingsView';
import { VideoPlayerView } from './components/VideoPlayerView';
import { BookTutorView } from './components/BookTutorView';
import { VoiceTranslatorView } from './components/VoiceTranslatorView';
import { CvBuilderView } from './components/CvBuilderView';
import { DailyPlanView } from './components/DailyPlanView';
import { AdminDashboardView } from './components/AdminDashboardView';
import { InvestigationView } from './components/InvestigationView';
import { PhoneView } from './components/PhoneView';
import { PWAInstallButton } from './components/PWAInstallButton';
import { LockScreen } from './components/LockScreen';
import { useOnlineStatus } from './hooks/useOnlineStatus';

function loadInitialState(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as AppState;
    if (!parsed.settings || !Array.isArray(parsed.conversations) || parsed.conversations.length === 0) {
      return createInitialState();
    }
    const defaults = createInitialState();
    return {
      ...defaults,
      ...parsed,
      settings: {
        ...defaults.settings,
        ...parsed.settings,
        googleSearchMode:
          parsed.settings.googleSearchMode === 'on'
            ? 'on'
            : parsed.settings.googleSearchMode === 'off'
            ? 'off'
            : 'auto',
      },
      security: {
        ...defaults.security,
        ...parsed.security,
      },
      reminders: Array.isArray(parsed.reminders) ? parsed.reminders : defaults.reminders,
      dailyPlans: Array.isArray(parsed.dailyPlans) ? parsed.dailyPlans : defaults.dailyPlans,
      savedVideos: Array.isArray(parsed.savedVideos) ? parsed.savedVideos : defaults.savedVideos,
      contacts: Array.isArray(parsed.contacts) ? parsed.contacts : defaults.contacts,
      gameStats: parsed.gameStats
        ? { ...defaults.gameStats, ...parsed.gameStats }
        : defaults.gameStats,
    };
  } catch {
    return createInitialState();
  }
}

function playGentleAlarmChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const freqs = [523.25, 659.25, 783.99];
    freqs.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.001, ctx.currentTime + i * 0.16);
      gain.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + i * 0.16 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.16 + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.16);
      osc.stop(ctx.currentTime + i * 0.16 + 0.5);
    });
    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 1400);
  } catch {
    // Ignore autoplay restriction errors
  }
}

export default function App() {
  const [state, setState] = useState<AppState>(loadInitialState);
  const [activeTab, setActiveTab] = useState<NavTab>('agent');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [useGoogleSearch, setUseGoogleSearch] = useState(false);
  const [thinkingMode, setThinkingMode] = useState<ThinkingMode>('auto');
  const [activeAlarm, setActiveAlarm] = useState<ReminderItem | null>(null);
  const [pendingVideoQuery, setPendingVideoQuery] = useState<string | null>(null);
  const [pendingVideoUrl, setPendingVideoUrl] = useState<string | null>(null);
  const [storageVersion, setStorageVersion] = useState(0);
  const [storageFullPrompt, setStorageFullPrompt] = useState(false);
  const [storagePromptDismissed, setStoragePromptDismissed] = useState(false);
  const [archivingChats, setArchivingChats] = useState(false);
  const [isLocked, setIsLocked] = useState<boolean>(() => {
    const sec = loadInitialState().security;
    return sec.requireLoginOnOpen || sec.pinEnabled;
  });
  const { isOnline, justSynced } = useOnlineStatus();
  const streamAbortRef = useRef<AbortController | null>(null);
  const autoSummarizedRef = useRef<Set<string>>(new Set());

  // 10-minute auto-logout from Admin Dashboard
  useEffect(() => {
    if (activeTab !== 'admin-dashboard') return;
    const timer = window.setTimeout(() => {
      setActiveTab('settings');
    }, 10 * 60 * 1000);
    return () => window.clearTimeout(timer);
  }, [activeTab]);

  useEffect(() => {
    try {
      const serializable: AppState = {
        ...state,
        conversations: state.conversations.map((c) => ({
          ...c,
          messages: c.messages.map((m) => ({
            ...m,
            isStreaming: false,
            attachments: m.attachments?.map((a) => ({ ...a, previewUrl: undefined })),
          })),
        })),
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(serializable));
      const usage = getLocalStorageUsage();
      setStorageVersion((v) => v + 1);
      if (usage.percentUsed >= 85 && !storagePromptDismissed) {
        setStorageFullPrompt(true);
      }
    } catch {
      // Storage quota exceeded: ask Dieudonne before summarizing and deleting oldest chats
      setStorageFullPrompt(true);
    }
  }, [state, storagePromptDismissed]);

  // Live in-app Reminder Alarm checker (runs every 20 seconds)
  useEffect(() => {
    const checkReminders = () => {
      const now = new Date();
      const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(
        now.getMinutes()
      ).padStart(2, '0')}`;
      const today = now.toISOString().slice(0, 10);

      const due = state.reminders.find(
        (r) => r.enabled && r.time === hhmm && r.lastTriggeredDate !== today
      );
      if (due) {
        setActiveAlarm(due);
        playGentleAlarmChime();
        setState((prev) => ({
          ...prev,
          reminders: prev.reminders.map((r) =>
            r.id === due.id
              ? {
                  ...r,
                  lastTriggeredDate: today,
                  enabled: r.daily ? r.enabled : false,
                }
              : r
          ),
        }));
        return;
      }

      const duePlan = state.dailyPlans.find(
        (p) => p.time === hhmm && p.completedDate !== today && p.lastAlertedDate !== today
      );
      if (duePlan) {
        setActiveAlarm({
          id: duePlan.id,
          title: duePlan.title,
          time: duePlan.time,
          daily: true,
          enabled: true,
          createdAt: duePlan.createdAt,
        });
        playGentleAlarmChime();
        setState((prev) => ({
          ...prev,
          dailyPlans: prev.dailyPlans.map((p) =>
            p.id === duePlan.id ? { ...p, lastAlertedDate: today } : p
          ),
        }));
      }
    };

    checkReminders();
    const id = window.setInterval(checkReminders, 20000);
    return () => window.clearInterval(id);
  }, [state.reminders, state.dailyPlans]);

  const isRw = state.settings.language === 'rw';
  const levelInfo = useMemo(() => getLevelInfo(state.xp), [state.xp]);

  const activeConversation: Conversation = useMemo(() => {
    return (
      state.conversations.find((c) => c.id === state.activeConversationId) ||
      state.conversations[0]
    );
  }, [state.conversations, state.activeConversationId]);

  const completedLessonsCount = useMemo(
    () => Object.values(state.schoolProgress).filter((p) => p.completed).length,
    [state.schoolProgress]
  );

  const schoolSummary = useMemo(() => {
    const doneIds = Object.entries(state.schoolProgress)
      .filter(([, p]) => p.completed)
      .map(([id, p]) => `${id} (${p.bestScore}/${p.totalQuestions})`);
    return `Completed ${completedLessonsCount}/${TOTAL_LESSONS} lessons. Current level: Level ${levelInfo.level}. Completed topics: ${doneIds.join(', ') || 'None yet'}.`;
  }, [state.schoolProgress, completedLessonsCount, levelInfo.level]);

  const storageUsage = useMemo(() => getLocalStorageUsage(), [storageVersion]);

  const oldChatsToArchive = useMemo(() => {
    // Keep active conversation + 2 most recently updated conversations
    const sorted = [...state.conversations].sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
    const keepIds = new Set<string>([activeConversation.id]);
    for (const c of sorted) {
      if (keepIds.size >= 3) break;
      keepIds.add(c.id);
    }
    return state.conversations.filter((c) => !keepIds.has(c.id) && c.messages.length > 0);
  }, [state.conversations, activeConversation.id]);

  // Gently summarize old chats into concise Memory notes (non-destructive) when more than 6 exist
  useEffect(() => {
    if (!state.settings.memoryEnabled || state.conversations.length <= 6) return;
    const candidate = oldChatsToArchive.find(
      (c) => !autoSummarizedRef.current.has(c.id) && c.messages.length >= 2
    );
    if (!candidate) return;
    autoSummarizedRef.current.add(candidate.id);
    void summarizeOldChat({
      title: candidate.title,
      messages: candidate.messages
        .filter((m) => !m.isError && m.content.trim())
        .map((m) => ({ role: m.role, content: m.content })),
      language: state.settings.language,
    }).then((summary) => {
      if (!summary) return;
      const newMem: MemoryItem = {
        id: `mem-sum-${Date.now()}`,
        category: 'taught',
        label: isRw ? `Summary: ${candidate.title.slice(0, 26)}` : `Summary: ${candidate.title.slice(0, 26)}`,
        value: summary,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      setState((prev) => {
        if (prev.memories.some((m) => m.value.toLowerCase() === newMem.value.toLowerCase())) {
          return prev;
        }
        return { ...prev, memories: [newMem, ...prev.memories].slice(0, 60) };
      });
    });
  }, [state.conversations.length, state.settings.memoryEnabled, state.settings.language, oldChatsToArchive, isRw]);

  const handleCycleThinkingMode = () => {
    setThinkingMode((prev) =>
      prev === 'auto'
        ? 'fast'
        : prev === 'fast'
        ? 'deep'
        : prev === 'deep'
        ? 'search'
        : 'auto'
    );
  };

  const handleNewChat = () => {
    streamAbortRef.current?.abort();
    setIsStreaming(false);
    const fresh = createEmptyConversation(isRw ? 'Ikiganiro gishya' : 'New chat');
    setState((prev) => ({
      ...prev,
      conversations: [fresh, ...prev.conversations],
      activeConversationId: fresh.id,
    }));
    setActiveTab('agent');
    setMobileMenuOpen(false);
  };

  const handleSelectConversation = (convId: string) => {
    streamAbortRef.current?.abort();
    setIsStreaming(false);
    setState((prev) => ({ ...prev, activeConversationId: convId }));
    setActiveTab('agent');
    setMobileMenuOpen(false);
  };

  const handleDeleteConversation = (e: React.MouseEvent, convId: string) => {
    e.stopPropagation();
    setState((prev) => {
      const remaining = prev.conversations.filter((c) => c.id !== convId);
      if (remaining.length === 0) {
        const fresh = createEmptyConversation(isRw ? 'Ikiganiro gishya' : 'New chat');
        return {
          ...prev,
          conversations: [fresh],
          activeConversationId: fresh.id,
        };
      }
      const nextActive =
        prev.activeConversationId === convId ? remaining[0].id : prev.activeConversationId;
      return {
        ...prev,
        conversations: remaining,
        activeConversationId: nextActive,
      };
    });
  };

  const handleStopStreaming = () => {
    streamAbortRef.current?.abort();
    setIsStreaming(false);
  };

  const handleSendMessage = async (
    text: string,
    attachments: { display: MessageAttachment[]; payload: UploadAttachmentPayload[] },
    options?: {
      visualMode?: boolean;
      videoMode?: boolean;
      appMode?: boolean;
      editBaseApp?: GeneratedAppData;
      securityWarning?: string;
      targetConvId?: string;
    }
  ) => {
    // Direct chat shortcut: "nshakire video ya..." -> open Video Player and search Google/YouTube immediately
    const videoSearchMatch = text
      .trim()
      .match(/^(?:nshakire|shakisha|shaka|find|search(?:\s+for)?)\s+videos?\s+(?:ya|za|bya|about|for|of)?\s*(.+)$/i);
    if (videoSearchMatch && videoSearchMatch[1].trim().length >= 2 && attachments.payload.length === 0) {
      setPendingVideoQuery(videoSearchMatch[1].trim());
      setActiveTab('video');
      setMobileMenuOpen(false);
      return;
    }

    const videoPlayMatch = text
      .trim()
      .match(/(?:kina|reba|fungura|play|watch)\s+(?:iyi\s+video\s+)?(https?:\/\/\S+)/i);
    if (videoPlayMatch && attachments.payload.length === 0) {
      setPendingVideoUrl(videoPlayMatch[1].trim());
      setActiveTab('video');
      setMobileMenuOpen(false);
      return;
    }

    const convId = options?.targetConvId || activeConversation.id;
    const nowTime = formatNowTime();
    const userMsg: AgentMessage = {
      id: `msg-${Date.now()}-u`,
      role: 'user',
      content: text,
      timestamp: nowTime,
      attachments: attachments.display.length > 0 ? attachments.display : undefined,
      isVisualRequest: options?.visualMode,
      securityWarning: options?.securityWarning,
    };
    const aiMsgId = `msg-${Date.now()}-a`;
    const placeholderAiMsg: AgentMessage = {
      id: aiMsgId,
      role: 'assistant',
      content: '',
      timestamp: nowTime,
      isStreaming: true,
      usedGoogleSearch: useGoogleSearch && !options?.visualMode,
    };

    const parsedReminder = text.trim()
      ? parseReminderCommand(text, state.settings.language)
      : null;
    const newReminder: ReminderItem | null = parsedReminder
      ? {
          ...parsedReminder,
          id: `rem-${Date.now()}`,
          createdAt: new Date().toISOString().slice(0, 10),
        }
      : null;
    const reminderSummary = newReminder
      ? `${newReminder.title} (${newReminder.time}${
          newReminder.daily ? (isRw ? ', buri munsi' : ', daily') : ''
        })`
      : undefined;

    const existingConv = state.conversations.find((c) => c.id === convId);
    const historyForGemini = (existingConv?.messages || [])
      .filter((m) => !m.isError && m.content.trim())
      .map((m) => ({ role: m.role, content: m.content }));

    const pastChatTitles = state.conversations
      .filter((c) => c.id !== convId && c.messages.length > 0)
      .slice(0, 8)
      .map((c) => c.title);

    const autoTitle =
      (text || attachments.display[0]?.name || (isRw ? 'Ikiganiro' : 'Chat'))
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 34);

    if (reminderSummary) {
      placeholderAiMsg.createdReminder = reminderSummary;
    }

    setState((prev) => ({
      ...prev,
      xp: prev.xp + 15,
      reminders: newReminder ? [newReminder, ...prev.reminders] : prev.reminders,
      conversations: prev.conversations.map((c) => {
        if (c.id !== convId) return c;
        const isFirst = c.messages.length === 0;
        return {
          ...c,
          title: isFirst && autoTitle ? autoTitle : c.title,
          updatedAt: new Date().toISOString(),
          messages: [...c.messages, userMsg, placeholderAiMsg],
        };
      }),
    }));

    const wantsVideo =
      Boolean(options?.videoMode) ||
      /(kora\s+video|create\s+(?:a\s+)?video|generate\s+(?:a\s+)?video|make\s+(?:a\s+)?video|animate\s+)/i.test(
        text
      );
    const attachedImagePayload = attachments.payload.find((p) => p.kind === 'image');
    const wantsPhotoEdit =
      Boolean(attachedImagePayload) &&
      /(hindura|vugurura|edit|filter|color|brightness|contrast|black\s+and\s+white|umukara\s+n.umweru|watermark|shyiraho\s+inyandiko|add\s+text|enhance|blur)/i.test(
        text
      );
    const wantsFreeImage =
      !attachedImagePayload &&
      !wantsVideo &&
      (Boolean(options?.visualMode) ||
        /(kora\s+ifoto|shushanya|create\s+(?:an?\s+)?image|generate\s+(?:an?\s+)?image|draw\s+(?:a|an|me)?|make\s+a\s+picture)/i.test(
          text
        ));

    const updateAiMessage = (patch: Partial<AgentMessage>) => {
      setState((prev) => ({
        ...prev,
        conversations: prev.conversations.map((c) => {
          if (c.id !== convId) return c;
          return {
            ...c,
            updatedAt: new Date().toISOString(),
            messages: c.messages.map((m) =>
              m.id === aiMsgId ? { ...m, ...patch } : m
            ),
          };
        }),
      }));
    };

    // Route -1: Local Phone Call / SMS / WhatsApp Assistant (never dials/sends without Dieudonne confirmation, never sends numbers externally)
    const phoneIntent =
      attachments.payload.length === 0 && !options?.visualMode && !options?.videoMode && !options?.appMode
        ? parsePhoneChatIntent(text)
        : null;
    if (phoneIntent) {
      const matches = findMatchingContacts(state.contacts, phoneIntent.targetName);
      if (matches.length === 0) {
        updateAiMessage({
          content: isRw
            ? `Ntabwo nabonye "${phoneIntent.targetName}" muri Telefoni yawe. Fungura Telefoni wongereho izina na numero ye offline.`
            : `I could not find "${phoneIntent.targetName}" in your local Contacts. Open Phone to add them offline.`,
          phoneAction: {
            kind: 'not_found',
            contactName: phoneIntent.targetName,
          },
          isStreaming: false,
          usedGoogleSearch: false,
        });
        return;
      }

      const matchedContact = matches[0];
      if (phoneIntent.kind === 'call') {
        updateAiMessage({
          content: isRw
            ? `Ushaka guhamagara ${matchedContact.name}, ${matchedContact.phone}? Emeza hasi mbere yo gufungura telefoni.`
            : `Do you want to call ${matchedContact.name}, ${matchedContact.phone}? Confirm below first.`,
          phoneAction: {
            kind: 'call',
            contactName: matchedContact.name,
            phone: matchedContact.phone,
          },
          isStreaming: false,
          usedGoogleSearch: false,
        });
        return;
      }

      const instruction = (phoneIntent.messageInstruction || '').trim();
      let draftText = instruction
        ? buildOfflineSmsFallback(matchedContact.name, instruction, state.settings.language)
        : isRw
        ? `Muraho ${matchedContact.name}, `
        : `Hello ${matchedContact.name}, `;

      if (isOnline && instruction) {
        setIsStreaming(true);
        try {
          const aiDraft = await composeSmsDraft({
            recipientName: matchedContact.name,
            instruction,
            language: state.settings.language,
          });
          if (aiDraft.trim()) {
            draftText = aiDraft.trim();
          }
        } catch {
          // Keep offline polite Kinyarwanda draft on network failure
        } finally {
          setIsStreaming(false);
        }
      }

      updateAiMessage({
        content:
          phoneIntent.kind === 'whatsapp'
            ? isRw
              ? `Nateguye ubutumwa bwa WhatsApp bwa ${matchedContact.name}. Ushobora kubuhindura mbere yo kwemeza:`
              : `I prepared a WhatsApp message for ${matchedContact.name}. Review or edit before confirming:`
            : isRw
            ? `Nateguye SMS ya ${matchedContact.name}. Ushobora kuyihindura mbere yo kwemeza (SMS yishyurwa na SIM yawe):`
            : `I drafted an SMS for ${matchedContact.name}. Review or edit before confirming (standard SIM rates apply):`,
        phoneAction: {
          kind: phoneIntent.kind,
          contactName: matchedContact.name,
          phone: matchedContact.phone,
          draftText,
        },
        isStreaming: false,
        usedGoogleSearch: false,
      });
      return;
    }

    // Route 1: Free Animated Storyboard Video (4 SVG scenes + Kinyarwanda TTS + .webm download)
    if (wantsVideo) {
      setIsStreaming(true);
      try {
        const video = await generateFreeVideoStory({
          prompt: text,
          language: state.settings.language,
        });
        updateAiMessage({
          generatedVideo: video,
          isStreaming: false,
          usedGoogleSearch: false,
        });
      } catch (err) {
        updateAiMessage({
          content: err instanceof Error ? err.message : String(err),
          isError: true,
          isStreaming: false,
          retryPrompt: text,
        });
      } finally {
        setIsStreaming(false);
      }
      return;
    }

    // Route 2: Free Real Photo Editing ("hindura iyi ifoto..." with uploaded image)
    if (wantsPhotoEdit && attachedImagePayload) {
      setIsStreaming(true);
      try {
        const recipe = await editPhotoWithAI({
          prompt: text,
          imageBase64: attachedImagePayload.base64Data,
          mimeType: attachedImagePayload.mimeType,
          language: state.settings.language,
        });
        const dataUrl = `data:${attachedImagePayload.mimeType};base64,${attachedImagePayload.base64Data}`;
        updateAiMessage({
          photoEdit: {
            sourceImageUrl: dataUrl,
            sourceName: attachedImagePayload.name,
            prompt: text,
            recipe,
          },
          isStreaming: false,
          usedGoogleSearch: false,
        });
      } catch (err) {
        updateAiMessage({
          content: err instanceof Error ? err.message : String(err),
          isError: true,
          isStreaming: false,
        });
      } finally {
        setIsStreaming(false);
      }
      return;
    }

    // Route 3: Free Image Creation Studio ("kora ifoto...")
    if (wantsFreeImage) {
      setIsStreaming(true);
      try {
        const generatedImage = await generateFreeImage({
          prompt: text,
          language: state.settings.language,
        });
        updateAiMessage({
          generatedImage,
          isStreaming: false,
          usedGoogleSearch: false,
        });
      } catch (err) {
        updateAiMessage({
          content: err instanceof Error ? err.message : String(err),
          isError: true,
          isStreaming: false,
          retryPrompt: text,
        });
      } finally {
        setIsStreaming(false);
      }
      return;
    }

    // Route 0: Live Interactive App Builder & Editor ("nubakire app...", "kora website...", "kora game...", "hindura iyi app...")
    const latestAppInChat = [...(existingConv?.messages || [])]
      .reverse()
      .find((m) => m.generatedApp)?.generatedApp;
    const wantsAppEdit =
      Boolean(options?.editBaseApp) ||
      (Boolean(latestAppInChat) &&
        /(hindura\s+iyi\s+app|vugurura\s+iyi\s+app|ongeramo|edit\s+this\s+app|update\s+this\s+app|modify\s+this\s+app)/i.test(
          text
        ));
    const wantsBuildApp =
      !attachedImagePayload &&
      !wantsVideo &&
      (Boolean(options?.appMode) ||
        wantsAppEdit ||
        /(nubakire\s+app|nyubakire\s+app|kora\s+app|kora\s+website|kora\s+game|kora\s+urubuga|build\s+(?:me\s+)?(?:an?\s+)?app|create\s+(?:an?\s+)?(?:app|website|web\s+app|game))/i.test(
          text
        ));

    if (wantsBuildApp) {
      const baseApp = options?.editBaseApp || (wantsAppEdit ? latestAppInChat : undefined);
      setIsStreaming(true);
      try {
        const built = await buildInteractiveApp({
          prompt: text,
          language: state.settings.language,
          previousHtml: baseApp?.html,
          previousTitle: baseApp?.title,
          previousVersion: baseApp?.version,
        });
        updateAiMessage({
          generatedApp: built,
          isStreaming: false,
          usedGoogleSearch: false,
          modelUsed: 'gemini-3.5-flash-lite',
        });
      } catch (err) {
        updateAiMessage({
          content: err instanceof Error ? err.message : String(err),
          isError: true,
          isStreaming: false,
          retryPrompt: text,
        });
      } finally {
        setIsStreaming(false);
      }
      return;
    }

    // Instant Answer Cache for repeated simple questions (never caches media, live search, reminders, or attachments)
    const effectiveGoogleOn =
      state.settings.googleSearchMode === 'on' ||
      thinkingMode === 'search';

    const canUseCache =
      attachments.payload.length === 0 &&
      !options?.visualMode &&
      !options?.videoMode &&
      !options?.securityWarning &&
      !newReminder &&
      !effectiveGoogleOn;
    if (canUseCache) {
      const cached = getCachedAnswer(text, `${state.settings.replyLanguage}:${state.settings.responseLength}`);
      if (cached) {
        updateAiMessage({
          content: cached.answer,
          modelUsed: 'cache',
          thinkingUsed: 'minimal',
          usedGoogleSearch: false,
          isStreaming: false,
        });
        return;
      }
    }

    const controller = new AbortController();
    streamAbortRef.current = controller;
    setIsStreaming(true);

    let fullReply = '';
    let lastModelUsed: string | undefined;
    let lastUsedSearch = false;

    await streamGeminiChat(
      {
        message: text,
        history: historyForGemini,
        attachments: attachments.payload,
        aiName: state.settings.aiName,
        language: state.settings.language,
        replyLanguage: state.settings.replyLanguage,
        responseLength: state.settings.responseLength,
        fastMode: state.settings.fastMode,
        smartMode: state.settings.smartMode,
        googleSearchMode: state.settings.googleSearchMode,
        memoryEnabled: state.settings.memoryEnabled,
        memories: state.memories,
        schoolSummary,
        pastChatTitles,
        visualMode: options?.visualMode,
        useGoogleSearch: effectiveGoogleOn && !options?.visualMode,
        thinkingMode,
      },
      {
        signal: controller.signal,
        onMeta: (meta) => {
          lastModelUsed = meta.modelUsed;
          lastUsedSearch = meta.usedGoogleSearch;
          setState((prev) => ({
            ...prev,
            conversations: prev.conversations.map((c) => {
              if (c.id !== convId) return c;
              return {
                ...c,
                messages: c.messages.map((m) =>
                  m.id === aiMsgId
                    ? {
                        ...m,
                        modelUsed: meta.modelUsed,
                        thinkingUsed: meta.thinkingUsed,
                        usedGoogleSearch: meta.usedGoogleSearch,
                      }
                    : m
                ),
              };
            }),
          }));
        },
        onDelta: (chunk) => {
          fullReply += chunk;
          setState((prev) => ({
            ...prev,
            conversations: prev.conversations.map((c) => {
              if (c.id !== convId) return c;
              return {
                ...c,
                messages: c.messages.map((m) =>
                  m.id === aiMsgId ? { ...m, content: m.content + chunk } : m
                ),
              };
            }),
          }));
        },
        onSources: (sources) => {
          setState((prev) => ({
            ...prev,
            conversations: prev.conversations.map((c) => {
              if (c.id !== convId) return c;
              return {
                ...c,
                messages: c.messages.map((m) =>
                  m.id === aiMsgId ? { ...m, sources } : m
                ),
              };
            }),
          }));
        },
        onDone: () => {
          setIsStreaming(false);
          setState((prev) => ({
            ...prev,
            conversations: prev.conversations.map((c) => {
              if (c.id !== convId) return c;
              return {
                ...c,
                updatedAt: new Date().toISOString(),
                messages: c.messages.map((m) =>
                  m.id === aiMsgId ? { ...m, isStreaming: false } : m
                ),
              };
            }),
          }));

          // Cache repeated clean answers locally for instant replies next time
          if (canUseCache && !lastUsedSearch && fullReply.trim().length > 0) {
            saveCachedAnswer(
              text,
              `${state.settings.replyLanguage}:${state.settings.responseLength}`,
              fullReply,
              lastModelUsed
            );
            setStorageVersion((v) => v + 1);
          }

          // Background auto-learning memory (only if memory & auto-learn enabled, and no security warning)
          if (
            state.settings.memoryEnabled &&
            state.settings.autoLearnMemory &&
            !options?.securityWarning &&
            text.trim().length > 8 &&
            fullReply.trim().length > 20
          ) {
            void extractMemoryFromTurn({
              userMessage: text,
              assistantReply: fullReply,
              existingValues: state.memories.map((m) => m.value),
              language: state.settings.language,
            }).then((res) => {
              if (res.shouldSave && res.value) {
                const newMem: MemoryItem = {
                  id: `mem-${Date.now()}`,
                  category: res.category || 'taught',
                  label: res.label || (isRw ? 'Icyo nize' : 'Learned fact'),
                  value: res.value,
                  createdAt: new Date().toISOString().slice(0, 10),
                };
                setState((prev) => {
                  const already = prev.memories.some(
                    (m) => m.value.toLowerCase() === newMem.value.toLowerCase()
                  );
                  if (already) return prev;
                  return {
                    ...prev,
                    xp: prev.xp + 15,
                    memories: [newMem, ...prev.memories],
                    conversations: prev.conversations.map((c) => {
                      if (c.id !== convId) return c;
                      return {
                        ...c,
                        messages: c.messages.map((m) =>
                          m.id === aiMsgId ? { ...m, learnedMemory: newMem.value } : m
                        ),
                      };
                    }),
                  };
                });
              }
            });
          }
        },
        onError: (errMsg) => {
          setIsStreaming(false);
          setState((prev) => ({
            ...prev,
            conversations: prev.conversations.map((c) => {
              if (c.id !== convId) return c;
              return {
                ...c,
                messages: c.messages.map((m) =>
                  m.id === aiMsgId
                    ? {
                        ...m,
                        content: errMsg,
                        isError: true,
                        isStreaming: false,
                        retryPrompt: text,
                      }
                    : m
                ),
              };
            }),
          }));
        },
      }
    );
  };

  const handleAskAiFromSchool = (prompt: string) => {
    const fresh = createEmptyConversation(prompt.slice(0, 32));
    setState((prev) => ({
      ...prev,
      conversations: [fresh, ...prev.conversations],
      activeConversationId: fresh.id,
    }));
    setActiveTab('agent');
    setMobileMenuOpen(false);
    window.setTimeout(() => {
      void handleSendMessage(
        prompt,
        { display: [], payload: [] },
        { targetConvId: fresh.id }
      );
    }, 60);
  };

  const handleAddMemory = (item: Omit<MemoryItem, 'id' | 'createdAt'>) => {
    const nextItem: MemoryItem = {
      ...item,
      id: `mem-${Date.now()}`,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({
      ...prev,
      xp: prev.xp + 25,
      memories: [nextItem, ...prev.memories],
    }));
  };

  const handleDeleteMemory = (id: string) => {
    setState((prev) => ({
      ...prev,
      memories: prev.memories.filter((m) => m.id !== id),
    }));
  };

  const handleClearAllMemories = () => {
    clearAnswerCache();
    setStorageVersion((v) => v + 1);
    setState((prev) => ({
      ...prev,
      memories: [],
    }));
  };

  const handleDownloadMemory = () => {
    downloadMemoryJson({
      memories: state.memories,
      xp: state.xp,
      level: levelInfo.level,
      completedLessons: completedLessonsCount,
      remindersCount: state.reminders.length,
    });
  };

  const handleArchiveOldChats = async () => {
    if (archivingChats) return;
    setArchivingChats(true);
    try {
      const targets = oldChatsToArchive;
      const newSummaries: MemoryItem[] = [];
      for (const conv of targets) {
        const cleanMsgs = conv.messages
          .filter((m) => !m.isError && m.content.trim())
          .map((m) => ({ role: m.role, content: m.content }));
        if (cleanMsgs.length === 0) continue;
        const summary = await summarizeOldChat({
          title: conv.title,
          messages: cleanMsgs,
          language: state.settings.language,
        });
        if (summary) {
          newSummaries.push({
            id: `mem-arch-${Date.now()}-${conv.id}`,
            category: 'taught',
            label: isRw ? `Summary: ${conv.title.slice(0, 26)}` : `Summary: ${conv.title.slice(0, 26)}`,
            value: summary,
            createdAt: new Date().toISOString().slice(0, 10),
          });
        }
      }
      const removeIds = new Set(targets.map((t) => t.id));
      clearAnswerCache();
      setState((prev) => {
        const kept = prev.conversations.filter((c) => !removeIds.has(c.id));
        const safeKept = kept.length > 0 ? kept : [createEmptyConversation(isRw ? 'Ikiganiro gishya' : 'New chat')];
        const mergedMemories = [...newSummaries, ...prev.memories].slice(0, 60);
        return {
          ...prev,
          memories: mergedMemories,
          conversations: safeKept,
          activeConversationId: safeKept.some((c) => c.id === prev.activeConversationId)
            ? prev.activeConversationId
            : safeKept[0].id,
        };
      });
      setStorageFullPrompt(false);
      setStoragePromptDismissed(false);
      setStorageVersion((v) => v + 1);
    } finally {
      setArchivingChats(false);
    }
  };

  const handleToggleConnect = (id: SocialPlatformId) => {
    setState((prev) => ({
      ...prev,
      xp: prev.xp + 10,
      socialPlatforms: prev.socialPlatforms.map((p) =>
        p.id === id ? { ...p, connected: !p.connected } : p
      ),
    }));
  };

  const handlePublishPost = (draft: SocialPostDraft) => {
    setState((prev) => ({
      ...prev,
      xp: prev.xp + 30,
      socialPosts: [draft, ...prev.socialPosts],
      security: {
        ...prev.security,
        auditLog: [
          {
            id: `aud-${Date.now()}`,
            eventRw: `Post yoherejwe kuri ${draft.platforms.join(', ')} nyuma yo kwemeza "Dieudonne, ndabikohereze?".`,
            eventEn: `Post published to ${draft.platforms.join(', ')} after confirmation.`,
            time: formatNowTime(),
            allowed: true,
          },
          ...prev.security.auditLog,
        ],
      },
    }));
  };

  const handleSaveLessonProgress = (
    lessonId: string,
    update: Partial<LessonProgress>,
    earnedXp = 0
  ) => {
    setState((prev) => {
      const existing = prev.schoolProgress[lessonId] || {
        completed: false,
        bestScore: 0,
        totalQuestions: 0,
      };
      return {
        ...prev,
        xp: prev.xp + earnedXp,
        schoolProgress: {
          ...prev.schoolProgress,
          [lessonId]: { ...existing, ...update },
        },
      };
    });
  };

  const handleCompleteQuiz = ({
    subject,
    correct,
    total,
  }: {
    subject: GameSubject;
    correct: number;
    total: number;
  }) => {
    const today = new Date().toISOString().slice(0, 10);
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    const scorePct = total > 0 ? Math.round((correct / total) * 100) : 0;
    const earnedXp = correct * 20 + 25;

    setState((prev) => {
      const gs = prev.gameStats;
      const nextStreak =
        gs.lastPlayedDate === today
          ? gs.streakDays
          : gs.lastPlayedDate === yesterday
          ? gs.streakDays + 1
          : 1;
      const nextRewards = new Set(gs.rewards);
      if (gs.quizzesCompleted + 1 >= 1) {
        nextRewards.add(isRw ? 'Intangiriro nziza' : 'First Quiz Completed');
      }
      if (scorePct === 100) {
        nextRewards.add(
          isRw ? `100% muri ${subject}` : `Perfect Score: ${subject}`
        );
      }
      if (nextStreak >= 3) {
        nextRewards.add(isRw ? 'Streak y’iminsi 3+' : '3+ Day Streak');
      }
      if (gs.totalCorrect + correct >= 25) {
        nextRewards.add(isRw ? 'Umuhanga mu Kwiga' : 'Dedicated Learner');
      }

      return {
        ...prev,
        xp: prev.xp + earnedXp,
        gameStats: {
          streakDays: nextStreak,
          lastPlayedDate: today,
          totalCorrect: gs.totalCorrect + correct,
          totalAnswered: gs.totalAnswered + total,
          quizzesCompleted: gs.quizzesCompleted + 1,
          bestScorePercent: Math.max(gs.bestScorePercent, scorePct),
          rewards: Array.from(nextRewards),
        },
      };
    });
  };

  const handleAddReminder = (item: { title: string; time: string; daily: boolean }) => {
    const fresh: ReminderItem = {
      id: `rem-${Date.now()}`,
      title: item.title,
      time: item.time,
      daily: item.daily,
      enabled: true,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({
      ...prev,
      reminders: [fresh, ...prev.reminders],
    }));
  };

  const handleToggleReminder = (id: string) => {
    setState((prev) => ({
      ...prev,
      reminders: prev.reminders.map((r) =>
        r.id === id ? { ...r, enabled: !r.enabled } : r
      ),
    }));
  };

  const handleDeleteReminder = (id: string) => {
    setState((prev) => ({
      ...prev,
      reminders: prev.reminders.filter((r) => r.id !== id),
    }));
  };

  const handleTestAlarm = (reminder: ReminderItem) => {
    setActiveAlarm(reminder);
    playGentleAlarmChime();
  };

  const handleUpdateSecurity = (
    patch: Partial<SecuritySettings>,
    auditEventRw?: string,
    auditEventEn?: string
  ) => {
    setState((prev) => ({
      ...prev,
      security: {
        ...prev.security,
        ...patch,
        auditLog:
          auditEventRw && auditEventEn
            ? [
                {
                  id: `aud-${Date.now()}`,
                  eventRw: auditEventRw,
                  eventEn: auditEventEn,
                  time: formatNowTime(),
                  allowed: true,
                },
                ...prev.security.auditLog,
              ]
            : prev.security.auditLog,
      },
    }));
  };

  const handleUpdateAdminDashboard = (patch: Partial<AppState['security']['adminDashboard']>) => {
    setState((prev) => ({
      ...prev,
      security: {
        ...prev.security,
        adminDashboard: {
          ...(prev.security.adminDashboard || {
            adminPin: '2026',
            welcomeMessage: '',
            globalNotice: '',
            features: { gameEnabled: true, videoEnabled: true, imageEnabled: true, appBuilderEnabled: true },
            users: [],
          }),
          ...patch,
        },
      },
    }));
  };

  const handleBackupDownload = () => {
    const stamp = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const payload = JSON.stringify(state, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ai-ya-dieudonne-backup-${stamp.slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    handleUpdateSecurity(
      { lastBackupAt: stamp },
      'Backup ya memory yamanuwe kuri device.',
      'Memory backup downloaded locally.'
    );
  };

  const handleAddPlan = (item: { title: string; category: DailyPlanCategory; time: string }) => {
    const fresh: DailyPlanItem = {
      id: `plan-${Date.now()}`,
      title: item.title,
      category: item.category,
      time: item.time,
      points: 20,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({
      ...prev,
      dailyPlans: [...prev.dailyPlans, fresh],
    }));
  };

  const handleTogglePlanComplete = (id: string) => {
    const today = new Date().toISOString().slice(0, 10);
    setState((prev) => {
      const target = prev.dailyPlans.find((p) => p.id === id);
      if (!target) return prev;
      const alreadyDone = target.completedDate === today;
      return {
        ...prev,
        xp: alreadyDone ? Math.max(0, prev.xp - (target.points || 20)) : prev.xp + (target.points || 20),
        dailyPlans: prev.dailyPlans.map((p) =>
          p.id === id ? { ...p, completedDate: alreadyDone ? undefined : today } : p
        ),
      };
    });
  };

  const handleDeletePlan = (id: string) => {
    setState((prev) => ({
      ...prev,
      dailyPlans: prev.dailyPlans.filter((p) => p.id !== id),
    }));
  };

  const handleAwardXp = (points: number) => {
    setState((prev) => ({ ...prev, xp: prev.xp + points }));
  };

  const handleAddContact = (contact: { name: string; phone: string; note?: string }) => {
    const cleanName = contact.name.trim();
    const cleanPhone = sanitizePhoneNumber(contact.phone);
    if (!cleanName || !cleanPhone) return;
    const fresh: ContactItem = {
      id: `cnt-${Date.now()}`,
      name: cleanName,
      phone: cleanPhone,
      note: contact.note?.trim() || undefined,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({
      ...prev,
      contacts: [fresh, ...prev.contacts],
    }));
  };

  const handleUpdateContact = (
    id: string,
    patch: { name: string; phone: string; note?: string }
  ) => {
    const cleanName = patch.name.trim();
    const cleanPhone = sanitizePhoneNumber(patch.phone);
    if (!cleanName || !cleanPhone) return;
    setState((prev) => ({
      ...prev,
      contacts: prev.contacts.map((c) =>
        c.id === id
          ? { ...c, name: cleanName, phone: cleanPhone, note: patch.note?.trim() || undefined }
          : c
      ),
    }));
  };

  const handleDeleteContact = (id: string) => {
    setState((prev) => ({
      ...prev,
      contacts: prev.contacts.filter((c) => c.id !== id),
    }));
  };

  const handleBackupImport = (rawJson: string): boolean => {
    try {
      const parsed = JSON.parse(rawJson) as AppState;
      if (!parsed.settings || !parsed.memories) return false;
      const defaults = createInitialState();
      setState({
        ...defaults,
        ...parsed,
        settings: { ...defaults.settings, ...parsed.settings },
        security: { ...defaults.security, ...parsed.security },
        dailyPlans: Array.isArray(parsed.dailyPlans) ? parsed.dailyPlans : defaults.dailyPlans,
        reminders: Array.isArray(parsed.reminders) ? parsed.reminders : defaults.reminders,
        savedVideos: Array.isArray(parsed.savedVideos) ? parsed.savedVideos : defaults.savedVideos,
        contacts: Array.isArray(parsed.contacts) ? parsed.contacts : defaults.contacts,
      });
      return true;
    } catch {
      return false;
    }
  };

  const handleUpdateSettings = (patch: Partial<AppSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  };

  const handleResetAllData = () => {
    const fresh = createInitialState();
    setState(fresh);
    setActiveTab('agent');
    setMobileMenuOpen(false);
  };

  if (isLocked) {
    return (
      <LockScreen
        language={state.settings.language}
        defaultName={state.settings.userName}
        security={state.security}
        onUnlock={(enteredName) => {
          if (enteredName && enteredName !== state.settings.userName) {
            handleUpdateSettings({ userName: enteredName });
          }
          setIsLocked(false);
        }}
      />
    );
  }

  const primaryNavItems: Array<{
    id: NavTab;
    labelRw: string;
    labelEn: string;
    icon: React.ComponentType<{ className?: string }>;
    isAdmin?: boolean;
  }> = [
    { id: 'school', labelRw: 'School (Lesson 200)', labelEn: 'School (200 Lessons)', icon: GraduationCap },
    { id: 'book', labelRw: 'Soma Igitabo', labelEn: 'Book Tutor', icon: BookOpen },
    { id: 'translator', labelRw: 'Umusemuzi Offline', labelEn: 'Offline Translator', icon: Languages },
    { id: 'phone', labelRw: 'Telefoni', labelEn: 'Phone & SMS', icon: Phone },
    { id: 'cv', labelRw: 'Kora CV', labelEn: 'CV Builder', icon: FileText },
    { id: 'plan', labelRw: 'Gahunda yanjye', labelEn: 'Daily Plan', icon: CalendarCheck },
    { id: 'video', labelRw: 'Video', labelEn: 'Video', icon: Film },
    { id: 'memory', labelRw: 'Memory', labelEn: 'Memory', icon: Brain },
    { id: 'game', labelRw: 'Game', labelEn: 'Game', icon: Gamepad2 },
    { id: 'investigation', labelRw: 'Iperereza', labelEn: 'Investigation', icon: ShieldAlert },
    { id: 'settings', labelRw: 'Settings', labelEn: 'Settings', icon: Settings },
    { id: 'admin-dashboard', labelRw: 'Admin Dashboard', labelEn: 'Admin Dashboard', icon: Crown, isAdmin: true },
  ];

  const extraNavItems: Array<{
    id: NavTab;
    labelRw: string;
    labelEn: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'social', labelRw: 'Social Hub', labelEn: 'Social Hub', icon: Share2 },
    { id: 'google', labelRw: 'Google Yose', labelEn: 'Google Hub', icon: LayoutGrid },
    { id: 'reminder', labelRw: 'Reminder', labelEn: 'Reminder', icon: Bell },
    { id: 'security', labelRw: 'Security', labelEn: 'Security', icon: Shield },
  ];

  const allNavItems = [...primaryNavItems, ...extraNavItems];

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col bg-[#050B18]">
      {/* 1. Header (fixed height, never scrolls) */}
      <div className="shrink-0 border-b border-blue-900/40 p-3">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0 flex-1 space-y-0.5">
            <p className="truncate font-display text-xs font-bold leading-tight text-white">
              AI Agent Dieudonne w'i Rwamagana
            </p>
            <p className="text-[10px] leading-none text-[#7A92B8]">Yakozwe na Dieudonne</p>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close menu"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[#9BB0D3] hover:bg-[#0B1730] hover:text-white lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* 2. Middle Scrollable List (uniform equal spacing, scrolls smoothly, never overflows screen) */}
      <div className="flex-1 overflow-y-auto px-2.5 py-2 space-y-1 no-scrollbar">
        {/* New Chat Button */}
        <button
          type="button"
          onClick={() => {
            handleNewChat();
            setMobileMenuOpen(false);
          }}
          className="flex min-h-[36px] w-full items-center gap-2.5 rounded-xl bg-blue-600 px-3 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-blue-500"
        >
          <SquarePen className="h-3.5 w-3.5 shrink-0" />
          <span>{isRw ? 'New Chat · Gishya' : 'New Chat'}</span>
        </button>

        {/* Primary Menu Items */}
        {primaryNavItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          const isAdmin = item.isAdmin;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveTab(item.id);
                setMobileMenuOpen(false);
              }}
              className={`flex min-h-[36px] w-full items-center gap-2.5 rounded-xl px-2.5 text-xs font-medium transition-colors ${
                active
                  ? isAdmin
                    ? 'border border-amber-500/50 bg-amber-500 text-black font-bold shadow-sm'
                    : 'bg-[#0D1E3D] text-sky-300 font-semibold shadow-sm'
                  : isAdmin
                  ? 'border border-amber-500/30 bg-amber-950/20 text-amber-300 hover:bg-amber-900/30'
                  : 'text-[#9BB0D3] hover:bg-[#091428] hover:text-white'
              }`}
            >
              <Icon className={`h-4 w-4 shrink-0 ${isAdmin ? 'text-amber-400' : ''}`} />
              <span className="truncate">{isRw ? item.labelRw : item.labelEn}</span>
              {isAdmin && (
                <span className="ml-auto rounded-md bg-amber-950/80 px-1.5 py-0.2 text-[9px] font-bold text-amber-300 border border-amber-500/40">
                  PIN
                </span>
              )}
            </button>
          );
        })}

        {/* Divider */}
        <div className="my-1.5 border-t border-blue-900/35" />

        {/* Extra Navigation (Social, Google, Reminder, Security) */}
        {extraNavItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveTab(item.id);
                setMobileMenuOpen(false);
              }}
              className={`flex min-h-[34px] w-full items-center gap-2.5 rounded-xl px-2.5 text-xs font-medium transition-colors ${
                active
                  ? 'bg-[#0D1E3D] text-sky-300 font-semibold'
                  : 'text-[#7A92B8] hover:bg-[#091428] hover:text-white'
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{isRw ? item.labelRw : item.labelEn}</span>
            </button>
          );
        })}

        {/* Recent Chats Section */}
        {state.conversations.length > 0 && (
          <div className="pt-1.5">
            <div className="my-1 border-t border-blue-900/35" />
            <p className="my-1 px-1 text-[10px] font-bold uppercase tracking-wider text-[#6F86AE]">
              {isRw ? 'Ibiganiro Byashize' : 'Recent Chats'}
            </p>
            <div className="space-y-1">
              {state.conversations.map((conv) => {
                const active = activeTab === 'agent' && conv.id === activeConversation.id;
                return (
                  <div
                    key={conv.id}
                    onClick={() => {
                      handleSelectConversation(conv.id);
                      setMobileMenuOpen(false);
                    }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        handleSelectConversation(conv.id);
                        setMobileMenuOpen(false);
                      }
                    }}
                    className={`group flex min-h-[34px] cursor-pointer items-center justify-between gap-2 rounded-xl px-2.5 text-left text-xs transition-colors ${
                      active
                        ? 'bg-[#0D1E3D] text-white font-medium'
                        : 'text-[#9BB0D3] hover:bg-[#091428] hover:text-white'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <MessageSquare className="h-3.5 w-3.5 shrink-0 text-sky-400/80" />
                      <span className="truncate text-[11.5px]">{conv.title}</span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => handleDeleteConversation(e, conv.id)}
                      aria-label={isRw ? 'Siba ikiganiro' : 'Delete chat'}
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded text-[#6F86AE] opacity-60 hover:bg-red-950/60 hover:text-red-300 lg:opacity-0 lg:group-hover:opacity-100"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* 3. Pinned Footer (Install App on its own row + Level & XP card on its own row, strictly separated) */}
      <div className="shrink-0 border-t border-blue-900/50 bg-[#040814] p-2.5 space-y-2">
        {/* Install App button on its own distinct row */}
        <div>
          <PWAInstallButton language={state.settings.language} />
        </div>

        {/* Dieudonne Level & XP card on its own distinct row */}
        <div className="rounded-xl border border-blue-900/40 bg-[#070F22] p-2">
          <div className="flex items-center justify-between text-xs">
            <span className="truncate font-bold text-white tabular-nums">
              {state.settings.userName || 'Dieudonne'} · Level {levelInfo.level}
            </span>
            <span className="shrink-0 font-mono text-xs font-semibold text-sky-300 tabular-nums">
              {state.xp} XP
            </span>
          </div>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#0E1B36]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-600 to-sky-400"
              style={{ width: `${Math.max(8, levelInfo.progressPercent)}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#030712] text-[#EDF2FB]">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-72 lg:shrink-0 lg:flex-col lg:border-r lg:border-blue-900/40 lg:bg-[#050B18]">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Slide-Out Sidebar Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] border-r border-blue-900/50 bg-[#050B18] shadow-2xl">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col overflow-x-hidden">
        <header className="no-print sticky top-0 z-30 flex h-[48px] shrink-0 items-center justify-between gap-2 border-b border-blue-900/40 bg-[#030712]/95 px-2 backdrop-blur-md lg:h-[44px] lg:justify-center lg:px-4">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label={isRw ? 'Fungura menu' : 'Open menu'}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-blue-100 hover:bg-[#0B1730] lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <span className="min-w-0 flex-1 truncate px-1 text-center font-display text-[11.5px] font-semibold leading-tight tracking-tight text-white min-[390px]:text-[12.5px] sm:text-[13px]">
            AI Agent Dieudonne w'i Rwamagana
          </span>

          <div
            title={isOnline ? (isRw ? 'Uri online' : 'Online') : isRw ? 'Uri offline' : 'Offline'}
            className={`hidden shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold lg:inline-flex ${
              isOnline
                ? 'border-emerald-500/35 bg-emerald-950/40 text-emerald-300'
                : 'border-amber-500/50 bg-amber-950/50 text-amber-200'
            }`}
          >
            {isOnline ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
            <span>{justSynced ? (isRw ? 'Byahujwe' : 'Synced') : isOnline ? 'Uri online' : 'Uri offline'}</span>
          </div>

          <button
            type="button"
            onClick={handleNewChat}
            aria-label={isRw ? 'Ikiganiro gishya' : 'New chat'}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-sky-300 hover:bg-[#0B1730] lg:hidden"
          >
            <SquarePen className="h-4 w-4" />
          </button>
        </header>

        {/* Compact Offline / Reconnected Notice */}
        {(!isOnline || justSynced) && (
          <div
            className={`no-print flex items-center justify-center gap-1.5 px-3 py-1 text-[11px] font-semibold ${
              isOnline
                ? 'bg-emerald-950/70 text-emerald-200'
                : 'bg-amber-950/80 text-amber-200'
            }`}
          >
            {isOnline ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
            <span>
              {isOnline
                ? isRw
                  ? 'Uri online — byahujwe!'
                  : 'Back online — synced!'
                : isRw
                ? 'Uri offline — Quiz, Game, Memory na Gahunda birakora'
                : 'Offline — Quiz, Game, Memory & Daily Plan still work'}
            </span>
          </div>
        )}

        {/* Live In-App Reminder Alarm Banner */}
        {activeAlarm && (
          <div className="sticky top-[48px] z-40 flex flex-wrap items-center justify-between gap-2 border-b border-sky-400/50 bg-[#0D234A] px-3 py-2 text-white shadow-lg lg:top-[44px]">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sky-500/25 text-sky-300">
                <Bell className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-sky-300">
                  {isRw
                    ? `Dieudonne, igihe kigeze! (${activeAlarm.time})`
                    : `Dieudonne, time for your reminder! (${activeAlarm.time})`}
                </p>
                <p className="text-sm font-bold">{activeAlarm.title}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setActiveAlarm(null);
                  setActiveTab('reminder');
                }}
                className="min-h-[38px] rounded-xl border border-sky-400/40 px-3 text-xs font-semibold text-sky-100 hover:bg-sky-900/40"
              >
                {isRw ? 'Reba Reminders' : 'View Reminders'}
              </button>
              <button
                type="button"
                onClick={() => setActiveAlarm(null)}
                className="min-h-[38px] rounded-xl bg-blue-600 px-4 text-xs font-bold text-white hover:bg-blue-500"
              >
                {isRw ? 'Yego, nabyumvise' : 'Dismiss'}
              </button>
            </div>
          </div>
        )}

        {/* Storage Nearly Full / Quota Consent Banner */}
        {storageFullPrompt && (
          <div className="sticky top-[48px] z-40 flex flex-wrap items-center justify-between gap-2 border-b border-amber-400/50 bg-[#1B1A0B] px-3 py-2 text-amber-50 shadow-lg lg:top-[44px]">
            <p className="text-xs leading-snug">
              {isRw
                ? 'Dieudonne, umwanya wa local storage urimo wuzura. Nshobora guhindura chat zishaje summary muri Memory nkazisiba?'
                : 'Dieudonne, local storage is nearly full. May I summarize and remove your oldest chats to save space?'}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={archivingChats}
                onClick={() => void handleArchiveOldChats()}
                className="min-h-[32px] rounded-lg bg-amber-500 px-3 text-xs font-bold text-black hover:bg-amber-400 disabled:opacity-50"
              >
                {archivingChats
                  ? isRw
                    ? 'Ndibikora...'
                    : 'Working...'
                  : isRw
                  ? 'Yego, bikore'
                  : 'Yes, clean up'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setStorageFullPrompt(false);
                  setStoragePromptDismissed(true);
                }}
                className="min-h-[32px] rounded-lg border border-amber-400/40 px-3 text-xs font-semibold text-amber-100 hover:bg-amber-900/30"
              >
                {isRw ? 'Oya, reka' : 'No, keep'}
              </button>
            </div>
          </div>
        )}

        {activeTab === 'agent' ? (
          <AgentView
            language={state.settings.language}
            aiName={state.settings.aiName}
            messages={activeConversation.messages}
            isStreaming={isStreaming}
            autoSpeakReplies={state.settings.autoSpeakReplies}
            voiceSpeed={state.settings.voiceSpeed}
            useGoogleSearch={useGoogleSearch}
            thinkingMode={thinkingMode}
            onToggleGoogleSearch={() => setUseGoogleSearch((v) => !v)}
            onCycleThinkingMode={handleCycleThinkingMode}
            onSendMessage={(text, attachments, opts) =>
              void handleSendMessage(text, attachments, opts)
            }
            onEditApp={(baseApp, editInstruction) =>
              void handleSendMessage(
                isRw
                  ? `Hindura iyi app "${baseApp.title}": ${editInstruction}`
                  : `Edit app "${baseApp.title}": ${editInstruction}`,
                { display: [], payload: [] },
                { appMode: true, editBaseApp: baseApp }
              )
            }
            onOpenVideoPlayer={() => setActiveTab('video')}
            onOpenTab={(tab) => setActiveTab(tab)}
            onStopStreaming={handleStopStreaming}
            onRetryMessage={(prompt) =>
              void handleSendMessage(prompt, { display: [], payload: [] })
            }
            onRegenerateImage={(prompt) =>
              void handleSendMessage(
                prompt,
                { display: [], payload: [] },
                { visualMode: true }
              )
            }
            onRegenerateVideo={(prompt) =>
              void handleSendMessage(
                prompt,
                { display: [], payload: [] },
                { videoMode: true }
              )
            }
          />
        ) : (
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
            {activeTab === 'memory' && (
              <MemoryView
                language={state.settings.language}
                memoryEnabled={state.settings.memoryEnabled}
                memories={state.memories}
                completedLessonsCount={completedLessonsCount}
                totalLessons={TOTAL_LESSONS}
                conversationCount={state.conversations.length}
                level={levelInfo.level}
                storageUsage={storageUsage}
                oldChatsCount={oldChatsToArchive.length}
                archivingChats={archivingChats}
                onAddMemory={handleAddMemory}
                onDeleteMemory={handleDeleteMemory}
                onClearAllMemories={handleClearAllMemories}
                onDownloadMemory={handleDownloadMemory}
                onArchiveOldChats={() => void handleArchiveOldChats()}
                onOpenSettings={() => setActiveTab('settings')}
              />
            )}

            {activeTab === 'social' && (
              <SocialView
                language={state.settings.language}
                platforms={state.socialPlatforms}
                posts={state.socialPosts}
                onToggleConnect={handleToggleConnect}
                onPublishPost={handlePublishPost}
              />
            )}

            {activeTab === 'google' && (
              <GoogleView
                language={state.settings.language}
                onOpenGeminiAgent={() => setActiveTab('agent')}
              />
            )}

            {activeTab === 'school' && (
              <SchoolView
                language={state.settings.language}
                progress={state.schoolProgress}
                onSaveLessonProgress={handleSaveLessonProgress}
                onAskAiTutor={handleAskAiFromSchool}
              />
            )}

            {activeTab === 'game' && (
              <GameView
                language={state.settings.language}
                level={levelInfo.level}
                xp={state.xp}
                gameStats={state.gameStats}
                onCompleteQuiz={handleCompleteQuiz}
              />
            )}

            {activeTab === 'video' && (
              <VideoPlayerView
                language={state.settings.language}
                savedVideos={state.savedVideos}
                initialSearchQuery={pendingVideoQuery}
                initialVideoUrl={pendingVideoUrl}
                onConsumeInitialRequest={() => {
                  setPendingVideoQuery(null);
                  setPendingVideoUrl(null);
                }}
                onSaveVideo={(video: VideoResultItem) =>
                  setState((prev) =>
                    prev.savedVideos.some((v) => v.url === video.url)
                      ? prev
                      : { ...prev, savedVideos: [video, ...prev.savedVideos].slice(0, 50) }
                  )
                }
                onRemoveSavedVideo={(url: string) =>
                  setState((prev) => ({
                    ...prev,
                    savedVideos: prev.savedVideos.filter((v) => v.url !== url),
                  }))
                }
              />
            )}

            {activeTab === 'reminder' && (
              <ReminderView
                language={state.settings.language}
                reminders={state.reminders}
                onAddReminder={handleAddReminder}
                onToggleReminder={handleToggleReminder}
                onDeleteReminder={handleDeleteReminder}
                onTestAlarm={handleTestAlarm}
              />
            )}

            {activeTab === 'security' && (
              <SecurityView
                language={state.settings.language}
                security={state.security}
                onUpdateSecurity={handleUpdateSecurity}
                onBackupDownload={handleBackupDownload}
                onBackupImport={handleBackupImport}
                onLockNow={() => setIsLocked(true)}
              />
            )}

            {activeTab === 'investigation' && (
              <InvestigationView
                language={state.settings.language}
                isOnline={isOnline}
              />
            )}

            {activeTab === 'book' && (
              <BookTutorView
                language={state.settings.language}
                isOnline={isOnline}
                onAwardXp={handleAwardXp}
              />
            )}

            {activeTab === 'translator' && (
              <VoiceTranslatorView
                language={state.settings.language}
                voiceSpeed={state.settings.voiceSpeed}
                isOnline={isOnline}
              />
            )}

            {activeTab === 'phone' && (
              <PhoneView
                language={state.settings.language}
                contacts={state.contacts}
                isOnline={isOnline}
                onAddContact={handleAddContact}
                onUpdateContact={handleUpdateContact}
                onDeleteContact={handleDeleteContact}
              />
            )}

            {activeTab === 'cv' && (
              <CvBuilderView
                language={state.settings.language}
                defaultName={state.settings.userName}
                isOnline={isOnline}
              />
            )}

            {activeTab === 'plan' && (
              <DailyPlanView
                language={state.settings.language}
                plans={state.dailyPlans}
                onAddPlan={handleAddPlan}
                onToggleComplete={handleTogglePlanComplete}
                onDeletePlan={handleDeletePlan}
              />
            )}

            {activeTab === 'admin-dashboard' && (
              <AdminDashboardView
                language={state.settings.language}
                security={state.security}
                settings={state.settings}
                totalChatsCount={state.conversations.reduce((acc, c) => acc + c.messages.length, 0)}
                totalImagesCount={12}
                totalVideosCount={state.savedVideos.length + 5}
                totalGamesCount={state.gameStats.quizzesCompleted + 10}
                onUpdateSecurity={handleUpdateSecurity}
                onUpdateSettings={handleUpdateSettings}
                onUpdateAdminDashboard={handleUpdateAdminDashboard}
                onExitDashboard={() => setActiveTab('settings')}
                onBackupDownload={handleBackupDownload}
                onBackupImport={handleBackupImport}
              />
            )}

            {activeTab === 'settings' && (
              <SettingsView
                settings={state.settings}
                security={state.security}
                storageUsage={storageUsage}
                memoriesCount={state.memories.length}
                onUpdateSettings={handleUpdateSettings}
                onUpdateSecurity={handleUpdateSecurity}
                onViewMemory={() => setActiveTab('memory')}
                onClearAllMemories={handleClearAllMemories}
                onDownloadMemory={handleDownloadMemory}
                onResetAllData={handleResetAllData}
                onOpenSecurity={() => setActiveTab('security')}
                onOpenAdminDashboard={() => setActiveTab('admin-dashboard')}
                onBackupDownload={handleBackupDownload}
                onBackupImport={handleBackupImport}
              />
            )}
          </main>
        )}
      </div>
    </div>
  );
}

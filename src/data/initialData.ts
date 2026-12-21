import type { AppState, Conversation } from '../types';
import { APP_IMAGES } from './assets';

export const STORAGE_KEY = 'dieudonne_ai_hub_state_v2';

export function getLevelInfo(xp: number) {
  const perLevel = 120;
  const level = Math.floor(xp / perLevel) + 1;
  const currentXpInLevel = xp % perLevel;
  const progressPercent = Math.round((currentXpInLevel / perLevel) * 100);
  const rankRw =
    level >= 10
      ? 'Ubwenge bwo Hejuru Cyane'
      : level >= 7
      ? 'Umufasha w’Umuhanga'
      : level >= 4
      ? 'Ubwenge Bukura Vuba'
      : 'Ubwenge Butangiye';
  const rankEn =
    level >= 10
      ? 'Grand Intelligence'
      : level >= 7
      ? 'Expert Companion'
      : level >= 4
      ? 'Rising Intelligence'
      : 'Emerging Assistant';

  return {
    level,
    xp,
    currentXpInLevel,
    nextLevelXp: perLevel,
    progressPercent,
    rankRw,
    rankEn,
  };
}

export function formatNowTime(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function createEmptyConversation(title = 'Ikiganiro gishya'): Conversation {
  const nowIso = new Date().toISOString();
  return {
    id: `conv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title,
    createdAt: nowIso,
    updatedAt: nowIso,
    messages: [],
  };
}

export function createInitialState(): AppState {
  const starterConv: Conversation = {
    id: 'conv-starter',
    title: 'Ikaze, Dieudonne',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    messages: [
      {
        id: 'msg-welcome-starter',
        role: 'assistant',
        content:
          'Muraho neza Dieudonne! Ndi AI Agent yawe y’i Rwamagana yakozwe nawe ubwawe. Niteguye kugufasha muri byose: Amasomo (Primary kugeza Kaminuza), Video Player, Umusemuzi Offline w’indimi 6, Iperereza ryizewe rya CIA, Kubaka App, Game, n’ibindi byose. Urakenera ubufasha ki uyu munsi?',
        timestamp: 'Ubu',
      },
    ],
  };

  return {
    settings: {
      language: 'rw',
      replyLanguage: 'rw',
      aiName: 'AI ya Dieudonne',
      fastMode: true,
      smartMode: true,
      googleSearchMode: 'auto',
      responseLength: 'short',
      memoryEnabled: true,
      autoLearnMemory: true,
      userName: 'Dieudonne',
      autoSpeakReplies: false,
      voiceSpeed: 1.0,
    },
    xp: 265,
    conversations: [starterConv],
    activeConversationId: starterConv.id,
    savedVideos: [],
    reminders: [
      {
        id: 'rem-daily-study',
        title: 'Kwiga Python na English',
        time: '19:00',
        daily: true,
        enabled: true,
        createdAt: '2026-12-21',
      },
    ],
    dailyPlans: [
      {
        id: 'plan-morning-pray',
        title: 'Gusenga no gutegura umunsi',
        category: 'gusenga',
        time: '06:30',
        points: 20,
        createdAt: '2026-12-21',
      },
      {
        id: 'plan-study',
        title: 'Kwiga Python, English n’Imibare',
        category: 'kwiga',
        time: '15:00',
        points: 20,
        createdAt: '2026-12-21',
      },
      {
        id: 'plan-sport',
        title: 'Sport / Siporo y’umugoroba',
        category: 'sport',
        time: '17:30',
        points: 20,
        createdAt: '2026-12-21',
      },
    ],
    gameStats: {
      streakDays: 3,
      lastPlayedDate: '2026-12-21',
      totalCorrect: 12,
      totalAnswered: 14,
      quizzesCompleted: 3,
      bestScorePercent: 100,
      rewards: ['intambwe_ya_mbere', 'umunyeshuri_mwiza'],
    },
    memories: [
      {
        id: 'mem-1',
        category: 'identity',
        label: 'Umuyobozi & Izina',
        value: 'Dieudonne — ni we wankoze kandi ni we muyobozi wanjye.',
        createdAt: '2026-12-20',
      },
      {
        id: 'mem-2',
        category: 'style',
        label: 'Uko yandika',
        value: 'Akunda ibisubizo byoroshye, bisobanutse, bivanga Kinyarwanda na English iyo bikenewe.',
        createdAt: '2026-12-20',
      },
      {
        id: 'mem-3',
        category: 'preference',
        label: 'Ibyo akunda',
        value: 'Ikoranabuhanga, Cybersecurity, Programming, Games, Imibare, Science, Filosofi, n’ibara ry’ubururu bwijimye n’umukara.',
        createdAt: '2026-12-20',
      },
      {
        id: 'mem-4',
        category: 'taught',
        label: 'Itegeko ry’umutekano',
        value: 'Ntukigere wohereza post cyangwa amakuru hanze utabanje kubaza Dieudonne.',
        createdAt: '2026-12-21',
      },
    ],
    socialPlatforms: [
      {
        id: 'facebook',
        name: 'Facebook',
        handle: '@dieudonne.hub',
        connected: true,
        followers: '4.2K',
        formatHintRw: 'Post yuzuye ifite umutwe, igitekerezo kirambuye, na hashtag 3.',
        formatHintEn: 'Full post with headline, clear story, and 3 hashtags.',
        accentHex: '#1877F2',
      },
      {
        id: 'instagram',
        name: 'Instagram',
        handle: '@dieudonne_rw',
        connected: true,
        followers: '6.8K',
        formatHintRw: 'Ifoto cyangwa video nziza, caption ngufi ikurura, na hashtag 5–8.',
        formatHintEn: 'Strong photo or reel visual, punchy caption, and 5–8 hashtags.',
        accentHex: '#E1306C',
      },
      {
        id: 'tiktok',
        name: 'TikTok',
        handle: '@dieudonne.tech',
        connected: false,
        followers: '12.4K',
        formatHintRw: 'Video ngufi itangirana amagambo akurura mu masegonda 3 ya mbere.',
        formatHintEn: 'Short vertical video with a strong 3-second opening hook.',
        accentHex: '#38BDF8',
      },
      {
        id: 'youtube',
        name: 'YouTube',
        handle: 'Dieudonne Tech Hub',
        connected: true,
        followers: '2.9K',
        formatHintRw: 'Umutwe utomoye, ibisobanuro biriho timestamps, n’ijambo ryo gukangurira abantu.',
        formatHintEn: 'Clear searchable title, description with chapters, and strong CTA.',
        accentHex: '#EF4444',
      },
      {
        id: 'whatsapp',
        name: 'WhatsApp',
        handle: '+250 788 000 123',
        connected: false,
        followers: '1.1K',
        formatHintRw: 'Ubutumwa bugufi, buhita busomeka kuri Status cyangwa mu matsinda.',
        formatHintEn: 'Short, warm message formatted for Status or community broadcast.',
        accentHex: '#22C55E',
      },
      {
        id: 'threads',
        name: 'Threads',
        handle: '@dieudonne.rw',
        connected: false,
        followers: '1.8K',
        formatHintRw: 'Igitekerezo cy’ingingo imwe n’ikibazo gishishikariza abantu kugusubiza.',
        formatHintEn: 'Focused conversational thought ending with a reply question.',
        accentHex: '#94A3B8',
      },
    ],
    socialPosts: [
      {
        id: 'post-demo-1',
        caption:
          "Uyu munsi natangiye gukoresha AI Agent Dieudonne w'i Rwamagana! Twige ikoranabuhanga, umutekano wa mudasobwa, na programming mu Kinyarwanda cyoroshye.",
        mediaUrl: APP_IMAGES.kigaliPost,
        mediaType: 'image',
        mediaName: 'kigali_evening.jpg',
        platforms: ['facebook', 'instagram'],
        status: 'published',
        createdAt: '2026-12-20 18:10',
        publishedAt: '2026-12-20 18:12',
        preparedByPlatform: {
          facebook:
            "Uyu munsi natangiye gukoresha AI Agent Dieudonne w'i Rwamagana!\n\nTwige ikoranabuhanga, umutekano wa mudasobwa, na programming mu Kinyarwanda cyoroshye. #DieudonneHub #RwandaTech #AI",
          instagram:
            'Kigali mu masaha y’umugoroba — ibitekerezo bishya mu ikoranabuhanga.\n\n#Kigali #RwandaTech #AI #CyberSecurity #Dieudonne',
        },
      },
    ],
    security: {
      password: '1234',
      pinEnabled: false,
      pinCode: '2026',
      twoFactorEnabled: true,
      encryptionEnabled: true,
      requireLoginOnOpen: false,
      askBeforeExternalShare: true,
      autoBackupReminder: true,
      lastBackupAt: '2026-12-20 21:00',
      lastDemo2FACode: '482910',
      auditLog: [
        {
          id: 'aud-1',
          eventRw: 'Gemini API ikorera kuri server gusa (API key irinzwe)',
          eventEn: 'Gemini API runs exclusively on the server',
          time: '08:08',
          allowed: true,
        },
        {
          id: 'aud-2',
          eventRw: 'Kohereza amakuru hanze birahagaritswe utabanje gusaba uruhushya',
          eventEn: 'External data sharing blocked without your explicit approval',
          time: '07:30',
          allowed: true,
        },
      ],
      adminDashboard: {
        adminPin: '2026',
        welcomeMessage: 'Muraho Dieudonne! AI Agent yawe iriteguye kubafasha bose.',
        globalNotice: '',
        features: {
          gameEnabled: true,
          videoEnabled: true,
          imageEnabled: true,
          appBuilderEnabled: true,
        },
        users: [
          {
            id: 'usr-1',
            name: 'Dieudonne (Admin)',
            level: 8,
            lastLogin: 'Uyu munsi',
            status: 'active',
            chatCount: 42,
          },
          {
            id: 'usr-2',
            name: 'Umunyeshuri w’i Rwamagana',
            level: 3,
            lastLogin: 'Ejo hashize',
            status: 'active',
            chatCount: 12,
          },
          {
            id: 'usr-3',
            name: 'Visitor / User isanzwe',
            level: 1,
            lastLogin: 'Mbere y’ejo',
            status: 'active',
            chatCount: 4,
          },
        ],
      },
    },
    schoolProgress: {
      'A-1': {
        completed: true,
        bestScore: 2,
        totalQuestions: 2,
        exerciseNote: 'Nabonye IP yanjye ikorera muri network yo mu rugo.',
        completedAt: '2026-12-20',
      },
      'B-1': {
        completed: true,
        bestScore: 2,
        totalQuestions: 2,
        exerciseNote: 'Nakoze print("Muraho Dieudonne") muri Python.',
        completedAt: '2026-12-20',
      },
      'I-1': {
        completed: true,
        bestScore: 2,
        totalQuestions: 2,
        completedAt: '2026-12-21',
      },
    },
    contacts: [],
  };
}

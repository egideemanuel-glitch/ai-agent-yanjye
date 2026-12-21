export type Language = 'rw' | 'en';
export type ReplyLanguageMode = 'rw' | 'en' | 'both';
export type GoogleSearchSetting = 'auto' | 'on' | 'off';
export type ResponseLength = 'short' | 'medium' | 'long';

export type NavTab =
  | 'agent'
  | 'school'
  | 'game'
  | 'memory'
  | 'video'
  | 'book'
  | 'translator'
  | 'cv'
  | 'plan'
  | 'reminder'
  | 'social'
  | 'google'
  | 'security'
  | 'admin-dashboard'
  | 'investigation'
  | 'phone'
  | 'settings';

export type MemoryCategory = 'identity' | 'style' | 'preference' | 'taught';

export interface MemoryItem {
  id: string;
  category: MemoryCategory;
  label: string;
  value: string;
  createdAt: string;
}

export interface SourceCitation {
  url: string;
  title?: string;
}

export type ThinkingMode = 'auto' | 'fast' | 'deep' | 'search';

export interface MessageAttachment {
  id: string;
  name: string;
  mimeType: string;
  kind: 'image' | 'pdf' | 'text';
  previewUrl?: string;
  sizeLabel: string;
}

export interface UploadAttachmentPayload {
  name: string;
  mimeType: string;
  base64Data: string;
  kind: 'image' | 'pdf' | 'text';
  textContent?: string;
}

export interface GeneratedImageData {
  prompt: string;
  title: string;
  svg: string;
  note?: string;
}

export interface PhotoEditRecipe {
  summary: string;
  brightness: number; // e.g. 1.0
  contrast: number; // e.g. 1.0
  saturate: number; // e.g. 1.0
  hueRotate: number; // degrees
  sepia: number; // 0 to 1
  grayscale: number; // 0 to 1
  blur: number; // px
  vignette: number; // 0 to 0.8
  tintColor?: string; // hex or rgba
  tintOpacity?: number; // 0 to 0.45
  captionText?: string;
  captionPosition?: 'top' | 'bottom' | 'center';
}

export interface PhotoEditMessageData {
  sourceImageUrl: string;
  sourceName: string;
  prompt: string;
  recipe: PhotoEditRecipe;
}

export interface VideoStoryScene {
  index: number;
  caption: string;
  durationSec: number;
  motion: 'zoom-in' | 'zoom-out' | 'pan-left' | 'pan-right';
  svg: string;
}

export interface GeneratedVideoData {
  title: string;
  prompt: string;
  honestNote: string;
  narrationScript: string;
  scenes: VideoStoryScene[];
}

export interface GeneratedAppData {
  id: string;
  title: string;
  appType: string;
  prompt: string;
  html: string;
  explanation: string;
  version: number;
}

export interface ContactItem {
  id: string;
  name: string;
  phone: string;
  note?: string;
  createdAt: string;
}

export interface PhoneActionData {
  kind: 'call' | 'sms' | 'whatsapp' | 'not_found';
  contactName: string;
  phone?: string;
  draftText?: string;
  instruction?: string;
}

export interface AgentMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  modelUsed?: string;
  attachments?: MessageAttachment[];
  sources?: SourceCitation[];
  usedGoogleSearch?: boolean;
  thinkingUsed?: 'minimal' | 'low' | 'high';
  learnedMemory?: string;
  createdReminder?: string;
  securityWarning?: string;
  generatedImage?: GeneratedImageData;
  photoEdit?: PhotoEditMessageData;
  generatedVideo?: GeneratedVideoData;
  generatedApp?: GeneratedAppData;
  phoneAction?: PhoneActionData;
  retryPrompt?: string;
  isError?: boolean;
  isStreaming?: boolean;
  isVisualRequest?: boolean;
}

export interface Conversation {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messages: AgentMessage[];
}

export interface ReminderItem {
  id: string;
  title: string;
  time: string; // HH:mm 24-hour format
  daily: boolean;
  enabled: boolean;
  lastTriggeredDate?: string; // YYYY-MM-DD
  createdAt: string;
}

export type GameSubject = 'English' | 'Python' | 'Ethical Hacking' | 'Imibare' | 'Science';

export interface DynamicQuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface GameStats {
  streakDays: number;
  lastPlayedDate: string | null;
  totalCorrect: number;
  totalAnswered: number;
  quizzesCompleted: number;
  bestScorePercent: number;
  rewards: string[];
}

export type SocialPlatformId =
  | 'facebook'
  | 'instagram'
  | 'tiktok'
  | 'youtube'
  | 'whatsapp'
  | 'threads';

export interface SocialPlatform {
  id: SocialPlatformId;
  name: string;
  handle: string;
  connected: boolean;
  followers: string;
  formatHintRw: string;
  formatHintEn: string;
  accentHex: string;
}

export interface SocialPostDraft {
  id: string;
  caption: string;
  mediaUrl?: string;
  mediaType?: 'image' | 'video';
  mediaName?: string;
  platforms: SocialPlatformId[];
  status: 'draft' | 'published';
  createdAt: string;
  publishedAt?: string;
  preparedByPlatform: Partial<Record<SocialPlatformId, string>>;
}

export type GoogleToolId =
  | 'search'
  | 'gmail'
  | 'youtube'
  | 'drive'
  | 'maps'
  | 'calendar'
  | 'translate'
  | 'gemini';

export interface SecurityAuditItem {
  id: string;
  eventRw: string;
  eventEn: string;
  time: string;
  allowed: boolean;
}

export interface AdminUserRecord {
  id: string;
  name: string;
  level: number;
  lastLogin: string;
  status: 'active' | 'blocked';
  chatCount: number;
}

export interface AppFeatureToggles {
  gameEnabled: boolean;
  videoEnabled: boolean;
  imageEnabled: boolean;
  appBuilderEnabled: boolean;
}

export interface AdminDashboardSettings {
  adminPin: string; // default e.g. "2026" or user set
  welcomeMessage: string;
  globalNotice: string;
  features: AppFeatureToggles;
  users: AdminUserRecord[];
}

export interface SecuritySettings {
  password: string;
  pinEnabled: boolean;
  pinCode: string;
  twoFactorEnabled: boolean;
  encryptionEnabled: boolean;
  requireLoginOnOpen: boolean;
  askBeforeExternalShare: boolean;
  autoBackupReminder: boolean;
  lastBackupAt: string | null;
  lastDemo2FACode: string;
  auditLog: SecurityAuditItem[];
  adminDashboard?: AdminDashboardSettings;
}

export interface QuizQuestion {
  id: string;
  questionRw: string;
  questionEn: string;
  optionsRw: string[];
  optionsEn: string[];
  correctIndex: number;
  explanationRw: string;
  explanationEn: string;
}

export type TrackId =
  | 'P1-P3'
  | 'P4-P6'
  | 'S1-S3'
  | 'S4-S6'
  | 'UNI-1-3'
  | 'A'
  | 'B'
  | 'C'
  | 'D'
  | 'E'
  | 'F'
  | 'G'
  | 'H'
  | 'I';

export interface Lesson {
  id: string;
  trackId: TrackId;
  order: number;
  titleRw: string;
  titleEn: string;
  explanationRw: string;
  explanationEn: string;
  exampleRw: string;
  exampleEn: string;
  code?: string;
  codeLang?: string;
  exerciseRw: string;
  exerciseEn: string;
  reflectionQuestionRw?: string;
  reflectionQuestionEn?: string;
  mathStepsRw?: string[];
  mathStepsEn?: string[];
  interactiveGame?: 'snake' | 'tictactoe';
  quiz: QuizQuestion[];
}

export interface SubjectTrack {
  id: TrackId;
  titleRw: string;
  titleEn: string;
  subtitleRw: string;
  subtitleEn: string;
  accentHex: string;
  lessons: Lesson[];
}

export interface LessonProgress {
  completed: boolean;
  bestScore: number;
  totalQuestions: number;
  exerciseNote?: string;
  reflectionNote?: string;
  completedAt?: string;
}

export interface AppSettings {
  language: Language;
  replyLanguage: ReplyLanguageMode;
  aiName: string;
  fastMode: boolean;
  smartMode: boolean;
  googleSearchMode: GoogleSearchSetting;
  responseLength: ResponseLength;
  memoryEnabled: boolean;
  autoLearnMemory: boolean;
  userName: string;
  autoSpeakReplies: boolean;
  voiceSpeed: number;
}

export interface VideoResultItem {
  id: string;
  title: string;
  url: string;
  platform: 'YouTube' | 'TikTok' | 'Facebook' | 'Instagram' | 'Vimeo' | 'X' | 'MP4' | 'Web';
  duration: string;
  thumbnail?: string;
  channel?: string;
  savedAt?: string;
}

export type DailyPlanCategory = 'kwiga' | 'sport' | 'akazi' | 'gusenga' | 'ibindi';

export interface DailyPlanItem {
  id: string;
  title: string;
  category: DailyPlanCategory;
  time: string; // HH:mm
  points: number;
  completedDate?: string; // YYYY-MM-DD when completed
  lastAlertedDate?: string; // YYYY-MM-DD when alarm triggered
  createdAt: string;
}

export interface TranslationRecord {
  id: string;
  direction: string;
  sourceText: string;
  translatedText: string;
  createdAt: string;
}

export interface CvStructuredData {
  fullName: string;
  contactLine: string;
  targetRole: string;
  summary: string;
  education: string;
  skills: string[];
  experience: string;
}

export interface CvResultData {
  cvText: string;
  coverLetterRw: string;
  coverLetterEn: string;
  structuredCv: CvStructuredData;
}

export interface AppState {
  settings: AppSettings;
  xp: number;
  conversations: Conversation[];
  activeConversationId: string;
  memories: MemoryItem[];
  savedVideos: VideoResultItem[];
  reminders: ReminderItem[];
  dailyPlans: DailyPlanItem[];
  gameStats: GameStats;
  socialPlatforms: SocialPlatform[];
  socialPosts: SocialPostDraft[];
  security: SecuritySettings;
  schoolProgress: Record<string, LessonProgress>;
  contacts: ContactItem[];
}

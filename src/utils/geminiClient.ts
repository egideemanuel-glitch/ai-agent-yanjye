import type {
  CvResultData,
  DynamicQuizQuestion,
  GameSubject,
  GeneratedAppData,
  GeneratedImageData,
  GeneratedVideoData,
  GoogleSearchSetting,
  Language,
  MemoryCategory,
  MemoryItem,
  PhotoEditRecipe,
  ReplyLanguageMode,
  ResponseLength,
  SourceCitation,
  ThinkingMode,
  UploadAttachmentPayload,
  VideoResultItem,
} from '../types';
import { compressImageFile } from './storageManager';

export interface StreamChatRequest {
  message: string;
  history: Array<{ role: 'user' | 'assistant'; content: string }>;
  attachments: UploadAttachmentPayload[];
  aiName: string;
  language: Language;
  replyLanguage?: ReplyLanguageMode;
  responseLength?: ResponseLength;
  fastMode?: boolean;
  smartMode?: boolean;
  googleSearchMode?: GoogleSearchSetting;
  memoryEnabled: boolean;
  memories: MemoryItem[];
  schoolSummary: string;
  pastChatTitles: string[];
  visualMode?: boolean;
  useGoogleSearch: boolean;
  thinkingMode: ThinkingMode;
}

export async function streamGeminiChat(
  payload: StreamChatRequest,
  callbacks: {
    onMeta?: (meta: {
      modelUsed?: string;
      thinkingUsed: 'minimal' | 'low' | 'high';
      usedGoogleSearch: boolean;
    }) => void;
    onDelta: (chunk: string) => void;
    onSources?: (sources: SourceCitation[]) => void;
    onDone: () => void;
    onError: (message: string) => void;
    signal?: AbortSignal;
  }
): Promise<void> {
  const maxAttempts = 3; // initial try + 2 automatic retries on network errors
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    let receivedAnyDelta = false;
    try {
      const res = await fetch('/api/gemini/chat-stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...payload,
          memories: payload.memories.map((m) => ({ label: m.label, value: m.value })),
        }),
        signal: callbacks.signal,
      });

      if (!res.ok) {
        let msg = `HTTP ${res.status}`;
        try {
          const json = await res.json();
          if (json?.error) msg = json.error;
        } catch {
          // Ignore JSON parse failure
        }
        if (attempt < maxAttempts && (res.status >= 500 || res.status === 429)) {
          await new Promise((r) => setTimeout(r, 400 * attempt));
          continue;
        }
        callbacks.onError(msg);
        return;
      }

      if (!res.body) {
        callbacks.onError(
          payload.language === 'en'
            ? 'Streaming response body unavailable.'
            : 'Ntibishoboye kwakira igisubizo buhoro buhoro.'
        );
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const parts = buffer.split('\n\n');
        buffer = parts.pop() || '';

        for (const part of parts) {
          const line = part.split('\n').find((l) => l.startsWith('data:'));
          if (!line) continue;
          const jsonStr = line.slice(5).trim();
          if (!jsonStr) continue;

          try {
            const event = JSON.parse(jsonStr) as {
              type: 'meta' | 'delta' | 'sources' | 'done' | 'error';
              text?: string;
              message?: string;
              sources?: SourceCitation[];
              modelUsed?: string;
              thinkingUsed?: 'minimal' | 'low' | 'high';
              usedGoogleSearch?: boolean;
            };
            if (event.type === 'meta' && event.thinkingUsed) {
              callbacks.onMeta?.({
                modelUsed: event.modelUsed,
                thinkingUsed: event.thinkingUsed,
                usedGoogleSearch: Boolean(event.usedGoogleSearch),
              });
            } else if (event.type === 'delta' && event.text) {
              receivedAnyDelta = true;
              callbacks.onDelta(event.text);
            } else if (event.type === 'sources' && Array.isArray(event.sources)) {
              callbacks.onSources?.(event.sources);
            } else if (event.type === 'error') {
              if (!receivedAnyDelta && attempt < maxAttempts) {
                throw new Error(event.message || 'transient stream error');
              }
              callbacks.onError(event.message || 'Gemini stream error');
              return;
            } else if (event.type === 'done') {
              callbacks.onDone();
              return;
            }
          } catch (innerErr) {
            if (innerErr instanceof Error && innerErr.message === 'transient stream error') {
              throw innerErr;
            }
          }
        }
      }

      callbacks.onDone();
      return;
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        callbacks.onDone();
        return;
      }
      if (!receivedAnyDelta && attempt < maxAttempts) {
        await new Promise((r) => setTimeout(r, 400 * attempt));
        continue;
      }
      const msg = err instanceof Error ? err.message : String(err);
      callbacks.onError(
        payload.language === 'en'
          ? `Network issue after retrying: ${msg}`
          : `Habaye ikibazo cya network nyuma yo kugerageza inshuro 2: ${msg}`
      );
      return;
    }
  }
}


export async function extractMemoryFromTurn(params: {
  userMessage: string;
  assistantReply: string;
  existingValues: string[];
  language: Language;
}): Promise<{
  shouldSave: boolean;
  category?: MemoryCategory;
  label?: string;
  value?: string;
}> {
  try {
    const res = await fetch('/api/gemini/extract-memory', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    if (!res.ok) return { shouldSave: false };
    return (await res.json()) as {
      shouldSave: boolean;
      category?: MemoryCategory;
      label?: string;
      value?: string;
    };
  } catch {
    return { shouldSave: false };
  }
}

export async function transcribeAudioBlob(
  blob: Blob,
  language: Language
): Promise<string> {
  const base64 = await blobToBase64(blob);
  const res = await fetch('/api/gemini/transcribe', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      audioBase64: base64,
      mimeType: blob.type || 'audio/webm',
      language,
    }),
  });
  const data = (await res.json()) as { text?: string; error?: string };
  if (!res.ok) {
    throw new Error(data.error || `HTTP ${res.status}`);
  }
  return (data.text || '').trim();
}

export async function synthesizeSpeech(
  text: string,
  language: Language
): Promise<{ audioUrl: string; revoke: () => void }> {
  const res = await fetch('/api/gemini/tts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, language }),
  });
  const data = (await res.json()) as {
    audioBase64?: string;
    mimeType?: string;
    error?: string;
  };
  if (!res.ok || !data.audioBase64) {
    throw new Error(data.error || `HTTP ${res.status}`);
  }

  const binary = atob(data.audioBase64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: data.mimeType || 'audio/wav' });
  const audioUrl = URL.createObjectURL(blob);
  return { audioUrl, revoke: () => URL.revokeObjectURL(audioUrl) };
}

export function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(reader.error || new Error('Failed to read file'));
    reader.readAsDataURL(blob);
  });
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export async function fileToAttachmentPayload(
  file: File
): Promise<{ payload: UploadAttachmentPayload; previewUrl?: string }> {
  const mime = file.type || '';
  if (mime.startsWith('image/')) {
    try {
      const compressed = await compressImageFile(file, 960, 0.72);
      return {
        payload: {
          name: file.name,
          mimeType: compressed.mimeType,
          base64Data: compressed.base64Data,
          kind: 'image',
        },
        previewUrl: compressed.previewDataUrl,
      };
    } catch {
      const base64Data = await blobToBase64(file);
      const previewUrl = URL.createObjectURL(file);
      return {
        payload: {
          name: file.name,
          mimeType: mime,
          base64Data,
          kind: 'image',
        },
        previewUrl,
      };
    }
  }
  if (mime === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
    const base64Data = await blobToBase64(file);
    return {
      payload: {
        name: file.name,
        mimeType: 'application/pdf',
        base64Data,
        kind: 'pdf',
      },
    };
  }
  const textContent = await file.text();
  return {
    payload: {
      name: file.name,
      mimeType: mime || 'text/plain',
      base64Data: '',
      kind: 'text',
      textContent: textContent.slice(0, 24000),
    },
  };
}

export async function generateQuizQuestions(params: {
  subject: GameSubject;
  level: number;
  language: Language;
  count?: number;
}): Promise<DynamicQuizQuestion[]> {
  const res = await fetch('/api/gemini/quiz', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  const data = (await res.json()) as {
    questions?: DynamicQuizQuestion[];
    error?: string;
  };
  if (!res.ok || !Array.isArray(data.questions) || data.questions.length === 0) {
    throw new Error(
      data.error ||
        (params.language === 'en'
          ? 'Could not generate quiz questions.'
          : 'Ntibishoboye gutegura ibibazo bya quiz.')
    );
  }
  return data.questions;
}

export async function generateFreeImage(params: {
  prompt: string;
  language: Language;
}): Promise<GeneratedImageData> {
  const res = await fetch('/api/gemini/image', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  const data = (await res.json()) as {
    title?: string;
    svg?: string;
    note?: string;
    error?: string;
  };
  if (!res.ok || !data.svg) {
    throw new Error(
      data.error ||
        (params.language === 'en' ? 'Could not generate image.' : 'Ifoto ntiyashoboye gukorwa.')
    );
  }
  return {
    prompt: params.prompt,
    title: data.title || params.prompt,
    svg: data.svg,
    note: data.note,
  };
}

export async function editPhotoWithAI(params: {
  prompt: string;
  imageBase64: string;
  mimeType: string;
  language: Language;
}): Promise<PhotoEditRecipe> {
  const res = await fetch('/api/gemini/edit-image', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  const data = (await res.json()) as { recipe?: PhotoEditRecipe; error?: string };
  if (!res.ok || !data.recipe) {
    throw new Error(
      data.error ||
        (params.language === 'en' ? 'Could not edit photo.' : 'Ntibishoboye guhindura ifoto.')
    );
  }
  return data.recipe;
}

export async function generateFreeVideoStory(params: {
  prompt: string;
  language: Language;
}): Promise<GeneratedVideoData> {
  const res = await fetch('/api/gemini/storyboard', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  const data = (await res.json()) as Partial<GeneratedVideoData> & { error?: string };
  if (!res.ok || !Array.isArray(data.scenes) || data.scenes.length === 0) {
    throw new Error(
      data.error ||
        (params.language === 'en' ? 'Could not create animated video.' : 'Video ntiyashoboye gukorwa.')
    );
  }
  return {
    title: data.title || params.prompt,
    prompt: params.prompt,
    honestNote: data.honestNote || '',
    narrationScript: data.narrationScript || '',
    scenes: data.scenes,
  };
}

export async function summarizeOldChat(params: {
  title: string;
  messages: Array<{ role: string; content: string }>;
  language: Language;
}): Promise<string> {
  try {
    const res = await fetch('/api/gemini/summarize-chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    if (!res.ok) return '';
    const data = (await res.json()) as { summary?: string };
    return (data.summary || '').trim();
  } catch {
    return '';
  }
}

export async function buildInteractiveApp(params: {
  prompt: string;
  language: Language;
  previousHtml?: string;
  previousTitle?: string;
  previousVersion?: number;
}): Promise<GeneratedAppData> {
  const res = await fetch('/api/gemini/build-app', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      prompt: params.prompt,
      language: params.language,
      previousHtml: params.previousHtml || '',
      previousTitle: params.previousTitle || '',
    }),
  });
  const data = (await res.json()) as {
    title?: string;
    appType?: string;
    html?: string;
    explanation?: string;
    error?: string;
  };
  if (!res.ok || !data.html) {
    throw new Error(
      data.error ||
        (params.language === 'en'
          ? 'Could not build the app. Please try again.'
          : 'App ntiyashoboye kubakwa. Ongera ugerageze.')
    );
  }
  return {
    id: `app-${Date.now()}`,
    title: data.title || params.prompt.slice(0, 48),
    appType: data.appType || 'App',
    prompt: params.prompt,
    html: data.html,
    explanation: data.explanation || '',
    version: (params.previousVersion || 0) + 1,
  };
}

export async function searchVideosWithAI(params: {
  query: string;
  language: Language;
}): Promise<VideoResultItem[]> {
  const res = await fetch('/api/gemini/search-videos', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  const data = (await res.json()) as { videos?: VideoResultItem[]; error?: string };
  if (!res.ok) {
    throw new Error(
      data.error ||
        (params.language === 'en'
          ? 'Could not search videos right now.'
          : 'Ntibishoboye gushakisha video ubu.')
    );
  }
  return Array.isArray(data.videos) ? data.videos : [];
}

export async function explainVideoWithAI(params: {
  title: string;
  url: string;
  question: string;
  captions?: string;
  language: Language;
}): Promise<string> {
  const res = await fetch('/api/gemini/explain-video', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  const data = (await res.json()) as { answer?: string; error?: string };
  if (!res.ok) {
    throw new Error(
      data.error ||
        (params.language === 'en'
          ? 'Could not explain this video.'
          : 'Ntibishoboye gusobanura iyi video.')
    );
  }
  return (data.answer || '').trim();
}

export async function explainBookProblem(params: {
  imageBase64?: string;
  mimeType?: string;
  questionText?: string;
  subject: string;
  followUpSimpler?: boolean;
  previousExplanation?: string;
  language: Language;
}): Promise<string> {
  const res = await fetch('/api/gemini/book-tutor', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  const data = (await res.json()) as { explanation?: string; error?: string };
  if (!res.ok || !data.explanation) {
    throw new Error(
      data.error ||
        (params.language === 'en'
          ? 'Could not read or explain this problem.'
          : 'Ntibishoboye gusoma cyangwa gusobanura iki kibazo.')
    );
  }
  return data.explanation.trim();
}

export async function translateVoiceText(params: {
  text: string;
  direction: 'rw-to-en' | 'en-to-rw';
}): Promise<string> {
  const res = await fetch('/api/gemini/translate-voice', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  const data = (await res.json()) as { translatedText?: string; error?: string };
  if (!res.ok || !data.translatedText) {
    throw new Error(data.error || 'Ntibishoboye gusemura ubu.');
  }
  return data.translatedText.trim();
}

export async function generateCvAndLetters(params: {
  fullName: string;
  contact: string;
  location: string;
  education: string;
  skills: string;
  experience: string;
  targetJob: string;
  language: Language;
}): Promise<CvResultData> {
  const res = await fetch('/api/gemini/build-cv', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  const data = (await res.json()) as Partial<CvResultData> & { error?: string };
  if (!res.ok || !data.structuredCv || !data.coverLetterRw) {
    throw new Error(
      data.error ||
        (params.language === 'en'
          ? 'Could not generate CV right now.'
          : 'Ntibishoboye gukora CV ubu.')
    );
  }
  return {
    cvText: data.cvText || '',
    coverLetterRw: data.coverLetterRw || '',
    coverLetterEn: data.coverLetterEn || '',
    structuredCv: data.structuredCv,
  };
}

export async function composeSmsDraft(params: {
  recipientName: string;
  instruction: string;
  language: Language;
}): Promise<string> {
  const res = await fetch('/api/gemini/compose-sms', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  const data = (await res.json()) as { smsText?: string; error?: string };
  if (!res.ok || !data.smsText) {
    throw new Error(
      data.error ||
        (params.language === 'en'
          ? 'Could not draft SMS right now.'
          : 'Ntibishoboye kwandika SMS ubu.')
    );
  }
  return data.smsText.trim();
}

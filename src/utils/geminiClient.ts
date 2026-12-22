import { GoogleGenAI, ThinkingLevel, Type, type Content, type Part } from '@google/genai';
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
import {
  ALLOWED_AUDIO_MIMES,
  ALLOWED_IMAGE_MIMES,
  buildSystemInstruction,
  extractGroundingSources,
  extractJsonFromText,
  GEMINI_MODEL,
  getFriendlyGeminiError,
  isSafeHttpUrl,
  pickThinkingLevel,
  sanitizeSvg,
  shouldUseGoogleSearch,
  withRetries,
} from './geminiCore';

export function getClientGeminiApiKey(): string {
  const viteKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (typeof viteKey === 'string' && viteKey.trim()) {
    return viteKey.trim();
  }
  try {
    const procKey = process.env.GEMINI_API_KEY;
    if (typeof procKey === 'string' && procKey.trim()) {
      return procKey.trim();
    }
  } catch {
    // process is not defined in this runtime
  }
  return '';
}

function getClientAI(): GoogleGenAI | null {
  const apiKey = getClientGeminiApiKey();
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey });
}

function getMissingApiEndpointError(status: number, language: Language | string): string {
  const isRw = language !== 'en';
  if (status === 404) {
    return isRw
      ? 'Serivisi ya API ntiyabonetse (HTTP 404). Kuri Netlify, shyiramo VITE_GEMINI_API_KEY muri Site Environment Variables wongere ukore redeploy.'
      : 'API endpoint not found (HTTP 404). On Netlify, please set VITE_GEMINI_API_KEY in Environment Variables and redeploy.';
  }
  return `HTTP ${status}`;
}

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
  const directAi = getClientAI();
  if (directAi) {
    const userText = (payload.message || '').trim();
    const safeAttachments = Array.isArray(payload.attachments)
      ? payload.attachments.slice(0, 4)
      : [];

    if (!userText && safeAttachments.length === 0) {
      callbacks.onError(
        payload.language === 'en'
          ? 'Message cannot be empty.'
          : 'Ubutumwa ntibushobora kuba ubusa.'
      );
      return;
    }

    const effectiveSearch =
      !payload.visualMode &&
      (payload.thinkingMode === 'search' ||
        payload.googleSearchMode === 'on' ||
        (payload.googleSearchMode === 'auto' &&
          shouldUseGoogleSearch(userText, payload.thinkingMode, safeAttachments.length > 0)));

    const { thinking: chosenThinking, thinkingLevel } = pickThinkingLevel(
      userText,
      payload.thinkingMode,
      safeAttachments.length > 0,
      effectiveSearch,
      Boolean(payload.fastMode ?? true),
      Boolean(payload.smartMode ?? true)
    );

    const systemInstruction = buildSystemInstruction({
      aiName: String(payload.aiName || 'AI ya Dieudonne').slice(0, 60),
      language: payload.language,
      replyLanguage: payload.replyLanguage || payload.language,
      responseLength:
        payload.fastMode && payload.responseLength !== 'long' && payload.thinkingMode !== 'deep'
          ? 'short'
          : payload.responseLength || 'short',
      memoryEnabled: Boolean(payload.memoryEnabled),
      memories: (payload.memories || []).slice(0, 45).map((m) => ({
        label: m.label,
        value: m.value,
      })),
      schoolSummary: (payload.schoolSummary || '').slice(0, 800),
      pastChatTitles: (payload.pastChatTitles || []).slice(0, 12),
      visualMode: Boolean(payload.visualMode),
      useGoogleSearch: effectiveSearch,
    });

    const contents: Content[] = [];
    for (const h of (payload.history || []).slice(-18)) {
      if (!h || typeof h.content !== 'string' || !h.content.trim()) continue;
      contents.push({
        role: h.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: h.content.slice(0, 8000) }],
      });
    }

    const currentParts: Part[] = [];
    for (const att of safeAttachments) {
      if (!att || typeof att.name !== 'string') continue;
      if (att.kind === 'image' && att.base64Data && ALLOWED_IMAGE_MIMES.has(att.mimeType)) {
        currentParts.push({
          inlineData: { mimeType: att.mimeType, data: att.base64Data },
        });
      } else if (att.kind === 'pdf' && att.base64Data && att.mimeType === 'application/pdf') {
        currentParts.push({
          inlineData: { mimeType: 'application/pdf', data: att.base64Data },
        });
      } else if (att.kind === 'text' && typeof att.textContent === 'string') {
        currentParts.push({
          text: `[Attached file: ${att.name.slice(0, 100)}]\n\`\`\`\n${att.textContent.slice(0, 24000)}\n\`\`\``,
        });
      }
    }

    if (userText) {
      currentParts.push({ text: userText.slice(0, 12000) });
    } else if (safeAttachments.length > 0) {
      currentParts.push({
        text:
          payload.language === 'en'
            ? 'Inspect and clearly explain the attached file or image for Dieudonne.'
            : 'Soma kandi usobanurire Dieudonne neza iyi foto cyangwa file yashyizemo.',
      });
    }

    contents.push({ role: 'user', parts: currentParts });

    callbacks.onMeta?.({
      modelUsed: GEMINI_MODEL,
      thinkingUsed: chosenThinking,
      usedGoogleSearch: effectiveSearch,
    });

    const citationMap = new Map<string, SourceCitation>();
    try {
      const stream = await withRetries(
        () =>
          directAi.models.generateContentStream({
            model: GEMINI_MODEL,
            contents,
            config: {
              systemInstruction,
              thinkingConfig: { thinkingLevel },
              ...(effectiveSearch ? { tools: [{ googleSearch: {} }] } : {}),
              abortSignal: callbacks.signal,
            },
          }),
        2
      );

      for await (const chunk of stream) {
        if (callbacks.signal?.aborted) break;
        const delta = chunk.text || '';
        if (delta) {
          callbacks.onDelta(delta);
        }
        extractGroundingSources(chunk, citationMap);
      }

      if (!callbacks.signal?.aborted) {
        const sources = Array.from(citationMap.values()).slice(0, 8);
        if (sources.length > 0) {
          callbacks.onSources?.(sources);
        }
      }
      callbacks.onDone();
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        callbacks.onDone();
        return;
      }
      const info = getFriendlyGeminiError(err, payload.language, false);
      callbacks.onError(info.message);
    }
    return;
  }

  const maxAttempts = 3;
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
        let msg = getMissingApiEndpointError(res.status, payload.language);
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
  const directAi = getClientAI();
  if (directAi) {
    if (!params.userMessage.trim()) return { shouldSave: false };
    try {
      const response = await directAi.models.generateContent({
        model: GEMINI_MODEL,
        contents: `USER: ${params.userMessage.slice(0, 1000)}\nASSISTANT: ${params.assistantReply.slice(0, 1200)}\nEXISTING MEMORY:\n${params.existingValues.slice(0, 20).join('\n')}`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
          systemInstruction: `You decide if a conversation turn reveals 1 NEW, durable, helpful fact to remember about Dieudonne (name, goals, interests, learning topic, preference, or key verified takeaway from Google Search/learning).
STRICT SAFETY: NEVER save passwords, PINs, OTPs, bank/card numbers, API keys, phone secrets, or trivial greetings ("hi", "muraho", "thanks").
If nothing new and truly durable was learned (or if already covered by existing memory), return {"shouldSave": false}.
Write label and value concisely in ${params.language === 'en' ? 'English' : 'simple Kinyarwanda'}.`,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              shouldSave: { type: Type.BOOLEAN },
              category: { type: Type.STRING, enum: ['preference', 'style', 'taught'] },
              label: { type: Type.STRING },
              value: { type: Type.STRING },
            },
            required: ['shouldSave'],
          },
        },
      });
      const parsed = extractJsonFromText<{
        shouldSave?: boolean;
        category?: MemoryCategory;
        label?: string;
        value?: string;
      }>(response.text || '{}', { shouldSave: false });
      const val = (parsed.value || '').trim();
      const forbiddenSecret = /(password|pin\s*[:=]|otp|cvv|secret|apikey|api_key)/i;
      if (parsed.shouldSave && val.length >= 6 && !forbiddenSecret.test(val)) {
        return {
          shouldSave: true,
          category: parsed.category || 'taught',
          label: (parsed.label || (params.language === 'en' ? 'Learned fact' : 'Icyo nize')).slice(0, 50),
          value: val.slice(0, 240),
        };
      }
      return { shouldSave: false };
    } catch {
      return { shouldSave: false };
    }
  }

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
  const directAi = getClientAI();
  if (directAi) {
    const rawMime = (blob.type || 'audio/webm').split(';')[0].trim().toLowerCase();
    const safeMime = ALLOWED_AUDIO_MIMES.has(rawMime)
      ? rawMime === 'audio/x-wav'
        ? 'audio/wav'
        : rawMime
      : 'audio/webm';
    try {
      const response = await withRetries(() =>
        directAi.models.generateContent({
          model: GEMINI_MODEL,
          contents: [
            {
              role: 'user',
              parts: [
                { inlineData: { mimeType: safeMime, data: base64 } },
                {
                  text:
                    language === 'en'
                      ? 'Transcribe this speech accurately in its original language (Kinyarwanda or English). Return only the transcribed text.'
                      : 'Andika neza ibivugwa muri aya majwi mu rurimi rwayo (Kinyarwanda cyangwa English). Subiza inyandiko gusa.',
                },
              ],
            },
          ],
          config: { thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL } },
        })
      );
      return (response.text || '').trim();
    } catch (err) {
      throw new Error(getFriendlyGeminiError(err, language, false).message);
    }
  }

  const res = await fetch('/api/gemini/transcribe', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      audioBase64: base64,
      mimeType: blob.type || 'audio/webm',
      language,
    }),
  });
  let data: { text?: string; error?: string } = {};
  try {
    data = (await res.json()) as { text?: string; error?: string };
  } catch {
    // non-JSON response (e.g. 404)
  }
  if (!res.ok) {
    throw new Error(data.error || getMissingApiEndpointError(res.status, language));
  }
  return (data.text || '').trim();
}

export async function synthesizeSpeech(
  text: string,
  language: Language
): Promise<{ audioUrl: string; revoke: () => void }> {
  // gemini-3.5-flash-lite is text/multimodal-in only; try backend /api/gemini/tts if running on server, otherwise callers fall back to Web Speech API
  const directAi = getClientAI();
  if (directAi) {
    throw new Error(
      language === 'en'
        ? 'Direct audio generation uses browser voice synthesis.'
        : 'Ijwi rikoresha uburyo bwo gusoma bwa browser.'
    );
  }

  const res = await fetch('/api/gemini/tts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, language }),
  });
  let data: {
    audioBase64?: string;
    mimeType?: string;
    error?: string;
  } = {};
  try {
    data = (await res.json()) as typeof data;
  } catch {
    // ignore non-JSON
  }
  if (!res.ok || !data.audioBase64) {
    throw new Error(data.error || getMissingApiEndpointError(res.status, language));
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
  const directAi = getClientAI();
  if (directAi) {
    const safeLevel = Math.min(20, Math.max(1, Number(params.level) || 1));
    const safeCount = Math.min(8, Math.max(3, Number(params.count) || 5));
    const difficultyDesc =
      safeLevel >= 7
        ? 'hard / advanced'
        : safeLevel >= 4
        ? 'medium / intermediate'
        : 'beginner / foundational';
    try {
      const response = await withRetries(() =>
        directAi.models.generateContent({
          model: GEMINI_MODEL,
          contents: `Generate ${safeCount} fresh ${difficultyDesc} quiz questions about ${params.subject} for Level ${safeLevel}.`,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            systemInstruction: `You are an expert quiz teacher creating ${safeCount} accurate multiple-choice questions for Dieudonne.
Subject: ${String(params.subject).slice(0, 40)} (if Ethical Hacking, focus STRICTLY on legal defense, passwords, 2FA, phishing awareness, and authorized security).
Difficulty: ${difficultyDesc} (Player Level ${safeLevel}).
Language: ${params.language === 'en' ? 'Clear English' : 'Simple, natural Kinyarwanda (keep standard coding/tech terms in English where clearer)'}.
Each question must have exactly 4 distinct options, 1 correctIndex (0-3), and a short clear explanation.`,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING },
                  options: { type: Type.ARRAY, items: { type: Type.STRING } },
                  correctIndex: { type: Type.INTEGER },
                  explanation: { type: Type.STRING },
                },
                required: ['question', 'options', 'correctIndex', 'explanation'],
              },
            },
          },
        })
      );
      const parsed = extractJsonFromText<DynamicQuizQuestion[]>(response.text || '[]', []);
      const valid = parsed
        .filter(
          (q) =>
            typeof q.question === 'string' &&
            Array.isArray(q.options) &&
            q.options.length >= 2 &&
            typeof q.correctIndex === 'number' &&
            q.correctIndex >= 0 &&
            q.correctIndex < q.options.length
        )
        .slice(0, safeCount);
      if (valid.length === 0) {
        throw new Error(
          params.language === 'en'
            ? 'Quiz model returned no valid questions. Please try again.'
            : 'Nta bibazo bibonetse. Ongera ugerageze.'
        );
      }
      return valid;
    } catch (err) {
      throw new Error(getFriendlyGeminiError(err, params.language, false).message);
    }
  }

  const res = await fetch('/api/gemini/quiz', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  let data: { questions?: DynamicQuizQuestion[]; error?: string } = {};
  try {
    data = (await res.json()) as typeof data;
  } catch {
    // ignore non-JSON
  }
  if (!res.ok || !Array.isArray(data.questions) || data.questions.length === 0) {
    throw new Error(data.error || getMissingApiEndpointError(res.status, params.language));
  }
  return data.questions;
}

export async function generateFreeImage(params: {
  prompt: string;
  language: Language;
}): Promise<GeneratedImageData> {
  const isRw = params.language !== 'en';
  const directAi = getClientAI();
  if (directAi) {
    const cleanPrompt = String(params.prompt).trim().slice(0, 600);
    if (!cleanPrompt) {
      throw new Error(isRw ? 'Sobanura ifoto ushaka.' : 'Please describe the image.');
    }
    try {
      const response = await withRetries(() =>
        directAi.models.generateContent({
          model: GEMINI_MODEL,
          contents: `Create a beautiful detailed SVG illustration for: ${cleanPrompt}`,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            systemInstruction: `You are a master vector illustrator creating a rich, colorful, detailed, self-contained SVG artwork for Dieudonne.
Return valid JSON matching the schema with:
- "title": short crisp title (2-5 words)
- "svg": a complete valid SVG string starting with <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="800" height="500"> and ending with </svg>.
Use lush linearGradient/radialGradient backgrounds, layered shapes, shadows, highlights, clean composition, rich colors fitting the prompt (not only dark unless asked). ZERO <script>, ZERO external href/xlink:href, ZERO event handlers.`,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                svg: { type: Type.STRING },
              },
              required: ['title', 'svg'],
            },
          },
        })
      );
      const parsed = extractJsonFromText<{ title?: string; svg?: string }>(
        response.text || '{}',
        {}
      );
      const safeSvg = sanitizeSvg(parsed.svg || '');
      if (!safeSvg.startsWith('<svg') || !safeSvg.includes('</svg>')) {
        throw new Error(
          isRw
            ? 'Ifoto ntiyashoboye gukorwa neza. Ongera ugerageze.'
            : 'Could not render SVG image. Try again.'
        );
      }
      return {
        prompt: params.prompt,
        title: (parsed.title || cleanPrompt).slice(0, 60),
        svg: safeSvg,
        note: isRw
          ? 'Iyi ni ifoto y’ubuntu (vector art ya SVG ushobora kumanura nka PNG). Amafoto ya camera (photorealistic) akenera paid API key.'
          : 'Generated free as detailed vector art (downloadable as PNG or SVG). Photorealistic raster photos require a paid API key.',
      };
    } catch (err) {
      throw new Error(getFriendlyGeminiError(err, params.language, false).message);
    }
  }

  const res = await fetch('/api/gemini/image', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  let data: { title?: string; svg?: string; note?: string; error?: string } = {};
  try {
    data = (await res.json()) as typeof data;
  } catch {
    // ignore non-JSON
  }
  if (!res.ok || !data.svg) {
    throw new Error(data.error || getMissingApiEndpointError(res.status, params.language));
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
  const isRw = params.language !== 'en';
  const directAi = getClientAI();
  if (directAi) {
    if (!params.imageBase64 || !ALLOWED_IMAGE_MIMES.has(params.mimeType)) {
      throw new Error(isRw ? 'Shyiramo ifoto yo guhindura.' : 'Please attach a photo to edit.');
    }
    try {
      const response = await withRetries(() =>
        directAi.models.generateContent({
          model: GEMINI_MODEL,
          contents: [
            {
              role: 'user',
              parts: [
                { inlineData: { mimeType: params.mimeType, data: params.imageBase64 } },
                {
                  text:
                    String(params.prompt).slice(0, 500) ||
                    (isRw ? 'Uyihindure ibe nziza cyane' : 'Enhance this photo beautifully'),
                },
              ],
            },
          ],
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            systemInstruction: `You are an expert photo colorist & editor. Look at the uploaded photo and Dieudonne's edit request, and return a JSON photo edit recipe to apply directly onto the real photo on HTML Canvas.
Keep values tasteful and natural:
- brightness: 0.4 to 1.8 (1.0 normal)
- contrast: 0.5 to 1.9 (1.0 normal)
- saturate: 0.0 to 2.2 (1.0 normal)
- hueRotate: -180 to 180 (0 normal)
- sepia: 0 to 1 (0 normal)
- grayscale: 0 to 1 (0 normal)
- blur: 0 to 6 (0 sharp)
- vignette: 0 to 0.75 (0 none)
- tintColor: optional hex like "#0A2B66" or "#FFD166"
- tintOpacity: 0 to 0.4
- captionText: optional text to draw ONLY if Dieudonne asked to add text/title/watermark
- captionPosition: "top" | "bottom" | "center"
- summary: 1 short sentence in ${isRw ? 'simple Kinyarwanda' : 'simple English'} explaining the edits applied.`,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                summary: { type: Type.STRING },
                brightness: { type: Type.NUMBER },
                contrast: { type: Type.NUMBER },
                saturate: { type: Type.NUMBER },
                hueRotate: { type: Type.NUMBER },
                sepia: { type: Type.NUMBER },
                grayscale: { type: Type.NUMBER },
                blur: { type: Type.NUMBER },
                vignette: { type: Type.NUMBER },
                tintColor: { type: Type.STRING },
                tintOpacity: { type: Type.NUMBER },
                captionText: { type: Type.STRING },
                captionPosition: { type: Type.STRING, enum: ['top', 'bottom', 'center'] },
              },
              required: [
                'summary',
                'brightness',
                'contrast',
                'saturate',
                'hueRotate',
                'sepia',
                'grayscale',
                'blur',
                'vignette',
              ],
            },
          },
        })
      );
      return extractJsonFromText<PhotoEditRecipe>(response.text || '{}', {
        summary: isRw ? 'Ifoto yavuguruwe.' : 'Photo updated.',
        brightness: 1,
        contrast: 1,
        saturate: 1,
        hueRotate: 0,
        sepia: 0,
        grayscale: 0,
        blur: 0,
        vignette: 0,
      });
    } catch (err) {
      throw new Error(getFriendlyGeminiError(err, params.language, false).message);
    }
  }

  const res = await fetch('/api/gemini/edit-image', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  let data: { recipe?: PhotoEditRecipe; error?: string } = {};
  try {
    data = (await res.json()) as typeof data;
  } catch {
    // ignore non-JSON
  }
  if (!res.ok || !data.recipe) {
    throw new Error(data.error || getMissingApiEndpointError(res.status, params.language));
  }
  return data.recipe;
}

export async function generateFreeVideoStory(params: {
  prompt: string;
  language: Language;
}): Promise<GeneratedVideoData> {
  const isRw = params.language !== 'en';
  const directAi = getClientAI();
  if (directAi) {
    const cleanPrompt = String(params.prompt).trim().slice(0, 600);
    if (!cleanPrompt) {
      throw new Error(isRw ? 'Sobanura video ushaka.' : 'Please describe the video.');
    }
    try {
      const response = await withRetries(() =>
        directAi.models.generateContent({
          model: GEMINI_MODEL,
          contents: `Create a 4-scene animated storyboard video about: ${cleanPrompt}`,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            systemInstruction: `You are a creative animation director creating a 4-scene animated storyboard video for Dieudonne (FREE mode — NO Veo).
Return valid JSON matching the schema:
- "title": crisp short title
- "narrationScript": a warm, engaging 3-5 sentence voiceover script in ${isRw ? 'simple, clear Kinyarwanda' : 'simple, clear English'} that tells the story of the video.
- "scenes": EXACTLY 4 distinct scenes (ordered 1..4). Each scene has:
  - "index": 1..4
  - "caption": short subtitle in ${isRw ? 'simple Kinyarwanda' : 'simple English'} (max 12 words)
  - "durationSec": number between 3 and 4
  - "motion": one of "zoom-in", "zoom-out", "pan-left", "pan-right"
  - "svg": complete valid self-contained SVG (<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450" width="800" height="450">...</svg>) with vivid gradients, clean scene composition, characters/objects, lighting, ZERO <script>, ZERO external hrefs, ZERO event handlers. Make each scene visually distinct so the animation tells a real story!`,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                narrationScript: { type: Type.STRING },
                scenes: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      index: { type: Type.INTEGER },
                      caption: { type: Type.STRING },
                      durationSec: { type: Type.NUMBER },
                      motion: {
                        type: Type.STRING,
                        enum: ['zoom-in', 'zoom-out', 'pan-left', 'pan-right'],
                      },
                      svg: { type: Type.STRING },
                    },
                    required: ['index', 'caption', 'durationSec', 'motion', 'svg'],
                  },
                },
              },
              required: ['title', 'narrationScript', 'scenes'],
            },
          },
        })
      );

      const parsed = extractJsonFromText<{
        title?: string;
        narrationScript?: string;
        scenes?: Array<{
          index?: number;
          caption?: string;
          durationSec?: number;
          motion?: 'zoom-in' | 'zoom-out' | 'pan-left' | 'pan-right';
          svg?: string;
        }>;
      }>(response.text || '{}', {});

      const validScenes = (parsed.scenes || [])
        .map((s, i) => ({
          index: i + 1,
          caption: (s.caption || '').slice(0, 120),
          durationSec: Math.min(5, Math.max(2.5, Number(s.durationSec) || 3.2)),
          motion:
            s.motion ||
            (['zoom-in', 'pan-right', 'zoom-out', 'pan-left'][i % 4] as
              | 'zoom-in'
              | 'zoom-out'
              | 'pan-left'
              | 'pan-right'),
          svg: sanitizeSvg(s.svg || ''),
        }))
        .filter((s) => s.svg.startsWith('<svg') && s.svg.includes('</svg>'))
        .slice(0, 6);

      if (validScenes.length === 0) {
        throw new Error(
          isRw
            ? 'Video ntiyashoboye gukorwa neza. Ongera ugerageze.'
            : 'Could not generate storyboard scenes.'
        );
      }

      return {
        title: (parsed.title || cleanPrompt).slice(0, 70),
        prompt: cleanPrompt,
        narrationScript: (parsed.narrationScript || '').slice(0, 1200),
        honestNote: isRw
          ? 'Video nyayo ya AI (Veo) ikenera API key yishyurwa. Kugira ngo bikore ku buntu, nagukoreye animation nziza y’amashusho ahuye, ifite ijwi mu Kinyarwanda na bouton ya Download (.webm).'
          : 'Photorealistic AI video (Veo) requires a paid API key. To keep it completely free, I built this smooth animated multi-scene video with voice narration and .webm download.',
        scenes: validScenes,
      };
    } catch (err) {
      throw new Error(getFriendlyGeminiError(err, params.language, false).message);
    }
  }

  const res = await fetch('/api/gemini/storyboard', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  let data: Partial<GeneratedVideoData> & { error?: string } = {};
  try {
    data = (await res.json()) as typeof data;
  } catch {
    // ignore non-JSON
  }
  if (!res.ok || !Array.isArray(data.scenes) || data.scenes.length === 0) {
    throw new Error(data.error || getMissingApiEndpointError(res.status, params.language));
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
  const isRw = params.language !== 'en';
  const directAi = getClientAI();
  if (directAi) {
    const transcript = (Array.isArray(params.messages) ? params.messages : [])
      .slice(-12)
      .map(
        (m) =>
          `${m.role === 'user' ? 'Dieudonne' : 'AI'}: ${String(m.content || '').slice(0, 350)}`
      )
      .join('\n');
    if (!transcript.trim()) return '';
    try {
      const response = await withRetries(() =>
        directAi.models.generateContent({
          model: GEMINI_MODEL,
          contents: `CHAT TITLE: ${String(params.title).slice(0, 80)}\n${transcript}`,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
            systemInstruction: `Summarize this old chat for Dieudonne's Memory in 1 concise sentence (max 160 chars) in ${isRw ? 'simple Kinyarwanda' : 'simple English'}.
STRICT SAFETY: NEVER include passwords, PINs, OTPs, bank/card numbers, API keys, or secrets.`,
          },
        })
      );
      const raw = (response.text || '').trim().slice(0, 200);
      const forbidden = /(password|pin\s*[:=]|otp|cvv|secret|api[_ -]?key)/i;
      return forbidden.test(raw) ? '' : raw;
    } catch {
      return '';
    }
  }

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
  const isRw = params.language !== 'en';
  const directAi = getClientAI();
  if (directAi) {
    const cleanPrompt = String(params.prompt || '').trim();
    if (!cleanPrompt) {
      throw new Error(
        isRw
          ? 'Andika icyo ushaka ko app ikora (urugero: calculator, quiz, todo, shop, game).'
          : 'Describe the app you want to build (e.g. calculator, quiz, todo, shop, game).'
      );
    }
    const isEdit = Boolean(params.previousHtml && params.previousHtml.trim().length > 40);
    const systemInstruction = `You are the App Builder inside "AI Agent Dieudonne w'i Rwamagana", created by Dieudonne.
Return STRICT JSON ONLY (no markdown fences around the JSON) matching this exact schema:
{
  "title": "Short clean app title",
  "appType": "Calculator | Quiz | To-Do | Shop | Game | English | Website | App",
  "html": "<!DOCTYPE html>...complete single-file app with inline <style> and inline <script>...",
  "explanation": "Step-by-step simple ${isRw ? 'Kinyarwanda' : 'English'} explanation (numbered steps 1, 2, 3, 4) of how the app works."
}
RULES FOR "html":
- MUST be a COMPLETE, immediately working single-file HTML5 document with inline CSS and inline JavaScript.
- ZERO external CDN links, ZERO external images, ZERO fetch() calls, ZERO localStorage dependency crashes (wrap any storage access in try/catch), ZERO alert()/confirm()/prompt().
- Beautiful modern dark-blue & black UI (#030712 background, #0b162c cards, #3b82f6 blue buttons, crisp white text) designed mobile-first so it works cleanly on small phone screens with large touch buttons!
- All UI labels should match ${isRw ? 'simple Kinyarwanda (or English if Dieudonne asked for an English learning app)' : 'clear English'}.
- Make EVERY button, counter, game loop, score, filter, cart, or input ACTUALLY WORK with real JavaScript logic!`;

    const userInput = isEdit
      ? `CURRENT APP TITLE: ${String(params.previousTitle || '').slice(0, 80)}
UPDATE REQUEST FROM DIEUDONNE: ${cleanPrompt.slice(0, 1000)}

CURRENT HTML CODE TO MODIFY (keep what already works and add/change what Dieudonne asked for):
${(params.previousHtml || '').slice(0, 28000)}`
      : `BUILD THIS COMPLETE WORKING APP FOR DIEUDONNE: ${cleanPrompt.slice(0, 1200)}`;

    try {
      const response = await withRetries(() =>
        directAi.models.generateContent({
          model: GEMINI_MODEL,
          contents: userInput,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            systemInstruction,
            responseMimeType: 'application/json',
          },
        })
      );

      const parsed = extractJsonFromText<{
        title?: string;
        appType?: string;
        html?: string;
        explanation?: string;
      }>(response.text || '{}', {});

      let html = String(parsed.html || '').trim();
      const htmlFence = html.match(/^```(?:html)?\s*([\s\S]*?)```$/i);
      if (htmlFence) html = htmlFence[1].trim();

      if (!html || !/<(html|body|div|script|style)/i.test(html)) {
        throw new Error(
          isRw
            ? 'Code ya app ntiyabashije gukorwa neza. Ongera ugerageze.'
            : 'Generated app HTML was incomplete. Please try again.'
        );
      }

      return {
        id: `app-${Date.now()}`,
        title: String(parsed.title || params.previousTitle || cleanPrompt).slice(0, 80),
        appType: String(parsed.appType || 'App').slice(0, 32),
        prompt: params.prompt,
        html: html.slice(0, 48000),
        explanation: String(parsed.explanation || '').slice(0, 2500),
        version: (params.previousVersion || 0) + 1,
      };
    } catch (err) {
      throw new Error(getFriendlyGeminiError(err, params.language, false).message);
    }
  }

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
  let data: {
    title?: string;
    appType?: string;
    html?: string;
    explanation?: string;
    error?: string;
  } = {};
  try {
    data = (await res.json()) as typeof data;
  } catch {
    // ignore non-JSON
  }
  if (!res.ok || !data.html) {
    throw new Error(data.error || getMissingApiEndpointError(res.status, params.language));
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
  const isRw = params.language !== 'en';
  const directAi = getClientAI();
  if (directAi) {
    const cleanQuery = String(params.query || '').trim();
    if (!cleanQuery) {
      throw new Error(isRw ? 'Andika izina rya video ushaka.' : 'Enter a video search query.');
    }
    const blockedCheck = /(netflix|primevideo|disneyplus|hulu|hbomax|showmax|apple\.com\/tv)/i;
    try {
      const response = await withRetries(() =>
        directAi.models.generateContent({
          model: GEMINI_MODEL,
          contents: `Find 5 public YouTube/Vimeo videos for: ${cleanQuery.slice(0, 140)}`,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            tools: [{ googleSearch: {} }],
            systemInstruction: `Use Google Search to find up to 5 real, public YouTube or Vimeo videos matching Dieudonne's query.
STRICT RULES:
- ONLY return real URLs found via Google Search. NEVER invent or guess video IDs or URLs.
- NEVER return Netflix, Prime Video, Disney+, Hulu, HBO/Max, or paid/DRM streaming links.
- Return STRICT JSON ONLY (no markdown fences):
{
  "videos": [
    {
      "title": "Exact video title",
      "url": "https://www.youtube.com/watch?v=...",
      "channel": "Channel name",
      "duration": "e.g. 12:34 or ''"
    }
  ]
}`,
          },
        })
      );

      const citationMap = new Map<string, SourceCitation>();
      extractGroundingSources(response, citationMap);

      const parsed = extractJsonFromText<{
        videos?: Array<{
          title?: string;
          url?: string;
          channel?: string;
          duration?: string;
        }>;
      }>(response.text || '{}', {});

      const candidateList = Array.isArray(parsed.videos) ? [...parsed.videos] : [];
      for (const c of citationMap.values()) {
        if (candidateList.length >= 8) break;
        if (/youtube\.com|youtu\.be|vimeo\.com/i.test(c.url)) {
          if (!candidateList.some((v) => v.url === c.url)) {
            candidateList.push({
              title: c.title || cleanQuery,
              url: c.url,
              channel: '',
              duration: '',
            });
          }
        }
      }

      const seen = new Set<string>();
      return candidateList
        .filter((item) => {
          const url = String(item.url || '').trim();
          if (!url || !isSafeHttpUrl(url) || blockedCheck.test(url) || seen.has(url)) {
            return false;
          }
          seen.add(url);
          return true;
        })
        .slice(0, 5)
        .map((item, idx) => {
          const url = String(item.url || '').trim();
          let platform: VideoResultItem['platform'] = 'Web';
          let thumbnail = '';
          const ytMatch = url.match(
            /(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{6,15})/
          );
          if (ytMatch) {
            platform = 'YouTube';
            thumbnail = `https://i.ytimg.com/vi/${ytMatch[1]}/hqdefault.jpg`;
          } else if (url.includes('vimeo.com')) {
            platform = 'Vimeo';
          } else if (url.includes('tiktok.com')) {
            platform = 'TikTok';
          } else if (url.includes('facebook.com') || url.includes('fb.watch')) {
            platform = 'Facebook';
          } else if (url.includes('instagram.com')) {
            platform = 'Instagram';
          }
          return {
            id: `vid-${Date.now()}-${idx}`,
            title: String(item.title || cleanQuery).slice(0, 120),
            url,
            platform,
            duration: String(item.duration || (isRw ? 'Reba muri player' : 'Watch')).slice(0, 24),
            channel: String(item.channel || platform).slice(0, 60),
            thumbnail: thumbnail || undefined,
          };
        });
    } catch (err) {
      throw new Error(getFriendlyGeminiError(err, params.language, false).message);
    }
  }

  const res = await fetch('/api/gemini/search-videos', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  let data: { videos?: VideoResultItem[]; error?: string } = {};
  try {
    data = (await res.json()) as typeof data;
  } catch {
    // ignore non-JSON
  }
  if (!res.ok) {
    throw new Error(data.error || getMissingApiEndpointError(res.status, params.language));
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
  const isRw = params.language !== 'en';
  const directAi = getClientAI();
  if (directAi) {
    const hasCaptions = Boolean(params.captions && params.captions.trim().length > 10);
    try {
      const response = await withRetries(() =>
        directAi.models.generateContent({
          model: GEMINI_MODEL,
          contents: `VIDEO TITLE: ${String(params.title || 'Unknown').slice(0, 140)}
VIDEO URL: ${String(params.url || '').slice(0, 300)}
QUESTION FROM DIEUDONNE: ${String(params.question || (isRw ? 'Iyi video ivuga iki?' : 'What is this video about?')).slice(0, 400)}
${hasCaptions ? `\nCAPTIONS / TRANSCRIPT TO TRANSLATE & SUMMARIZE:\n${String(params.captions).slice(0, 8000)}` : ''}`,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            systemInstruction: `You are "AI Agent Dieudonne w'i Rwamagana", helping Dieudonne understand a video.
Answer clearly in ${isRw ? 'simple, friendly Kinyarwanda' : 'simple, clear English'} using your own intelligence and any details/captions Dieudonne provided.
- Start with the main answer immediately.
- Give a crisp **Summary** (2–4 short bullets).
- If captions/transcript text is provided, translate and explain the key points into simple Kinyarwanda!
- HONESTY: If the exact video transcript is not provided and you aren't sure of every detail, explain what the title/topic clearly covers and invite Dieudonne to paste captions or describe a moment — NEVER fabricate details.`,
          },
        })
      );
      return (response.text || '').trim();
    } catch (err) {
      throw new Error(getFriendlyGeminiError(err, params.language, false).message);
    }
  }

  const res = await fetch('/api/gemini/explain-video', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  let data: { answer?: string; error?: string } = {};
  try {
    data = (await res.json()) as typeof data;
  } catch {
    // ignore non-JSON
  }
  if (!res.ok) {
    throw new Error(data.error || getMissingApiEndpointError(res.status, params.language));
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
  const isRw = params.language !== 'en';
  const directAi = getClientAI();
  if (directAi) {
    const hasImage = Boolean(
      params.imageBase64 && params.mimeType && ALLOWED_IMAGE_MIMES.has(params.mimeType)
    );
    const cleanQuestion = String(params.questionText || '').trim();
    if (!hasImage && !cleanQuestion) {
      throw new Error(
        isRw
          ? 'Fotora ikibazo cyo mu gitabo cyangwa ucyandike hasi.'
          : 'Please attach a book photo or type the problem.'
      );
    }

    const parts: Part[] = [];
    if (hasImage && params.imageBase64 && params.mimeType) {
      parts.push({ inlineData: { mimeType: params.mimeType, data: params.imageBase64 } });
    }
    parts.push({
      text: params.followUpSimpler
        ? `Dieudonne did NOT understand the previous explanation. Re-explain the SAME ${params.subject} problem in a MUCH SIMPLER way with a concrete Rwandan everyday example (RWF, Kigali/Rwamagana, mangoes/books), step by step, without skipping tiny steps.
Previous explanation: ${String(params.previousExplanation || '').slice(0, 1200)}
Problem note: ${cleanQuestion.slice(0, 600)}`
        : `Subject: ${String(params.subject).slice(0, 32)}.
${cleanQuestion ? `Extra note from Dieudonne: ${cleanQuestion.slice(0, 600)}` : 'Read the problem in this book photo carefully (OCR).'}`,
    });

    try {
      const response = await withRetries(() =>
        directAi.models.generateContent({
          model: GEMINI_MODEL,
          contents: [{ role: 'user', parts }],
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            systemInstruction: `You are a patient, warm, brilliant teacher helping Dieudonne solve a ${params.subject} problem from his school book.
STRICT TEACHING RULES:
- Language: ${isRw ? 'Simple, clear Kinyarwanda (keep math symbols and standard science/English terms clear).' : 'Simple, clear English.'}
- STEP 1: Write out the exact problem you read from the photo (so Dieudonne confirms you read it right).
- STEP 2: DO NOT just dump the final answer first! Teach the reasoning **intambwe ku yindi (Step 1, Step 2, Step 3...)** explaining *WHY* each step works.
- STEP 3: Only after walking through every step, clearly state the final answer to check his work, plus 1 tiny tip to remember for exams.
- STEP 4: End with a warm check-in question: ${isRw ? '"**Dieudonne, wumvise neza iyi ntambwe?**"' : '"**Dieudonne, did you understand every step?**"'}.`,
          },
        })
      );
      return (response.text || '').trim();
    } catch (err) {
      throw new Error(getFriendlyGeminiError(err, params.language, false).message);
    }
  }

  const res = await fetch('/api/gemini/book-tutor', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  let data: { explanation?: string; error?: string } = {};
  try {
    data = (await res.json()) as typeof data;
  } catch {
    // ignore non-JSON
  }
  if (!res.ok || !data.explanation) {
    throw new Error(data.error || getMissingApiEndpointError(res.status, params.language));
  }
  return data.explanation.trim();
}

export async function translateVoiceText(params: {
  text: string;
  direction: 'rw-to-en' | 'en-to-rw';
}): Promise<string> {
  const directAi = getClientAI();
  if (directAi) {
    const clean = String(params.text || '').trim();
    if (!clean) throw new Error('Andika cyangwa uvuge ijambo ryo gusemura.');
    const targetLang =
      params.direction === 'en-to-rw' ? 'natural, clear Kinyarwanda' : 'natural, clear English';
    const sourceLang = params.direction === 'en-to-rw' ? 'English' : 'Kinyarwanda';
    try {
      const response = await withRetries(() =>
        directAi.models.generateContent({
          model: GEMINI_MODEL,
          contents: clean.slice(0, 2000),
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
            systemInstruction: `You are an accurate, natural voice translator translating from ${sourceLang} into ${targetLang}.
Return ONLY the exact translated text — no quotes, no prefixes, no extra commentary.`,
          },
        })
      );
      return (response.text || '').trim();
    } catch (err) {
      throw new Error(
        getFriendlyGeminiError(err, params.direction === 'en-to-rw' ? 'rw' : 'en', false).message
      );
    }
  }

  const res = await fetch('/api/gemini/translate-voice', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  let data: { translatedText?: string; error?: string } = {};
  try {
    data = (await res.json()) as typeof data;
  } catch {
    // ignore non-JSON
  }
  if (!res.ok || !data.translatedText) {
    throw new Error(
      data.error ||
        getMissingApiEndpointError(res.status, params.direction === 'en-to-rw' ? 'rw' : 'en')
    );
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
  const isRw = params.language !== 'en';
  const directAi = getClientAI();
  if (directAi) {
    if (!String(params.targetJob || '').trim() && !String(params.skills || '').trim()) {
      throw new Error(
        isRw ? 'Andika ubumenyi n’akazi ushaka.' : 'Please enter your skills and target job.'
      );
    }
    try {
      const response = await withRetries(() =>
        directAi.models.generateContent({
          model: GEMINI_MODEL,
          contents: `Full Name: ${String(params.fullName || 'Dieudonne').slice(0, 100)}
Location: ${String(params.location || 'Rwamagana, Rwanda').slice(0, 100)}
Contact (Phone/Email): ${String(params.contact || '').slice(0, 140)}
School / Education: ${String(params.education || '').slice(0, 400)}
Skills: ${String(params.skills || '').slice(0, 500)}
Experience / Projects: ${String(params.experience || 'None yet — motivated learner & builder').slice(0, 600)}
Target Job: ${String(params.targetJob || '').slice(0, 160)}`,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            systemInstruction: `You are a professional career coach writing a crisp, honest, job-ready CV and bilingual cover letters (Kinyarwanda AND English) for Dieudonne.
STRICT RULES:
- Use ONLY facts supplied by the user. NEVER invent fake employers, degrees, emails, or phone numbers (leave a clean placeholder like "[Email / Phone]" if missing).
- Return STRICT JSON matching the schema.
- "skills" must be a clean array of concise skill strings (3 to 10 items).
- "coverLetterRw": a polite, confident formal job application letter in Kinyarwanda (dated cleanly, addressed to Umuyobozi Ushinzwe Abakozi / Hiring Manager, signed with fullName).
- "coverLetterEn": a polite, confident formal cover letter in clear English matching the same facts.
- "cvText": a crisp plain-text copyable version of the complete CV.`,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                cvText: { type: Type.STRING },
                coverLetterRw: { type: Type.STRING },
                coverLetterEn: { type: Type.STRING },
                structuredCv: {
                  type: Type.OBJECT,
                  properties: {
                    fullName: { type: Type.STRING },
                    contactLine: { type: Type.STRING },
                    targetRole: { type: Type.STRING },
                    summary: { type: Type.STRING },
                    education: { type: Type.STRING },
                    skills: { type: Type.ARRAY, items: { type: Type.STRING } },
                    experience: { type: Type.STRING },
                  },
                  required: [
                    'fullName',
                    'contactLine',
                    'targetRole',
                    'summary',
                    'education',
                    'skills',
                    'experience',
                  ],
                },
              },
              required: ['cvText', 'coverLetterRw', 'coverLetterEn', 'structuredCv'],
            },
          },
        })
      );

      const parsed = extractJsonFromText<Partial<CvResultData>>(response.text || '{}', {});
      if (!parsed.structuredCv || !parsed.coverLetterRw) {
        throw new Error(isRw ? 'CV ntiyabashije gukorwa neza.' : 'Could not build CV.');
      }
      return {
        cvText: parsed.cvText || '',
        coverLetterRw: parsed.coverLetterRw || '',
        coverLetterEn: parsed.coverLetterEn || '',
        structuredCv: parsed.structuredCv,
      };
    } catch (err) {
      throw new Error(getFriendlyGeminiError(err, params.language, false).message);
    }
  }

  const res = await fetch('/api/gemini/build-cv', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  let data: Partial<CvResultData> & { error?: string } = {};
  try {
    data = (await res.json()) as typeof data;
  } catch {
    // ignore non-JSON
  }
  if (!res.ok || !data.structuredCv || !data.coverLetterRw) {
    throw new Error(data.error || getMissingApiEndpointError(res.status, params.language));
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
  const isRw = params.language !== 'en';
  const directAi = getClientAI();
  if (directAi) {
    const cleanInstruction = String(params.instruction || '').trim().slice(0, 600);
    const cleanName = String(params.recipientName || '').trim().slice(0, 60);
    if (!cleanInstruction) {
      throw new Error(
        isRw ? 'Andika icyo ushaka kuvuga muri SMS.' : 'Please describe what the SMS should say.'
      );
    }
    try {
      const response = await withRetries(() =>
        directAi.models.generateContent({
          model: GEMINI_MODEL,
          contents: cleanName
            ? `Uwakohererezwa: ${cleanName}\nIcyo ubutumwa buvuga: ${cleanInstruction}`
            : cleanInstruction,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
            systemInstruction: isRw
              ? `Uri umufasha wa Dieudonne wandika SMS ngufi, nziza, zifite ikinyabupfura mu Kinyarwanda cyiza.
Tanga GUSA inyandiko ya SMS (itagira umutwe cyangwa ibisobanuro byinshi), itarengeje amagambo 45, yiteguye koherezwa kuri telefoni.`
              : `You help Dieudonne write short, polite, clear SMS messages in natural Kinyarwanda or English (match the prompt language).
Return ONLY the SMS body text ready to send, under 45 words.`,
          },
        })
      );
      return (response.text || '').trim();
    } catch (err) {
      throw new Error(getFriendlyGeminiError(err, params.language, false).message);
    }
  }

  const res = await fetch('/api/gemini/compose-sms', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  let data: { smsText?: string; error?: string } = {};
  try {
    data = (await res.json()) as typeof data;
  } catch {
    // ignore non-JSON
  }
  if (!res.ok || !data.smsText) {
    throw new Error(data.error || getMissingApiEndpointError(res.status, params.language));
  }
  return data.smsText.trim();
}

export async function investigateWithAI(params: {
  query: string;
  language: Language;
}): Promise<{ dossierText: string; sources: SourceCitation[] }> {
  const isRw = params.language !== 'en';
  const cleanQuery = String(params.query || '').trim().slice(0, 1000);
  if (!cleanQuery) {
    throw new Error(
      isRw ? 'Nta ngingo y’iperereza watanze.' : 'Investigation query cannot be empty.'
    );
  }

  const directAi = getClientAI();
  if (directAi) {
    try {
      const systemInstruction = `You are "AI Agent Dieudonne w'i Rwamagana" acting as a CIA-grade verified intelligence investigator.
Your task is to produce an exhaustive, professional intelligence dossier (Dosiye y'Iperereza) in Kinyarwanda for Dieudonne based on deep Google Search grounding.
Strict Rules:
1. Public information and verifiable sources only. No stalking, no tracking real-time locations, no passwords, no private phone numbers, no private home addresses.
2. If reliable information cannot be found, state clearly and honestly: "Ntabwo nabonye ibimenyetso bihagije kuri iyi ngingo."
3. Structure the dossier cleanly in Markdown with these exact sections:
   - **DOSIYE Y'IPEREREZA / INTELLIGENCE DOSSIER**
   - **1. Incamake Ngufi (Executive Summary)**
   - **2. Amakuru y'Ingenzi (5 Ws): Nde, Iki, Ryari, Hehe, Kuki**
   - **3. Timeline (Uko ibintu byakurikiranye)**
   - **4. Ibimenyetso & Genzura (Confirmed, Unconfirmed, Fake News Check / Ibinyoma)**
   - **5. Imbuga Ngereranya & Sources (Agreeing vs Contradicting sources with links)**
   - **6. Ijanisha ry'Ukuri (Truth Percentage Score, e.g. 85% Ukuri, and brief explanation)**
   - **7. Umwanzuro wa Nyuma n'Ibyo Kwitondera (Final Conclusion & Precautions)**`;

      const citationMap = new Map<string, SourceCitation>();
      const response = await withRetries(() =>
        directAi.models.generateContent({
          model: GEMINI_MODEL,
          contents: `Kora iperereza ryimbitse kuri iyi ngingo: "${cleanQuery}". Kurikiza amabwiriza ya CIA Intelligence Dossier mu Kinyarwanda cyiza kandi gisobanutse.`,
          config: {
            systemInstruction,
            thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH },
            tools: [{ googleSearch: {} }],
          },
        })
      );

      extractGroundingSources(response, citationMap);

      return {
        dossierText:
          response.text ||
          (isRw ? 'Nta dosiye yabashije kuboneka.' : 'No dossier generated.'),
        sources: Array.from(citationMap.values()).slice(0, 10),
      };
    } catch (err) {
      throw new Error(getFriendlyGeminiError(err, params.language, false).message);
    }
  }

  const res = await fetch('/api/gemini/investigate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: cleanQuery, language: params.language }),
  });
  let data: { dossierText?: string; sources?: SourceCitation[]; error?: string } = {};
  try {
    data = (await res.json()) as typeof data;
  } catch {
    // ignore non-JSON
  }
  if (!res.ok || !data.dossierText) {
    throw new Error(data.error || getMissingApiEndpointError(res.status, params.language));
  }
  return {
    dossierText: data.dossierText,
    sources: Array.isArray(data.sources) ? data.sources : [],
  };
}

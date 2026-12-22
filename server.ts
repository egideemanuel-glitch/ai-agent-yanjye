import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type, type Content, type Part } from '@google/genai';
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
} from './src/utils/geminiCore';
import type { SourceCitation } from './src/types';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

function getServerGeminiKey(): string {
  return (process.env.VITE_GEMINI_API_KEY || process.env.GEMINI_API_KEY || '').trim();
}

function createServerAI(): GoogleGenAI {
  return new GoogleGenAI({
    apiKey: getServerGeminiKey(),
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

const MAX_ATTACHMENTS = 4;

interface ClientAttachment {
  name: string;
  mimeType: string;
  base64Data: string;
  kind: 'image' | 'pdf' | 'text';
  textContent?: string;
}

interface ClientHistoryMessage {
  role: 'user' | 'assistant';
  content: string;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '16mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      model: GEMINI_MODEL,
      hasApiKey: Boolean(getServerGeminiKey()),
    });
  });

  // Streaming Chat + Google Search Grounding + Adaptive Thinking + Vision/PDF Reading (SSE)
  app.post('/api/gemini/chat-stream', async (req, res) => {
    const {
      message,
      history = [],
      attachments = [],
      aiName = 'AI ya Dieudonne',
      language = 'rw',
      replyLanguage = 'rw',
      responseLength = 'short',
      fastMode = true,
      smartMode = true,
      googleSearchMode = 'off',
      memoryEnabled = true,
      memories = [],
      schoolSummary = '',
      pastChatTitles = [],
      visualMode = false,
      thinkingMode = 'auto',
    } = (req.body || {}) as {
      message?: string;
      history?: ClientHistoryMessage[];
      attachments?: ClientAttachment[];
      aiName?: string;
      language?: string;
      replyLanguage?: 'rw' | 'en' | 'both';
      responseLength?: 'short' | 'medium' | 'long';
      fastMode?: boolean;
      smartMode?: boolean;
      googleSearchMode?: 'auto' | 'on' | 'off';
      memoryEnabled?: boolean;
      memories?: Array<{ label: string; value: string }>;
      schoolSummary?: string;
      pastChatTitles?: string[];
      visualMode?: boolean;
      useGoogleSearch?: boolean;
      thinkingMode?: 'auto' | 'fast' | 'deep' | 'search';
    };

    const userText = typeof message === 'string' ? message.trim() : '';
    const safeAttachments = Array.isArray(attachments)
      ? attachments.slice(0, MAX_ATTACHMENTS)
      : [];

    if (!userText && safeAttachments.length === 0) {
      res.status(400).json({
        error: language === 'en' ? 'Message cannot be empty.' : 'Ubutumwa ntibushobora kuba ubusa.',
      });
      return;
    }

    if (!getServerGeminiKey()) {
      const info = getFriendlyGeminiError(new Error('missing api key'), language, true);
      res.status(info.status).json({ error: info.message });
      return;
    }

    const ai = createServerAI();
    const effectiveSearch =
      !visualMode &&
      (thinkingMode === 'search' ||
        googleSearchMode === 'on' ||
        (googleSearchMode === 'auto' &&
          shouldUseGoogleSearch(userText, thinkingMode, safeAttachments.length > 0)));

    const { thinking: chosenThinking, thinkingLevel } = pickThinkingLevel(
      userText,
      thinkingMode,
      safeAttachments.length > 0,
      effectiveSearch,
      Boolean(fastMode),
      Boolean(smartMode)
    );

    const systemInstruction = buildSystemInstruction({
      aiName: String(aiName).slice(0, 60),
      language,
      replyLanguage,
      responseLength:
        fastMode && responseLength !== 'long' && thinkingMode !== 'deep' ? 'short' : responseLength,
      memoryEnabled: Boolean(memoryEnabled),
      memories: Array.isArray(memories) ? memories.slice(0, 45) : [],
      schoolSummary: typeof schoolSummary === 'string' ? schoolSummary.slice(0, 800) : '',
      pastChatTitles: Array.isArray(pastChatTitles) ? pastChatTitles.slice(0, 12) : [],
      visualMode: Boolean(visualMode),
      useGoogleSearch: effectiveSearch,
    });

    const safeHistory = Array.isArray(history) ? history.slice(-18) : [];
    const contents: Content[] = [];

    for (const h of safeHistory) {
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
          language === 'en'
            ? 'Inspect and clearly explain the attached file or image for Dieudonne.'
            : 'Soma kandi usobanurire Dieudonne neza iyi foto cyangwa file yashyizemo.',
      });
    }

    contents.push({ role: 'user', parts: currentParts });

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders();

    let clientClosed = false;
    res.on('close', () => {
      if (!res.writableEnded) {
        clientClosed = true;
      }
    });

    res.write(
      `data: ${JSON.stringify({
        type: 'meta',
        modelUsed: GEMINI_MODEL,
        thinkingUsed: chosenThinking,
        usedGoogleSearch: effectiveSearch,
      })}\n\n`
    );

    const citationMap = new Map<string, SourceCitation>();

    try {
      const stream = await withRetries(
        () =>
          ai.models.generateContentStream({
            model: GEMINI_MODEL,
            contents,
            config: {
              systemInstruction,
              thinkingConfig: { thinkingLevel },
              ...(effectiveSearch ? { tools: [{ googleSearch: {} }] } : {}),
            },
          }),
        2
      );

      for await (const chunk of stream) {
        if (clientClosed) break;
        const deltaText = chunk.text || '';
        if (deltaText) {
          res.write(`data: ${JSON.stringify({ type: 'delta', text: deltaText })}\n\n`);
        }
        extractGroundingSources(chunk, citationMap);
      }

      if (!clientClosed) {
        const sources = Array.from(citationMap.values()).slice(0, 8);
        if (sources.length > 0) {
          res.write(`data: ${JSON.stringify({ type: 'sources', sources })}\n\n`);
        }
        res.write(`data: ${JSON.stringify({ type: 'done' })}\n\n`);
        res.end();
      }
    } catch (err) {
      const info = getFriendlyGeminiError(err, language, false);
      if (!clientClosed) {
        res.write(`data: ${JSON.stringify({ type: 'error', message: info.message })}\n\n`);
        res.end();
      }
    }
  });

  // Auto-learn durable non-sensitive memory facts from a turn
  app.post('/api/gemini/extract-memory', async (req, res) => {
    const {
      userMessage = '',
      assistantReply = '',
      existingValues = [],
      language = 'rw',
    } = (req.body || {}) as {
      userMessage?: string;
      assistantReply?: string;
      existingValues?: string[];
      language?: string;
    };

    if (!getServerGeminiKey() || !userMessage.trim()) {
      res.json({ shouldSave: false });
      return;
    }

    try {
      const ai = createServerAI();
      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: `USER: ${userMessage.slice(0, 1000)}\nASSISTANT: ${assistantReply.slice(0, 1200)}\nEXISTING MEMORY:\n${existingValues.slice(0, 20).join('\n')}`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
          systemInstruction: `You decide if a conversation turn reveals 1 NEW, durable, helpful fact to remember about Dieudonne (name, goals, interests, learning topic, preference, or key verified takeaway from Google Search/learning).
STRICT SAFETY: NEVER save passwords, PINs, OTPs, bank/card numbers, API keys, phone secrets, or trivial greetings ("hi", "muraho", "thanks").
If nothing new and truly durable was learned (or if already covered by existing memory), return {"shouldSave": false}.
Write label and value concisely in ${language === 'en' ? 'English' : 'simple Kinyarwanda'}.`,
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
        category?: 'preference' | 'style' | 'taught';
        label?: string;
        value?: string;
      }>(response.text || '{}', { shouldSave: false });

      const val = (parsed.value || '').trim();
      const forbiddenSecret = /(password|pin\s*[:=]|otp|cvv|secret|apikey|api_key)/i;
      if (parsed.shouldSave && val.length >= 6 && !forbiddenSecret.test(val)) {
        res.json({
          shouldSave: true,
          category: parsed.category || 'taught',
          label: (parsed.label || (language === 'en' ? 'Learned fact' : 'Icyo nize')).slice(0, 50),
          value: val.slice(0, 240),
        });
      } else {
        res.json({ shouldSave: false });
      }
    } catch {
      res.json({ shouldSave: false });
    }
  });

  // Fast chat summarizer for archiving older conversations into concise Memory
  app.post('/api/gemini/summarize-chat', async (req, res) => {
    const {
      title = '',
      messages = [],
      language = 'rw',
    } = (req.body || {}) as {
      title?: string;
      messages?: Array<{ role: string; content: string }>;
      language?: string;
    };
    const isRw = language !== 'en';
    const transcript = (Array.isArray(messages) ? messages : [])
      .slice(-12)
      .map(
        (m) => `${m.role === 'user' ? 'Dieudonne' : 'AI'}: ${String(m.content || '').slice(0, 350)}`
      )
      .join('\n');

    if (!getServerGeminiKey() || !transcript.trim()) {
      res.json({ summary: '' });
      return;
    }

    try {
      const ai = createServerAI();
      const response = await withRetries(() =>
        ai.models.generateContent({
          model: GEMINI_MODEL,
          contents: `CHAT TITLE: ${String(title).slice(0, 80)}\n${transcript}`,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
            systemInstruction: `Summarize this old chat for Dieudonne's Memory in 1 concise sentence (max 160 chars) in ${isRw ? 'simple Kinyarwanda' : 'simple English'}.
STRICT SAFETY: NEVER include passwords, PINs, OTPs, bank/card numbers, API keys, or secrets.`,
          },
        })
      );
      const raw = (response.text || '').trim().slice(0, 200);
      const forbidden = /(password|pin\s*[:=]|otp|cvv|secret|api[_ -]?key)/i;
      res.json({ summary: forbidden.test(raw) ? '' : raw });
    } catch {
      res.json({ summary: '' });
    }
  });

  // Adaptive Learning Quiz Generator
  app.post('/api/gemini/quiz', async (req, res) => {
    const {
      subject = 'Python',
      level = 1,
      language = 'rw',
      count = 5,
    } = (req.body || {}) as {
      subject?: string;
      level?: number;
      language?: string;
      count?: number;
    };

    if (!getServerGeminiKey()) {
      const info = getFriendlyGeminiError(new Error('missing api key'), language, true);
      res.status(info.status).json({ error: info.message });
      return;
    }

    const safeLevel = Math.min(20, Math.max(1, Number(level) || 1));
    const safeCount = Math.min(8, Math.max(3, Number(count) || 5));
    const difficultyDesc =
      safeLevel >= 7
        ? 'hard / advanced'
        : safeLevel >= 4
        ? 'medium / intermediate'
        : 'beginner / foundational';

    try {
      const ai = createServerAI();
      const response = await withRetries(() =>
        ai.models.generateContent({
          model: GEMINI_MODEL,
          contents: `Generate ${safeCount} fresh ${difficultyDesc} quiz questions about ${subject} for Level ${safeLevel}.`,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            systemInstruction: `You are an expert quiz teacher creating ${safeCount} accurate multiple-choice questions for Dieudonne.
Subject: ${String(subject).slice(0, 40)} (if Ethical Hacking, focus STRICTLY on legal defense, passwords, 2FA, phishing awareness, and authorized security).
Difficulty: ${difficultyDesc} (Player Level ${safeLevel}).
Language: ${language === 'en' ? 'Clear English' : 'Simple, natural Kinyarwanda (keep standard coding/tech terms in English where clearer)'}.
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

      const parsed = extractJsonFromText<
        Array<{
          question?: string;
          options?: string[];
          correctIndex?: number;
          explanation?: string;
        }>
      >(response.text || '[]', []);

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
        res.status(502).json({
          error:
            language === 'en'
              ? 'Quiz model returned no valid questions. Please try again.'
              : 'Nta bibazo bibonetse. Ongera ugerageze.',
        });
        return;
      }

      res.json({ questions: valid });
    } catch (err) {
      const info = getFriendlyGeminiError(err, language, false);
      res.status(info.status).json({ error: info.message });
    }
  });

  // Free Image Creation Studio (rich layered SVG art via gemini-3.5-flash-lite)
  app.post('/api/gemini/image', async (req, res) => {
    const { prompt = '', language = 'rw' } = (req.body || {}) as {
      prompt?: string;
      language?: string;
    };
    const isRw = language !== 'en';
    const cleanPrompt = String(prompt).trim().slice(0, 600);
    if (!cleanPrompt) {
      res.status(400).json({ error: isRw ? 'Sobanura ifoto ushaka.' : 'Please describe the image.' });
      return;
    }
    if (!getServerGeminiKey()) {
      const info = getFriendlyGeminiError(new Error('missing api key'), language, true);
      res.status(info.status).json({ error: info.message });
      return;
    }

    try {
      const ai = createServerAI();
      const response = await withRetries(() =>
        ai.models.generateContent({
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
        res.status(502).json({
          error: isRw
            ? 'Ifoto ntiyashoboye gukorwa neza. Ongera ugerageze.'
            : 'Could not render SVG image. Try again.',
        });
        return;
      }

      res.json({
        title: (parsed.title || cleanPrompt).slice(0, 60),
        svg: safeSvg,
        note: isRw
          ? 'Iyi ni ifoto y’ubuntu (vector art ya SVG ushobora kumanura nka PNG). Amafoto ya camera (photorealistic) akenera paid API key.'
          : 'Generated free as detailed vector art (downloadable as PNG or SVG). Photorealistic raster photos require a paid API key.',
      });
    } catch (err) {
      const info = getFriendlyGeminiError(err, language, false);
      res.status(info.status).json({ error: info.message });
    }
  });

  // Free Photo Editor
  app.post('/api/gemini/edit-image', async (req, res) => {
    const {
      prompt = '',
      imageBase64 = '',
      mimeType = 'image/jpeg',
      language = 'rw',
    } = (req.body || {}) as {
      prompt?: string;
      imageBase64?: string;
      mimeType?: string;
      language?: string;
    };
    const isRw = language !== 'en';
    if (!imageBase64 || !ALLOWED_IMAGE_MIMES.has(mimeType)) {
      res.status(400).json({ error: isRw ? 'Shyiramo ifoto yo guhindura.' : 'Please attach a photo to edit.' });
      return;
    }
    if (!getServerGeminiKey()) {
      const info = getFriendlyGeminiError(new Error('missing api key'), language, true);
      res.status(info.status).json({ error: info.message });
      return;
    }

    try {
      const ai = createServerAI();
      const response = await withRetries(() =>
        ai.models.generateContent({
          model: GEMINI_MODEL,
          contents: [
            {
              role: 'user',
              parts: [
                { inlineData: { mimeType, data: imageBase64 } },
                {
                  text:
                    String(prompt).slice(0, 500) ||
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

      const recipe = extractJsonFromText<Record<string, unknown>>(response.text || '{}', {});
      res.json({ recipe });
    } catch (err) {
      const info = getFriendlyGeminiError(err, language, false);
      res.status(info.status).json({ error: info.message });
    }
  });

  // Free Animated Storyboard Video
  app.post('/api/gemini/storyboard', async (req, res) => {
    const { prompt = '', language = 'rw' } = (req.body || {}) as {
      prompt?: string;
      language?: string;
    };
    const isRw = language !== 'en';
    const cleanPrompt = String(prompt).trim().slice(0, 600);
    if (!cleanPrompt) {
      res.status(400).json({ error: isRw ? 'Sobanura video ushaka.' : 'Please describe the video.' });
      return;
    }
    if (!getServerGeminiKey()) {
      const info = getFriendlyGeminiError(new Error('missing api key'), language, true);
      res.status(info.status).json({ error: info.message });
      return;
    }

    try {
      const ai = createServerAI();
      const response = await withRetries(() =>
        ai.models.generateContent({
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
        res.status(502).json({
          error: isRw
            ? 'Video ntiyashoboye gukorwa neza. Ongera ugerageze.'
            : 'Could not generate storyboard scenes.',
        });
        return;
      }

      res.json({
        title: (parsed.title || cleanPrompt).slice(0, 70),
        prompt: cleanPrompt,
        narrationScript: (parsed.narrationScript || '').slice(0, 1200),
        honestNote: isRw
          ? 'Video nyayo ya AI (Veo) ikenera API key yishyurwa. Kugira ngo bikore ku buntu, nagukoreye animation nziza y’amashusho ahuye, ifite ijwi mu Kinyarwanda na bouton ya Download (.webm).'
          : 'Photorealistic AI video (Veo) requires a paid API key. To keep it completely free, I built this smooth animated multi-scene video with voice narration and .webm download.',
        scenes: validScenes,
      });
    } catch (err) {
      const info = getFriendlyGeminiError(err, language, false);
      res.status(info.status).json({ error: info.message });
    }
  });

  // Live Interactive App / Website / Game Builder via gemini-3.5-flash-lite
  app.post('/api/gemini/build-app', async (req, res) => {
    const {
      prompt = '',
      language = 'rw',
      previousHtml = '',
      previousTitle = '',
    } = (req.body || {}) as {
      prompt?: string;
      language?: string;
      previousHtml?: string;
      previousTitle?: string;
    };

    const cleanPrompt = String(prompt || '').trim();
    const isRw = language !== 'en';
    if (!cleanPrompt) {
      res.status(400).json({
        error: isRw
          ? 'Andika icyo ushaka ko app ikora (urugero: calculator, quiz, todo, shop, game).'
          : 'Describe the app you want to build (e.g. calculator, quiz, todo, shop, game).',
      });
      return;
    }

    if (!getServerGeminiKey()) {
      const info = getFriendlyGeminiError(new Error('missing api key'), language, true);
      res.status(info.status).json({ error: info.message });
      return;
    }

    const isEdit = Boolean(previousHtml && previousHtml.trim().length > 40);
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
      ? `CURRENT APP TITLE: ${String(previousTitle).slice(0, 80)}
UPDATE REQUEST FROM DIEUDONNE: ${cleanPrompt.slice(0, 1000)}

CURRENT HTML CODE TO MODIFY (keep what already works and add/change what Dieudonne asked for):
${previousHtml.slice(0, 28000)}`
      : `BUILD THIS COMPLETE WORKING APP FOR DIEUDONNE: ${cleanPrompt.slice(0, 1200)}`;

    try {
      const ai = createServerAI();
      const response = await withRetries(() =>
        ai.models.generateContent({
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

      res.json({
        title: String(parsed.title || previousTitle || cleanPrompt).slice(0, 80),
        appType: String(parsed.appType || 'App').slice(0, 32),
        html: html.slice(0, 48000),
        explanation: String(parsed.explanation || '').slice(0, 2500),
      });
    } catch (err) {
      const info = getFriendlyGeminiError(err, language, false);
      res.status(info.status).json({ error: info.message });
    }
  });

  // Real Google/YouTube Video Search
  app.post('/api/gemini/search-videos', async (req, res) => {
    const { query = '', language = 'rw' } = (req.body || {}) as {
      query?: string;
      language?: string;
    };
    const cleanQuery = String(query || '').trim();
    const isRw = language !== 'en';
    if (!cleanQuery) {
      res.status(400).json({
        error: isRw ? 'Andika izina rya video ushaka.' : 'Enter a video search query.',
      });
      return;
    }
    if (!getServerGeminiKey()) {
      const info = getFriendlyGeminiError(new Error('missing api key'), language, true);
      res.status(info.status).json({ error: info.message });
      return;
    }

    const blockedCheck = /(netflix|primevideo|disneyplus|hulu|hbomax|showmax|apple\.com\/tv)/i;

    try {
      const ai = createServerAI();
      const response = await withRetries(() =>
        ai.models.generateContent({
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
      const videos = candidateList
        .filter((item) => {
          const url = String(item.url || '').trim();
          if (!url || !isSafeHttpUrl(url) || blockedCheck.test(url) || seen.has(url)) return false;
          seen.add(url);
          return true;
        })
        .slice(0, 5)
        .map((item, idx) => {
          const url = String(item.url || '').trim();
          let platform = 'Web';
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

      res.json({ videos });
    } catch (err) {
      const info = getFriendlyGeminiError(err, language, false);
      res.status(info.status).json({ error: info.message });
    }
  });

  // Ask AI about currently playing video
  app.post('/api/gemini/explain-video', async (req, res) => {
    const {
      title = '',
      url = '',
      question = '',
      captions = '',
      language = 'rw',
    } = (req.body || {}) as {
      title?: string;
      url?: string;
      question?: string;
      captions?: string;
      language?: string;
    };

    const isRw = language !== 'en';
    if (!getServerGeminiKey()) {
      const info = getFriendlyGeminiError(new Error('missing api key'), language, true);
      res.status(info.status).json({ error: info.message });
      return;
    }

    const hasCaptions = Boolean(captions && captions.trim().length > 10);

    try {
      const ai = createServerAI();
      const response = await withRetries(() =>
        ai.models.generateContent({
          model: GEMINI_MODEL,
          contents: `VIDEO TITLE: ${String(title || 'Unknown').slice(0, 140)}
VIDEO URL: ${String(url || '').slice(0, 300)}
QUESTION FROM DIEUDONNE: ${String(question || (isRw ? 'Iyi video ivuga iki?' : 'What is this video about?')).slice(0, 400)}
${hasCaptions ? `\nCAPTIONS / TRANSCRIPT TO TRANSLATE & SUMMARIZE:\n${String(captions).slice(0, 8000)}` : ''}`,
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

      res.json({ answer: (response.text || '').trim() });
    } catch (err) {
      const info = getFriendlyGeminiError(err, language, false);
      res.status(info.status).json({ error: info.message });
    }
  });

  // Book Photo Problem Tutor
  app.post('/api/gemini/book-tutor', async (req, res) => {
    const {
      imageBase64 = '',
      mimeType = 'image/jpeg',
      questionText = '',
      subject = 'Imibare',
      followUpSimpler = false,
      previousExplanation = '',
      language = 'rw',
    } = (req.body || {}) as {
      imageBase64?: string;
      mimeType?: string;
      questionText?: string;
      subject?: string;
      followUpSimpler?: boolean;
      previousExplanation?: string;
      language?: string;
    };

    const isRw = language !== 'en';
    const hasImage = Boolean(imageBase64 && ALLOWED_IMAGE_MIMES.has(mimeType));
    const cleanQuestion = String(questionText || '').trim();

    if (!hasImage && !cleanQuestion) {
      res.status(400).json({
        error: isRw
          ? 'Fotora ikibazo cyo mu gitabo cyangwa ucyandike hasi.'
          : 'Please attach a book photo or type the problem.',
      });
      return;
    }

    if (!getServerGeminiKey()) {
      const info = getFriendlyGeminiError(new Error('missing api key'), language, true);
      res.status(info.status).json({ error: info.message });
      return;
    }

    try {
      const ai = createServerAI();
      const parts: Part[] = [];
      if (hasImage) {
        parts.push({ inlineData: { mimeType, data: imageBase64 } });
      }
      parts.push({
        text: followUpSimpler
          ? `Dieudonne did NOT understand the previous explanation. Re-explain the SAME ${subject} problem in a MUCH SIMPLER way with a concrete Rwandan everyday example (RWF, Kigali/Rwamagana, mangoes/books), step by step, without skipping tiny steps.
Previous explanation: ${String(previousExplanation).slice(0, 1200)}
Problem note: ${cleanQuestion.slice(0, 600)}`
          : `Subject: ${String(subject).slice(0, 32)}.
${cleanQuestion ? `Extra note from Dieudonne: ${cleanQuestion.slice(0, 600)}` : 'Read the problem in this book photo carefully (OCR).'}`,
      });

      const response = await withRetries(() =>
        ai.models.generateContent({
          model: GEMINI_MODEL,
          contents: [{ role: 'user', parts }],
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            systemInstruction: `You are a patient, warm, brilliant teacher helping Dieudonne solve a ${subject} problem from his school book.
STRICT TEACHING RULES:
- Language: ${isRw ? 'Simple, clear Kinyarwanda (keep math symbols and standard science/English terms clear).' : 'Simple, clear English.'}
- STEP 1: Write out the exact problem you read from the photo (so Dieudonne confirms you read it right).
- STEP 2: DO NOT just dump the final answer first! Teach the reasoning **intambwe ku yindi (Step 1, Step 2, Step 3...)** explaining *WHY* each step works.
- STEP 3: Only after walking through every step, clearly state the final answer to check his work, plus 1 tiny tip to remember for exams.
- STEP 4: End with a warm check-in question: ${isRw ? '"**Dieudonne, wumvise neza iyi ntambwe?**"' : '"**Dieudonne, did you understand every step?**"'}.`,
          },
        })
      );

      res.json({ explanation: (response.text || '').trim() });
    } catch (err) {
      const info = getFriendlyGeminiError(err, language, false);
      res.status(info.status).json({ error: info.message });
    }
  });

  // Fast RW <-> EN Voice Translator
  app.post('/api/gemini/translate-voice', async (req, res) => {
    const { text = '', direction = 'rw-to-en' } = (req.body || {}) as {
      text?: string;
      direction?: 'rw-to-en' | 'en-to-rw';
    };

    const clean = String(text || '').trim();
    if (!clean) {
      res.status(400).json({ error: 'Andika cyangwa uvuge ijambo ryo gusemura.' });
      return;
    }

    if (!getServerGeminiKey()) {
      const info = getFriendlyGeminiError(new Error('missing api key'), 'rw', true);
      res.status(info.status).json({ error: info.message });
      return;
    }

    try {
      const ai = createServerAI();
      const targetLang =
        direction === 'en-to-rw' ? 'natural, clear Kinyarwanda' : 'natural, clear English';
      const sourceLang = direction === 'en-to-rw' ? 'English' : 'Kinyarwanda';
      const response = await withRetries(() =>
        ai.models.generateContent({
          model: GEMINI_MODEL,
          contents: clean.slice(0, 2000),
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
            systemInstruction: `You are an accurate, natural voice translator translating from ${sourceLang} into ${targetLang}.
Return ONLY the exact translated text — no quotes, no prefixes, no extra commentary.`,
          },
        })
      );
      res.json({ translatedText: (response.text || '').trim() });
    } catch (err) {
      const info = getFriendlyGeminiError(err, direction === 'en-to-rw' ? 'rw' : 'en', false);
      res.status(info.status).json({ error: info.message });
    }
  });

  // Draft natural SMS (NEVER accepts or stores phone numbers)
  app.post('/api/gemini/compose-sms', async (req, res) => {
    const {
      recipientName = '',
      instruction = '',
      language = 'rw',
    } = (req.body || {}) as {
      recipientName?: string;
      instruction?: string;
      language?: string;
    };

    const cleanInstruction = String(instruction || '').trim().slice(0, 600);
    const cleanName = String(recipientName || '').trim().slice(0, 60);

    if (!cleanInstruction) {
      res.status(400).json({
        error:
          language === 'en'
            ? 'Please describe what the SMS should say.'
            : 'Andika icyo ushaka kuvuga muri SMS.',
      });
      return;
    }

    if (!getServerGeminiKey()) {
      const info = getFriendlyGeminiError(new Error('missing api key'), language, true);
      res.status(info.status).json({ error: info.message });
      return;
    }

    try {
      const ai = createServerAI();
      const isRw = language !== 'en';
      const response = await withRetries(() =>
        ai.models.generateContent({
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
      res.json({ smsText: (response.text || '').trim() });
    } catch (err) {
      const info = getFriendlyGeminiError(err, language, false);
      res.status(info.status).json({ error: info.message });
    }
  });

  // CV & Bilingual Cover Letter Builder
  app.post('/api/gemini/build-cv', async (req, res) => {
    const {
      fullName = 'Dieudonne',
      contact = '',
      location = 'Rwamagana, Rwanda',
      education = '',
      skills = '',
      experience = '',
      targetJob = '',
      language = 'rw',
    } = (req.body || {}) as {
      fullName?: string;
      contact?: string;
      location?: string;
      education?: string;
      skills?: string;
      experience?: string;
      targetJob?: string;
      language?: string;
    };

    const isRw = language !== 'en';
    if (!String(targetJob || '').trim() && !String(skills || '').trim()) {
      res.status(400).json({
        error: isRw ? 'Andika ubumenyi n’akazi ushaka.' : 'Please enter your skills and target job.',
      });
      return;
    }

    if (!getServerGeminiKey()) {
      const info = getFriendlyGeminiError(new Error('missing api key'), language, true);
      res.status(info.status).json({ error: info.message });
      return;
    }

    try {
      const ai = createServerAI();
      const response = await withRetries(() =>
        ai.models.generateContent({
          model: GEMINI_MODEL,
          contents: `Full Name: ${String(fullName || 'Dieudonne').slice(0, 100)}
Location: ${String(location || 'Rwamagana, Rwanda').slice(0, 100)}
Contact (Phone/Email): ${String(contact || '').slice(0, 140)}
School / Education: ${String(education || '').slice(0, 400)}
Skills: ${String(skills || '').slice(0, 500)}
Experience / Projects: ${String(experience || 'None yet — motivated learner & builder').slice(0, 600)}
Target Job: ${String(targetJob || '').slice(0, 160)}`,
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

      const parsed = extractJsonFromText<{
        cvText?: string;
        coverLetterRw?: string;
        coverLetterEn?: string;
        structuredCv?: Record<string, unknown>;
      }>(response.text || '{}', {});

      if (!parsed.structuredCv || !parsed.coverLetterRw) {
        throw new Error(isRw ? 'CV ntiyabashije gukorwa neza.' : 'Could not build CV.');
      }

      res.json(parsed);
    } catch (err) {
      const info = getFriendlyGeminiError(err, language, false);
      res.status(info.status).json({ error: info.message });
    }
  });

  // Real Audio Transcription via gemini-3.5-flash-lite
  app.post('/api/gemini/transcribe', async (req, res) => {
    const { audioBase64, mimeType = 'audio/webm', language = 'rw' } = (req.body || {}) as {
      audioBase64?: string;
      mimeType?: string;
      language?: string;
    };

    if (!audioBase64 || typeof audioBase64 !== 'string') {
      res.status(400).json({
        error: language === 'en' ? 'Audio data is required.' : 'Amajwi arakenewe.',
      });
      return;
    }

    if (!getServerGeminiKey()) {
      const info = getFriendlyGeminiError(new Error('missing api key'), language, true);
      res.status(info.status).json({ error: info.message });
      return;
    }

    const baseMime = mimeType.split(';')[0].trim().toLowerCase();
    const safeMime = ALLOWED_AUDIO_MIMES.has(baseMime)
      ? baseMime === 'audio/x-wav'
        ? 'audio/wav'
        : baseMime
      : 'audio/webm';

    try {
      const ai = createServerAI();
      const response = await withRetries(() =>
        ai.models.generateContent({
          model: GEMINI_MODEL,
          contents: [
            {
              role: 'user',
              parts: [
                { inlineData: { mimeType: safeMime, data: audioBase64 } },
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

      res.json({ text: (response.text || '').trim() });
    } catch (err) {
      const info = getFriendlyGeminiError(err, language, false);
      res.status(info.status).json({ error: info.message });
    }
  });

  // TTS endpoint (client uses browser Web Speech API when using gemini-3.5-flash-lite only)
  app.post('/api/gemini/tts', (_req, res) => {
    res.status(501).json({
      error: 'Browser speech synthesis active with gemini-3.5-flash-lite.',
    });
  });

  // Intelligence Dossier / Investigation Mode
  app.post('/api/gemini/investigate', async (req, res) => {
    const { query, language = 'rw' } = (req.body || {}) as {
      query?: string;
      language?: string;
    };

    const cleanQuery = typeof query === 'string' ? query.trim().slice(0, 1000) : '';
    if (!cleanQuery) {
      res.status(400).json({
        error: language === 'en' ? 'Investigation query cannot be empty.' : 'Nta ngingo y’iperereza watanze.',
      });
      return;
    }

    if (!getServerGeminiKey()) {
      const info = getFriendlyGeminiError(new Error('missing api key'), language, true);
      res.status(info.status).json({ error: info.message });
      return;
    }

    try {
      const ai = createServerAI();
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
        ai.models.generateContent({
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

      const dossierText =
        response.text ||
        (language === 'en' ? 'No dossier generated.' : 'Nta dosiye yabashije kuboneka.');
      const sources = Array.from(citationMap.values()).slice(0, 10);

      res.json({
        dossierText,
        sources,
      });
    } catch (err) {
      const info = getFriendlyGeminiError(err, language, false);
      res.status(info.status).json({ error: info.message });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname);
    const publicDir = fs.existsSync(path.join(distDir, 'index.html'))
      ? distDir
      : path.resolve(__dirname, 'dist');
    app.use(express.static(publicDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(publicDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AI ya Dieudonne server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server failed to start:', err);
  process.exit(1);
});

import type { MemoryItem } from '../types';

export const CACHE_STORAGE_KEY = 'dieudonne_ai_cache_v1';
export const ESTIMATED_QUOTA_BYTES = 5 * 1024 * 1024; // ~5 MB standard browser localStorage quota
const MAX_CACHE_ENTRIES = 40;

export interface CachedAnswerEntry {
  key: string;
  question: string;
  answer: string;
  modelUsed?: string;
  savedAt: string;
}

export interface StorageUsageStats {
  usedBytes: number;
  quotaBytes: number;
  remainingBytes: number;
  percentUsed: number;
  usedLabel: string;
  remainingLabel: string;
}

const SENSITIVE_PATTERN = /(password|passcode|pin\s*[:=]|otp|cvv|secret|api[_ -]?key|token)/i;

export function formatStorageBytes(bytes: number): string {
  if (bytes < 1024) return `${Math.max(0, Math.round(bytes))} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function getLocalStorageUsage(): StorageUsageStats {
  let usedBytes = 0;
  try {
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (!k) continue;
      const v = window.localStorage.getItem(k) || '';
      usedBytes += (k.length + v.length) * 2; // UTF-16 byte estimate
    }
  } catch {
    // Ignore restricted storage environments
  }
  const quotaBytes = ESTIMATED_QUOTA_BYTES;
  const remainingBytes = Math.max(0, quotaBytes - usedBytes);
  const percentUsed = Math.min(100, Math.round((usedBytes / quotaBytes) * 100));
  return {
    usedBytes,
    quotaBytes,
    remainingBytes,
    percentUsed,
    usedLabel: formatStorageBytes(usedBytes),
    remainingLabel: formatStorageBytes(remainingBytes),
  };
}

export function normalizeCacheKey(question: string, language: string): string {
  return `${language}::${question.trim().toLowerCase().replace(/\s+/g, ' ')}`;
}

export function isCacheableQuestion(question: string): boolean {
  const clean = question.trim();
  if (clean.length < 2 || clean.length > 260) return false;
  if (SENSITIVE_PATTERN.test(clean)) return false;
  // Don't cache time-sensitive/reminder/media commands
  if (
    /\b(news|amakuru mashya|today|ubu|none|price|igiciro|weather|ikirere|score|nnyibutsa|nyibutsa|remind|kora ifoto|kora video|create image|create video|hindura)\b/i.test(
      clean
    )
  ) {
    return false;
  }
  return true;
}

function loadCacheEntries(): CachedAnswerEntry[] {
  try {
    const raw = window.localStorage.getItem(CACHE_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function getCachedAnswer(question: string, language: string): CachedAnswerEntry | null {
  if (!isCacheableQuestion(question)) return null;
  const key = normalizeCacheKey(question, language);
  const entries = loadCacheEntries();
  return entries.find((e) => e.key === key) || null;
}

export function saveCachedAnswer(
  question: string,
  language: string,
  answer: string,
  modelUsed?: string
): void {
  if (!isCacheableQuestion(question)) return;
  if (!answer.trim() || answer.length > 4000 || SENSITIVE_PATTERN.test(answer)) return;
  try {
    const key = normalizeCacheKey(question, language);
    const existing = loadCacheEntries().filter((e) => e.key !== key);
    const next: CachedAnswerEntry[] = [
      {
        key,
        question: question.trim(),
        answer,
        modelUsed,
        savedAt: new Date().toISOString().slice(0, 10),
      },
      ...existing,
    ].slice(0, MAX_CACHE_ENTRIES);
    window.localStorage.setItem(CACHE_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Skip caching if storage is full
  }
}

export function clearAnswerCache(): void {
  try {
    window.localStorage.removeItem(CACHE_STORAGE_KEY);
  } catch {
    // Ignore errors
  }
}

export function downloadMemoryJson(params: {
  memories: MemoryItem[];
  xp: number;
  level: number;
  completedLessons: number;
  remindersCount: number;
}): void {
  const payload = {
    app: 'AI ya Dieudonne',
    exportedAt: new Date().toISOString(),
    level: params.level,
    xp: params.xp,
    completedLessons: params.completedLessons,
    remindersCount: params.remindersCount,
    memories: params.memories,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `dieudonne-memory-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * Compress an image file client-side before sending or storing so it loads fast and saves storage space.
 */
export async function compressImageFile(
  file: File,
  maxDim = 960,
  quality = 0.72
): Promise<{ base64Data: string; mimeType: string; previewDataUrl: string; byteSize: number }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error || new Error('Failed to read image'));
    reader.onload = () => {
      const src = String(reader.result || '');
      const img = new Image();
      img.onerror = () => reject(new Error('Failed to decode image'));
      img.onload = () => {
        let w = img.naturalWidth || 800;
        let h = img.naturalHeight || 600;
        if (w > maxDim || h > maxDim) {
          const ratio = Math.min(maxDim / w, maxDim / h);
          w = Math.max(1, Math.round(w * ratio));
          h = Math.max(1, Math.round(h * ratio));
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          const comma = src.indexOf(',');
          resolve({
            base64Data: comma >= 0 ? src.slice(comma + 1) : src,
            mimeType: file.type || 'image/jpeg',
            previewDataUrl: src,
            byteSize: file.size,
          });
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const compressedUrl = canvas.toDataURL('image/jpeg', quality);
        const comma = compressedUrl.indexOf(',');
        const base64Data = comma >= 0 ? compressedUrl.slice(comma + 1) : compressedUrl;
        const byteSize = Math.round((base64Data.length * 3) / 4);
        resolve({
          base64Data,
          mimeType: 'image/jpeg',
          previewDataUrl: compressedUrl,
          byteSize,
        });
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  });
}

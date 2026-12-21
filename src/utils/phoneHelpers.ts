import type { ContactItem, Language } from '../types';

export function sanitizePhoneNumber(raw: string): string {
  return raw.replace(/[^\d+]/g, '').trim();
}

export function formatWhatsAppNumber(raw: string): string {
  let digits = raw.replace(/\D/g, '');
  // Convert standard Rwandan 10-digit local format (07XXXXXXXX -> 2507XXXXXXXX)
  if (digits.startsWith('07') && digits.length === 10) {
    digits = `250${digits.slice(1)}`;
  } else if (digits.startsWith('0') && digits.length >= 9) {
    digits = `250${digits.slice(1)}`;
  }
  return digits;
}

export function buildTelHref(phone: string): string {
  const clean = sanitizePhoneNumber(phone);
  return `tel:${clean}`;
}

export function buildSmsHref(phone: string, body: string): string {
  const clean = sanitizePhoneNumber(phone);
  if (!body.trim()) return `sms:${clean}`;
  return `sms:${clean}?body=${encodeURIComponent(body.trim())}`;
}

export function buildWhatsAppHref(phone: string, message: string): string {
  const waDigits = formatWhatsAppNumber(phone);
  const text = message.trim();
  return text
    ? `https://wa.me/${waDigits}?text=${encodeURIComponent(text)}`
    : `https://wa.me/${waDigits}`;
}

export function findMatchingContacts(
  contacts: ContactItem[],
  queryName: string
): ContactItem[] {
  const q = queryName.trim().toLowerCase();
  if (!q) return [];
  const exact = contacts.filter((c) => c.name.trim().toLowerCase() === q);
  if (exact.length > 0) return exact;
  return contacts.filter(
    (c) =>
      c.name.trim().toLowerCase().includes(q) ||
      q.includes(c.name.trim().toLowerCase())
  );
}

export function buildOfflineSmsFallback(
  recipientName: string,
  instruction: string,
  language: Language
): string {
  const cleanName = recipientName.trim();
  const cleanInst = instruction.trim();
  if (language === 'en') {
    const greeting = cleanName ? `Hello ${cleanName}, ` : 'Hello, ';
    return `${greeting}${cleanInst.replace(/^that\s+/i, '')}`.trim();
  }
  const greeting = cleanName ? `Muraho ${cleanName}, ` : 'Muraho, ';
  const body = cleanInst
    .replace(/^(?:ko|ngo|yuko)\s+/i, '')
    .trim();
  return `${greeting}${body.charAt(0).toLowerCase()}${body.slice(1)}. Murakoze!`;
}

export interface ParsedPhoneIntent {
  kind: 'call' | 'sms' | 'whatsapp';
  targetName: string;
  messageInstruction?: string;
}

export function parsePhoneChatIntent(rawText: string): ParsedPhoneIntent | null {
  const text = rawText.trim();
  if (!text) return null;

  // 1. Call intents: "hamagara Mama", "call Mama", "terefona Jean"
  const callMatch = text.match(
    /^(?:hamagara|terefona|call|dial|phone)\s+(.+)$/i
  );
  if (callMatch && callMatch[1]) {
    const name = callMatch[1].replace(/[?!.]+$/, '').trim();
    if (name.length >= 1 && name.length <= 50) {
      return { kind: 'call', targetName: name };
    }
  }

  // 2. WhatsApp intents: "mwandikire Mama kuri WhatsApp ko nzaza ejo" / "andikira Jean WhatsApp ngo..."
  const waMatch1 = text.match(
    /^(?:mwandikire|andikira|ohereza|send|write(?:\s+to)?)\s+(.+?)\s+(?:kuri\s+)?whatsapp(?:\s+(?:ko|ngo|yuko|that|:))?\s*(.*)$/i
  );
  if (waMatch1 && waMatch1[1]) {
    return {
      kind: 'whatsapp',
      targetName: waMatch1[1].trim(),
      messageInstruction: (waMatch1[2] || '').trim(),
    };
  }

  // 3. SMS intents: "mwandikire Mama ko nzaza ejo", "andikira Mama SMS ko...", "send sms to Mama saying..."
  const smsMatch = text.match(
    /^(?:mwandikire|andikira|ohereza\s+sms\s+(?:kuri)?|send\s+sms\s+(?:to)?)\s+(.+?)(?:\s+(?:sms|ubutumwa))?\s+(?:ko|ngo|yuko|saying|that|:)\s+(.+)$/i
  );
  if (smsMatch && smsMatch[1] && smsMatch[2]) {
    return {
      kind: 'sms',
      targetName: smsMatch[1].trim(),
      messageInstruction: smsMatch[2].trim(),
    };
  }

  // Simpler SMS intent without "ko": "andikira SMS Mama" or "mwandikire Mama SMS"
  const smsSimple = text.match(
    /^(?:mwandikire|andikira)\s+(.+?)\s+(?:sms|ubutumwa)$/i
  );
  if (smsSimple && smsSimple[1]) {
    return {
      kind: 'sms',
      targetName: smsSimple[1].trim(),
      messageInstruction: '',
    };
  }

  return null;
}

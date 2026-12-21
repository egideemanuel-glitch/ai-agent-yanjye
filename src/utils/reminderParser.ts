import type { Language, ReminderItem } from '../types';

/**
 * Parses natural Kinyarwanda or English reminder requests such as:
 * - "Nnyibutsa kwiga saa 7" -> { title: "Kwiga", time: "07:00" }
 * - "Nnyibutsa gusoma Python saa 19:30" -> { title: "Gusoma Python", time: "19:30" }
 * - "Remind me to study English at 8:15 pm" -> { title: "Study English", time: "20:15" }
 */
export function parseReminderCommand(text: string, language: Language): Omit<ReminderItem, 'id' | 'createdAt'> | null {
  const trimmed = text.trim();
  const isRwTrigger = /(?:nnyibutsa|nyibutsa|unyibutse|wibuke kumbwira)\s+(.+)/i.test(trimmed);
  const isEnTrigger = /(?:remind me(?: to)?|set (?:a )?reminder(?: for| to)?)\s+(.+)/i.test(trimmed);
  if (!isRwTrigger && !isEnTrigger) return null;

  let hour = 7;
  let minute = 0;
  let hasExplicitTime = false;

  // Match "saa 7", "saa 7:30", "saa 19h15"
  const rwTimeMatch = trimmed.match(/saa\s+(\d{1,2})(?:[:h](\d{1,2}))?\s*(?:z['’]ijoro|nijoro|mugitondo|z['’]amanywa)?/i);
  if (rwTimeMatch) {
    hour = Math.min(23, Math.max(0, Number(rwTimeMatch[1])));
    minute = rwTimeMatch[2] ? Math.min(59, Math.max(0, Number(rwTimeMatch[2]))) : 0;
    if (/ijoro|nimugoroba|joro/i.test(trimmed) && hour < 12) {
      hour += 12;
    }
    hasExplicitTime = true;
  }

  // Match "at 7", "at 7:30 pm", "at 19:00"
  if (!hasExplicitTime) {
    const enTimeMatch = trimmed.match(/(?:at\s+)?(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i);
    if (enTimeMatch && /(?:at\s+\d|am|pm|:)/i.test(enTimeMatch[0])) {
      hour = Number(enTimeMatch[1]);
      minute = enTimeMatch[2] ? Math.min(59, Math.max(0, Number(enTimeMatch[2]))) : 0;
      const meridiem = (enTimeMatch[3] || '').toLowerCase();
      if (meridiem === 'pm' && hour < 12) hour += 12;
      if (meridiem === 'am' && hour === 12) hour = 0;
      hour = Math.min(23, Math.max(0, hour));
      hasExplicitTime = true;
    }
  }

  const time = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;

  // Clean out trigger and time phrases to extract a crisp reminder title
  let title = trimmed
    .replace(/^(?:nnyibutsa|nyibutsa|unyibutse|wibuke kumbwira)\s+/i, '')
    .replace(/^(?:remind me(?: to)?|set (?:a )?reminder(?: for| to)?)\s+/i, '')
    .replace(/saa\s+\d{1,2}(?:[:h]\d{1,2})?\s*(?:z['’]ijoro|nijoro|mugitondo|z['’]amanywa|nimugoroba)?/gi, '')
    .replace(/\bat\s+\d{1,2}(?::\d{2})?\s*(?:am|pm)?/gi, '')
    .replace(/buri munsi|every day|daily/gi, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (!title) {
    title = language === 'en' ? 'Study session' : 'Kwiga';
  } else {
    title = title.charAt(0).toUpperCase() + title.slice(1);
  }

  return {
    title: title.slice(0, 80),
    time,
    daily: /buri munsi|every day|daily/i.test(trimmed) || true,
    enabled: true,
  };
}

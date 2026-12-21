import type { Language } from '../types';

export interface SecurityCheckResult {
  hasWarning: boolean;
  reasons: string[];
}

const SUSPICIOUS_TLDS = ['.xyz', '.top', '.click', '.loan', '.gq', '.ml', '.tk', '.cf', '.zip', '.mov'];
const LOOKALIKE_BRANDS = ['g00gle', 'paypa1', 'faceb00k', 'mtn-m0m0', 'm0m0', 'instagrarn', 'whatsap-'];

export function scanMessageSecurity(text: string, language: Language): SecurityCheckResult {
  const isRw = language === 'rw';
  const reasons: string[] = [];
  const lower = text.toLowerCase();

  // Check URLs
  const urls = text.match(/https?:\/\/[^\s)]+/gi) || [];
  for (const rawUrl of urls) {
    try {
      const parsed = new URL(rawUrl);
      const host = parsed.hostname.toLowerCase();
      if (parsed.protocol === 'http:') {
        reasons.push(
          isRw
            ? `Link "${host}" ntikoresha HTTPS irinzwe (HTTP gusa).`
            : `Link "${host}" uses unencrypted HTTP instead of HTTPS.`
        );
      }
      if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) {
        reasons.push(
          isRw
            ? `Link ikoresha IP address (${host}) aho kuba izina ry’ikigo nyaryo.`
            : `Link uses a raw IP address (${host}), common in phishing.`
        );
      }
      if (SUSPICIOUS_TLDS.some((tld) => host.endsWith(tld))) {
        reasons.push(
          isRw
            ? `Domain "${host}" ifite inyuma hakunda gukoreshwa mu buriganya (scam).`
            : `Domain "${host}" uses a high-risk TLD frequently seen in scams.`
        );
      }
      if (LOOKALIKE_BRANDS.some((b) => host.includes(b))) {
        reasons.push(
          isRw
            ? `Domain "${host}" ishushanya ikigo kizwi mu buryo bw’uburiganya!`
            : `Domain "${host}" resembles a spoofed brand name!`
        );
      }
    } catch {
      // Ignore unparseable URL-like strings
    }
  }

  // Check if user pasted sensitive secret keywords with likely value
  const secretAskPattern =
    /(my password is|password yanjye ni|pin yanjye ni|momo pin|otp code|bank card|cvv)/i;
  if (secretAskPattern.test(lower)) {
    reasons.push(
      isRw
        ? 'Ntugashyire password, MoMo PIN, cyangwa OTP muri chat! AI ya Dieudonne ntisaba kandi ntibika passwords.'
        : 'Avoid sharing passwords, MoMo PINs, or OTP codes in chat! AI ya Dieudonne never asks for or stores secrets.'
    );
  }

  // Classic phishing urgency clues
  const phishingUrgency =
    /(urgent verify|account suspended|won a prize|watsindiye amafaranga|kanda hano vuba|verify your momo|claim your prize)/i;
  if (phishingUrgency.test(lower)) {
    reasons.push(
      isRw
        ? 'Ubu butumwa burimo ibimenyetso bya phishing / uburiganya. Witondere link ziburimo.'
        : 'This text shows phishing/scam urgency cues. Do not click unverified links.'
    );
  }

  return {
    hasWarning: reasons.length > 0,
    reasons: Array.from(new Set(reasons)),
  };
}

export function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

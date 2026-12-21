import type { VideoResultItem } from '../types';
import { isSafeHttpUrl } from './securityScanner';

export interface ParsedVideoEmbed {
  ok: boolean;
  blocked?: boolean;
  mode: 'youtube' | 'vimeo' | 'tiktok' | 'facebook' | 'instagram' | 'x' | 'mp4' | 'external';
  platform: VideoResultItem['platform'];
  embedUrl?: string;
  directMediaUrl?: string;
  originalUrl: string;
  youtubeId?: string;
  thumbnail?: string;
  reasonRw?: string;
  reasonEn?: string;
}

const BLOCKED_PAID_DOMAINS = [
  'netflix.com',
  'primevideo.com',
  'amazon.com/gp/video',
  'disneyplus.com',
  'hulu.com',
  'max.com',
  'hbomax.com',
  'tv.apple.com',
  'showmax.com',
  'peacocktv.com',
  'paramountplus.com',
  'starz.com',
  'crunchyroll.com',
];

export function isBlockedPaidVideoUrl(rawUrl: string): boolean {
  const lower = rawUrl.toLowerCase();
  return BLOCKED_PAID_DOMAINS.some((domain) => lower.includes(domain));
}

export function extractYouTubeId(urlObj: URL): string | null {
  const host = urlObj.hostname.replace(/^www\./, '').toLowerCase();
  if (host === 'youtu.be') {
    const id = urlObj.pathname.replace(/^\//, '').split('/')[0];
    return /^[a-zA-Z0-9_-]{6,15}$/.test(id) ? id : null;
  }
  if (host.includes('youtube.com') || host.includes('youtube-nocookie.com')) {
    const v = urlObj.searchParams.get('v');
    if (v && /^[a-zA-Z0-9_-]{6,15}$/.test(v)) return v;
    const match = urlObj.pathname.match(/\/(?:embed|shorts|live|v)\/([a-zA-Z0-9_-]{6,15})/);
    if (match) return match[1];
  }
  return null;
}

export function parseVideoUrl(rawInput: string): ParsedVideoEmbed {
  const cleaned = rawInput.trim();
  if (!cleaned) {
    return {
      ok: false,
      mode: 'external',
      platform: 'Web',
      originalUrl: cleaned,
      reasonRw: 'Andika link ya video mbere yo kuyikina.',
      reasonEn: 'Please enter a video link first.',
    };
  }

  let candidate = cleaned;
  if (!/^https?:\/\//i.test(candidate)) {
    candidate = `https://${candidate}`;
  }

  if (!isSafeHttpUrl(candidate)) {
    return {
      ok: false,
      mode: 'external',
      platform: 'Web',
      originalUrl: cleaned,
      reasonRw: 'Link si yo cyangwa ntiyizewe. Koresha link itangirwa na https://.',
      reasonEn: 'Invalid or unsafe link. Please use a valid https:// URL.',
    };
  }

  if (isBlockedPaidVideoUrl(candidate)) {
    return {
      ok: false,
      blocked: true,
      mode: 'external',
      platform: 'Web',
      originalUrl: candidate,
      reasonRw:
        'Umutekano: Iyi app ntifungura Netflix cyangwa izindi mbuga zishyurwa zifite DRM/copyright.',
      reasonEn:
        'Security policy: This app does not open Netflix or paid DRM-protected streaming services.',
    };
  }

  let urlObj: URL;
  try {
    urlObj = new URL(candidate);
  } catch {
    return {
      ok: false,
      mode: 'external',
      platform: 'Web',
      originalUrl: cleaned,
      reasonRw: 'Link yanditswe nabi. Reba ko yuzuye neza.',
      reasonEn: 'Malformed URL. Please check the link.',
    };
  }

  const host = urlObj.hostname.replace(/^www\./, '').toLowerCase();
  const path = urlObj.pathname;

  // 1. Direct MP4 / WebM / OGG media
  if (/\.(mp4|webm|ogg)(\?|#|$)/i.test(path + urlObj.search)) {
    return {
      ok: true,
      mode: 'mp4',
      platform: 'MP4',
      directMediaUrl: urlObj.toString(),
      originalUrl: urlObj.toString(),
    };
  }

  // 2. YouTube (Official embed with JS API for custom controls)
  const ytId = extractYouTubeId(urlObj);
  if (ytId) {
    return {
      ok: true,
      mode: 'youtube',
      platform: 'YouTube',
      youtubeId: ytId,
      thumbnail: `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`,
      embedUrl: `https://www.youtube.com/embed/${ytId}?enablejsapi=1&rel=0&modestbranding=1`,
      originalUrl: urlObj.toString(),
    };
  }

  // 3. Vimeo
  if (host.includes('vimeo.com')) {
    const match = path.match(/\/(?:video\/)?(\d{5,12})/);
    if (match) {
      return {
        ok: true,
        mode: 'vimeo',
        platform: 'Vimeo',
        embedUrl: `https://player.vimeo.com/video/${match[1]}`,
        originalUrl: urlObj.toString(),
      };
    }
    return {
      ok: false,
      mode: 'external',
      platform: 'Vimeo',
      originalUrl: urlObj.toString(),
      reasonRw: 'Ntibishoboye kubona ID ya video ya Vimeo muri iyi link.',
      reasonEn: 'Could not extract a Vimeo video ID from this link.',
    };
  }

  // 4. TikTok
  if (host.includes('tiktok.com')) {
    const match = path.match(/\/video\/(\d{6,24})/);
    if (match) {
      return {
        ok: true,
        mode: 'tiktok',
        platform: 'TikTok',
        embedUrl: `https://www.tiktok.com/embed/v2/${match[1]}`,
        originalUrl: urlObj.toString(),
      };
    }
    return {
      ok: false,
      mode: 'external',
      platform: 'TikTok',
      originalUrl: urlObj.toString(),
      reasonRw:
        'Link ngufi ya TikTok (vm.tiktok) ntishobora gushyirwa muri embed ako kanya. Koresha link yuzuye ya /video/ID cyangwa uyifungure hanze.',
      reasonEn:
        'Short TikTok links cannot be embedded directly. Paste the full /video/ID link or open it externally.',
    };
  }

  // 5. Facebook
  if (host.includes('facebook.com') || host === 'fb.watch') {
    const encoded = encodeURIComponent(urlObj.toString());
    return {
      ok: true,
      mode: 'facebook',
      platform: 'Facebook',
      embedUrl: `https://www.facebook.com/plugins/video.php?href=${encoded}&show_text=false&width=560`,
      originalUrl: urlObj.toString(),
    };
  }

  // 6. Instagram Reels / Posts
  if (host.includes('instagram.com')) {
    const match = path.match(/\/(reel|p|tv)\/([a-zA-Z0-9_-]+)/);
    if (match) {
      return {
        ok: true,
        mode: 'instagram',
        platform: 'Instagram',
        embedUrl: `https://www.instagram.com/${match[1]}/${match[2]}/embed`,
        originalUrl: urlObj.toString(),
      };
    }
    return {
      ok: false,
      mode: 'external',
      platform: 'Instagram',
      originalUrl: urlObj.toString(),
      reasonRw:
        'Koresha link ya Instagram Reel cyangwa Post (ifite /reel/ cyangwa /p/) kugira ngo ikine muri app.',
      reasonEn: 'Use a direct Instagram /reel/ or /p/ link to embed inside the app.',
    };
  }

  // 7. X / Twitter (restricts direct iframe embedding without widget)
  if (host === 'x.com' || host.endsWith('.x.com') || host === 'twitter.com' || host.endsWith('.twitter.com')) {
    return {
      ok: false,
      mode: 'x',
      platform: 'X',
      originalUrl: urlObj.toString(),
      reasonRw:
        'X (Twitter) ibuza video zayo gukina muri iframe itari widget yayo. Ushobora gufungura iyi video hanze nyuma yo kubyemeza.',
      reasonEn:
        'X (Twitter) restricts direct iframe playback. You can confirm to open it directly on X.',
    };
  }

  return {
    ok: false,
    mode: 'external',
    platform: 'Web',
    originalUrl: urlObj.toString(),
    reasonRw:
      'Iyi mbuga ntitanga embed player yemewe yo gukina muri app. Koresha link ya YouTube, Vimeo, TikTok, Facebook, Instagram, cyangwa MP4 — cyangwa wemeze kuyifungura hanze.',
    reasonEn:
      'This site does not expose a supported embed player. Use YouTube, Vimeo, TikTok, Facebook, Instagram, or MP4 — or confirm opening it externally.',
  };
}

export function detectPlatformFromUrl(url: string): VideoResultItem['platform'] {
  const lower = url.toLowerCase();
  if (lower.includes('youtube.com') || lower.includes('youtu.be')) return 'YouTube';
  if (lower.includes('tiktok.com')) return 'TikTok';
  if (lower.includes('facebook.com') || lower.includes('fb.watch')) return 'Facebook';
  if (lower.includes('instagram.com')) return 'Instagram';
  if (lower.includes('vimeo.com')) return 'Vimeo';
  if (lower.includes('x.com') || lower.includes('twitter.com')) return 'X';
  if (/\.(mp4|webm|ogg)(\?|#|$)/i.test(lower)) return 'MP4';
  return 'Web';
}

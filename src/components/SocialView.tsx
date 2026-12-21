import React, { useState, useRef } from 'react';
import {
  Check,
  Image as ImageIcon,
  Video,
  Send,
  Link2,
  Unlink,
  X,
  Edit3,
  Sparkles,
} from 'lucide-react';
import type { Language, SocialPlatform, SocialPlatformId, SocialPostDraft } from '../types';
import { APP_IMAGES } from '../data/assets';

interface SocialViewProps {
  language: Language;
  platforms: SocialPlatform[];
  posts: SocialPostDraft[];
  onToggleConnect: (id: SocialPlatformId) => void;
  onPublishPost: (draft: SocialPostDraft) => void;
}

function buildTailoredCaption(
  baseText: string,
  platformId: SocialPlatformId,
  isRw: boolean
): string {
  const clean = baseText.trim();
  switch (platformId) {
    case 'facebook':
      return `${clean}\n\n${isRw ? 'Wowe urabibona ute? Andika igitekerezo cyawe hasi!' : 'What do you think? Share your thoughts below!'}\n#DieudonneHub #RwandaTech #AI`;
    case 'instagram':
      return `${clean}\n\n#Kigali #RwandaTech #AI #CyberSecurity #Programming #Dieudonne`;
    case 'tiktok':
      return `${isRw ? 'Reba ibi byihuse!' : 'Watch this in 30 seconds!'}\n${clean}\n#LearnOnTikTok #TechRW #AI`;
    case 'youtube':
      return `${clean.slice(0, 72)}\n\n${isRw ? '00:00 Intangiriro\n01:00 Ibisobanuro\n03:30 Urugero\n\nKanda Subscribe kugira ngo utazacikwa!' : '00:00 Intro\n01:00 Breakdown\n03:30 Demo\n\nSubscribe for more practical tech lessons!'}`;
    case 'whatsapp':
      return `Muraho!\n${clean}\n— Dieudonne Hub`;
    case 'threads':
      return `${clean}\n\n${isRw ? 'Ni ikihe gitekerezo cyangwa ikibazo ufite kuri ibi?' : 'What is your take or question on this?'}`;
  }
}

export const SocialView: React.FC<SocialViewProps> = ({
  language,
  platforms,
  posts,
  onToggleConnect,
  onPublishPost,
}) => {
  const isRw = language === 'rw';
  const [caption, setCaption] = useState(
    isRw
      ? "Uyu munsi ndi kubaka umushinga mushya muri AI Agent Dieudonne w'i Rwamagana. Ikoranabuhanga riroroha iyo wiga intambwe ku yindi!"
      : "Building something meaningful today inside AI Agent Dieudonne w'i Rwamagana. Technology becomes simple step by step!"
  );
  const [selectedPlatforms, setSelectedPlatforms] = useState<SocialPlatformId[]>([
    'facebook',
    'instagram',
  ]);
  const [mediaUrl, setMediaUrl] = useState<string | undefined>(APP_IMAGES.kigaliPost);
  const [mediaType, setMediaType] = useState<'image' | 'video' | undefined>('image');
  const [mediaName, setMediaName] = useState<string | undefined>('kigali_evening.jpg');
  const [pendingDraft, setPendingDraft] = useState<SocialPostDraft | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const connectedCount = platforms.filter((p) => p.connected).length;

  const togglePlatform = (id: SocialPlatformId) => {
    setSelectedPlatforms((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setMediaUrl(url);
    setMediaType(file.type.startsWith('video') ? 'video' : 'image');
    setMediaName(file.name);
  };

  const handlePreparePost = () => {
    if (!caption.trim() || selectedPlatforms.length === 0) return;
    const prepared: Partial<Record<SocialPlatformId, string>> = {};
    selectedPlatforms.forEach((pid) => {
      prepared[pid] = buildTailoredCaption(caption, pid, isRw);
    });
    const draft: SocialPostDraft = {
      id: `post-${Date.now()}`,
      caption: caption.trim(),
      mediaUrl,
      mediaType,
      mediaName,
      platforms: [...selectedPlatforms],
      status: 'draft',
      createdAt: new Date().toLocaleString([], {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
      preparedByPlatform: prepared,
    };
    setPendingDraft(draft);
    setNotice(null);
  };

  const handleConfirmPublish = () => {
    if (!pendingDraft) return;
    onPublishPost({
      ...pendingDraft,
      status: 'published',
      publishedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });
    setPendingDraft(null);
    setNotice(
      isRw
        ? 'Byagenze neza! Post yoherejwe ku mbuga wahisemo (demo).'
        : 'Success! Your post was published to the selected platforms (demo).'
    );
  };

  const handleCancelEdit = () => {
    setPendingDraft(null);
    setNotice(
      isRw
        ? 'Ntacyoherejwe. Ushobora guhindura post yawe uko ushaka.'
        : 'Nothing was posted. You can keep editing your draft.'
    );
  };

  return (
    <div className="flex flex-col gap-6 pb-4">
      {/* Header */}
      <section className="surface-panel rounded-3xl p-5 sm:p-6">
        <p className="text-xs font-medium text-blue-300/90">
          {isRw ? 'Imbuga Nkoranyambaga Zose · Approval mbere yo kohereza' : 'All Social Platforms · Approval before posting'}
        </p>
        <div className="mt-1 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <h1 className="text-2xl font-bold text-white sm:text-3xl">
            {isRw ? 'Social Media Hub' : 'Social Media Hub'}
          </h1>
          <p className="font-mono text-xs text-[#8FA5CA] tabular-nums">
            {connectedCount} / {platforms.length} {isRw ? 'zihujwe' : 'connected'}
          </p>
        </div>
        <p className="mt-2 max-w-2xl text-sm text-[#9BB0D3]">
          {isRw
            ? 'Andika post, shyiramo ifoto cyangwa video, uhitemo imbuga. AI irayitegura yose kandi ihita ikubaza "Yego kohereza / Oya hindura" mbere yo kuyohereza.'
            : 'Write one post, attach photo or video, and choose platforms. Your AI formats each platform preview and always asks before publishing.'}
        </p>
      </section>

      {/* Platforms grid with Connect button on each */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {platforms.map((platform) => (
          <div
            key={platform.id}
            className="surface-panel flex items-center justify-between gap-3 rounded-2xl p-4"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span
                  className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: platform.accentHex }}
                  aria-hidden="true"
                />
                <h2 className="truncate text-sm font-bold text-white">{platform.name}</h2>
              </div>
              <p className="mt-1 truncate text-xs text-[#8FA5CA]">
                {platform.handle}
                <span className="mx-1.5" aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{platform.followers}</span>
              </p>
              <p className="mt-1 text-[11px] font-medium text-[#6F86AE]">
                {platform.connected
                  ? isRw
                    ? 'Irahujwe'
                    : 'Connected'
                  : isRw
                  ? 'Ntirahuzwa'
                  : 'Not connected'}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onToggleConnect(platform.id)}
              className={`flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                platform.connected
                  ? 'border border-blue-500/35 bg-[#0D1E3D] text-blue-200 hover:bg-[#132B57]'
                  : 'bg-blue-600 text-white hover:bg-blue-500'
              }`}
            >
              {platform.connected ? (
                <>
                  <Unlink className="h-3.5 w-3.5" />
                  <span>{isRw ? 'Hagarika' : 'Disconnect'}</span>
                </>
              ) : (
                <>
                  <Link2 className="h-3.5 w-3.5" />
                  <span>Connect</span>
                </>
              )}
            </button>
          </div>
        ))}
      </section>

      {/* Post Composer */}
      <section className="grid gap-5 lg:grid-cols-12">
        <div className="surface-panel rounded-3xl p-5 sm:p-6 lg:col-span-7">
          <h2 className="text-lg font-bold text-white">
            {isRw ? 'Tegura Post Nshya' : 'Compose New Post'}
          </h2>

          {notice && (
            <div className="mt-3 rounded-2xl border border-sky-500/35 bg-sky-950/40 px-4 py-3 text-sm text-sky-100">
              {notice}
            </div>
          )}

          <div className="mt-4">
            <label className="mb-1.5 block text-xs font-medium text-[#9BB0D3]">
              {isRw ? 'Inyandiko ya Post' : 'Post Caption'}
            </label>
            <textarea
              rows={4}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder={
                isRw
                  ? 'Andika icyo ushaka gusangiza abantu...'
                  : 'Write what you want to share...'
              }
              className="w-full rounded-2xl border border-blue-900/60 bg-[#040914] p-4 text-[15px] leading-relaxed text-white placeholder-[#5F759C] focus:border-blue-500 focus:outline-none"
            />
          </div>

          {/* Media Attach */}
          <div className="mt-4">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <input
                ref={fileRef}
                type="file"
                accept="image/*,video/*"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="flex min-h-[44px] items-center gap-2 rounded-xl border border-blue-900/60 bg-[#040914] px-4 text-xs font-semibold text-blue-100 transition-colors hover:border-blue-500/60"
              >
                <ImageIcon className="h-4 w-4 text-sky-400" />
                <span>{isRw ? 'Shyiramo Foto / Video' : 'Attach Photo / Video'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMediaUrl(APP_IMAGES.kigaliPost);
                  setMediaType('image');
                  setMediaName('kigali_evening.jpg');
                }}
                className="flex min-h-[44px] items-center gap-2 rounded-xl border border-blue-900/60 bg-[#040914] px-4 text-xs font-medium text-[#9BB0D3] transition-colors hover:text-white"
              >
                <Video className="h-4 w-4" />
                <span>{isRw ? 'Ifoto y’urugero (Kigali)' : 'Use Demo Kigali Photo'}</span>
              </button>
              {mediaUrl && (
                <button
                  type="button"
                  onClick={() => {
                    setMediaUrl(undefined);
                    setMediaType(undefined);
                    setMediaName(undefined);
                  }}
                  className="flex min-h-[44px] items-center gap-1 rounded-xl px-3 text-xs text-red-300 hover:bg-red-950/30"
                >
                  <X className="h-4 w-4" />
                  <span>{isRw ? 'Kuraho' : 'Remove'}</span>
                </button>
              )}
            </div>

            {mediaUrl && (
              <div className="relative overflow-hidden rounded-2xl border border-blue-900/40 bg-[#02050C]">
                {mediaType === 'video' ? (
                  <video src={mediaUrl} controls className="max-h-64 w-full object-cover" />
                ) : (
                  <img
                    src={mediaUrl}
                    alt={mediaName || 'Post preview'}
                    referrerPolicy="no-referrer"
                    className="max-h-64 w-full object-cover"
                  />
                )}
                <div className="px-3 py-2 text-xs text-[#8FA5CA]">
                  {mediaName}
                </div>
              </div>
            )}
          </div>

          {/* Target platform selector */}
          <div className="mt-5">
            <label className="mb-2 block text-xs font-medium text-[#9BB0D3]">
              {isRw ? 'Hitamo imbuga woherezaho:' : 'Select target platforms:'}
            </label>
            <div className="flex flex-wrap gap-2">
              {platforms.map((p) => {
                const active = selectedPlatforms.includes(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => togglePlatform(p.id)}
                    className={`flex min-h-[44px] items-center gap-2 rounded-xl border px-3.5 text-xs font-semibold transition-colors ${
                      active
                        ? 'border-blue-500 bg-blue-600/20 text-white'
                        : 'border-blue-900/50 bg-[#040914] text-[#8FA5CA] hover:text-white'
                    }`}
                  >
                    {active && <Check className="h-3.5 w-3.5 text-sky-400" />}
                    <span>{p.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            disabled={!caption.trim() || selectedPlatforms.length === 0}
            onClick={handlePreparePost}
            className="mt-5 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Sparkles className="h-4 w-4" />
            <span>
              {isRw
                ? 'Tegura Post & Baza Mbere yo Kohereza'
                : 'Prepare Previews & Ask Before Sending'}
            </span>
          </button>
        </div>

        {/* Published Feed */}
        <div className="surface-panel rounded-3xl p-5 sm:p-6 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold text-white">
              {isRw ? 'Post Zoherejwe' : 'Published Feed'}
            </h2>
            <span className="font-mono text-xs text-[#8FA5CA] tabular-nums">
              {posts.length}
            </span>
          </div>

          <div className="space-y-4">
            {posts.map((post) => (
              <article
                key={post.id}
                className="overflow-hidden rounded-2xl border border-blue-900/40 bg-[#040914]"
              >
                {post.mediaUrl && post.mediaType !== 'video' && (
                  <img
                    src={post.mediaUrl}
                    alt="Published media"
                    referrerPolicy="no-referrer"
                    className="h-40 w-full object-cover"
                  />
                )}
                <div className="p-4">
                  <p className="text-xs text-blue-300">
                    {post.platforms.join(', ')}
                    <span className="mx-1.5 text-[#5F759C]" aria-hidden="true">·</span>
                    <span className="font-mono text-[#7A92B8] tabular-nums">
                      {post.publishedAt || post.createdAt}
                    </span>
                  </p>
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#E4ECF9]">
                    {post.caption}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* MANDATORY APPROVAL SHEET / MODAL */}
      {pendingDraft && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-blue-500/30 bg-[#071021] p-5 shadow-2xl sm:rounded-3xl sm:p-6">
            <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-blue-900/70 sm:hidden" />
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-white">
                  {isRw
                    ? 'Dieudonne, ndabikohereze?'
                    : 'Dieudonne, should I send this?'}
                </h2>
                <p className="mt-1 text-sm text-[#9BB0D3]">
                  {isRw
                    ? 'AI yateguye inyandiko ihuye na buri mbuga. Ntacyoherezwa utemeje.'
                    : 'Tailored previews are ready below. Nothing is sent without your approval.'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCancelEdit}
                aria-label="Close"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#8FA5CA] hover:bg-blue-950/60 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {pendingDraft.platforms.map((pid) => {
                const info = platforms.find((p) => p.id === pid);
                return (
                  <div
                    key={pid}
                    className="rounded-2xl border border-blue-900/50 bg-[#040914] p-4"
                  >
                    <p className="text-xs font-bold text-blue-300">
                      {info?.name || pid}
                      <span className="ml-2 font-normal text-[#6F86AE]">
                        · {info?.handle}
                      </span>
                    </p>
                    <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#E4ECF9]">
                      {pendingDraft.preparedByPlatform[pid]}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={handleConfirmPublish}
                className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-bold text-white transition-colors hover:bg-blue-500"
              >
                <Send className="h-4 w-4" />
                <span>{isRw ? 'Yego kohereza' : 'Yes, send'}</span>
              </button>
              <button
                type="button"
                onClick={handleCancelEdit}
                className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-blue-800/70 bg-[#0B1730] px-5 text-sm font-semibold text-blue-100 transition-colors hover:bg-[#102247]"
              >
                <Edit3 className="h-4 w-4" />
                <span>{isRw ? 'Oya hindura' : 'No, edit'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

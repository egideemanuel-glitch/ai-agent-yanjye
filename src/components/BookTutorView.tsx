import React, { useRef, useState } from 'react';
import {
  BookOpen,
  Camera,
  CheckCircle2,
  HelpCircle,
  Image as ImageIcon,
  Loader2,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { Language } from '../types';
import { MarkdownRenderer } from './MarkdownRenderer';
import { explainBookProblem } from '../utils/geminiClient';
import { compressImageFile } from '../utils/storageManager';

interface BookTutorViewProps {
  language: Language;
  isOnline: boolean;
  onAwardXp: (points: number, reason?: string) => void;
}

const SUBJECTS = [
  { id: 'Imibare', rw: 'Imibare', en: 'Math' },
  { id: 'Science', rw: 'Science', en: 'Science' },
  { id: 'English', rw: 'English', en: 'English' },
];

export const BookTutorView: React.FC<BookTutorViewProps> = ({
  language,
  isOnline,
  onAwardXp,
}) => {
  const isRw = language === 'rw';
  const [subject, setSubject] = useState('Imibare');
  const [questionText, setQuestionText] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState('');
  const [imageMime, setImageMime] = useState('image/jpeg');
  const [loading, setLoading] = useState(false);
  const [explanation, setExplanation] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [understoodRewarded, setUnderstoodRewarded] = useState(false);

  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);

  const handlePhotoPicked = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError(null);
    try {
      const compressed = await compressImageFile(file, 1080, 0.8);
      setImageBase64(compressed.base64Data);
      setImageMime(compressed.mimeType);
      setImagePreview(compressed.previewDataUrl);
      setUnderstoodRewarded(false);
    } catch {
      setError(
        isRw
          ? 'Ifoto ntiyabashije gufunguka. Ongera ugerageze.'
          : 'Could not load that image. Please try another photo.'
      );
    }
  };

  const handleClearPhoto = () => {
    setImagePreview(null);
    setImageBase64('');
  };

  const runExplain = async (followUpSimpler = false) => {
    if (!isOnline) {
      setError(
        isRw
          ? 'Uri offline. Fungura internet kugira ngo AI isome ifoto y’igitabo.'
          : 'You are offline. Reconnect to analyze a book problem.'
      );
      return;
    }
    if (!imageBase64 && !questionText.trim()) {
      setError(
        isRw
          ? 'Fotora ikibazo cyo mu gitabo cyangwa ucyandike hasi.'
          : 'Take a photo of a problem or type it below.'
      );
      return;
    }

    setLoading(true);
    setError(null);
    if (!followUpSimpler) setUnderstoodRewarded(false);

    try {
      const text = await explainBookProblem({
        imageBase64: imageBase64 || undefined,
        mimeType: imageMime,
        questionText: questionText.trim(),
        subject,
        followUpSimpler,
        previousExplanation: followUpSimpler ? explanation : undefined,
        language,
      });
      setExplanation(text);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  };

  const handleUnderstood = () => {
    if (!understoodRewarded) {
      setUnderstoodRewarded(true);
      onAwardXp(15, isRw ? 'Ikibazo cyo mu gitabo!' : 'Book problem mastered!');
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-3.5 pb-6">
      {/* Compact Header */}
      <section className="surface-panel rounded-2xl p-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600/20 text-sky-300">
            <BookOpen className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h1 className="text-base font-bold text-white sm:text-lg">
              {isRw ? 'Gusoma Ikibazo cyo mu Gitabo' : 'Book Problem Tutor'}
            </h1>
            <p className="text-[11px] text-[#8FA5CA]">
              {isRw
                ? 'Fotora ikibazo — AI irakwigisha intambwe ku yindi mu Kinyarwanda, ntiguhe igisubizo gusa.'
                : 'Snap a math, science, or English problem for step-by-step teaching.'}
            </p>
          </div>
        </div>

        {/* Subject Selector */}
        <div className="mt-3 grid grid-cols-3 gap-1.5 rounded-xl bg-[#040914] p-1">
          {SUBJECTS.map((sub) => (
            <button
              key={sub.id}
              type="button"
              onClick={() => setSubject(sub.id)}
              className={`min-h-[34px] rounded-lg text-xs font-semibold transition-colors ${
                subject === sub.id
                  ? 'bg-blue-600 text-white'
                  : 'text-[#9BB0D3] hover:text-white'
              }`}
            >
              {isRw ? sub.rw : sub.en}
            </button>
          ))}
        </div>

        {/* Camera & Gallery Inputs */}
        <input
          ref={cameraRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handlePhotoPicked}
          className="hidden"
        />
        <input
          ref={galleryRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          onChange={handlePhotoPicked}
          className="hidden"
        />

        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => cameraRef.current?.click()}
            className="flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-blue-600 px-3 text-xs font-semibold text-white hover:bg-blue-500"
          >
            <Camera className="h-4 w-4 shrink-0" />
            <span>{isRw ? 'Fotora Ikibazo' : 'Take Photo'}</span>
          </button>
          <button
            type="button"
            onClick={() => galleryRef.current?.click()}
            className="flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-blue-800/70 bg-[#0B1730] px-3 text-xs font-semibold text-blue-100 hover:bg-[#102247]"
          >
            <ImageIcon className="h-4 w-4 shrink-0 text-sky-300" />
            <span>{isRw ? 'Hitamo Ifoto' : 'Choose Image'}</span>
          </button>
        </div>

        {imagePreview && (
          <div className="relative mt-3 overflow-hidden rounded-xl border border-blue-500/40 bg-[#040914]">
            <img
              src={imagePreview}
              alt="Book problem preview"
              className="max-h-60 w-full object-contain"
            />
            <button
              type="button"
              onClick={handleClearPhoto}
              aria-label={isRw ? 'Kura ifoto' : 'Remove photo'}
              className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-black/75 text-red-300 hover:bg-red-600 hover:text-white"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        )}

        <textarea
          rows={2}
          value={questionText}
          onChange={(e) => setQuestionText(e.target.value)}
          placeholder={
            isRw
              ? 'Cyangwa andika ikibazo / icyo utumva hano (urugero: 2x + 5 = 13)...'
              : 'Or type the problem / extra note here (e.g. 2x + 5 = 13)...'
          }
          className="mt-3 w-full resize-none rounded-xl border border-blue-900/60 bg-[#040914] px-3 py-2 text-[13px] text-white placeholder-[#6880AA] focus:border-blue-500 focus:outline-none"
        />

        {error && (
          <p className="mt-2 rounded-lg border border-red-500/40 bg-red-950/35 px-3 py-2 text-xs text-red-200">
            {error}
          </p>
        )}

        <button
          type="button"
          disabled={loading || (!imageBase64 && !questionText.trim())}
          onClick={() => void runExplain(false)}
          className="mt-3 flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 text-xs font-bold text-white hover:bg-sky-500 disabled:opacity-45"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>{isRw ? 'Ndi gusoma no gusobanura...' : 'Reading & explaining...'}</span>
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              <span>{isRw ? 'Soma & Unyigishe Intambwe ku Yindi' : 'Read & Teach Step by Step'}</span>
            </>
          )}
        </button>
      </section>

      {/* Explanation & Comprehension Check */}
      {explanation && (
        <section className="surface-panel space-y-3 rounded-2xl p-4">
          <div className="flex items-center justify-between border-b border-blue-900/40 pb-2">
            <span className="text-xs font-bold text-sky-300">
              {isRw ? `Isomo rya ${subject}` : `${subject} Walkthrough`}
            </span>
            {understoodRewarded && (
              <span className="rounded-lg border border-emerald-500/40 bg-emerald-950/40 px-2 py-0.5 text-[11px] font-semibold text-emerald-300">
                +15 XP
              </span>
            )}
          </div>

          <div className="text-[14px] leading-relaxed text-[#EDF2FB]">
            <MarkdownRenderer content={explanation} language={language} />
          </div>

          <div className="border-t border-blue-900/40 pt-3">
            <p className="mb-2 text-xs font-semibold text-blue-100">
              {isRw ? 'Dieudonne, wumvise neza?' : 'Dieudonne, did you understand?'}
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={handleUnderstood}
                className={`flex min-h-[40px] items-center justify-center gap-2 rounded-xl px-3 text-xs font-bold transition-colors ${
                  understoodRewarded
                    ? 'border border-emerald-500/50 bg-emerald-950/50 text-emerald-200'
                    : 'bg-emerald-600 text-white hover:bg-emerald-500'
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>
                  {understoodRewarded
                    ? isRw
                      ? 'Byiza cyane! (+15 XP)'
                      : 'Great job! (+15 XP)'
                    : isRw
                    ? 'Yego, nabyumvise!'
                    : 'Yes, I got it!'}
                </span>
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => void runExplain(true)}
                className="flex min-h-[40px] items-center justify-center gap-2 rounded-xl border border-blue-700/70 bg-[#0B1730] px-3 text-xs font-semibold text-sky-200 hover:bg-[#10254D] disabled:opacity-50"
              >
                <HelpCircle className="h-4 w-4" />
                <span>
                  {isRw
                    ? 'Oya, sobanura mu bundi buryo bworoshye'
                    : 'Explain even more simply'}
                </span>
              </button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

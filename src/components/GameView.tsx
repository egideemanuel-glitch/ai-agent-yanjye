import React, { useState } from 'react';
import {
  Gamepad2,
  Trophy,
  Flame,
  Award,
  Sparkles,
  Loader2,
  AlertCircle,
  CheckCircle2,
  XCircle,
  RotateCcw,
  ArrowRight,
} from 'lucide-react';
import type {
  DynamicQuizQuestion,
  GameStats,
  GameSubject,
  Language,
} from '../types';
import { generateQuizQuestions } from '../utils/geminiClient';
import { SnakeMiniGame, TicTacToeMiniGame } from './games/MiniGames';

interface GameViewProps {
  language: Language;
  level: number;
  xp: number;
  gameStats: GameStats;
  onCompleteQuiz: (params: {
    subject: GameSubject;
    correct: number;
    total: number;
  }) => void;
}

const SUBJECTS: Array<{
  id: GameSubject;
  labelRw: string;
  labelEn: string;
  descRw: string;
  descEn: string;
}> = [
  {
    id: 'English',
    labelRw: 'English',
    labelEn: 'English',
    descRw: 'Grammar, amagambo, na conversation',
    descEn: 'Grammar, vocabulary, and everyday use',
  },
  {
    id: 'Python',
    labelRw: 'Python',
    labelEn: 'Python',
    descRw: 'Variables, loops, functions, na logic',
    descEn: 'Variables, loops, functions, and logic',
  },
  {
    id: 'Ethical Hacking',
    labelRw: 'Hacking yemewe',
    labelEn: 'Ethical Hacking',
    descRw: 'Umutekano wemewe: passwords, 2FA, phishing',
    descEn: 'Legal defense: passwords, 2FA, phishing',
  },
  {
    id: 'Imibare',
    labelRw: 'Imibare',
    labelEn: 'Math',
    descRw: 'Algebra, percentages, n’ibibazo by’ubwenge',
    descEn: 'Algebra, percentages, and problem solving',
  },
  {
    id: 'Science',
    labelRw: 'Science',
    labelEn: 'Science',
    descRw: 'Physics, Biology, Chemistry & ikoranabuhanga',
    descEn: 'Physics, biology, chemistry, and tech',
  },
];

export const GameView: React.FC<GameViewProps> = ({
  language,
  level,
  xp,
  gameStats,
  onCompleteQuiz,
}) => {
  const isRw = language === 'rw';
  const [subTab, setSubTab] = useState<'quiz' | 'arcade'>('quiz');
  const [selectedSubject, setSelectedSubject] = useState<GameSubject>('Python');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [questions, setQuestions] = useState<DynamicQuizQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);

  const accuracy =
    gameStats.totalAnswered > 0
      ? Math.round((gameStats.totalCorrect / gameStats.totalAnswered) * 100)
      : 0;

  const difficultyText =
    level >= 7
      ? isRw
        ? 'Urwego rwo hejuru (Hard)'
        : 'Hard'
      : level >= 4
      ? isRw
        ? 'Urwego rwo hagati (Medium)'
        : 'Medium'
      : isRw
      ? 'Urwego rw’ibanze (Easy)'
      : 'Beginner';

  const startQuiz = async (subject: GameSubject = selectedSubject) => {
    setSelectedSubject(subject);
    setLoading(true);
    setErrorMsg(null);
    setFinished(false);
    setCurrentIdx(0);
    setSelectedOption(null);
    setCorrectCount(0);
    try {
      const qs = await generateQuizQuestions({
        subject,
        level,
        language,
        count: 5,
      });
      setQuestions(qs);
    } catch (err) {
      setQuestions([]);
      setErrorMsg(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  };

  const handleSelectOption = (idx: number) => {
    if (selectedOption !== null || !questions[currentIdx]) return;
    setSelectedOption(idx);
    if (idx === questions[currentIdx].correctIndex) {
      setCorrectCount((c) => c + 1);
    }
  };

  const handleNext = () => {
    if (currentIdx + 1 >= questions.length) {
      setFinished(true);
      onCompleteQuiz({
        subject: selectedSubject,
        correct: correctCount,
        total: questions.length,
      });
    } else {
      setCurrentIdx((i) => i + 1);
      setSelectedOption(null);
    }
  };

  const currentQuestion = questions[currentIdx];

  return (
    <div className="flex flex-col gap-6 pb-6">
      {/* Header + Stats */}
      <section className="surface-panel rounded-3xl p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-sky-300">
              {isRw ? 'Game zo Kwiga · Gemini Quiz Nyayo' : 'Learning Games · Live Gemini Quizzes'}
            </p>
            <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
              {isRw ? 'Game & Quiz Arena' : 'Game & Quiz Arena'}
            </h1>
            <p className="mt-1 text-sm text-[#9BB0D3]">
              {isRw
                ? `Ibibazo bigenda bigorana uko uzamuka Level. Urwego rwawe ubu: ${difficultyText}.`
                : `Questions adapt automatically as your level climbs. Current tier: ${difficultyText}.`}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div className="rounded-2xl border border-blue-900/50 bg-[#040914] px-3.5 py-2.5">
              <div className="flex items-center gap-1.5 text-[11px] text-[#8FA5CA]">
                <Trophy className="h-3.5 w-3.5 text-amber-300" />
                <span>Level</span>
              </div>
              <p className="mt-1 font-mono text-lg font-bold text-white tabular-nums">
                {level}
              </p>
            </div>
            <div className="rounded-2xl border border-blue-900/50 bg-[#040914] px-3.5 py-2.5">
              <div className="flex items-center gap-1.5 text-[11px] text-[#8FA5CA]">
                <Sparkles className="h-3.5 w-3.5 text-sky-400" />
                <span>{isRw ? 'Amanota' : 'Score'}</span>
              </div>
              <p className="mt-1 font-mono text-lg font-bold text-white tabular-nums">
                {xp} XP
              </p>
            </div>
            <div className="rounded-2xl border border-blue-900/50 bg-[#040914] px-3.5 py-2.5">
              <div className="flex items-center gap-1.5 text-[11px] text-[#8FA5CA]">
                <Flame className="h-3.5 w-3.5 text-orange-400" />
                <span>{isRw ? 'Streak' : 'Streak'}</span>
              </div>
              <p className="mt-1 font-mono text-lg font-bold text-white tabular-nums">
                {gameStats.streakDays} {isRw ? 'iminsi' : 'd'}
              </p>
            </div>
            <div className="rounded-2xl border border-blue-900/50 bg-[#040914] px-3.5 py-2.5">
              <div className="flex items-center gap-1.5 text-[11px] text-[#8FA5CA]">
                <Award className="h-3.5 w-3.5 text-emerald-400" />
                <span>{isRw ? 'Ukuri' : 'Accuracy'}</span>
              </div>
              <p className="mt-1 font-mono text-lg font-bold text-white tabular-nums">
                {accuracy}%
              </p>
            </div>
          </div>
        </div>

        {/* Sub-tab Switcher */}
        <div className="mt-5 grid max-w-sm grid-cols-2 gap-1.5 rounded-2xl bg-[#040914] p-1">
          <button
            type="button"
            onClick={() => setSubTab('quiz')}
            className={`min-h-[42px] rounded-xl text-sm font-semibold transition-colors ${
              subTab === 'quiz'
                ? 'bg-blue-600 text-white'
                : 'text-[#9BB0D3] hover:text-white'
            }`}
          >
            {isRw ? 'Quiz ya AI' : 'AI Quiz'}
          </button>
          <button
            type="button"
            onClick={() => setSubTab('arcade')}
            className={`min-h-[42px] rounded-xl text-sm font-semibold transition-colors ${
              subTab === 'arcade'
                ? 'bg-blue-600 text-white'
                : 'text-[#9BB0D3] hover:text-white'
            }`}
          >
            {isRw ? 'Imikino (Games)' : 'Mini Games'}
          </button>
        </div>
      </section>

      {subTab === 'quiz' ? (
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Subject Picker + Active Quiz */}
          <section className="space-y-5 lg:col-span-8">
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {SUBJECTS.map((subj) => {
                const active = selectedSubject === subj.id;
                return (
                  <button
                    key={subj.id}
                    type="button"
                    disabled={loading}
                    onClick={() => void startQuiz(subj.id)}
                    className={`rounded-2xl border p-4 text-left transition-colors ${
                      active
                        ? 'border-sky-500/70 bg-[#0D1E3D]'
                        : 'border-blue-900/50 bg-[#071021] hover:border-blue-600/60 hover:bg-[#0B1730]'
                    } disabled:opacity-60`}
                  >
                    <p className="text-base font-bold text-white">
                      {isRw ? subj.labelRw : subj.labelEn}
                    </p>
                    <p className="mt-0.5 text-xs text-[#8FA5CA]">
                      {isRw ? subj.descRw : subj.descEn}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="surface-panel rounded-3xl p-5 sm:p-6">
              {loading ? (
                <div className="flex min-h-[220px] flex-col items-center justify-center gap-3 text-center">
                  <Loader2 className="h-8 w-8 animate-spin text-sky-400" />
                  <p className="text-sm font-semibold text-white">
                    {isRw
                      ? `Gemini iri gutegura ibibazo bya ${selectedSubject} (Level ${level})...`
                      : `Generating fresh ${selectedSubject} questions (Level ${level})...`}
                  </p>
                </div>
              ) : errorMsg ? (
                <div className="rounded-2xl border border-red-500/40 bg-red-950/30 p-5 text-sm text-red-100">
                  <div className="flex items-start gap-2.5">
                    <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-300" />
                    <div>
                      <p className="font-semibold">
                        {isRw ? 'Ntibishoboye gukora quiz.' : 'Could not load quiz.'}
                      </p>
                      <p className="mt-1 text-red-200/90">{errorMsg}</p>
                      <button
                        type="button"
                        onClick={() => void startQuiz(selectedSubject)}
                        className="mt-3 min-h-[40px] rounded-xl bg-blue-600 px-4 text-xs font-semibold text-white hover:bg-blue-500"
                      >
                        {isRw ? 'Ongera ugerageze' : 'Try again'}
                      </button>
                    </div>
                  </div>
                </div>
              ) : finished ? (
                <div className="flex flex-col items-center py-6 text-center">
                  <Trophy className="h-12 w-12 text-amber-300" />
                  <h2 className="mt-3 text-2xl font-bold text-white">
                    {isRw ? 'Byiza cyane, Dieudonne!' : 'Great job, Dieudonne!'}
                  </h2>
                  <p className="mt-2 text-base text-[#C8D7F2]">
                    {isRw
                      ? `Watsinze ibibazo ${correctCount} kuri ${questions.length} (${Math.round((correctCount / Math.max(1, questions.length)) * 100)}%).`
                      : `You scored ${correctCount} out of ${questions.length} (${Math.round((correctCount / Math.max(1, questions.length)) * 100)}%).`}
                  </p>
                  <p className="mt-1 font-mono text-sm font-semibold text-sky-300">
                    +{correctCount * 20 + 25} XP
                  </p>
                  <button
                    type="button"
                    onClick={() => void startQuiz(selectedSubject)}
                    className="mt-5 flex min-h-[46px] items-center gap-2 rounded-2xl bg-blue-600 px-6 text-sm font-semibold text-white hover:bg-blue-500"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>{isRw ? 'Kina indi quiz' : 'Play another round'}</span>
                  </button>
                </div>
              ) : currentQuestion ? (
                <div>
                  <div className="mb-4 flex items-center justify-between text-xs">
                    <span className="font-semibold text-sky-300">
                      {selectedSubject} · Level {level}
                    </span>
                    <span className="font-mono text-[#8FA5CA] tabular-nums">
                      {currentIdx + 1} / {questions.length}
                    </span>
                  </div>

                  <h2 className="text-lg font-bold leading-snug text-white sm:text-xl">
                    {currentQuestion.question}
                  </h2>

                  <div className="mt-5 space-y-2.5">
                    {currentQuestion.options.map((opt, idx) => {
                      const isPicked = selectedOption === idx;
                      const isCorrect = idx === currentQuestion.correctIndex;
                      let btnStyle =
                        'border-blue-900/60 bg-[#040914] text-blue-100 hover:border-blue-500/70 hover:bg-[#0B1730]';
                      if (selectedOption !== null) {
                        if (isCorrect) {
                          btnStyle =
                            'border-emerald-500/70 bg-emerald-950/40 text-emerald-100';
                        } else if (isPicked) {
                          btnStyle =
                            'border-red-500/70 bg-red-950/40 text-red-100';
                        } else {
                          btnStyle =
                            'border-blue-900/40 bg-[#040914] text-[#7A92B8] opacity-70';
                        }
                      }
                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={selectedOption !== null}
                          onClick={() => handleSelectOption(idx)}
                          className={`flex min-h-[52px] w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left text-sm font-medium transition-colors ${btnStyle}`}
                        >
                          <span>{opt}</span>
                          {selectedOption !== null && isCorrect && (
                            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
                          )}
                          {selectedOption !== null && isPicked && !isCorrect && (
                            <XCircle className="h-5 w-5 shrink-0 text-red-400" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {selectedOption !== null && (
                    <div className="mt-4 rounded-2xl border border-blue-800/50 bg-[#071124] p-4">
                      <p className="text-sm leading-relaxed text-[#E4ECF9]">
                        {currentQuestion.explanation}
                      </p>
                      <button
                        type="button"
                        onClick={handleNext}
                        className="mt-4 flex min-h-[44px] items-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white hover:bg-blue-500"
                      >
                        <span>
                          {currentIdx + 1 >= questions.length
                            ? isRw
                              ? 'Reba amanota'
                              : 'See results'
                            : isRw
                            ? 'Ikibazo gikurikira'
                            : 'Next question'}
                        </span>
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex min-h-[210px] flex-col items-center justify-center gap-3 text-center">
                  <Gamepad2 className="h-10 w-10 text-sky-400" />
                  <p className="max-w-sm text-sm text-[#C8D7F2]">
                    {isRw
                      ? 'Hitamo isomo hejuru kugira ngo Gemini itegure ibibazo bishya bikwiranye na Level yawe.'
                      : 'Pick a subject above to generate a fresh quiz matched to your current level.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => void startQuiz(selectedSubject)}
                    className="mt-1 min-h-[46px] rounded-2xl bg-blue-600 px-6 text-sm font-semibold text-white hover:bg-blue-500"
                  >
                    {isRw
                      ? `Tangira Quiz ya ${selectedSubject}`
                      : `Start ${selectedSubject} Quiz`}
                  </button>
                </div>
              )}
            </div>
          </section>

          {/* Rewards & Progress Sidebar */}
          <aside className="surface-panel space-y-4 rounded-3xl p-5 sm:p-6 lg:col-span-4">
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <Award className="h-4 w-4 text-amber-300" />
              <span>{isRw ? 'Ibihembo byawe (Rewards)' : 'Your Rewards'}</span>
            </div>

            {gameStats.rewards.length === 0 ? (
              <p className="text-xs leading-relaxed text-[#8FA5CA]">
                {isRw
                  ? 'Rangiza quiz yawe ya mbere kugira ngo ubone ibihembo.'
                  : 'Complete your first quiz to unlock rewards.'}
              </p>
            ) : (
              <ul className="space-y-2.5">
                {gameStats.rewards.map((reward) => (
                  <li
                    key={reward}
                    className="flex items-center gap-2.5 rounded-2xl border border-amber-500/30 bg-[#0A1326] px-3.5 py-2.5 text-sm font-medium text-amber-100"
                  >
                    <Trophy className="h-4 w-4 shrink-0 text-amber-300" />
                    <span>{reward}</span>
                  </li>
                ))}
              </ul>
            )}

            <div className="space-y-2 border-t border-blue-900/40 pt-4 text-xs text-[#9BB0D3]">
              <div className="flex justify-between">
                <span>{isRw ? 'Quiz warangije' : 'Quizzes completed'}</span>
                <span className="font-mono text-white tabular-nums">
                  {gameStats.quizzesCompleted}
                </span>
              </div>
              <div className="flex justify-between">
                <span>{isRw ? 'Ibisubizo by’ukuri' : 'Correct answers'}</span>
                <span className="font-mono text-white tabular-nums">
                  {gameStats.totalCorrect} / {gameStats.totalAnswered}
                </span>
              </div>
              <div className="flex justify-between">
                <span>{isRw ? 'Amanota meza cyane' : 'Best score'}</span>
                <span className="font-mono text-sky-300 tabular-nums">
                  {gameStats.bestScorePercent}%
                </span>
              </div>
            </div>
          </aside>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          <SnakeMiniGame language={language} />
          <TicTacToeMiniGame language={language} />
        </div>
      )}
    </div>
  );
};

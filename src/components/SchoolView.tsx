import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Lightbulb,
  Search,
  Sparkles,
  Trophy,
} from 'lucide-react';
import type { Language, LessonProgress, TrackId } from '../types';
import { SCHOOL_TRACKS, TOTAL_LESSONS } from '../data/schoolData';

interface SchoolViewProps {
  language: Language;
  progress: Record<string, LessonProgress>;
  onSaveLessonProgress: (lessonId: string, update: Partial<LessonProgress>, earnedXp?: number) => void;
  onAskAiTutor?: (prompt: string) => void;
}

interface FullLessonData {
  number: number; // 1 to 200
  chapter: number; // 1 to 20 (1-10 -> Ch1, 11-20 -> Ch2...)
  titleRw: string;
  titleEn: string;
  objectiveRw: string;
  objectiveEn: string;
  explanationRw: string[];
  explanationEn: string[];
  examples: Array<{ title: string; rw: string; en: string }>;
  vocabulary: Array<{ term: string; rw: string; en: string }>;
  exercises: Array<{ qRw: string; qEn: string; ansRw: string; ansEn: string }>;
  quiz: Array<{
    qRw: string;
    qEn: string;
    optionsRw: string[];
    optionsEn: string[];
    correctIndex: number;
    expRw: string;
    expEn: string;
  }>;
  summaryRw: string;
  summaryEn: string;
  reflectionRw: string;
  reflectionEn: string;
}

// Helper to generate rich 250-lesson structure dynamically per track (+50 added)
function getOrGenerate250Lessons(trackId: TrackId): FullLessonData[] {
  const track = SCHOOL_TRACKS.find((t) => t.id === trackId) || SCHOOL_TRACKS[0];
  const baseNameRw = track.titleRw.replace(/^[A-Z0-9\-\.\s]+:\s*/, '');
  const baseNameEn = track.titleEn.replace(/^[A-Z0-9\-\.\s]+:\s*/, '');

  const list: FullLessonData[] = [];
  for (let i = 1; i <= 250; i++) {
    const chapter = Math.ceil(i / 10);
    const difficulty = i <= 75 ? 'Ibanze (Beginner)' : i <= 175 ? 'Hagati (Intermediate)' : 'Byisumbuye (Advanced)';

    list.push({
      number: i,
      chapter,
      titleRw: `Lesson ${i}: ${baseNameRw} - Ingingo ya ${i} (${difficulty})`,
      titleEn: `Lesson ${i}: ${baseNameEn} - Topic ${i} (${difficulty})`,
      objectiveRw: `Kwiga no gusobanukirwa neza ibanga rya ${baseNameRw} mu ntambwe ya ${i}.`,
      objectiveEn: `Mastering core concept #${i} in ${baseNameEn} with practical understanding.`,
      explanationRw: [
        `Igice cya 1: Muri iyi lesson ya ${i}, twiga ku ngingo y’ingenzi ya ${baseNameRw}. Ibi bituma umunyeshuri asobanukirwa n’uburyo bwo gukemura ibibazo bifatika mu buzima bwa buri munsi cyangwa mu kazi.`,
        `Igice cya 2: Dukurikije gahunda ya ${trackId}, intambwe ya ${i} ishingiye ku mategeko n’imbonerahamwe yemejwe. Tugenda tuzamura uburemere buhoro buhoro kugira ngo umunyeshuri atatakara.`,
        `Igice cya 3: Mu Rwanda no ku isi yose, kumenya ubu bumenyi bifasha abanyeshuri gutsinda ibizamini bya Leta no kubona ubushobozi bukomeye bw’umwuga.`,
      ],
      explanationEn: [
        `Part 1: In lesson ${i}, we explore fundamental principles of ${baseNameEn}, building practical problem-solving skills.`,
        `Part 2: Following curriculum track ${idClean(trackId)}, this step progresses naturally from foundational rules to advanced applications.`,
        `Part 3: Nationally and globally, this proficiency prepares learners for academic excellence and career success.`,
      ],
      examples: [
        {
          title: 'Urugero rwa 1 (Mu Rwanda)',
          rw: `Mu mujyi wa Kigali cyangwa se i Rwamagana, ibi bikoreshwa mu mishinga y’ikoranabuhanga no mu buzima bw'abaturage.`,
          en: `In Kigali or Rwamagana, this concept applies directly to local tech and community projects.`,
        },
        {
          title: 'Urugero rwa 2 (Ubuzima bwite)',
          rw: `Iyo ubishyize mu bikorwa bya buri munsi, bikiza igihe kandi bigatuma ibikorwa byose bigenda neza.`,
          en: `Applied daily, it saves time and ensures smooth and error-free execution.`,
        },
        {
          title: 'Urugero rwa 3 (Ku rwego rw’isi)',
          rw: `Abahanga ku isi yose bakoresha ubu buryo mu bigo bikomeye nka Google, NASA na za kaminuza zikomeye.`,
          en: `Global experts use this exact framework in leading institutions like Google and top universities.`,
        },
      ],
      vocabulary: [
        { term: 'Intego (Objective)', rw: 'Icyo isomo rigamije kugeraho.', en: 'The goal of the lesson.' },
        { term: 'Ubumenyi (Skill)', rw: 'Ubushobozi bwo gukora ikintu neza.', en: 'The ability to perform a task well.' },
        { term: 'Imyitozo (Practice)', rw: 'Ibikorwa bifasha kwibuka no gusobanukirwa.', en: 'Exercises reinforcing learning.' },
      ],
      exercises: [
        {
          qRw: `Umwitozo 1: Sobanura muri make icyo wize muri Lesson ${i}.`,
          qEn: `Exercise 1: Summarize what you learned in Lesson ${i}.`,
          ansRw: `Igisubizo: Nize ko ${baseNameName(baseNameRw)} igira akamaro gakomeye mu gukemura ibibazo.`,
          ansEn: `Answer: Learned that ${baseNameEn} plays a vital role in problem solving.`,
        },
        {
          qRw: `Umwitozo 2: Tanga urugero rumwe rwerekana uyu mutwe mu buzima bw'u Rwanda.`,
          qEn: `Exercise 2: Give one real-world Rwandan example for this topic.`,
          ansRw: `Igisubizo: Gukoresha ubu bumenyi mu iterambere ry'abaturage ba Kigali n'intara.`,
          ansEn: `Answer: Applying this knowledge in community development across Rwanda.`,
        },
        {
          qRw: `Umwitozo 3: Ni iki cyakorwa kugira ngo wongere ubumenyi bwawe kuri iyi ngingo?`,
          qEn: `Exercise 3: How can you further deepen your mastery of this topic?`,
          ansRw: `Igisubizo: Gukora imyitozo myinshi no kubaza AI cyangwa mwarimu igihe hari icyo utumva.`,
          ansEn: `Answer: Practicing regularly and asking AI or teachers when stuck.`,
        },
        {
          qRw: `Umwitozo 4: Kora isesengura ry'uburyo bwo gutsinda ikizamini kuri iyi ngingo.`,
          qEn: `Exercise 4: Analyze exam success strategies for this topic.`,
          ansRw: `Igisubizo: Gusubiramo inyandiko zo kwiga no gukora quiz zose.`,
          ansEn: `Answer: Reviewing notes thoroughly and completing all quizzes.`,
        },
        {
          qRw: `Umwitozo 5: Sobanura icyo wamarira abandi ukoresheje ubu bumenyi.`,
          qEn: `Exercise 5: Explain how you can help others with this skill.`,
          ansRw: `Igisubizo: Kubigisha no kubereka uburyo bworoshye bwo gusobanukirwa.`,
          ansEn: `Answer: Tutoring peers and showing them simplified methods.`,
        },
      ],
      quiz: [
        {
          qRw: `Quiz 1: Ni iki cy’ingenzi muri Lesson ${i}?`,
          qEn: `Quiz 1: What is most essential in Lesson ${i}?`,
          optionsRw: [baseNameRw, 'Nta na kimwe', 'Amakuru y’ibihuha'],
          optionsEn: [baseNameEn, 'None of the above', 'Rumors'],
          correctIndex: 0,
          expRw: `Nibyo, ${baseNameRw} ni yo ngingo nyamukuru.`,
          expEn: `Correct, ${baseNameEn} is the core subject.`,
        },
        {
          qRw: `Quiz 2: Ubu bumenyi bufite akahe kamaro?`,
          qEn: `Quiz 2: What is the benefit of this knowledge?`,
          optionsRw: ['Gufasha gutsinda no gukemura ibibazo', 'Gutakaza igihe', 'Kuryama gusa'],
          optionsEn: ['Aids success and problem solving', 'Wasting time', 'Sleeping only'],
          correctIndex: 0,
          expRw: 'Bifasha mu iterambere no mu bizamini.',
          expEn: 'It builds professional and academic capability.',
        },
        {
          qRw: `Quiz 3: Ni hehe hashobora gushyirwa mu bikorwa ubu bumenyi?`,
          qEn: `Quiz 3: Where can this be applied?`,
          optionsRw: ['Mu Rwanda no ku isi yose', 'Muri mudasobwa yangiritse gusa', 'Ntaho na rimwe'],
          optionsEn: ['In Rwanda and globally', 'On broken computers only', 'Nowhere'],
          correctIndex: 0,
          expRw: 'Ubu bumenyi bufite agaciro hose ku isi.',
          expEn: 'This skill has universal application.',
        },
        {
          qRw: `Quiz 4: Ingingo ya ${i} ifitanye isano n’iyihe?`,
          qEn: `Quiz 4: Topic ${i} relates to which domain?`,
          optionsRw: [baseNameRw, 'Imikino y’amahirwe', 'Umuziki wonyine'],
          optionsEn: [baseNameEn, 'Gambling', 'Music only'],
          correctIndex: 0,
          expRw: 'Ifitanye isano n’iyi somo nyirizina.',
          expEn: 'Directly linked to this study track.',
        },
        {
          qRw: `Quiz 5: Ni iki cyakorwa nyuma yo kurangiza iyi lesson?`,
          qEn: `Quiz 5: What should follow completing this lesson?`,
          optionsRw: ['Gukomeza ku lesson ikurikira', 'Gusiba app', 'Kureka kwiga'],
          optionsEn: ['Proceed to the next lesson', 'Delete app', 'Quit learning'],
          correctIndex: 0,
          expRw: 'Ugomba gukomeza ku lesson ya nyuma kugira ngo utsinde.',
          expEn: 'Always advance to subsequent lessons to master the track.',
        },
      ],
      summaryRw: `Incamake: Lesson ${i} yibanda kuri ${baseNameRw}, ifasha umunyeshuri gukomeza urugendo rwo gutsinda.`,
      summaryEn: `Summary: Lesson ${i} focuses on ${baseNameEn}, keeping learners advancing steadily.`,
      reflectionRw: `Gutekerezaho: Ni gute wakoresha ibyo wize muri Lesson ${i} kugira ngo uhindure ubuzima bw'abaturage bawe?`,
      reflectionEn: `Reflection: How can you apply Lesson ${i} insights to positively impact your community?`,
    });
  }
  return list;
}

function idClean(s: string) {
  return s;
}
function baseNameName(s: string) {
  return s;
}

export const SchoolView: React.FC<SchoolViewProps> = ({
  language,
  progress,
  onSaveLessonProgress,
  onAskAiTutor,
}) => {
  const isRw = language === 'rw';
  const [selectedTrackId, setSelectedTrackId] = useState<TrackId>('P1-P3');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedChapter, setSelectedChapter] = useState<number>(1);
  const [selectedLessonNum, setSelectedLessonNum] = useState<number>(1);
  const [subPart, setSubPart] = useState<number>(1); // Igice 1, 2, 3
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);

  const activeTrack = useMemo(
    () => SCHOOL_TRACKS.find((t) => t.id === selectedTrackId) || SCHOOL_TRACKS[0],
    [selectedTrackId]
  );

  const allLessons250 = useMemo(() => getOrGenerate250Lessons(activeTrack.id), [activeTrack.id]);

  const filteredLessons = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) {
      // Filter by chapter (10 lessons per chapter)
      const start = (selectedChapter - 1) * 10 + 1;
      const end = selectedChapter * 10;
      return allLessons250.filter((l) => l.number >= start && l.number <= end);
    }
    return allLessons250.filter(
      (l) =>
        l.number.toString() === q ||
        l.titleRw.toLowerCase().includes(q) ||
        l.titleEn.toLowerCase().includes(q)
    );
  }, [allLessons250, searchQuery, selectedChapter]);

  const activeLesson = useMemo(
    () =>
      allLessons250.find((l) => l.number === selectedLessonNum) ||
      allLessons250[0],
    [allLessons250, selectedLessonNum]
  );

  const completedCount = useMemo(
    () => allLessons250.filter((l) => progress[`${activeTrack.id}-${l.number}`]?.completed).length,
    [allLessons250, progress, activeTrack.id]
  );

  const totalScoreEarned = useMemo(
    () =>
      allLessons250.reduce(
        (sum, l) => sum + (progress[`${activeTrack.id}-${l.number}`]?.bestScore || 0),
        0
      ),
    [allLessons250, progress, activeTrack.id]
  );

  const currentLessonKey = `${activeTrack.id}-${activeLesson.number}`;
  const currentLessonProgress = progress[currentLessonKey];

  const handleSelectTrack = (id: TrackId) => {
    setSelectedTrackId(id);
    setSelectedChapter(1);
    setSelectedLessonNum(1);
    setSubPart(1);
    setQuizAnswers({});
    setQuizSubmitted(false);
    setSearchQuery('');
  };

  const handleSelectLessonNum = (num: number) => {
    setSelectedLessonNum(num);
    setSubPart(1);
    setQuizAnswers({});
    setQuizSubmitted(false);
  };

  const handleSubmitQuiz = () => {
    let score = 0;
    activeLesson.quiz.forEach((q, idx) => {
      if (quizAnswers[`q-${idx}`] === q.correctIndex) score += 1;
    });
    const prevBest = currentLessonProgress?.bestScore || 0;
    const isNewCompletion = !currentLessonProgress?.completed;
    onSaveLessonProgress(
      currentLessonKey,
      {
        completed: true,
        bestScore: Math.max(prevBest, score),
        totalQuestions: activeLesson.quiz.length,
        completedAt: new Date().toISOString().slice(0, 10),
      },
      isNewCompletion ? 20 : score > prevBest ? 10 : 5
    );
    setQuizSubmitted(true);
  };

  const overallPercent = Math.round((completedCount / 250) * 100);

  return (
    <div className="flex flex-col gap-4 pb-6">
      {/* Header Banner & 250-Lesson Progress */}
      <section className="surface-panel rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-blue-600 px-2 py-0.5 text-[10px] font-bold text-white">
                250 LESSONS
              </span>
              <p className="text-xs font-medium text-sky-300">
                {isRw ? 'Primary 1–6 · Secondary 1–6 · Kaminuza 1–3' : 'Full Curriculum 1–250'}
              </p>
            </div>
            <h1 className="mt-1 text-xl font-bold text-white sm:text-2xl">
              {isRw ? activeTrack.titleRw : activeTrack.titleEn}
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <div>
              <p className="text-[10px] text-[#8FA5CA]">
                {isRw ? 'Aho ugeze' : 'Progress'}
              </p>
              <p className="font-mono text-lg font-bold text-white tabular-nums">
                {completedCount}/250
                <span className="ml-1 text-xs font-normal text-sky-300">
                  ({overallPercent}%)
                </span>
              </p>
            </div>
            <div>
              <p className="text-[10px] text-[#8FA5CA]">
                {isRw ? 'Amanota' : 'Score'}
              </p>
              <p className="font-mono text-lg font-bold text-sky-300 tabular-nums">
                {totalScoreEarned}/1250
              </p>
            </div>
          </div>
        </div>

        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#0E1B36]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-blue-500 to-sky-400 transition-all"
            style={{ width: `${Math.max(overallPercent, completedCount > 0 ? 3 : 0)}%` }}
          />
        </div>
      </section>

      {/* Track Selector Strip */}
      <section>
        <div className="flex gap-1.5 overflow-x-auto pb-1.5 no-scrollbar">
          {SCHOOL_TRACKS.map((track) => {
            const active = track.id === selectedTrackId;
            return (
              <button
                key={track.id}
                type="button"
                onClick={() => handleSelectTrack(track.id)}
                className={`flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-xl border px-3 text-left text-xs font-semibold whitespace-nowrap transition-colors ${
                  active
                    ? 'border-blue-500 bg-blue-600 text-white'
                    : 'border-blue-900/50 bg-[#071021] text-[#A9BCE0] hover:border-blue-500/40 hover:text-white'
                }`}
              >
                <span>{track.id}</span>
                <span className="hidden sm:inline">
                  {(isRw ? track.titleRw : track.titleEn).slice(0, 30)}...
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Chapters (1-25) & Search */}
      <section className="surface-panel rounded-2xl p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-sky-300">
            <BookOpen className="h-4 w-4" />
            <span>{isRw ? 'Ibice 25 (Chapters: 10 lessons kuri buri gice)' : '25 Chapters (10 lessons each)'}</span>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-[#6F86AE]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isRw ? 'Shakisha lesson (urugero: 37)...' : 'Search lesson # or title...'}
              className="min-h-[36px] w-full rounded-xl border border-blue-900/60 bg-[#040914] pl-8 pr-3 text-xs text-white placeholder-[#6F86AE] focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Chapter Pills (1 to 25) */}
        {!searchQuery.trim() && (
          <div className="flex gap-1 overflow-x-auto pb-1 no-scrollbar">
            {Array.from({ length: 25 }, (_, i) => i + 1).map((chNum) => {
              const active = selectedChapter === chNum;
              const startL = (chNum - 1) * 10 + 1;
              const endL = chNum * 10;
              const chDone = allLessons250
                .slice(startL - 1, endL)
                .filter((l: any) => progress[`${activeTrack.id}-${l.number}`]?.completed).length;

              return (
                <button
                  key={chNum}
                  type="button"
                  onClick={() => setSelectedChapter(chNum)}
                  className={`flex min-h-[34px] shrink-0 items-center gap-1 rounded-lg border px-2.5 text-[11px] font-semibold transition-colors ${
                    active
                      ? 'border-sky-400 bg-blue-600 text-white'
                      : 'border-blue-900/40 bg-[#040914] text-[#9BB0D3] hover:text-white'
                  }`}
                >
                  <span>Ch {chNum}</span>
                  <span className="font-mono text-[10px] text-sky-300">({chDone}/10)</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Lesson Number Selector (1..200 filtered) */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {filteredLessons.map((les) => {
            const active = les.number === activeLesson.number;
            const done = progress[`${activeTrack.id}-${les.number}`]?.completed;
            return (
              <button
                key={les.number}
                type="button"
                onClick={() => handleSelectLessonNum(les.number)}
                className={`flex min-h-[38px] shrink-0 items-center gap-1 rounded-xl border px-3 text-xs font-bold transition-colors ${
                  active
                    ? 'border-sky-400 bg-sky-600 text-white'
                    : done
                    ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-200'
                    : 'border-blue-900/50 bg-[#040914] text-[#9BB0D3] hover:text-white'
                }`}
              >
                <span>#{les.number}</span>
                {done && <CheckCircle2 className="h-3 w-3 text-emerald-400" />}
              </button>
            );
          })}
        </div>
      </section>

      {/* Active Lesson Full Content (8 Sections) */}
      <article className="surface-panel rounded-3xl p-4 sm:p-6 space-y-4">
        {/* Lesson Header */}
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-blue-900/40 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-sky-500/20 px-2 py-0.5 font-mono text-xs font-bold text-sky-300">
                Lesson {activeLesson.number} / 200 (Chapter {activeLesson.chapter})
              </span>
              {currentLessonProgress?.completed && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-300">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Byarangiye ({currentLessonProgress.bestScore}/5)</span>
                </span>
              )}
            </div>
            <h2 className="mt-1 text-lg font-bold text-white sm:text-xl">
              {isRw ? activeLesson.titleRw : activeLesson.titleEn}
            </h2>
          </div>

          {onAskAiTutor && (
            <button
              type="button"
              onClick={() =>
                onAskAiTutor(
                  isRw
                    ? `Ndi kwiga Lesson ${activeLesson.number} (${activeLesson.titleRw}). Nyamuneka mfashe umpe ibisobanuro byimbitse n'izindi ngero.`
                    : `I am studying Lesson ${activeLesson.number} (${activeLesson.titleEn}). Please tutor me further.`
                )
              }
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-blue-600 px-3 text-xs font-semibold text-white hover:bg-blue-500"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{isRw ? 'Baza Mwarimu (AI)' : 'Ask AI Teacher'}</span>
            </button>
          )}
        </div>

        {/* Part Tabs (Igice 1, 2, 3...) */}
        <div className="flex gap-2 rounded-xl bg-[#040914] p-1">
          {[
            { id: 1, label: isRw ? '1. Intego & Ibisobanuro' : '1. Objective & Explanation' },
            { id: 2, label: isRw ? '2. Ingero & Amagambo' : '2. Examples & Vocabulary' },
            { id: 3, label: isRw ? '3. Imyitozo & Quiz' : '3. Exercises & Quiz' },
          ].map((part) => (
            <button
              key={part.id}
              type="button"
              onClick={() => setSubPart(part.id)}
              className={`min-h-[34px] flex-1 rounded-lg text-xs font-semibold transition-colors ${
                subPart === part.id
                  ? 'bg-blue-600 text-white'
                  : 'text-[#9BB0D3] hover:text-white'
              }`}
            >
              {part.label}
            </button>
          ))}
        </div>

        {subPart === 1 && (
          <div className="space-y-4">
            {/* 1. Intego y'isomo */}
            <div className="rounded-2xl border border-sky-500/30 bg-sky-950/20 p-4">
              <div className="flex items-center gap-2 text-xs font-bold text-sky-300">
                <TargetIcon className="h-4 w-4" />
                <span>{isRw ? '1. Intego y’Isomo' : '1. Lesson Objective'}</span>
              </div>
              <p className="mt-1.5 text-sm text-white">
                {isRw ? activeLesson.objectiveRw : activeLesson.objectiveEn}
              </p>
            </div>

            {/* 2. Ibisobanuro Birambuye */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wide text-[#7E96BE]">
                {isRw ? '2. Ibisobanuro Birambuye (Intambwe ku yindi)' : '2. Detailed Explanation'}
              </h3>
              <div className="space-y-2.5 text-[14px] leading-relaxed text-[#D8E3F6]">
                {(isRw ? activeLesson.explanationRw : activeLesson.explanationEn).map((para, idx) => (
                  <p key={idx} className="rounded-xl border border-blue-900/40 bg-[#040914] p-3.5">
                    {para}
                  </p>
                ))}
              </div>
            </div>
          </div>
        )}

        {subPart === 2 && (
          <div className="space-y-4">
            {/* 3. Ingero 3 zifatika */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wide text-sky-300">
                {isRw ? '3. Ingero 3 Zifatika (Rwanda n’Isi)' : '3. Three Real-World Examples'}
              </h3>
              <div className="mt-2.5 grid gap-2.5 sm:grid-cols-3">
                {activeLesson.examples.map((ex, idx) => (
                  <div key={idx} className="rounded-xl border border-blue-900/50 bg-[#040914] p-3.5">
                    <p className="text-xs font-bold text-sky-300">{ex.title}</p>
                    <p className="mt-1 text-xs leading-relaxed text-[#D8E3F6]">
                      {isRw ? ex.rw : ex.en}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* 4. Amagambo Mashya */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wide text-[#7E96BE]">
                {isRw ? '4. Amagambo Mashya n’Ibisobanuro' : '4. New Vocabulary'}
              </h3>
              <div className="mt-2.5 space-y-2">
                {activeLesson.vocabulary.map((voc, idx) => (
                  <div key={idx} className="flex items-center justify-between rounded-xl border border-blue-900/40 bg-[#040914] px-3.5 py-2.5 text-xs">
                    <span className="font-bold text-white">{voc.term}</span>
                    <span className="text-[#9BB0D3]">{isRw ? voc.rw : voc.en}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {subPart === 3 && (
          <div className="space-y-5">
            {/* 5. Imyitozo 5 n'ibisubizo */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wide text-amber-300">
                {isRw ? '5. Imyitozo 5 n’Ibisobanuro Byayo' : '5. Five Exercises with Solutions'}
              </h3>
              <div className="mt-2.5 space-y-3">
                {activeLesson.exercises.map((ex, idx) => (
                  <div key={idx} className="rounded-xl border border-amber-500/25 bg-amber-950/15 p-3.5">
                    <p className="text-xs font-semibold text-white">
                      {isRw ? ex.qRw : ex.qEn}
                    </p>
                    <p className="mt-1 font-mono text-xs text-amber-200">
                      {isRw ? ex.ansRw : ex.ansEn}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* 6. Quiz 5 */}
            <div className="border-t border-blue-900/40 pt-4">
              <h3 className="text-xs font-bold uppercase tracking-wide text-sky-300">
                {isRw ? '6. Quiz y’Isomo (Amanota)' : '6. Lesson Quiz'}
              </h3>
              <div className="mt-3 space-y-3.5">
                {activeLesson.quiz.map((q, qIdx) => {
                  const picked = quizAnswers[`q-${qIdx}`];
                  const options = isRw ? q.optionsRw : q.optionsEn;
                  return (
                    <div key={qIdx} className="rounded-xl border border-blue-900/50 bg-[#040914] p-3.5">
                      <p className="text-xs font-semibold text-white">
                        {qIdx + 1}. {isRw ? q.qRw : q.qEn}
                      </p>
                      <div className="mt-2 grid gap-1.5">
                        {options.map((opt, optIdx) => {
                          const isPicked = picked === optIdx;
                          const isRight = q.correctIndex === optIdx;
                          let st = 'border-blue-900/50 bg-[#071021] text-[#C8D7F2]';
                          if (quizSubmitted) {
                            if (isRight) st = 'border-emerald-500/60 bg-emerald-950/40 text-emerald-100';
                            else if (isPicked) st = 'border-red-500/60 bg-red-950/40 text-red-100';
                          } else if (isPicked) {
                            st = 'border-sky-500 bg-sky-600/30 text-white';
                          }
                          return (
                            <button
                              key={optIdx}
                              type="button"
                              disabled={quizSubmitted}
                              onClick={() => setQuizAnswers((prev) => ({ ...prev, [`q-${qIdx}`]: optIdx }))}
                              className={`min-h-[36px] rounded-lg border px-3 text-left text-xs transition-colors ${st}`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {quizSubmitted && (
                        <p className="mt-2 text-[11px] text-sky-300">
                          {isRw ? q.expRw : q.expEn}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                {!quizSubmitted ? (
                  <button
                    type="button"
                    disabled={activeLesson.quiz.some((_, i) => quizAnswers[`q-${i}`] === undefined)}
                    onClick={handleSubmitQuiz}
                    className="min-h-[42px] rounded-xl bg-blue-600 px-5 text-xs font-bold text-white hover:bg-blue-500 disabled:opacity-40"
                  >
                    {isRw ? 'Emeza Quiz & Bika Amanota' : 'Submit Quiz & Save Score'}
                  </button>
                ) : (
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs font-bold text-sky-300">
                      {isRw ? 'Amanota:' : 'Score:'}{' '}
                      {activeLesson.quiz.filter((q, i) => quizAnswers[`q-${i}`] === q.correctIndex).length} / 5
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setQuizAnswers({});
                        setQuizSubmitted(false);
                      }}
                      className="min-h-[36px] rounded-xl border border-blue-900/60 px-3 text-xs font-semibold text-blue-200"
                    >
                      {isRw ? 'Ongera' : 'Retake'}
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* 7. Summary & 8. Reflection */}
            <div className="grid gap-3 pt-3 sm:grid-cols-2">
              <div className="rounded-xl border border-blue-900/50 bg-[#040914] p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-sky-300">
                  <Lightbulb className="h-3.5 w-3.5" />
                  <span>{isRw ? '7. Summary yo Kwibuka' : '7. Quick Summary'}</span>
                </div>
                <p className="mt-1 text-xs text-[#D8E3F6]">
                  {isRw ? activeLesson.summaryRw : activeLesson.summaryEn}
                </p>
              </div>

              <div className="rounded-xl border border-violet-500/30 bg-violet-950/25 p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-violet-300">
                  <HelpCircle className="h-3.5 w-3.5" />
                  <span>{isRw ? '8. Ikibazo cyo Gutekerezaho' : '8. Reflection Question'}</span>
                </div>
                <p className="mt-1 text-xs text-violet-100">
                  {isRw ? activeLesson.reflectionRw : activeLesson.reflectionEn}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Prev / Next Lesson Navigation Buttons */}
        <div className="flex items-center justify-between border-t border-blue-900/40 pt-4">
          <button
            type="button"
            disabled={activeLesson.number <= 1}
            onClick={() => handleSelectLessonNum(activeLesson.number - 1)}
            className="flex min-h-[38px] items-center gap-1 rounded-xl border border-blue-900/60 px-3 text-xs font-semibold text-blue-200 disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>{isRw ? 'Lesson Ishize' : 'Prev Lesson'}</span>
          </button>

          <span className="font-mono text-xs text-[#7E96BE]">
            Lesson {activeLesson.number} / 200
          </span>

          <button
            type="button"
            disabled={activeLesson.number >= 200}
            onClick={() => handleSelectLessonNum(activeLesson.number + 1)}
            className="flex min-h-[38px] items-center gap-1 rounded-xl bg-blue-600 px-3 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-40"
          >
            <span>{isRw ? 'Lesson Ikurikira' : 'Next Lesson'}</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </article>
    </div>
  );
};

function TargetIcon(props: { className?: string }) {
  return <Trophy className={props.className} />;
}

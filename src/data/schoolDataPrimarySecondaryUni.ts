import type { SubjectTrack } from '../types';

export const PRIMARY_SECONDARY_UNI_TRACKS: SubjectTrack[] = [
  // --- PRIMARY (P1 - P6) ---
  {
    id: 'P1-P3',
    titleRw: 'Primary 1 - 3: Kinyarwanda, English, Imibare & Science',
    titleEn: 'Primary 1 - 3: Kinyarwanda, English, Math & Science',
    subtitleRw: 'Gusoma, kwandika, imibare y’ibanze, ubuzima bwa buri munsi (Rwanda)',
    subtitleEn: 'Reading, writing, basic arithmetic, and natural science (Rwanda)',
    accentHex: '#22C55E',
    lessons: [
      {
        id: 'p1-1',
        trackId: 'P1-P3',
        order: 1,
        titleRw: 'P1: Kwandika no gusoma neza mu Kinyarwanda',
        titleEn: 'P1: Reading & Writing in Kinyarwanda',
        explanationRw: 'Mu mwaka wa mbere w’amashuri abanza (Primary 1), abana bitozwa inyuguti zose z’Ikinyarwanda, amajwi yazo, n’uko baziteranya bakora amagambo nka "mama", "papa", "ikawa", "umusizi".',
        explanationEn: 'In Primary 1, learners master Kinyarwanda vowels, consonants, syllables, and blending them into everyday words.',
        exampleRw: 'Urugero: a, e, i, o, u — m + a = ma, pa + pa = papa.',
        exampleEn: 'Example: a, e, i, o, u — m + a = ma, pa + pa = papa.',
        exerciseRw: 'Andika amagambo 5 y’inyuguti enye uzi mu Kinyarwanda.',
        exerciseEn: 'Write 5 words in Kinyarwanda.',
        quiz: [
          {
            id: 'p1q1',
            questionRw: 'Ijwi ry’ibanze mu ijambo "Imana" ni irihe?',
            questionEn: 'What is the starting sound in "Imana"?',
            optionsRw: ['I', 'M', 'N'],
            optionsEn: ['I', 'M', 'N'],
            correctIndex: 0,
            explanationRw: 'Ijambo "Imana" ritangira n’inyuguti "I".',
            explanationEn: '"Imana" starts with the letter "I".',
          },
        ],
      },
      {
        id: 'p1-2',
        trackId: 'P1-P3',
        order: 2,
        titleRw: 'P2–P3: Imibare y’ibanze (Addition & Subtraction)',
        titleEn: 'P2–P3: Basic Arithmetic (Addition & Subtraction)',
        explanationRw: 'Kwiyongera (Addition, +) no kugabanyuka (Subtraction, -) mu mibare kuva kuri 0 kugeza ku 1000. Gukemura utubazo tworohera abana.',
        explanationEn: 'Addition and subtraction from 0 to 1000 with real-life word problems.',
        exampleRw: 'Niba ufite amapaki 15 y’amata ukagurisha 7, hasigaraho 8 (15 - 7 = 8).',
        exampleEn: 'If you have 15 packets of milk and sell 7, you have 8 left (15 - 7 = 8).',
        exerciseRw: 'Kora uyu mubare: 48 + 27 = ?',
        exerciseEn: 'Solve: 48 + 27 = ?',
        quiz: [
          {
            id: 'p2q1',
            questionRw: 'Barura: 35 + 24 = ?',
            questionEn: 'Calculate: 35 + 24 = ?',
            optionsRw: ['59', '51', '60'],
            optionsEn: ['59', '51', '60'],
            correctIndex: 0,
            explanationRw: '30+20=50, 5+4=9, rero 59.',
            explanationEn: '30+20=50, 5+4=9, total is 59.',
          },
        ],
      },
    ],
  },
  {
    id: 'P4-P6',
    titleRw: 'Primary 4 - 6: Science, ICT, Social Studies & English',
    titleEn: 'Primary 4 - 6: Science, ICT, Social Studies & English',
    subtitleRw: 'Ubumenyi bw’isi, ikoranabuhanga ry’ibanze, ubuzima n’indimi',
    subtitleEn: 'Elementary science, ICT, geography, and English grammar',
    accentHex: '#38BDF8',
    lessons: [
      {
        id: 'p4-1',
        trackId: 'P4-P6',
        order: 1,
        titleRw: 'P4: Umubiri w’umuntu n’isuku',
        titleEn: 'P4: Human Body & Hygiene',
        explanationRw: 'Kumenya ingingo z’umubiri (amaboko, amaguru, umutima, amaso) n’uburyo bwo kwitaho ushiraho isuku yo gukaraba intoki n’amazi meza.',
        explanationEn: 'Understanding human body parts and maintaining hygiene through clean water and handwashing.',
        exampleRw: 'Gukaraba intoki n’isabune mbere yo kurya kurinda indwara z’impiswi.',
        exampleEn: 'Washing hands with soap before eating prevents water-borne diseases.',
        exerciseRw: 'Tondekanya ibikorwa 3 by’isuku ukora buri munsi mu gitondo.',
        exerciseEn: 'List 3 hygiene habits you practice every morning.',
        quiz: [
          {
            id: 'p4q1',
            questionRw: 'Kuki ari ngombwa gukaraba intoki n’isabune?',
            questionEn: 'Why is it important to wash hands with soap?',
            optionsRw: ['Kugira ngo twice mikorobe n’udukoko', 'Kugira ngo twihute', 'Kugira ngo twambarire neza'],
            optionsEn: ['To kill germs and microbes', 'To run faster', 'To wear clothes well'],
            correctIndex: 0,
            explanationRw: 'Isabune yica mikorobe zitera indwara.',
            explanationEn: 'Soap effectively removes and kills disease-causing germs.',
          },
        ],
      },
    ],
  },

  // --- SECONDARY (S1 - S6) ---
  {
    id: 'S1-S3',
    titleRw: 'Ordinary Level (S1 - S3): Imibare, Physics, Chemistry, Biology & ICT',
    titleEn: 'Ordinary Level (S1 - S3): Math, Physics, Chemistry, Biology & ICT',
    subtitleRw: 'Algebra, Science y’ibanze, ikoranabuhanga n’indimi z’amahanga',
    subtitleEn: 'Algebra, foundational sciences, ICT, and languages',
    accentHex: '#60A5FA',
    lessons: [
      {
        id: 's1-1',
        trackId: 'S1-S3',
        order: 1,
        titleRw: 'S1: Imibare - Fractions na Equations zoroheje',
        titleEn: 'S1: Mathematics - Fractions & Simple Equations',
        explanationRw: 'Gukora imibare y’ibice (fractions) no gukemura equations zifite x (urugero: 2x + 4 = 10).',
        explanationEn: 'Working with fractions and solving linear equations with an unknown variable x.',
        exampleRw: 'Niba 2x = 12, tugabanya kuri 2 impande zombi, bityo x = 6.',
        exampleEn: 'If 2x = 12, dividing both sides by 2 yields x = 6.',
        exerciseRw: 'Kemura equation: 3x - 5 = 10',
        exerciseEn: 'Solve the equation: 3x - 5 = 10',
        quiz: [
          {
            id: 's1q1',
            questionRw: 'Niba 4x = 20, x ni angahe?',
            questionEn: 'If 4x = 20, what is x?',
            optionsRw: ['5', '4', '24'],
            optionsEn: ['5', '4', '24'],
            correctIndex: 0,
            explanationRw: '20 / 4 = 5.',
            explanationEn: '20 divided by 4 equals 5.',
          },
        ],
      },
    ],
  },
  {
    id: 'S4-S6',
    titleRw: 'Advanced Level (S4 - S6): PCM, PCB, HEG, MEG & ICT',
    titleEn: 'Advanced Level (S4 - S6): PCM, PCB, HEG, MEG & ICT',
    subtitleRw: 'Calculus, Mechanics, Organic Chemistry, Economics, ICT',
    subtitleEn: 'Advanced mathematics, physics, chemistry, economics, and ICT',
    accentHex: '#A855F7',
    lessons: [
      {
        id: 's4-1',
        trackId: 'S4-S6',
        order: 1,
        titleRw: 'S4: Calculus - Derivatives (Derawative z’ibanze)',
        titleEn: 'S4: Calculus - Introduction to Derivatives',
        explanationRw: 'Derawative yerekana igipimo cy’ihindagurika (rate of change). Urugero: derawative ya x² ni 2x.',
        explanationEn: 'Derivatives measure the instantaneous rate of change. For example, the derivative of x² is 2x.',
        exampleRw: 'Iyo umuvuduko uhinduka n’igihe, derawative yerekana umuvuduko muri ako kanya (instantaneous velocity).',
        exampleEn: 'In physics, the derivative of position with respect to time gives instantaneous velocity.',
        exerciseRw: 'Shaka derawative ya f(x) = x³ - 4x.',
        exerciseEn: 'Find the derivative of f(x) = x³ - 4x.',
        quiz: [
          {
            id: 's4q1',
            questionRw: 'Derawative ya x² ni iyihe?',
            questionEn: 'What is the derivative of x²?',
            optionsRw: ['2x', 'x', '2'],
            optionsEn: ['2x', 'x', '2'],
            correctIndex: 0,
            explanationRw: 'Dukurikije power rule: d/dx(xⁿ) = n·xⁿ⁻¹. Rero d/dx(x²) = 2x.',
            explanationEn: 'Using the power rule: d/dx(x²) = 2x.',
          },
        ],
      },
    ],
  },

  // --- KAMINUZA (University Year 1 - 3) ---
  {
    id: 'UNI-1-3',
    titleRw: 'Kaminuza (Year 1 - 3): Computer Science, IT, Business & Law',
    titleEn: 'University (Year 1 - 3): Computer Science, IT, Business & Law',
    subtitleRw: 'Algorithms, Data Structures, Software Engineering, Database, AI',
    subtitleEn: 'Advanced algorithms, databases, software engineering, and AI',
    accentHex: '#F59E0B',
    lessons: [
      {
        id: 'uni-1',
        trackId: 'UNI-1-3',
        order: 1,
        titleRw: 'Year 1: Algorithms na Data Structures (Python/JS)',
        titleEn: 'Year 1: Algorithms & Data Structures',
        explanationRw: 'Algorithm ni urutonde rw’intambwe zo gukemura ikibazo. Data structures (nka Arrays, Stacks, Queues, Trees) zibika amakuru mu buryo bwihuta.',
        explanationEn: 'An algorithm is a step-by-step procedure for calculations. Data structures organize data efficiently in memory.',
        exampleRw: 'Gushakisha umuntu muri list ikoresheje Binary Search bikora vuba kuruta Linear Search.',
        exampleEn: 'Searching an ordered list with Binary Search is much faster than Linear Search.',
        code: `# Binary Search in Python
def binary_search(arr, target):
    low = 0
    high = len(arr) - 1
    while low <= high:
        mid = (low + high) // 2
        if arr[mid] == target:
            return mid
        elif arr[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1`,
        codeLang: 'python',
        exerciseRw: 'Andika algorithm yo kubara niba umubare ari prime cyangwa utari yo.',
        exerciseEn: 'Write an algorithm to check if a number is prime.',
        quiz: [
          {
            id: 'uniq1',
            questionRw: 'Ni ubuhe buryo bwihuta bwo gushakisha muri list yatunganijwe?',
            questionEn: 'What is the fastest searching algorithm on a sorted list?',
            optionsRw: ['Binary Search', 'Linear Search', 'Bubble Sort'],
            optionsEn: ['Binary Search', 'Linear Search', 'Bubble Sort'],
            correctIndex: 0,
            explanationRw: 'Binary Search igabanya ibice kabiri buri ntambwe (O(log n)).',
            explanationEn: 'Binary Search runs in O(log n) time by halving the search space.',
          },
        ],
      },
      {
        id: 'uni-2',
        trackId: 'UNI-1-3',
        order: 2,
        titleRw: 'Year 2–3: Databases & SQL / AI & Machine Learning',
        titleEn: 'Year 2–3: Databases (SQL) & Artificial Intelligence',
        explanationRw: 'Relational databases zikoresha SQL (PostgreSQL, MySQL) kugira ngo zibike amakuru muri tables. AI na Machine Learning bifasha za computer kwiga ku makuru (training data).',
        explanationEn: 'Relational databases store structured records in tables queried via SQL. AI and Machine Learning enable computers to learn from training data.',
        exampleRw: 'SELECT * FROM users WHERE level >= 5;',
        exampleEn: 'SELECT * FROM users WHERE level >= 5;',
        code: `-- SQL Query example
SELECT name, xp 
FROM users 
WHERE status = 'active' 
ORDER BY xp DESC 
LIMIT 10;`,
        codeLang: 'sql',
        exerciseRw: 'Andika SQL query yerekana abanyeshuri bose bari muri Primary 6.',
        exerciseEn: 'Write a SQL query to list all students in Primary 6.',
        quiz: [
          {
            id: 'uniq2',
            questionRw: 'Command ya SQL yo gukuramo amakuru ni iyihe?',
            questionEn: 'Which SQL keyword retrieves data from a table?',
            optionsRw: ['SELECT', 'REMOVE', 'UPDATE'],
            optionsEn: ['SELECT', 'REMOVE', 'UPDATE'],
            correctIndex: 0,
            explanationRw: 'SELECT ni yo ikoreshwa mu gusoma amakuru muri database.',
            explanationEn: 'SELECT is the standard keyword used to query data in SQL databases.',
          },
        ],
      },
    ],
  },
];

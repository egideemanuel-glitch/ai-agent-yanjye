import type { SubjectTrack } from '../types';

export const TRACKS_F_TO_I: SubjectTrack[] = [
  {
    id: 'F',
    titleRw: 'F. English Yose Kuva Hasi',
    titleEn: 'F. Complete English from Zero',
    subtitleRw: 'Alphabet, Amagambo, Grammar (Present/Past/Future), Speaking, Email, Business & Advanced',
    subtitleEn: 'Alphabet & Sounds, Vocabulary, Grammar, Speaking, Essays/Email, Tech & Business English',
    accentHex: '#93C5FD',
    lessons: [
      {
        id: 'F-1',
        trackId: 'F',
        order: 1,
        titleRw: 'Alphabet, Amajwi n’Amagambo ya Buri Munsi',
        titleEn: 'Alphabet, Sounds & Everyday Words',
        explanationRw:
          'Icyongereza gifite inyuguti 26 (5 vowels: A, E, I, O, U na 21 consonants). Intangiriro nziza ni ukwiga uko bavuga amagambo ya buri munsi: Good morning (Mwaramutse), Thank you (Urakoze), Please (Nyamuneka), How are you? (Amakuru?).',
        explanationEn:
          'English has 26 letters (5 vowels: A, E, I, O, U and 21 consonants). Master everyday polite phrases first to build natural speaking confidence.',
        exampleRw:
          'Pronunciation: "Thank you" → /θæŋk juː/ (ururimi ruto hagati y’amenyo kuri "th").',
        exampleEn:
          'Practice speaking aloud: "Good morning, Dieudonne. Thank you for your help today."',
        exerciseRw:
          'Andika interuro 3 zo kwibwira umuntu mu Cyongereza (izina, aho utuye, icyo ukunda).',
        exerciseEn:
          'Write 3 sentences introducing yourself in English (name, city, passion).',
        quiz: [
          {
            id: 'f1-q1',
            questionRw: 'Vowels za English ni izihe?',
            questionEn: 'Which letters are English vowels?',
            optionsRw: ['A, E, I, O, U', 'B, C, D, F, G', 'X, Y, Z'],
            optionsEn: ['A, E, I, O, U', 'B, C, D, F, G', 'X, Y, Z'],
            correctIndex: 0,
            explanationRw: 'Inyajwi 5 za English ni A, E, I, O, U.',
            explanationEn: 'The 5 core vowels are A, E, I, O, and U.',
          },
          {
            id: 'f1-q2',
            questionRw: 'Bavuga bate "Urakoze cyane" mu Cyongereza?',
            questionEn: 'How do you say "Urakoze cyane" in English?',
            optionsRw: ['Thank you very much', 'Good night', 'See you later'],
            optionsEn: ['Thank you very much', 'Good night', 'See you later'],
            correctIndex: 0,
            explanationRw: '"Thank you very much" isobanura urakoze cyane.',
            explanationEn: '"Thank you very much" expresses deep gratitude.',
          },
        ],
      },
      {
        id: 'F-2',
        trackId: 'F',
        order: 2,
        titleRw: 'Grammar Yose: Present, Past na Future',
        titleEn: 'Core Grammar: Present, Past & Future',
        explanationRw:
          '• Present (Ubu): I learn Python every day.\n• Past (Hashize): I learned Python yesterday.\n• Future (Ejo hazaza): I will build an app tomorrow.\nKumenya izi nshinga bituma uvuga neza ibihe byose.',
        explanationEn:
          '• Present: I learn Python every day.\n• Past: I learned Python yesterday.\n• Future: I will build an app tomorrow.\nMastering these three timelines unlocks clear storytelling.',
        exampleRw:
          'Present Continuous (Biri kuba ubu): "I am studying cybersecurity right now."',
        exampleEn:
          'Present Continuous (Happening now): "I am studying cybersecurity right now."',
        exerciseRw:
          'Hindura "I write code" mo Past na Future.',
        exerciseEn:
          'Convert "I write code" into Past and Future tense.',
        quiz: [
          {
            id: 'f2-q1',
            questionRw: 'Hitamo interuro iri muri Future tense:',
            questionEn: 'Choose the sentence in Future tense:',
            optionsRw: [
              'I will create a website tomorrow.',
              'I created a website yesterday.',
              'I create websites.',
            ],
            optionsEn: [
              'I will create a website tomorrow.',
              'I created a website yesterday.',
              'I create websites.',
            ],
            correctIndex: 0,
            explanationRw: '"will + verb" irerekana igihe kizaza (Future).',
            explanationEn: '"will + base verb" expresses future action.',
          },
          {
            id: 'f2-q2',
            questionRw: 'Past tense y’inshinga "go" ni iyihe?',
            questionEn: 'What is the past tense of "go"?',
            optionsRw: ['went', 'goed', 'going'],
            optionsEn: ['went', 'goed', 'going'],
            correctIndex: 0,
            explanationRw: '"go" ni irregular verb: go → went → gone.',
            explanationEn: '"go" is irregular: go → went → gone.',
          },
        ],
      },
      {
        id: 'F-3',
        trackId: 'F',
        order: 3,
        titleRw: 'Speaking, Listening, Email, Tech & Business English',
        titleEn: 'Speaking, Listening, Email, Tech & Business English',
        explanationRw:
          'Email y’akazi itangirana Subject itomoye, indamutso (Dear...), ubutumwa bugufi, n’isoza (Best regards, Dieudonne). Muri Business na Computer English koresha amagambo nka: deadline, deploy, backup, collaboration, feedback.',
        explanationEn:
          'Professional emails need a clear Subject line, polite greeting, concise body, and clean sign-off (Best regards, Dieudonne). Practice key tech/business words: deploy, backup, deadline, feedback.',
        exampleRw:
          'Subject: Project Update\nDear Team, I have completed the security check. Please share your feedback. Best regards, Dieudonne.',
        exampleEn:
          'Subject: Project Update\nDear Team, I have completed the security check. Please share your feedback. Best regards, Dieudonne.',
        exerciseRw:
          'Andika email ngufi isaba ubufasha ku mushinga wawe.',
        exerciseEn:
          'Draft a short professional email asking for project feedback.',
        quiz: [
          {
            id: 'f3-q1',
            questionRw: 'Ni ubuhe buryo bwiza bwo gusoza email y’akazi?',
            questionEn: 'Which is a polite closing for a professional email?',
            optionsRw: ['Best regards,', 'Yo bye,', 'Hey now,'],
            optionsEn: ['Best regards,', 'Yo bye,', 'Hey now,'],
            correctIndex: 0,
            explanationRw: '"Best regards," irubahirwa kandi ikoreshwa mu bucuruzi hose.',
            explanationEn: '"Best regards," is professional and universally respectful.',
          },
          {
            id: 'f3-q2',
            questionRw: 'Ijambo "deadline" risobanura iki?',
            questionEn: 'What does "deadline" mean?',
            optionsRw: [
              'Igihe ntarengwa cyo kurangiza igikorwa',
              'Ikibazo cya computer',
              'Izina rya software',
            ],
            optionsEn: [
              'The final due date for a task',
              'A computer bug',
              'A software name',
            ],
            correctIndex: 0,
            explanationRw: 'Deadline ni itariki ya nyuma yo gutanga akazi.',
            explanationEn: 'A deadline is the final time a task must be finished.',
          },
        ],
      },
    ],
  },
  {
    id: 'G',
    titleRw: 'G. Filosofi (Philosophy)',
    titleEn: 'G. Philosophy',
    subtitleRw: 'Logic, Socrates/Plato/Aristotle, Ukuri/Icyiza, Filosofi y’u Rwanda na Africa, Filosofi ya AI',
    subtitleEn: 'Logic, Classical thinkers, Ethics, African & Rwandan philosophy, AI ethics',
    accentHex: '#A78BFA',
    lessons: [
      {
        id: 'G-1',
        trackId: 'G',
        order: 1,
        titleRw: 'Logic: Gutekereza Neza & Socrates, Plato, Aristotle',
        titleEn: 'Logic & Socrates, Plato, Aristotle',
        explanationRw:
          'Logic ni uburyo bwo gutekereza neza utagendeye ku marangamutima gusa. Socrates yigishije kubaza ibibazo byimbitse, Plato yigisha isi y’ibitekerezo by’ukuri, naho Aristotle ashyira imbere ubumenyi n’ubushakashatsi.',
        explanationEn:
          'Logic teaches disciplined clear reasoning. Socrates questioned assumptions, Plato explored ideal truths, and Aristotle systematized observation and ethics.',
        exampleRw:
          'Socratic question: "Ese icyo nizerera ni ukuri, cyangwa ni uko abantu bose bakivuga?"',
        exampleEn:
          'Socratic method: "Is this true because of evidence, or simply because everyone repeats it?"',
        exerciseRw:
          'Andika ibibazo 2 bya logic wabaza umuntu mbere yo kwemera amakuru yo kuri internet.',
        exerciseEn:
          'Write 2 critical thinking questions to ask before believing online rumors.',
        reflectionQuestionRw:
          'Ikibazo cyo gutekerezaho: Wowe ugira icyemezo ute iyo ibyo wizeraga bihuye n’ibimenyetso bishya?',
        reflectionQuestionEn:
          'Reflection: How do you decide when new evidence challenges an old belief?',
        quiz: [
          {
            id: 'g1-q1',
            questionRw: 'Ni nde wamenyekanye cyane mu kubaza ibibazo byimbitse?',
            questionEn: 'Which thinker is famous for teaching through deep questioning?',
            optionsRw: ['Socrates', 'Isaac Newton', 'Charles Darwin'],
            optionsEn: ['Socrates', 'Isaac Newton', 'Charles Darwin'],
            correctIndex: 0,
            explanationRw: 'Socratic Method yakomotse kuri Socrates.',
            explanationEn: 'The Socratic Method comes from Socrates.',
          },
          {
            id: 'g1-q2',
            questionRw: 'Logic igufasha iki?',
            questionEn: 'What does logic help you do?',
            optionsRw: [
              'Gusesengura ibimenyetso ukagera ku kuri',
              'Kumenya gusoma byihuse gusa',
              'Gukora game',
            ],
            optionsEn: [
              'Evaluate evidence and reason clearly',
              'Read fast without thinking',
              'Render 3D graphics',
            ],
            correctIndex: 0,
            explanationRw: 'Logic ikurinda guhubuka n’ibitekerezo bitagira ishingiro.',
            explanationEn: 'Logic protects against fallacies and hasty conclusions.',
          },
        ],
      },
      {
        id: 'G-2',
        trackId: 'G',
        order: 2,
        titleRw: 'Ukuri, Icyiza, Ikibi & Filosofi ya Africa n’u Rwanda',
        titleEn: 'Ethics, Truth & African / Rwandan Philosophy',
        explanationRw:
          'Filosofi ya Africa ishingira kuri "Ubuntu" ("Ndiho kuko turiho"). Mu Rwanda, indangagaciro z’Agaciro, Ubumwe, Kwigira, n’Ubutwari zitwigisha ko iterambere ry’umuntu rishingira ku kubahana no gufasha umuryango.',
        explanationEn:
          'African philosophy highlights "Ubuntu" ("I am because we are"). In Rwanda, values of Agaciro (dignity), unity, self-reliance, and integrity root personal progress in community responsibility.',
        exampleRw:
          'Iyo wize ikoranabuhanga ukaryifashisha mu gukemura ibibazo by’abaturage, uba uri gushyira mu bikorwa Ubuntu n’Agaciro.',
        exampleEn:
          'Using technology to solve real community problems puts Ubuntu and Agaciro into action.',
        exerciseRw:
          'Tanga urugero 1 rw’uko Ubuntu n’Agaciro bigaragazwa kuri internet.',
        exerciseEn:
          'Give 1 example of practicing Ubuntu and dignity online.',
        reflectionQuestionRw:
          'Ikibazo cyo gutekerezaho: Ni ryari igikorwa cyitwa "cyiza" koko—iyo kigira inyungu kuri wowe wenyine cyangwa iyo kitagira uwo kibangamira?',
        reflectionQuestionEn:
          'Reflection: Is an action truly good if it benefits only yourself, or must it respect others too?',
        quiz: [
          {
            id: 'g2-q1',
            questionRw: 'Ubuntu busobanura iki mu magambo make?',
            questionEn: 'What does Ubuntu essentially mean?',
            optionsRw: ['Ndiho kuko turiho (ubumwe n’ubumuntu)', 'Kwigunga', 'Kwigwizaho wenyine'],
            optionsEn: ['I am because we are (shared humanity)', 'Isolation', 'Selfishness'],
            correctIndex: 0,
            explanationRw: 'Ubuntu bishimangira ko ubuzima bwacu busangiwe.',
            explanationEn: 'Ubuntu emphasizes our deep human interconnectedness.',
          },
          {
            id: 'g2-q2',
            questionRw: 'Agaciro kigisha umuntu iki?',
            questionEn: 'What does the Rwandan value of Agaciro teach?',
            optionsRw: ['Kwiha agaciro, kwigira, no gukora neza', 'Gutegereza abandi gusa', 'Gucika intege'],
            optionsEn: ['Dignity, self-reliance, and excellence', 'Passive waiting', 'Giving up'],
            correctIndex: 0,
            explanationRw: 'Agaciro gaha imbaraga umuntu kwiyubaka no kubaka igihugu.',
            explanationEn: 'Agaciro inspires dignity, responsibility, and self-reliance.',
          },
        ],
      },
      {
        id: 'G-3',
        trackId: 'G',
        order: 3,
        titleRw: 'Filosofi ya AI',
        titleEn: 'Philosophy of AI',
        explanationRw:
          'AI ishobora gutegura inyandiko, gukora code, no kwigisha—ariko nta mutimanama (consciousness) ifite. Umuntu (Dieudonne) ni we ufata icyemezo cya nyuma cy’icyiza n’ikibi, umutekano, n’uburenganzira bwa muntu.',
        explanationEn:
          'AI can draft, code, and teach rapidly, yet it lacks true human conscience. Humans—leaders like Dieudonne—must always own final moral judgment, privacy, and accountability.',
        exampleRw:
          'Ni yo mpamvu AI yanjye igomba kumbaza mbere yo kohereza post cyangwa amakuru hanze.',
        exampleEn:
          'That is why an ethical AI always asks permission before publishing or sharing private data.',
        exerciseRw:
          'Andika itegeko 1 ry’umutekano wifuza ko AI zose ku isi zakurikiza.',
        exerciseEn:
          'Write 1 ethical rule you believe every AI system should obey.',
        reflectionQuestionRw:
          'Ikibazo cyo gutekerezaho: Ese AI iramutse irushije abantu imibare yose, ni ibihe bintu umuntu azahora arusha AI?',
        reflectionQuestionEn:
          'Reflection: Even if AI becomes faster at math and coding, what uniquely human qualities remain irreplaceable?',
        quiz: [
          {
            id: 'g3-q1',
            questionRw: 'Ni nde ufite inshingano ya nyuma ku cyemezo AI ifashamo?',
            questionEn: 'Who holds ultimate moral responsibility for AI-assisted actions?',
            optionsRw: ['Umuntu uyikoresha / uyiyobora', 'Cable ya internet', 'Screen'],
            optionsEn: ['The human guiding and approving it', 'Internet cables', 'The screen'],
            correctIndex: 0,
            explanationRw: 'AI ni igikoresho; icyemezo cya nyuma ni icy’umuntu.',
            explanationEn: 'AI is a tool; moral accountability stays with humans.',
          },
          {
            id: 'g3-q2',
            questionRw: 'Kuki privacy ari ingenzi mu filosofi ya AI?',
            questionEn: 'Why is privacy vital in AI ethics?',
            optionsRw: ['Irinda agaciro n’ubwisanzure bwa muntu', 'Igabanya RAM', 'Ihindura font'],
            optionsEn: ['It protects human dignity and freedom', 'It saves RAM', 'It changes fonts'],
            correctIndex: 0,
            explanationRw: 'Kubaha amakuru y’umuntu ni ukubaha uburenganzira bwe.',
            explanationEn: 'Respecting personal data upholds human autonomy.',
          },
        ],
      },
    ],
  },
  {
    id: 'H',
    titleRw: 'H. Science Yose',
    titleEn: 'H. Complete Science',
    subtitleRw: 'Physics, Chemistry, Biology (DNA & umubiri), Earth Science, Space (izuba, ukwezi, inyenyeri)',
    subtitleEn: 'Physics, Chemistry, Biology & DNA, Earth Science, Space & Astronomy',
    accentHex: '#34D399',
    lessons: [
      {
        id: 'H-1',
        trackId: 'H',
        order: 1,
        titleRw: 'Physics na Chemistry',
        titleEn: 'Physics & Chemistry',
        explanationRw:
          'Physics yiga imbaraga, umuvuduko (v = d/t), urumuri, n’amashanyarazi. Chemistry yiga uko atoms na molecules bihura bigakora ibintu bishya (urugero: H₂O = amazi).',
        explanationEn:
          'Physics studies force, motion (v = d/t), light, and electricity. Chemistry explores how atoms bond into molecules (like H₂O for water).',
        exampleRw:
          'Imodoka igenda 120 km mu masaha 2 ifite umuvuduko wa v = 120 / 2 = 60 km/h.',
        exampleEn:
          'A car traveling 120 km in 2 hours moves at v = 120 / 2 = 60 km/h.',
        exerciseRw:
          'Bara umuvuduko w’umuntu ugenda 15 km mu masaha 3.',
        exerciseEn:
          'Calculate the speed of a runner covering 15 km in 3 hours.',
        quiz: [
          {
            id: 'h1-q1',
            questionRw: 'Formula y’umuvuduko (speed) ni iyihe?',
            questionEn: 'What is the formula for average speed?',
            optionsRw: ['v = d / t', 'v = d + t', 'v = d × t'],
            optionsEn: ['v = d / t', 'v = d + t', 'v = d × t'],
            correctIndex: 0,
            explanationRw: 'Umuvuduko = Intera (distance) igabanyijwe n’igihe (time).',
            explanationEn: 'Speed equals distance divided by time.',
          },
          {
            id: 'h1-q2',
            questionRw: 'Amazi (H₂O) agizwe na atoms zihe?',
            questionEn: 'Which atoms make up water (H₂O)?',
            optionsRw: ['2 Hydrogen na 1 Oxygen', '2 Carbon na 1 Gold', '3 Nitrogen'],
            optionsEn: ['2 Hydrogen and 1 Oxygen', '2 Carbon and 1 Gold', '3 Nitrogen'],
            correctIndex: 0,
            explanationRw: 'Molecule y’amazi igira H ebyiri na O imwe.',
            explanationEn: 'Each water molecule combines two hydrogen atoms with one oxygen.',
          },
        ],
      },
      {
        id: 'H-2',
        trackId: 'H',
        order: 2,
        titleRw: 'Biology (DNA & Umubiri), Earth Science na Space',
        titleEn: 'Biology (DNA & Body), Earth Science & Space',
        explanationRw:
          'DNA ni nka code ibika amakuru y’uko umubiri w’umuntu uba umeze. Earth science yiga isi, amazi, ikirere n’ihindagurika ryacyo. Space yiga izuba (inyenyeri yacu), ukwezi (kuzenguruka isi), n’izindi nyenyeri ziri mu kirere.',
        explanationEn:
          'DNA acts like the biological code guiding every living cell. Earth science studies oceans, atmosphere, and climate. Space science explores our Sun (a star), the Moon, planets, and distant galaxies.',
        exampleRw:
          'Isi izenguruka ku murongo wayo mu masaha 24 (umunsi n’ijoro), ikazenguruka izuba mu minsi 365 (umwaka).',
        exampleEn:
          'Earth rotates once every 24 hours (day/night) and orbits the Sun every 365 days (one year).',
        exerciseRw:
          'Andika ibintu 3 bitandukanya isi n’ukwezi.',
        exerciseEn:
          'List 3 differences between Earth and the Moon.',
        quiz: [
          {
            id: 'h2-q1',
            questionRw: 'DNA ibika iki mu mubiri?',
            questionEn: 'What does DNA store inside cells?',
            optionsRw: ['Amakuru y’imiterere y’umubiri (genetic code)', 'Password za Wi-Fi', 'Amazi'],
            optionsEn: ['Genetic instructions for life', 'Wi-Fi passwords', 'Only water'],
            correctIndex: 0,
            explanationRw: 'DNA ni igitabo cy’amabwiriza y’ubuzima.',
            explanationEn: 'DNA carries the genetic blueprint for living organisms.',
          },
          {
            id: 'h2-q2',
            questionRw: 'Izuba ni iki?',
            questionEn: 'What is the Sun?',
            optionsRw: ['Inyenyeri (Star)', 'Planeti', 'Ukwezi'],
            optionsEn: ['A Star', 'A Planet', 'A Moon'],
            correctIndex: 0,
            explanationRw: 'Izuba ni inyenyeri iri hafi y’isi kurusha izindi.',
            explanationEn: 'The Sun is our closest star.',
          },
        ],
      },
    ],
  },
  {
    id: 'I',
    titleRw: 'I. Imibare Yose (Math)',
    titleEn: 'I. Complete Math',
    subtitleRw: 'Kubara, Fractions, Percent, Algebra, Geometry, Trigonometry, Statistics, Calculus, AI Math',
    subtitleEn: 'Arithmetic, Fractions, Algebra, Geometry, Trig, Stats, Calculus, Math for AI',
    accentHex: '#FBBF24',
    lessons: [
      {
        id: 'I-1',
        trackId: 'I',
        order: 1,
        titleRw: 'Kubara, Fractions, Percent na Algebra',
        titleEn: 'Arithmetic, Fractions, Percent & Algebra',
        explanationRw:
          'Fractions zerekana igice cy’ikintu (1/2 = 0.5 = 50%). Algebra ikoresha inyuguti (x, y) zihagarariye umubare tutaramenya ngo tubashe gukemura ibibazo by’ubuzima na programming.',
        explanationEn:
          'Fractions and percentages express parts of a whole (1/2 = 0.5 = 50%). Algebra introduces variables like x and y to solve unknown values cleanly.',
        exampleRw:
          'Urugero: 25% ya 200 ni 25/100 × 200 = 50.',
        exampleEn:
          'Example: 25% of 200 is 0.25 × 200 = 50.',
        mathStepsRw: [
          'Ikibazo: Shakisha x muri 3x - 5 = 16',
          'Intambwe 1: Ongeraho 5 ku mpande zombi → 3x = 16 + 5 = 21',
          'Intambwe 2: Gabanya na 3 ku mpande zombi → x = 21 / 3 = 7',
          'Igenzura: 3(7) - 5 = 21 - 5 = 16 ✓',
        ],
        mathStepsEn: [
          'Problem: Solve for x in 3x - 5 = 16',
          'Step 1: Add 5 to both sides → 3x = 16 + 5 = 21',
          'Step 2: Divide both sides by 3 → x = 21 / 3 = 7',
          'Check: 3(7) - 5 = 21 - 5 = 16 ✓',
        ],
        exerciseRw:
          'Kemura: 4x + 8 = 28 intambwe ku yindi.',
        exerciseEn:
          'Solve step by step: 4x + 8 = 28.',
        quiz: [
          {
            id: 'i1-q1',
            questionRw: '50% ya 80 ni ingahe?',
            questionEn: 'What is 50% of 80?',
            optionsRw: ['40', '20', '60'],
            optionsEn: ['40', '20', '60'],
            correctIndex: 0,
            explanationRw: '50% ni kimwe cya kabiri: 80 / 2 = 40.',
            explanationEn: '50% is one half: 80 / 2 = 40.',
          },
          {
            id: 'i1-q2',
            questionRw: 'Muri 2x = 14, x ingana iki?',
            questionEn: 'If 2x = 14, what is x?',
            optionsRw: ['7', '6', '12'],
            optionsEn: ['7', '6', '12'],
            correctIndex: 0,
            explanationRw: '14 / 2 = 7.',
            explanationEn: 'Divide both sides by 2 to get x = 7.',
          },
        ],
      },
      {
        id: 'I-2',
        trackId: 'I',
        order: 2,
        titleRw: 'Geometry, Trigonometry na Statistics',
        titleEn: 'Geometry, Trigonometry & Statistics',
        explanationRw:
          'Geometry yiga ishusho, ubuso (Area), n’umuzenguruko (Perimeter). Trigonometry yiga impande n’imfuruka za triangle (sin, cos, tan). Statistics yiga impuzandengo (mean), median, n’amakuru.',
        explanationEn:
          'Geometry measures shapes, areas, and perimeters. Trigonometry relates right-triangle angles and sides (sin, cos, tan). Statistics summarizes data using mean, median, and distributions.',
        exampleRw:
          'Triangle ya 3-4-5: a² + b² = c² → 3² + 4² = 9 + 16 = 25 = 5².',
        exampleEn:
          'Pythagorean theorem: 3² + 4² = 9 + 16 = 25 = 5².',
        mathStepsRw: [
          'Ikibazo: Shaka impuzandengo (mean) ya: 10, 20, 30, 40',
          'Intambwe 1: Teranya imibare yose → 10 + 20 + 30 + 40 = 100',
          'Intambwe 2: Gabanya na 4 (umubare w’ibyateranyijwe) → 100 / 4 = 25',
          'Igisubizo: Mean = 25 ✓',
        ],
        mathStepsEn: [
          'Problem: Find the mean of: 10, 20, 30, 40',
          'Step 1: Add all numbers → 10 + 20 + 30 + 40 = 100',
          'Step 2: Divide by count (4) → 100 / 4 = 25',
          'Answer: Mean = 25 ✓',
        ],
        exerciseRw:
          'Bara ubuso bwa rectangle ifite uburebure bwa 8 cm n’ubugari bwa 5 cm.',
        exerciseEn:
          'Calculate the area of a rectangle with length 8 cm and width 5 cm.',
        quiz: [
          {
            id: 'i2-q1',
            questionRw: 'Ubuso (Area) bwa square ifite uruhande rwa 6 ni bungahe?',
            questionEn: 'What is the area of a square with side length 6?',
            optionsRw: ['36', '24', '12'],
            optionsEn: ['36', '24', '12'],
            correctIndex: 0,
            explanationRw: 'Area = 6 × 6 = 36.',
            explanationEn: 'Area = side × side = 36.',
          },
          {
            id: 'i2-q2',
            questionRw: 'Mean ya 4, 6, 8 ni ingahe?',
            questionEn: 'What is the mean of 4, 6, and 8?',
            optionsRw: ['6', '18', '5'],
            optionsEn: ['6', '18', '5'],
            correctIndex: 0,
            explanationRw: '(4 + 6 + 8) / 3 = 18 / 3 = 6.',
            explanationEn: '(4 + 6 + 8) / 3 = 6.',
          },
        ],
      },
      {
        id: 'I-3',
        trackId: 'I',
        order: 3,
        titleRw: 'Calculus y’Ibanze na Math ya Programming & AI',
        titleEn: 'Basic Calculus & Math for Programming / AI',
        explanationRw:
          'Derivative (Calculus) ipima uko ikintu gihinduka (slope). Muri AI, vectors (urutonde rw’imibare nka [0.2, 0.8]), matrices, probability, na derivatives bikoreshwa mu gutoza neural networks ngo zirusheho kwiga neza.',
        explanationEn:
          'Calculus derivatives measure rate of change (slope). AI builds on vectors, matrices, probability, and gradients to train models and continuously reduce prediction error.',
        code: `# Dot product used heavily in AI
def dot_product(a, b):
    return sum(x * y for x, y in zip(a, b))

print(dot_product([2, 3], [4, 5]))  # 2*4 + 3*5 = 23`,
        codeLang: 'python',
        exampleRw:
          'Derivative ya f(x) = x² ni f\'(x) = 2x. Kuri x = 3, umuvuduko w’impinduka ni 2(3) = 6.',
        exampleEn:
          'Derivative of f(x) = x² is f\'(x) = 2x. At x = 3, the slope is 2(3) = 6.',
        mathStepsRw: [
          'Ikibazo: Bara dot product ya vector A = [2, 3] na B = [4, 5]',
          'Intambwe 1: Kuba ibice bya mbere → 2 × 4 = 8',
          'Intambwe 2: Kuba ibice bya kabiri → 3 × 5 = 15',
          'Intambwe 3: Teranya byombi → 8 + 15 = 23 ✓',
        ],
        mathStepsEn: [
          'Problem: Compute the dot product of A = [2, 3] and B = [4, 5]',
          'Step 1: Multiply first pair → 2 × 4 = 8',
          'Step 2: Multiply second pair → 3 × 5 = 15',
          'Step 3: Add results → 8 + 15 = 23 ✓',
        ],
        exerciseRw:
          'Bara derivative ya f(x) = 3x² kuri x = 2.',
        exerciseEn:
          'Evaluate the derivative of f(x) = 3x² at x = 2.',
        quiz: [
          {
            id: 'i3-q1',
            questionRw: 'Derivative ya x² ni iyihe?',
            questionEn: 'What is the derivative of x²?',
            optionsRw: ['2x', 'x', 'x³'],
            optionsEn: ['2x', 'x', 'x³'],
            correctIndex: 0,
            explanationRw: 'Ukoresheje power rule: d/dx(xⁿ) = n·xⁿ⁻¹ → 2x.',
            explanationEn: 'By the power rule: d/dx(x²) = 2x.',
          },
          {
            id: 'i3-q2',
            questionRw: 'Dot product ya [1, 2] na [3, 4] ni ingahe?',
            questionEn: 'What is the dot product of [1, 2] and [3, 4]?',
            optionsRw: ['11', '14', '7'],
            optionsEn: ['11', '14', '7'],
            correctIndex: 0,
            explanationRw: '(1×3) + (2×4) = 3 + 8 = 11.',
            explanationEn: '(1×3) + (2×4) = 11.',
          },
        ],
      },
    ],
  },
];

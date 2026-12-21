import type { SubjectTrack } from '../types';

export const TRACKS_A_TO_E: SubjectTrack[] = [
  {
    id: 'A',
    titleRw: 'A. Ethical Hacking na Cybersecurity',
    titleEn: 'A. Ethical Hacking & Cybersecurity',
    subtitleRw: 'Linux, Networking, Passwords, Phishing, Web Security, Bug Bounty (mu mategeko)',
    subtitleEn: 'Linux, Networking, Passwords, Phishing, Web Security, Bug Bounty (legal defense)',
    accentHex: '#38BDF8',
    lessons: [
      {
        id: 'A-1',
        trackId: 'A',
        order: 1,
        titleRw: 'Computer na Internet',
        titleEn: 'Computers & The Internet',
        explanationRw:
          'Computer ni igikoresho cyakira amakuru (input), kikayasesengura (CPU), kikayabika (RAM/Storage), kikanatanga igisubizo (output). Internet ni umuyoboro uhuza za computer n’amatelefoni ku isi yose ukoresheje amasezerano yitwa TCP/IP.',
        explanationEn:
          'A computer takes input, processes data with the CPU, stores it in RAM/storage, and returns output. The Internet connects billions of devices worldwide using TCP/IP rules.',
        exampleRw:
          'Iyo wanditse "google.com" muri browser, telefoni yawe isaba server ifite iyo site amakuru, server ikayasubiza mu buryo bwa HTML na CSS.',
        exampleEn:
          'When you type "google.com" in a browser, your phone sends a request to the server hosting the site, which responds with HTML and CSS.',
        exerciseRw:
          'Andika ibice 3 by’ingenzi bya computer ukoresha buri munsi n’icyo buri kimwe gikora.',
        exerciseEn:
          'List 3 main computer parts you use daily and explain what each does.',
        quiz: [
          {
            id: 'a1-q1',
            questionRw: 'Ni ikihe gice cya computer kigengera ibitekerezo n’imibare yose?',
            questionEn: 'Which computer part handles all processing and calculations?',
            optionsRw: ['CPU', 'Monitor', 'Mouse'],
            optionsEn: ['CPU', 'Monitor', 'Mouse'],
            correctIndex: 0,
            explanationRw: 'CPU (Central Processing Unit) ni yo bwonko bwa computer.',
            explanationEn: 'The CPU (Central Processing Unit) is the brain of the computer.',
          },
          {
            id: 'a1-q2',
            questionRw: 'Internet ihuza ibikoresho ikoresheje ayahe mategeko?',
            questionEn: 'Which core protocol connects devices across the Internet?',
            optionsRw: ['TCP/IP', 'PDF', 'MP3'],
            optionsEn: ['TCP/IP', 'PDF', 'MP3'],
            correctIndex: 0,
            explanationRw: 'TCP/IP ni yo masezerano shingiro yohereza amakuru kuri Internet.',
            explanationEn: 'TCP/IP is the foundational protocol suite for Internet communication.',
          },
        ],
      },
      {
        id: 'A-2',
        trackId: 'A',
        order: 2,
        titleRw: 'Linux na Terminal',
        titleEn: 'Linux & Terminal',
        explanationRw:
          'Linux ni operating system ikundwa n’abantu ba cybersecurity n’abakora software kuko ifite umutekano mwiza kandi itanga Terminal. Terminal ikoreshwa wandika amategeko (commands) avugana na system ako kanya.',
        explanationEn:
          'Linux is a secure operating system favored by engineers and security learners. The Terminal lets you run text commands directly and quickly.',
        exampleRw:
          'Koresha "pwd" ngo urebe aho uri, "ls" ngo urebe amafiles, na "mkdir kwiga" ngo ukore folder nshya.',
        exampleEn:
          'Use "pwd" to see your current path, "ls" to list files, and "mkdir study" to create a new folder.',
        code: `# Linux Terminal basics
pwd
ls -la
mkdir umushinga
cd umushinga
whoami`,
        codeLang: 'bash',
        exerciseRw:
          'Andika commands 2 za Linux zikoreshwa mu kureba amafiles no gukora folder nshya.',
        exerciseEn:
          'Write 2 Linux commands used to list files and create a new folder.',
        quiz: [
          {
            id: 'a2-q1',
            questionRw: 'Command ya "ls" muri Linux ikora iki?',
            questionEn: 'What does the "ls" command do in Linux?',
            optionsRw: ['Ierekana amafiles ari muri folder', 'Isiba computer', 'Ifungura Wi-Fi'],
            optionsEn: ['Lists files in a folder', 'Wipes the computer', 'Turns on Wi-Fi'],
            correctIndex: 0,
            explanationRw: 'ls (list) yereka amafiles n’amafolders ari aho uhagaze.',
            explanationEn: 'ls stands for list and displays files and folders in the directory.',
          },
          {
            id: 'a2-q2',
            questionRw: 'Command ya "whoami" ikwereka iki?',
            questionEn: 'What does "whoami" display?',
            optionsRw: ['Izina ry’umukoresha uri muri session', 'Password yawe', 'IP ya Google'],
            optionsEn: ['Current logged-in username', 'Your password', 'Google IP address'],
            correctIndex: 0,
            explanationRw: 'whoami yerekana account uri gukoresha muri terminal.',
            explanationEn: 'whoami prints the username of the active session.',
          },
        ],
      },
      {
        id: 'A-3',
        trackId: 'A',
        order: 3,
        titleRw: 'Networking: IP, DNS, Ports na Wi-Fi',
        titleEn: 'Networking: IP, DNS, Ports & Wi-Fi',
        explanationRw:
          'IP address ni nka aderesi y’inzu ya device kuri network. DNS ihindura amazina yoroshye (nka google.com) mo IP. Ports (nka 80=HTTP, 443=HTTPS, 22=SSH) ni imiryango serivisi zinyuramo.',
        explanationEn:
          'An IP address acts like a device’s home address. DNS translates readable names into IP numbers. Ports (80=HTTP, 443=HTTPS, 22=SSH) direct traffic to specific services.',
        exampleRw:
          'Wi-Fi ifite WPA3 cyangwa WPA2 ikomeye irinda amakuru yawe kutumvwa n’abandi bari hafi yawe.',
        exampleEn:
          'Wi-Fi protected by WPA3 or strong WPA2 encrypts your wireless traffic from nearby snooping.',
        code: `# Check IP and DNS (own machine only)
ip addr
nslookup example.com
ping -c 4 example.com`,
        codeLang: 'bash',
        exerciseRw:
          'Sobanura itandukaniro hagati ya Port 80 (HTTP) na Port 443 (HTTPS).',
        exerciseEn:
          'Explain the difference between Port 80 (HTTP) and Port 443 (HTTPS).',
        quiz: [
          {
            id: 'a3-q1',
            questionRw: 'Ni iyihe port ikoreshwa na HTTPS irinzwe?',
            questionEn: 'Which port is used for encrypted HTTPS traffic?',
            optionsRw: ['443', '21', '80'],
            optionsEn: ['443', '21', '80'],
            correctIndex: 0,
            explanationRw: 'Port 443 ni yo ya HTTPS (TLS encrypted).',
            explanationEn: 'Port 443 carries encrypted HTTPS web traffic.',
          },
          {
            id: 'a3-q2',
            questionRw: 'DNS ikora iki?',
            questionEn: 'What is the role of DNS?',
            optionsRw: ['Ihindura domain name mo IP address', 'Icunga battery ya telefoni', 'Isiba virus'],
            optionsEn: ['Translates domain names to IP addresses', 'Manages phone battery', 'Removes viruses'],
            correctIndex: 0,
            explanationRw: 'DNS ni nka directory ihindura amazina ya website mo imibare ya IP.',
            explanationEn: 'DNS acts like a phonebook translating domain names to IPs.',
          },
        ],
      },
      {
        id: 'A-4',
        trackId: 'A',
        order: 4,
        titleRw: 'Passwords na 2FA',
        titleEn: 'Passwords & 2FA',
        explanationRw:
          'Password nziza iba ndende (12+ inyuguti), idahuje ku mbuga zitandukanye, irimo inyuguti nkuru, nto, imibare, n’ibimenyetso. 2FA (Two-Factor Authentication) yongeraho urufunguzo rwa kabiri (code ya 6 digits cyangwa key).',
        explanationEn:
          'Strong passwords are long (12+ characters), unique per account, and mixed. Two-Factor Authentication adds a second verification step like a 6-digit code.',
        exampleRw:
          'Aho gukoresha "123456" cyangwa izina ryawe, koresha interuro ndende nka "Kigali@2026!IkawaNzu".',
        exampleEn:
          'Instead of "123456", use a strong passphrase like "Kigali@2026!BlueHills".',
        exerciseRw:
          'Tekereza uburyo wabika passwords zawe mu mutekano (urugero: password manager).',
        exerciseEn:
          'Describe one safe way to store unique passwords across your accounts.',
        quiz: [
          {
            id: 'a4-q1',
            questionRw: 'Kuki 2FA ari ingenzi?',
            questionEn: 'Why is 2FA important?',
            optionsRw: [
              'Irinda konti n’ubwo umuntu yamenya password yawe',
              'Ituma internet yihuta',
              'Ikora backups za photo',
            ],
            optionsEn: [
              'Protects your account even if a password leaks',
              'Makes Internet faster',
              'Backs up photos automatically',
            ],
            correctIndex: 0,
            explanationRw: '2FA isaba igimenyetso cya kabiri udafite uwibye password gusa.',
            explanationEn: '2FA demands a second factor attackers typically do not possess.',
          },
          {
            id: 'a4-q2',
            questionRw: 'Password nziza ikwiye kugira nibura inyuguti zingahe?',
            questionEn: 'What is a recommended minimum password length?',
            optionsRw: ['12 cyangwa zirenga', '4', '6'],
            optionsEn: ['12 or more', '4', '6'],
            correctIndex: 0,
            explanationRw: 'Uburebure bwa 12+ bugabanya cyane amahirwe yo gutahurwa.',
            explanationEn: '12+ characters dramatically resist brute-force guessing.',
          },
        ],
      },
      {
        id: 'A-5',
        trackId: 'A',
        order: 5,
        titleRw: 'Phishing na Malware',
        titleEn: 'Phishing & Malware',
        explanationRw:
          'Phishing ni uburiganya aho abantu bakwoherereza email cyangwa SMS zishushanya banki cyangwa Google ngo wibe password. Malware ni software mbi (virus, trojan, ransomware) yinjira mu gikoresho ikangiza cyangwa ikiba amakuru.',
        explanationEn:
          'Phishing tricks people into revealing credentials via fake emails or messages. Malware (viruses, trojans, ransomware) damages or steals data from devices.',
        exampleRw:
          'Link yanditse "g00gle-verify-login.xyz" ni phishing — ntuyikandeho! Reba domain nyayo buri gihe.',
        exampleEn:
          'A link like "g00gle-verify-login.xyz" is a phishing trap—always inspect the real domain first.',
        exerciseRw:
          'Andika ibimenyetso 3 bigufasha kumenya ubutumwa bwa phishing.',
        exerciseEn:
          'Write 3 red flags that help you spot a phishing message.',
        quiz: [
          {
            id: 'a5-q1',
            questionRw: 'Ni ikihe gikorwa cyiza iyo ubonye email iteye amakenga igusaba password?',
            questionEn: 'What should you do when a suspicious email asks for your password?',
            optionsRw: [
              'Uyireke cyangwa uyisibe utakanze kuri link',
              'Uhyohereze password vuba',
              'Uyisangize inshuti zawe',
            ],
            optionsEn: [
              'Ignore or delete it without clicking any links',
              'Reply with your password quickly',
              'Forward the link to friends',
            ],
            correctIndex: 0,
            explanationRw: 'Ibigo nyabyo ntibisaba password binyuze muri email cyangwa SMS.',
            explanationEn: 'Legitimate services never ask for your password by email.',
          },
          {
            id: 'a5-q2',
            questionRw: 'Ransomware ikora iki?',
            questionEn: 'What does ransomware do?',
            optionsRw: [
              'Ifunga amafiles yawe ikagusaba amafaranga ngo iyafungure',
              'Ikora website',
              'Iongerera RAM',
            ],
            optionsEn: [
              'Locks your files and demands payment to unlock them',
              'Builds websites',
              'Upgrades RAM',
            ],
            correctIndex: 0,
            explanationRw: 'Ransomware ni malware ifunga (encrypt) amafiles yawe igasaba ikiguzi.',
            explanationEn: 'Ransomware encrypts victims’ files and demands ransom.',
          },
        ],
      },
      {
        id: 'A-6',
        trackId: 'A',
        order: 6,
        titleRw: 'Website Security: SQL Injection na XSS',
        titleEn: 'Web Security: SQL Injection & XSS',
        explanationRw:
          'SQL Injection ibaho iyo website yinjije ibyo umukoresha yanditse mu kibazo cya database itabisukuye. XSS (Cross-Site Scripting) ibaho iyo website yeretse abantu script mbi (JavaScript) yanditswe n’undi muntu.',
        explanationEn:
          'SQL Injection happens when untrusted user input alters a database query. XSS (Cross-Site Scripting) runs malicious JavaScript inside a victim’s browser.',
        exampleRw:
          'Koresha Prepared Statements / Parameterized Queries kurinda SQLi, kandi ukore output escaping kurinda XSS.',
        exampleEn:
          'Use parameterized queries to prevent SQLi, and HTML-escape untrusted content to prevent XSS.',
        code: `# SAFE Python SQL query (Parameterized)
cursor.execute(
  "SELECT id, name FROM users WHERE email = ?",
  (user_email,)
)`,
        codeLang: 'python',
        exerciseRw:
          'Sobanura impamvu gukoresha "?" (parameter) birinda SQL Injection.',
        exerciseEn:
          'Explain why using "?" placeholders protects against SQL Injection.',
        quiz: [
          {
            id: 'a6-q1',
            questionRw: 'Uburyo bwiza bwo guhagarika SQL Injection ni ubuhe?',
            questionEn: 'What is the best defense against SQL Injection?',
            optionsRw: [
              'Parameterized Queries (Prepared Statements)',
              'Guhisha izina rya database',
              'Gukoresha font nto',
            ],
            optionsEn: [
              'Parameterized Queries (Prepared Statements)',
              'Hiding the database name',
              'Using a smaller font',
            ],
            correctIndex: 0,
            explanationRw: 'Parameterized queries itandukanya command ya SQL n’amakuru yanditswe.',
            explanationEn: 'Parameterized queries strictly separate SQL logic from user data.',
          },
          {
            id: 'a6-q2',
            questionRw: 'XSS yibasira cyane cyane hehe?',
            questionEn: 'Where does XSS primarily execute?',
            optionsRw: ['Muri browser y’umukoresha', 'Muri battery', 'Kuri router'],
            optionsEn: ['Inside the user’s browser', 'Inside the battery', 'Inside a power cable'],
            correctIndex: 0,
            explanationRw: 'XSS yohereza script mbi ikiruka muri browser y’usura website.',
            explanationEn: 'XSS injects script code that executes in the victim’s browser.',
          },
        ],
      },
      {
        id: 'A-7',
        trackId: 'A',
        order: 7,
        titleRw: 'Android, AI Security, Bug Bounty na Raporo',
        titleEn: 'Android, AI Security, Bug Bounty & Reports',
        explanationRw:
          'Android security isaba gukura apps kuri Play Store yizewe no gusuzuma permissions. AI Security irinda "prompt injection". Ethical Hacking igomba gukorwa KURI BYAWE GUSA cyangwa aho ufite uruhushya (Bug Bounty programs). Raporo y’umutekano isobanura ikibazo, ingaruka, n’uburyo bwo kugikemura.',
        explanationEn:
          'Android security relies on trusted stores and minimal app permissions. AI security defends against prompt injection. Always hack legally—only on your own systems or authorized Bug Bounty programs—and write clear remediation reports.',
        exampleRw:
          'Raporo nziza: 1) Umutwe w’ikibazo, 2) Aho cyabonetse, 3) Intambwe zo kugisubiramo, 4) Uburyo bwo kugikiza.',
        exampleEn:
          'Good report structure: 1) Title & severity, 2) Affected asset, 3) Reproduction steps, 4) Fix recommendation.',
        exerciseRw:
          'Andika ibice 4 by’ingenzi biranga raporo nziza y’umutekano (Security Report).',
        exerciseEn:
          'List 4 essential sections of a professional security report.',
        quiz: [
          {
            id: 'a7-q1',
            questionRw: 'Ethical hacking yemerewe ryari?',
            questionEn: 'When is ethical hacking legal?',
            optionsRw: [
              'Iyo ufite uruhushya cyangwa uri ku bikoresho byawe gusa',
              'Igihe icyo ari cyo cyose',
              'Iyo utavuze izina ryawe',
            ],
            optionsEn: [
              'Only with explicit permission or on your own devices',
              'Anytime you want',
              'Whenever you hide your name',
            ],
            correctIndex: 0,
            explanationRw: 'Uruhushya rwemewe ni rwo rutandukanya ethical hacker n’umunyabyaha.',
            explanationEn: 'Written permission is the legal line separating ethical hacking from crime.',
          },
          {
            id: 'a7-q2',
            questionRw: 'Ni ikihe gikorwa cyiza muri Bug Bounty?',
            questionEn: 'What is proper Bug Bounty behavior?',
            optionsRw: [
              'Kumenyesha ikigo ikibazo mu ibanga ngo bagikemure',
              'Kugishyira kuri social media ako kanya',
              'Kwiba amakuru y’abantu',
            ],
            optionsEn: [
              'Privately report the flaw so the team can fix it',
              'Publish exploits immediately online',
              'Download private user data',
            ],
            correctIndex: 0,
            explanationRw: 'Responsible disclosure irinda abakoresha bose.',
            explanationEn: 'Responsible disclosure protects users while rewarding researchers.',
          },
        ],
      },
    ],
  },
  {
    id: 'B',
    titleRw: 'B. Gukora Program (Programming)',
    titleEn: 'B. Programming',
    subtitleRw: 'Python kuva hasi kugera hejuru, JavaScript, AI Program, Mobile App, Database',
    subtitleEn: 'Python basics to advanced, JavaScript, AI programs, Mobile apps, Databases',
    accentHex: '#60A5FA',
    lessons: [
      {
        id: 'B-1',
        trackId: 'B',
        order: 1,
        titleRw: 'Python kuva hasi kugera hejuru',
        titleEn: 'Python from Basics to Functions',
        explanationRw:
          'Python ni ururimi rworoshye gusoma no kwandika. Rutangira kuri variables (kubika amakuru), if/else (gufata icyemezo), loops (gusubiramo), na functions (gukora igikorwa kimwe ushobora kongera gukoresha).',
        explanationEn:
          'Python is beginner-friendly and powerful. Start with variables, conditions (if/else), loops, and reusable functions.',
        exampleRw:
          'Wabika izina rya Dieudonne muri variable ukoresheje izina = "Dieudonne" hanyuma ukandika ubutumwa.',
        exampleEn:
          'Store Dieudonne in a variable and build a reusable greeting function.',
        code: `izina = "Dieudonne"
amanota = 92

if amanota >= 50:
    print(f"Komereza aho, {izina}! Watsinze.")

for i in range(1, 4):
    print("Intambwe:", i)`,
        codeLang: 'python',
        exerciseRw:
          'Andika function ya Python yakira imibare 2 ikagarura igiteranyo cyayo.',
        exerciseEn:
          'Write a Python function that takes 2 numbers and returns their sum.',
        quiz: [
          {
            id: 'b1-q1',
            questionRw: 'Ni ikihe gikoresho muri Python gikora igikorwa kigisubirwamo?',
            questionEn: 'Which Python structure repeats actions?',
            optionsRw: ['for / while loop', 'import', 'return'],
            optionsEn: ['for / while loop', 'import', 'return'],
            correctIndex: 0,
            explanationRw: 'Loops (for na while) zikoreshwa mu gusubiramo ibikorwa.',
            explanationEn: 'for and while loops repeat blocks of code.',
          },
          {
            id: 'b1-q2',
            questionRw: 'Ni ikihe kimenyetso gikora function muri Python?',
            questionEn: 'Which keyword defines a function in Python?',
            optionsRw: ['def', 'var', 'func'],
            optionsEn: ['def', 'var', 'func'],
            correctIndex: 0,
            explanationRw: 'Muri Python dukoresha "def izina():".',
            explanationEn: 'Python defines functions using the "def" keyword.',
          },
        ],
      },
      {
        id: 'B-2',
        trackId: 'B',
        order: 2,
        titleRw: 'JavaScript na AI Program',
        titleEn: 'JavaScript & Building AI Programs',
        explanationRw:
          'JavaScript ni yo ituma website n’ama apps bikora byihuse. AI program irakira amakuru (prompt), ikayasesengura ikoresheje model cyangwa logic, igatanga igisubizo cyubashye.',
        explanationEn:
          'JavaScript powers interactive web and mobile apps. An AI program accepts input, applies rules or a language model, and produces helpful structured output.',
        code: `function subizaAI(ikibazo) {
  if (ikibazo.toLowerCase().includes("wakukoze")) {
    return "Nakozwe na Dieudonne, umuyobozi wanjye.";
  }
  return "Yego Dieudonne, ndagufasha: " + ikibazo;
}

console.log(subizaAI("Ninde wakukoze?"));`,
        codeLang: 'javascript',
        exampleRw:
          'Iyi function yoroshye ni umutima w’uburyo AI Agent yiga gusubiza ibibazo byihariye.',
        exampleEn:
          'This simple function mirrors the routing brain inside an AI assistant.',
        exerciseRw:
          'Ongeramo condition ya "muraho" muri code ya JavaScript hejuru.',
        exerciseEn:
          'Add an extra condition handling greetings ("hello") to the JS function above.',
        quiz: [
          {
            id: 'b2-q1',
            questionRw: 'Ni uruhe rurimi ruyobora interactions muri browser?',
            questionEn: 'Which language runs interactively inside web browsers?',
            optionsRw: ['JavaScript', 'SQL', 'CSS'],
            optionsEn: ['JavaScript', 'SQL', 'CSS'],
            correctIndex: 0,
            explanationRw: 'JavaScript ni yo ikora logic muri browser.',
            explanationEn: 'JavaScript drives interactive behavior in browsers.',
          },
          {
            id: 'b2-q2',
            questionRw: 'Ni ikihe gikoresho gituma AI yibuka ibyayigishijwe?',
            questionEn: 'What helps an AI remember previous facts?',
            optionsRw: ['Memory / Context store', 'Monitor size', 'Speaker'],
            optionsEn: ['Memory / Context store', 'Monitor size', 'Speaker'],
            correctIndex: 0,
            explanationRw: 'Memory ibika ibyo umuyobozi wayo yayigishije.',
            explanationEn: 'A memory store retains preferences and taught facts.',
          },
        ],
      },
      {
        id: 'B-3',
        trackId: 'B',
        order: 3,
        titleRw: 'App ya Telefoni na Database (SQL)',
        titleEn: 'Mobile Apps & Databases (SQL)',
        explanationRw:
          'Mobile app ishobora kubakwa na React Native, Flutter cyangwa Kotlin/Swift. Database (nka PostgreSQL cyangwa SQLite) ibika amakuru mu mbonerahamwe (tables) ku buryo atazimira iyo ufunze app.',
        explanationEn:
          'Mobile apps are built with frameworks like React Native, Flutter, Kotlin, or Swift. Databases (PostgreSQL, SQLite) safely persist structured data in tables.',
        code: `CREATE TABLE amasomo (
  id INTEGER PRIMARY KEY,
  izina TEXT NOT NULL,
  amanota INTEGER DEFAULT 0
);

INSERT INTO amasomo (id, izina, amanota)
VALUES (1, 'Python Basics', 95);

SELECT * FROM amasomo WHERE amanota >= 80;`,
        codeLang: 'sql',
        exampleRw:
          'Command ya SELECT ikura amakuru mu mbonerahamwe utayahinduye.',
        exampleEn:
          'SELECT queries safely read stored records without changing them.',
        exerciseRw:
          'Andika query ya SQL igarura abanyeshuri bose bafite amanota ari hejuru ya 50.',
        exerciseEn:
          'Write a SQL query that selects all rows with scores above 50.',
        quiz: [
          {
            id: 'b3-q1',
            questionRw: 'Ni iyihe command ya SQL ibika amakuru mashya?',
            questionEn: 'Which SQL command inserts new data?',
            optionsRw: ['INSERT INTO', 'DELETE', 'DROP'],
            optionsEn: ['INSERT INTO', 'DELETE', 'DROP'],
            correctIndex: 0,
            explanationRw: 'INSERT INTO yongera umwanya mushya (row) muri table.',
            explanationEn: 'INSERT INTO adds a new record to a table.',
          },
          {
            id: 'b3-q2',
            questionRw: 'Kuki dukoresha Database muri app?',
            questionEn: 'Why do apps use databases?',
            optionsRw: ['Kubika amakuru igihe kirekire', 'Gucana itara', 'Gupima amashanyarazi'],
            optionsEn: ['To persist data reliably', 'To turn on lights', 'To measure voltage'],
            correctIndex: 0,
            explanationRw: 'Database irinda amakuru ntazimire nyuma yo gufunga app.',
            explanationEn: 'Databases keep user records safe across restarts.',
          },
        ],
      },
    ],
  },
  {
    id: 'C',
    titleRw: 'C. Gukora Website',
    titleEn: 'C. Website Development',
    subtitleRw: 'HTML, CSS, JavaScript, Home/Login/Dashboard, Gushyira website kuri internet',
    subtitleEn: 'HTML, CSS, JavaScript, Full layouts, Deploying online',
    accentHex: '#818CF8',
    lessons: [
      {
        id: 'C-1',
        trackId: 'C',
        order: 1,
        titleRw: 'HTML na CSS: Igishushanyo cya Website',
        titleEn: 'HTML & CSS: Structure and Style',
        explanationRw:
          'HTML ni igufwa (structure) rya website: imitwe, amagambo, na buto. CSS ni imyambaro n’ubwiza: amabara (nka dark blue & black), uko ibice bitondekanye, no gusa neza kuri telefoni.',
        explanationEn:
          'HTML provides the structure (headings, paragraphs, buttons). CSS adds visual design—colors, spacing, and responsive phone layouts.',
        code: `<section class="card">
  <h1>Muraho, Dieudonne</h1>
  <p>Iyi ni website yawe ya mbere.</p>
  <button>Tangira</button>
</section>

<style>
  .card {
    background: #071021;
    color: #edf2fb;
    padding: 20px;
    border-radius: 16px;
  }
</style>`,
        codeLang: 'html',
        exampleRw:
          'Hindura "background" kuri "#071021" kugira ngo website igire ibara ry’ubururu bwijimye.',
        exampleEn:
          'Setting background to #071021 creates a refined dark-blue card surface.',
        exerciseRw:
          'Andika tags 3 za HTML ukoresha ugaragaza umutwe, igika, na buto.',
        exerciseEn:
          'Name 3 HTML tags for a heading, paragraph, and button.',
        quiz: [
          {
            id: 'c1-q1',
            questionRw: 'CSS ikora iki kuri website?',
            questionEn: 'What does CSS control on a website?',
            optionsRw: ['Amabara, font, na layout', 'Database passwords', 'Wi-Fi speed'],
            optionsEn: ['Colors, fonts, and layout', 'Database passwords', 'Wi-Fi speed'],
            correctIndex: 0,
            explanationRw: 'CSS igena uko website igaragara ku maso.',
            explanationEn: 'CSS controls visual presentation and responsive layout.',
          },
          {
            id: 'c1-q2',
            questionRw: 'Ni iyihe tag ya HTML y’umutwe mukuru?',
            questionEn: 'Which HTML tag defines the main heading?',
            optionsRw: ['<h1>', '<p>', '<img>'],
            optionsEn: ['<h1>', '<p>', '<img>'],
            correctIndex: 0,
            explanationRw: '<h1> ni umutwe mukuru w’urupapuro.',
            explanationEn: '<h1> marks the top-level heading of a page.',
          },
        ],
      },
      {
        id: 'C-2',
        trackId: 'C',
        order: 2,
        titleRw: 'Website Yuzuye (Home, Login, Dashboard) & Deploy',
        titleEn: 'Full Website (Home, Login, Dashboard) & Deploying',
        explanationRw:
          'Website yuzuye igira: Home (ikaze n’icyo ikora), Login (umutekano), na Dashboard (aho ukoresha serivisi). Iyo irangiye uyishyira kuri internet ukoresheje Vercel, Netlify, GitHub Pages cyangwa Cloud Run.',
        explanationEn:
          'A complete website connects Home (overview), Login (auth), and Dashboard (workspace). Publish it online using modern hosts like Vercel, Netlify, GitHub Pages, or Cloud Run.',
        exampleRw:
          'Gupublisha intambwe 3: 1) Bika code kuri GitHub, 2) Huza na Host, 3) Bona HTTPS link yawe.',
        exampleEn:
          '3 deployment steps: 1) Push code to GitHub, 2) Connect host, 3) Share your live HTTPS URL.',
        exerciseRw:
          'Tegura igishushanyo cy’amapage 3 ya website wifuza gukora (Home, Login, Dashboard).',
        exerciseEn:
          'Sketch out the purpose of Home, Login, and Dashboard for your own website idea.',
        quiz: [
          {
            id: 'c2-q1',
            questionRw: 'Kuki dukoresha HTTPS iyo dushyize website kuri internet?',
            questionEn: 'Why should deployed websites use HTTPS?',
            optionsRw: [
              'Irinda amakuru y’abakoresha (encryption)',
              'Ihindura amafoto umukara',
              'Ikura CSS',
            ],
            optionsEn: [
              'It encrypts data between user and server',
              'It turns images black and white',
              'It disables CSS',
            ],
            correctIndex: 0,
            explanationRw: 'HTTPS irinda login n’amakuru hagati ya telefoni na server.',
            explanationEn: 'HTTPS protects passwords and traffic from interception.',
          },
          {
            id: 'c2-q2',
            questionRw: 'Uruhere rwa mbere rugaragaza incamake ya website ni uruhe?',
            questionEn: 'Which page introduces a website to new visitors?',
            optionsRw: ['Home', 'Error 404', 'Logs'],
            optionsEn: ['Home', 'Error 404', 'Logs'],
            correctIndex: 0,
            explanationRw: 'Home page ni yo yakira abasura site bwa mbere.',
            explanationEn: 'The Home page welcomes and guides new visitors.',
          },
        ],
      },
    ],
  },
  {
    id: 'D',
    titleRw: 'D. Gukora Game (Game Dev)',
    titleEn: 'D. Game Development',
    subtitleRw: 'Snake, Tic Tac Toe, 2D Game, 3D Game y’ibanze, Gushyira game kuri telefoni',
    subtitleEn: 'Playable Snake & Tic Tac Toe, 2D & 3D basics, Publishing to mobile',
    accentHex: '#2DD4BF',
    lessons: [
      {
        id: 'D-1',
        trackId: 'D',
        order: 1,
        titleRw: 'Snake Game (Kinira Hano!)',
        titleEn: 'Snake Game (Play Live!)',
        explanationRw:
          'Game yose ikora ku buryo bwa "Game Loop": 1) Fata input y’umukinnyi, 2) Hindura aho inzoka iri (update), 3) Siba ugasiga ushushanya bundi bushya (render). Gerageza gukina Snake hano hepfo!',
        explanationEn:
          'Every game uses a Game Loop: 1) Read player input, 2) Update positions & score, 3) Render the new frame. Play the live Snake mini-game right below!',
        exampleRw:
          'Iyo umutwe w’inzoka uhuye n’ibiryo (x,y bingana), uburebure n’amanota biriyongera.',
        exampleEn:
          'When the snake head coordinates equal the food coordinates, score and length increment.',
        code: `// Core Snake collision check
if (head.x === food.x && head.y === food.y) {
  score += 10;
  spawnFood();
}`,
        codeLang: 'javascript',
        exerciseRw:
          'Kina Snake ugerageze kurenza amanota 30, hanyuma wandike uko wakongera umuvuduko wayo.',
        exerciseEn:
          'Score at least 30 points in Snake below, then note how you would raise its speed.',
        interactiveGame: 'snake',
        quiz: [
          {
            id: 'd1-q1',
            questionRw: 'Game Loop igizwe n’izihe ntambwe?',
            questionEn: 'What are the core steps of a Game Loop?',
            optionsRw: ['Input → Update → Render', 'Print → Close', 'Save → Delete'],
            optionsEn: ['Input → Update → Render', 'Print → Close', 'Save → Delete'],
            correctIndex: 0,
            explanationRw: 'Game loop ihora ikora Input, Update, na Render incuro nyinshi ku isegonda.',
            explanationEn: 'A game loop continuously handles input, updates state, and renders frames.',
          },
          {
            id: 'd1-q2',
            questionRw: 'Ni ikihe gituma inzoka iba ndende muri Snake?',
            questionEn: 'What makes the snake grow longer?',
            optionsRw: ['Gufata ibiryo (collision detection)', 'Gufunga telefoni', 'Guhagarara'],
            optionsEn: ['Colliding with food', 'Locking the phone', 'Pausing'],
            correctIndex: 0,
            explanationRw: 'Collision detection imenya igihe inzoka yariye ibiryo.',
            explanationEn: 'Collision detection registers when the head hits food.',
          },
        ],
      },
      {
        id: 'D-2',
        trackId: 'D',
        order: 2,
        titleRw: 'Tic Tac Toe (Kinira Hano!)',
        titleEn: 'Tic Tac Toe (Play Live!)',
        explanationRw:
          'Tic Tac Toe yigisha gutekereza kuri grid ya 3x3 (array y’imyanya 9) no kureba imirongo 8 itsinda (3 itambitse, 3 ihagaze, 2 y’inzira y’umutambiko).',
        explanationEn:
          'Tic Tac Toe teaches 3x3 grid arrays and checking the 8 winning lines (3 rows, 3 columns, 2 diagonals). Play against a smart AI opponent below!',
        exampleRw:
          'Imirongo itsinda irimo [0,1,2], [3,4,5], [6,7,8] n’indi 5.',
        exampleEn:
          'Winning combinations include [0,1,2], [3,4,5], [6,7,8], plus columns and diagonals.',
        interactiveGame: 'tictactoe',
        exerciseRw:
          'Gerageza gutsinda AI muri Tic Tac Toe, wandike strategy yakoresheje.',
        exerciseEn:
          'Play a round against the AI below and note which center/corner move worked best.',
        quiz: [
          {
            id: 'd2-q1',
            questionRw: 'Hari imirongo ingahe itsinda muri Tic Tac Toe?',
            questionEn: 'How many winning lines exist in 3x3 Tic Tac Toe?',
            optionsRw: ['8', '4', '12'],
            optionsEn: ['8', '4', '12'],
            correctIndex: 0,
            explanationRw: '3 itambitse + 3 ihagaze + 2 itambitse mu mfuruka = 8.',
            explanationEn: '3 rows + 3 columns + 2 diagonals = 8 winning lines.',
          },
          {
            id: 'd2-q2',
            questionRw: 'Umwanya wo hagati ufite akahe kamaro?',
            questionEn: 'Why is the center square so valuable?',
            optionsRw: ['Uhura n’imirongo 4 itsinda', 'Ntacyo umaze', 'Uzatanga zero'],
            optionsEn: ['It participates in 4 winning lines', 'It cannot win', 'It always loses'],
            correctIndex: 0,
            explanationRw: 'Umwanya wo hagati uri muri row, column, na diagonals zombi.',
            explanationEn: 'The center square touches one row, one column, and both diagonals.',
          },
        ],
      },
      {
        id: 'D-3',
        trackId: 'D',
        order: 3,
        titleRw: '2D Game, 3D Game na Mobile Export',
        titleEn: '2D, 3D Basics & Mobile Publishing',
        explanationRw:
          '2D games zikoresha axes 2 (X na Y), naho 3D games zikoresha axes 3 (X, Y, Z) hamwe na camera, urumuri (lighting), na textures. Ushobora kubaka na Godot, Unity, cyangwa Three.js ukayishyira kuri Android (APK/AAB).',
        explanationEn:
          '2D games use X and Y coordinates; 3D games add depth (Z), cameras, lighting, and textures. Engines like Godot, Unity, or Three.js export games to web and Android phones.',
        exampleRw:
          'Banza ukore game nto ya 2D irangira neza mbere yo kujya muri 3D nini.',
        exampleEn:
          'Ship a polished small 2D game before scaling up to a full 3D project.',
        exerciseRw:
          'Andika igitekerezo cya game 1 ya telefoni wifuza gukora (izina n’intego).',
        exerciseEn:
          'Write a brief concept for a mobile game you would love to build.',
        quiz: [
          {
            id: 'd3-q1',
            questionRw: 'Ni iyihe axis yiyongera mu 3D game?',
            questionEn: 'Which extra axis defines 3D space?',
            optionsRw: ['Z (Ubujyakuzimu / Depth)', 'W', 'Q'],
            optionsEn: ['Z (Depth)', 'W', 'Q'],
            correctIndex: 0,
            explanationRw: '3D ikoresha X, Y, na Z.',
            explanationEn: '3D games use X, Y, and Z axes.',
          },
          {
            id: 'd3-q2',
            questionRw: 'Ni ikihe gikoresho gikundwa mu gukora games za Android?',
            questionEn: 'Which engine is popular for building Android games?',
            optionsRw: ['Godot cyangwa Unity', 'Notepad', 'Excel'],
            optionsEn: ['Godot or Unity', 'Notepad', 'Excel'],
            correctIndex: 0,
            explanationRw: 'Godot na Unity byombi bikora export ya Android APK/AAB.',
            explanationEn: 'Godot and Unity both export directly to Android packages.',
          },
        ],
      },
    ],
  },
  {
    id: 'E',
    titleRw: 'E. Computer Engineering',
    titleEn: 'E. Computer Engineering',
    subtitleRw: 'CPU, RAM, Storage, Motherboard, Windows/Android/Linux, Arduino, Robotics, Gusana',
    subtitleEn: 'CPU, RAM, Storage, Motherboard, OS, Arduino & Robotics, Repair',
    accentHex: '#3B82F6',
    lessons: [
      {
        id: 'E-1',
        trackId: 'E',
        order: 1,
        titleRw: 'CPU, RAM, Storage na Motherboard',
        titleEn: 'CPU, RAM, Storage & Motherboard',
        explanationRw:
          'Motherboard ni yo ihuza ibice byose bya computer. CPU iratekereza, RAM ibika by’agateganyo ibiri gukoreshwa vuba (ifutwa iyo uzimije), naho Storage (SSD/HDD) ibika amafiles yawe igihe kirekire.',
        explanationEn:
          'The motherboard connects every component. The CPU computes, RAM holds fast temporary working memory, and SSD/HDD storage keeps files permanently.',
        exampleRw:
          'Iyo computer itinda gufungura apps, kongera RAM na SSD byongera umuvuduko cyane.',
        exampleEn:
          'Upgrading from HDD to SSD and expanding RAM dramatically improves responsiveness.',
        exerciseRw:
          'Gereranya RAM na Storage mu magambo yawe.',
        exerciseEn:
          'Compare RAM and SSD Storage in your own words.',
        quiz: [
          {
            id: 'e1-q1',
            questionRw: 'Ni ikihe gice kibika amafiles n’iyo wazimije computer?',
            questionEn: 'Which component keeps files after power is turned off?',
            optionsRw: ['SSD / HDD (Storage)', 'RAM', 'CPU Cache'],
            optionsEn: ['SSD / HDD (Storage)', 'RAM', 'CPU Cache'],
            correctIndex: 0,
            explanationRw: 'Storage irabika n’iyo umuriro wagiye.',
            explanationEn: 'Storage is non-volatile and keeps data without power.',
          },
          {
            id: 'e1-q2',
            questionRw: 'Ni ikihe gice gihuza CPU, RAM, na SSD?',
            questionEn: 'Which board connects CPU, RAM, and SSD together?',
            optionsRw: ['Motherboard', 'Keyboard', 'USB Cable'],
            optionsEn: ['Motherboard', 'Keyboard', 'USB Cable'],
            correctIndex: 0,
            explanationRw: 'Motherboard ni yo nzira ihuza ibice byose.',
            explanationEn: 'The motherboard links all internal components.',
          },
        ],
      },
      {
        id: 'E-2',
        trackId: 'E',
        order: 2,
        titleRw: 'Operating Systems, Arduino, Robotics na Repair',
        titleEn: 'Windows/Android/Linux, Arduino, Robotics & Repair',
        explanationRw:
          'Windows ikundwa mu biro no mu mikino, Android kuri telefoni, Linux kuri servers na coding. Arduino ni board nto igufasha gukora robotics (sensors, motors, LED). Gusana computer bitangirira ku kureba power, heat (fan), RAM, na software.',
        explanationEn:
          'Windows powers desktops, Android runs mobile phones, and Linux leads servers & dev. Arduino drives electronics and robotics projects. Troubleshooting starts with power, cooling, RAM seating, and software checks.',
        code: `// Simple Arduino LED blink
void setup() { pinMode(13, OUTPUT); }
void loop() {
  digitalWrite(13, HIGH);
  delay(500);
  digitalWrite(13, LOW);
  delay(500);
}`,
        codeLang: 'cpp',
        exampleRw:
          'Iyo laptop ishyuha cyane ikizimya, sukura fan ucanure thermal paste.',
        exampleEn:
          'If a laptop overheats and shuts down, clean dust from the fan and inspect thermal paste.',
        exerciseRw:
          'Andika intambwe 3 wakora mbere yo kujyana computer kwa technician iyo yanze kwaka.',
        exerciseEn:
          'List 3 safe checks to perform when a computer refuses to power on.',
        quiz: [
          {
            id: 'e2-q1',
            questionRw: 'Arduino ikoreshwa cyane mu ki?',
            questionEn: 'What is Arduino commonly used for?',
            optionsRw: ['Electronics, sensors, na robotics', 'Kwandika PDF', 'Guhindura SIM'],
            optionsEn: ['Electronics, sensors, and robotics', 'Editing PDFs', 'Switching SIMs'],
            correctIndex: 0,
            explanationRw: 'Arduino ni microcontroller yo gukora imishinga y’ikoranabuhanga rifatika.',
            explanationEn: 'Arduino controls sensors, lights, and motors in hardware projects.',
          },
          {
            id: 'e2-q2',
            questionRw: 'Ni ikihe gikoresho gikunze gutuma laptop izima kubera ubushyuhe?',
            questionEn: 'What maintenance issue commonly causes overheating shutdowns?',
            optionsRw: ['Ivumbi rifunze fan', 'Wallpaper yijimye', 'Volume iri hasi'],
            optionsEn: ['Dust blocking cooling fan', 'Dark wallpaper', 'Low speaker volume'],
            correctIndex: 0,
            explanationRw: 'Fan ifunze ntituma umwuka uturuka hanze ukagabanya ubushyuhe.',
            explanationEn: 'Blocked airflow traps heat around the CPU and GPU.',
          },
        ],
      },
    ],
  },
];

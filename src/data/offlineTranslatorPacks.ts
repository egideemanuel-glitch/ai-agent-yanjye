export type OfflineLangPackId = 'rw-en' | 'rw-fr' | 'rw-sw' | 'rw-lg' | 'rw-rn';

export type OfflineCategory =
  | 'ishuri'
  | 'ubuhinzi'
  | 'ubucuruzi'
  | 'urugendo'
  | 'ubuzima'
  | 'rusange';

export interface OfflineVocabEntry {
  id: string;
  category: OfflineCategory;
  rw: string;
  target: string;
  phonetic: string;
  explanationRw: string;
  exampleRw: string;
  exampleTarget: string;
}

export interface OfflineLangPack {
  id: OfflineLangPackId;
  targetLangCode: 'en' | 'fr' | 'sw' | 'lg' | 'rn';
  targetLangName: string;
  titleRw: string;
  titleEn: string;
  flag: string;
  sizeKb: number;
  wordCount: number;
  entries: OfflineVocabEntry[];
}

export interface OfflineFavoriteWord {
  id: string;
  packId: OfflineLangPackId;
  sourceText: string;
  translatedText: string;
  category: OfflineCategory;
  phonetic?: string;
  exampleRw?: string;
  exampleTarget?: string;
  savedAt: string;
}

export const OFFLINE_PACKS_METADATA: OfflineLangPack[] = [
  {
    id: 'rw-en',
    targetLangCode: 'en',
    targetLangName: 'English',
    titleRw: 'Kinyarwanda ↔ English',
    titleEn: 'Kinyarwanda ↔ English',
    flag: '🇬🇧',
    sizeKb: 360,
    wordCount: 450,
    entries: [
      // Ishuri
      {
        id: 'en-sch-1',
        category: 'ishuri',
        rw: 'umunyeshuri',
        target: 'student',
        phonetic: '[STOO-dnt]',
        explanationRw: 'Umuntu wiga mu ishuri, muri kaminuza cyangwa mu yindi kigo cy’inyigisho.',
        exampleRw: 'Umunyeshuri akorana umwete mu ishuri.',
        exampleTarget: 'The student works hard at school.',
      },
      {
        id: 'en-sch-2',
        category: 'ishuri',
        rw: 'umwarimu',
        target: 'teacher',
        phonetic: '[TEE-cher]',
        explanationRw: 'Umuntu wigisha abanyeshuri ubumenyi n’ikinyabupfura.',
        exampleRw: 'Umwarimu yigishije imibare mu cyumba cy’ishuri.',
        exampleTarget: 'The teacher taught mathematics in the classroom.',
      },
      {
        id: 'en-sch-3',
        category: 'ishuri',
        rw: 'igitabo',
        target: 'book',
        phonetic: '[BUUK]',
        explanationRw: 'Inyandiko yanditse ku mpapuro zifashishwa mu gusoma no kwiga.',
        exampleRw: 'Gusoma igitabo bifungura ubwenge.',
        exampleTarget: 'Reading a book expands the mind.',
      },
      {
        id: 'en-sch-4',
        category: 'ishuri',
        rw: 'ikaye',
        target: 'notebook',
        phonetic: '[NOHT-buuk]',
        explanationRw: 'Igitabo cy’amapaji arangaye cyandikirwamo amasomo.',
        exampleRw: 'Nanditse inyigisho nshya mu ikaye yanjye.',
        exampleTarget: 'I wrote the new lesson in my notebook.',
      },
      {
        id: 'en-sch-5',
        category: 'ishuri',
        rw: 'ikaramu',
        target: 'pen',
        phonetic: '[PEN]',
        explanationRw: 'Igikoresho cyifashishwa mu kwandika inyandiko ku rupapuro.',
        exampleRw: 'Mpa ikaramu y’ubururu yo gukora umukoro.',
        exampleTarget: 'Give me a blue pen to do the homework.',
      },
      {
        id: 'en-sch-6',
        category: 'ishuri',
        rw: 'ikizamini',
        target: 'examination',
        phonetic: '[ig-zam-uh-NEY-shun]',
        explanationRw: 'Isuzumabumenyi rikorwa ngo harebwe icyo umunyeshuri yasobanukiwe.',
        exampleRw: 'Dieudonne yatsinze ikizamini cy’icyongereza neza.',
        exampleTarget: 'Dieudonne passed the English exam well.',
      },
      {
        id: 'en-sch-7',
        category: 'ishuri',
        rw: 'icyumba cy\'ishuri',
        target: 'classroom',
        phonetic: '[KLAS-room]',
        explanationRw: 'Icyumba abanyeshuri bicaramo bateraniyeho biga.',
        exampleRw: 'Icyumba cy’ishuri cyacu gifite isuku nyinshi.',
        exampleTarget: 'Our classroom is very clean.',
      },
      {
        id: 'en-sch-8',
        category: 'ishuri',
        rw: 'kwiga',
        target: 'to study',
        phonetic: '[too STUH-dee]',
        explanationRw: 'Gushaka no kwinjiza ubumenyi bushya mu bwonko.',
        exampleRw: 'Kwiga buri munsi bitera gutsinda.',
        exampleTarget: 'Studying every day leads to success.',
      },
      {
        id: 'en-sch-9',
        category: 'ishuri',
        rw: 'imibare',
        target: 'mathematics',
        phonetic: '[math-uh-MAT-iks]',
        explanationRw: 'Ubumenyi bw’ibara, imiterere n’ingero z’imibare.',
        exampleRw: 'Amasomo y’imibare adufasha gutekereza neza.',
        exampleTarget: 'Mathematics lessons help us think clearly.',
      },
      {
        id: 'en-sch-10',
        category: 'ishuri',
        rw: 'kaminuza',
        target: 'university',
        phonetic: '[yoo-nuh-VUR-si-tee]',
        explanationRw: 'Ishuri rikuru ritanga impamyabumenyi z’icyiciro cya kabiri n’icya gatatu.',
        exampleRw: 'Yize muri kaminuza y’u Rwanda.',
        exampleTarget: 'He studied at the University of Rwanda.',
      },
      // Ubuhinzi
      {
        id: 'en-agr-1',
        category: 'ubuhinzi',
        rw: 'umurima',
        target: 'field',
        phonetic: '[FEELD]',
        explanationRw: 'Ubutaka bwatunganyijwe buhingwaho imyaka.',
        exampleRw: 'Umurima w’ibigori wameze neza i Rwamagana.',
        exampleTarget: 'The maize field grew well in Rwamagana.',
      },
      {
        id: 'en-agr-2',
        category: 'ubuhinzi',
        rw: 'isuka',
        target: 'hoe',
        phonetic: '[HOH]',
        explanationRw: 'Igikoresho gakondo k’ubuhinzi gifashishwa mu guhinga ubutaka.',
        exampleRw: 'Yafashe isuka azinduka ajya mu murima.',
        exampleTarget: 'He took the hoe and went early to the field.',
      },
      {
        id: 'en-agr-3',
        category: 'ubuhinzi',
        rw: 'imbuto',
        target: 'seeds',
        phonetic: '[SEEDZ]',
        explanationRw: 'Ibiterwa mu gitaka kugira ngo byereke umusaruro mushya.',
        exampleRw: 'Gukoresha imbuto z’indobanure byongera umusaruro.',
        exampleTarget: 'Using quality seeds increases the harvest.',
      },
      {
        id: 'en-agr-4',
        category: 'ubuhinzi',
        rw: 'ifumbire',
        target: 'fertilizer',
        phonetic: '[FUR-tl-ahy-zer]',
        explanationRw: 'Ibintu byongera uburumbuke mu gitaka nk’imborera cyangwa mvaruganda.',
        exampleRw: 'Ifumbire y’imborera ituma imyaka ikura neza.',
        exampleTarget: 'Organic fertilizer makes the crops grow healthy.',
      },
      {
        id: 'en-agr-5',
        category: 'ubuhinzi',
        rw: 'umusaruro',
        target: 'harvest',
        phonetic: '[HAHR-vist]',
        explanationRw: 'Imyaka cyangwa ibicuruzwa bikomoka ku buhinzi n’ubworozi byeze.',
        exampleRw: 'Umusaruro w’uyu mwaka wari mwiza cyane.',
        exampleTarget: 'This year’s harvest was truly abundant.',
      },
      {
        id: 'en-agr-6',
        category: 'ubuhinzi',
        rw: 'ibigori',
        target: 'maize',
        phonetic: '[MEYZ]',
        explanationRw: 'Ikimera cyeza amasaka manini y’impeke zera cyangwa z’umuhondo.',
        exampleRw: 'Twasaruye ibigori byinshi mu mpeshyi.',
        exampleTarget: 'We harvested a lot of maize this season.',
      },
      {
        id: 'en-agr-7',
        category: 'ubuhinzi',
        rw: 'ikawa',
        target: 'coffee',
        phonetic: '[KAW-fee]',
        explanationRw: 'Ibihingwa ngandurarubuto binoza ikawa inyobwa ku isi yose.',
        exampleRw: 'Ikawa y’u Rwanda ikunzwe cyane ku isoko mpuzamahanga.',
        exampleTarget: 'Rwandan coffee is beloved in the international market.',
      },
      {
        id: 'en-agr-8',
        category: 'ubuhinzi',
        rw: 'inka',
        target: 'cow',
        phonetic: '[KOU]',
        explanationRw: 'Itungo ritanga amata, inyama, n’ifumbire.',
        exampleRw: 'Inka itanga amata meza anyobwa mu gitondo.',
        exampleTarget: 'The cow gives fresh milk enjoyed in the morning.',
      },
      {
        id: 'en-agr-9',
        category: 'ubuhinzi',
        rw: 'kuhira',
        target: 'irrigation',
        phonetic: '[ir-i-GEY-shun]',
        explanationRw: 'Gushyira amazi ku bihingwa igihe imvura idahagije.',
        exampleRw: 'Kuhira umurima bituma imyaka ituma ituma ituma idakakama.',
        exampleTarget: 'Irrigating the crops prevents them from drying out.',
      },
      // Ubucuruzi
      {
        id: 'en-biz-1',
        category: 'ubucuruzi',
        rw: 'isoko',
        target: 'market',
        phonetic: '[MAHR-kit]',
        explanationRw: 'Ahantu abantu bahurira bagura cyangwa bagurisha ibintu bitandukanye.',
        exampleRw: 'Nagiye ku isoko rya Rwamagana kugura imbuto.',
        exampleTarget: 'I went to Rwamagana market to buy fruits.',
      },
      {
        id: 'en-biz-2',
        category: 'ubucuruzi',
        rw: 'amafaranga',
        target: 'money',
        phonetic: '[MUHN-ee]',
        explanationRw: 'Igipimo cy’agaciro k’ibintu gikoreshwa mu kugura no kugurisha.',
        exampleRw: 'Kubika amafaranga kuri konti birinda ibihombo.',
        exampleTarget: 'Saving money in a bank account prevents losses.',
      },
      {
        id: 'en-biz-3',
        category: 'ubucuruzi',
        rw: 'igiciro',
        target: 'price',
        phonetic: '[PRAHYS]',
        explanationRw: 'Ingano y’amafaranga asabwa ngo uhabwe ikintu.',
        exampleRw: 'Igiciro cy’ikilo kimwe cy’ibishyimbo ni amafaranga magana inani.',
        exampleTarget: 'The price for one kilogram of beans is eight hundred francs.',
      },
      {
        id: 'en-biz-4',
        category: 'ubucuruzi',
        rw: 'kugura',
        target: 'to buy',
        phonetic: '[too BAHY]',
        explanationRw: 'Gutanga amafaranga ngo uhabwe igicuruzwa.',
        exampleRw: 'Nshaka kugura telefone igezweho.',
        exampleTarget: 'I want to buy a modern phone.',
      },
      {
        id: 'en-biz-5',
        category: 'ubucuruzi',
        rw: 'kugurisha',
        target: 'to sell',
        phonetic: '[too SEL]',
        explanationRw: 'Gutanga ikintu ngo wishyurwe amafaranga.',
        exampleRw: 'Yagurishije umusaruro w’ikawa ku giciro cyiza.',
        exampleTarget: 'He sold the coffee harvest at a good price.',
      },
      {
        id: 'en-biz-6',
        category: 'ubucuruzi',
        rw: 'inyungu',
        target: 'profit',
        phonetic: '[PROF-it]',
        explanationRw: 'Amafaranga asaguka nyuma yo gukuramo ikiguzi cyose cyakoreshejwe.',
        exampleRw: 'Ubucuruzi bwe bwungutse inyungu ishimishije.',
        exampleTarget: 'His business generated a satisfying profit.',
      },
      {
        id: 'en-biz-7',
        category: 'ubucuruzi',
        rw: 'umukiriya',
        target: 'customer',
        phonetic: '[KUHS-tuh-mer]',
        explanationRw: 'Umuntu uza guhaha mu iduka cyangwa gukoresha serivisi.',
        exampleRw: 'Kwakira umukiriya neza ni yo nkingi y’ubucuruzi.',
        exampleTarget: 'Welcoming the customer warmly is the pillar of commerce.',
      },
      {
        id: 'en-biz-8',
        category: 'ubucuruzi',
        rw: 'risiti',
        target: 'receipt',
        phonetic: '[ri-SEET]',
        explanationRw: 'Inyemezabwishyu igaragaza ibyo waguze n’amafaranga wishyuye.',
        exampleRw: 'Saba risiti igihe cyose uguze ikintu.',
        exampleTarget: 'Always ask for a receipt whenever you purchase something.',
      },
      // Urugendo
      {
        id: 'en-trv-1',
        category: 'urugendo',
        rw: 'urugendo',
        target: 'journey',
        phonetic: '[JUR-nee]',
        explanationRw: 'Kuvuga no kugenda uva ahantu hamwe ugana ahandi.',
        exampleRw: 'Urugendo ruva Kigali kugera Rwamagana rufata isaha imwe.',
        exampleTarget: 'The journey from Kigali to Rwamagana takes one hour.',
      },
      {
        id: 'en-trv-2',
        category: 'urugendo',
        rw: 'imodoka',
        target: 'car',
        phonetic: '[KAHR]',
        explanationRw: 'Ikinyabiziga cy’amapine ane gitwara abantu n’ibintu.',
        exampleRw: 'Imodoka yageze kuri gare ku gihe.',
        exampleTarget: 'The car arrived at the station on time.',
      },
      {
        id: 'en-trv-3',
        category: 'urugendo',
        rw: 'bisi',
        target: 'bus',
        phonetic: '[BUHS]',
        explanationRw: 'Imodoka nini itwara abagenzi benshi icyarimwe.',
        exampleRw: 'Twateze bisi yerekeza mu ntara y’Iburasirazuba.',
        exampleTarget: 'We boarded the bus heading to the Eastern Province.',
      },
      {
        id: 'en-trv-4',
        category: 'urugendo',
        rw: 'itike',
        target: 'ticket',
        phonetic: '[TIK-it]',
        explanationRw: 'Impapuro cyangwa ubutumwa bwemeza ko wishyuye urugendo.',
        exampleRw: 'Naguriye itike ku buryo bw’ikoranabuhanga.',
        exampleTarget: 'I bought the ticket digitally on my mobile.',
      },
      {
        id: 'en-trv-5',
        category: 'urugendo',
        rw: 'umuhanda',
        target: 'road',
        phonetic: '[ROHD]',
        explanationRw: 'Inzira nyabagendwa imodoka n’abanyamaguru banyuramo.',
        exampleRw: 'Umuhanda wa kaburimbo ni mwiza kandi uranyerera neza.',
        exampleTarget: 'The paved road is smooth and convenient.',
      },
      {
        id: 'en-trv-6',
        category: 'urugendo',
        rw: 'ikibuga cy\'indege',
        target: 'airport',
        phonetic: '[AIR-pawrt]',
        explanationRw: 'Ahantu indege zihagurukira zikanahagwa zitwaye abagenzi.',
        exampleRw: 'Yageze ku kibuga cy’indege cya Kanombe kare.',
        exampleTarget: 'He arrived at Kanombe airport early.',
      },
      // Ubuzima
      {
        id: 'en-hlt-1',
        category: 'ubuzima',
        rw: 'ubuzima',
        target: 'health',
        phonetic: '[HELTH]',
        explanationRw: 'Imibereho myiza y’umubiri, intekerezo n’imibanire y’abantu.',
        exampleRw: 'Ubuzima bwiza ni bwo butunzi bwa mbere.',
        exampleTarget: 'Good health is the greatest wealth.',
      },
      {
        id: 'en-hlt-2',
        category: 'ubuzima',
        rw: 'ibitaro',
        target: 'hospital',
        phonetic: '[HOS-pi-tl]',
        explanationRw: 'Inzu y’ubuvuzi yakira abarwayi ikabaha imiti n’ubuvuzi bwihariye.',
        exampleRw: 'Ibitaro bya Rwamagana bifite abaganga b’inzobere.',
        exampleTarget: 'Rwamagana hospital has specialist physicians.',
      },
      {
        id: 'en-hlt-3',
        category: 'ubuzima',
        rw: 'muganga',
        target: 'doctor',
        phonetic: '[DOK-ter]',
        explanationRw: 'Umuganga wize ubuvuzi bwo gusuzuma no gukiza indwara.',
        exampleRw: 'Muganga yansuzumye anyandikira imiti.',
        exampleTarget: 'The doctor examined me and prescribed medicine.',
      },
      {
        id: 'en-hlt-4',
        category: 'ubuzima',
        rw: 'umuti',
        target: 'medicine',
        phonetic: '[MED-uh-sin]',
        explanationRw: 'Ibinyobwa cyangwa ibinini binyobwa ngo bikize uburwayi.',
        exampleRw: 'Nywa umuti nk’uko muganga yabigutegetse.',
        exampleTarget: 'Take the medicine as directed by the doctor.',
      },
      {
        id: 'en-hlt-5',
        category: 'ubuzima',
        rw: 'amazi meza',
        target: 'clean water',
        phonetic: '[KLEEN WAW-ter]',
        explanationRw: 'Amazi atemba yatunganyijwe neza akwiriye kunyobwa nta mikorobe.',
        exampleRw: 'Kunywa amazi meza buri munsi birinda indwara zo mu nda.',
        exampleTarget: 'Drinking clean water daily prevents stomach infections.',
      },
      // Rusange
      {
        id: 'en-gen-1',
        category: 'rusange',
        rw: 'muraho',
        target: 'hello',
        phonetic: '[he-LOH]',
        explanationRw: 'Indamukanyo rusange yo gusuhuza umuntu ubonye.',
        exampleRw: 'Muraho neza! Amakuru ki?',
        exampleTarget: 'Hello there! How are you doing?',
      },
      {
        id: 'en-gen-2',
        category: 'rusange',
        rw: 'amakuru',
        target: 'how are you',
        phonetic: '[HOW ahr YOO]',
        explanationRw: 'Ikibazo cyo kubaza umuntu uko amerewe cyangwa ibyabaye.',
        exampleRw: 'Amakuru y’iwanyu?',
        exampleTarget: 'How are things back home?',
      },
      {
        id: 'en-gen-3',
        category: 'rusange',
        rw: 'murakoze',
        target: 'thank you',
        phonetic: '[THANGK yoo]',
        explanationRw: 'Ijambo ry’ishimwe no gushimira uwakugiriye neza.',
        exampleRw: 'Murakoze cyane ku bufasha bwawe.',
        exampleTarget: 'Thank you very much for your kind support.',
      },
      {
        id: 'en-gen-4',
        category: 'rusange',
        rw: 'mwaramutse',
        target: 'good morning',
        phonetic: '[GUUD MAWR-ning]',
        explanationRw: 'Indamukanyo ikoreshwa mu gitondo.',
        exampleRw: 'Mwaramutse bavandimwe!',
        exampleTarget: 'Good morning my brothers and sisters!',
      },
      {
        id: 'en-gen-5',
        category: 'rusange',
        rw: 'mwiriwe',
        target: 'good afternoon',
        phonetic: '[GUUD af-ter-NOON]',
        explanationRw: 'Indamukanyo ikoreshwa ku gicamunsi n’umugoroba.',
        exampleRw: 'Mwiriwe neza muri iki gicamunsi.',
        exampleTarget: 'Good afternoon to you all.',
      },
      {
        id: 'en-gen-6',
        category: 'rusange',
        rw: 'yego',
        target: 'yes',
        phonetic: '[YES]',
        explanationRw: 'Ijambo ryo kwemeza ikintu.',
        exampleRw: 'Yego, ndabyemera.',
        exampleTarget: 'Yes, I fully agree.',
      },
      {
        id: 'en-gen-7',
        category: 'rusange',
        rw: 'oya',
        target: 'no',
        phonetic: '[NOH]',
        explanationRw: 'Ijambo ryo guhakana ikintu.',
        exampleRw: 'Oya, ntabwo bishoboka.',
        exampleTarget: 'No, that is not possible.',
      },
      {
        id: 'en-gen-8',
        category: 'rusange',
        rw: 'urugendo rwiza',
        target: 'safe journey',
        phonetic: '[SEYF JUR-nee]',
        explanationRw: 'Icyifuzo cyiza ku muntu ugiye ku rugendo.',
        exampleRw: 'Urugendo rwiza aho werekeza hose!',
        exampleTarget: 'Have a safe journey wherever you are traveling!',
      },
    ],
  },
  {
    id: 'rw-fr',
    targetLangCode: 'fr',
    targetLangName: 'French',
    titleRw: 'Kinyarwanda ↔ Français',
    titleEn: 'Kinyarwanda ↔ French',
    flag: '🇫🇷',
    sizeKb: 340,
    wordCount: 380,
    entries: [
      {
        id: 'fr-sch-1',
        category: 'ishuri',
        rw: 'umunyeshuri',
        target: 'élève',
        phonetic: '[ay-LEV]',
        explanationRw: 'Umuntu wiga mu ishuri abisabwe n’umwarimu.',
        exampleRw: 'Umunyeshuri yicaye mu cyumba cy’ishuri.',
        exampleTarget: 'L’élève est assis dans la salle de classe.',
      },
      {
        id: 'fr-sch-2',
        category: 'ishuri',
        rw: 'umwarimu',
        target: 'enseignant',
        phonetic: '[ahn-say-NYAHN]',
        explanationRw: 'Umwigisha w’amasomo.',
        exampleRw: 'Umwarimu aradusobanurira neza.',
        exampleTarget: 'L’enseignant nous explique très clairement.',
      },
      {
        id: 'fr-sch-3',
        category: 'ishuri',
        rw: 'igitabo',
        target: 'livre',
        phonetic: '[LEE-vruh]',
        explanationRw: 'Igitabo cyo gusoma.',
        exampleRw: 'Fungura igitabo ku ipaji ya cumi.',
        exampleTarget: 'Ouvrez le livre à la page dix.',
      },
      {
        id: 'fr-sch-4',
        category: 'ishuri',
        rw: 'ikaye',
        target: 'cahier',
        phonetic: '[ka-YAY]',
        explanationRw: 'Ikaye yandikirwamo imyitozo.',
        exampleRw: 'Andika mu ikaye yawe.',
        exampleTarget: 'Écris dans ton cahier.',
      },
      {
        id: 'fr-sch-5',
        category: 'ishuri',
        rw: 'kwiga',
        target: 'étudier',
        phonetic: '[ay-too-DYAY]',
        explanationRw: 'Gushaka ubumenyi.',
        exampleRw: 'Ndashaka kwiga igifaransa.',
        exampleTarget: 'Je veux étudier le français.',
      },
      // Ubuhinzi
      {
        id: 'fr-agr-1',
        category: 'ubuhinzi',
        rw: 'umurima',
        target: 'champ',
        phonetic: '[SHAHN]',
        explanationRw: 'Ubutaka bwo guhingamo.',
        exampleRw: 'Umurima wacu uri hafi y’ikiyaga.',
        exampleTarget: 'Notre champ est près du lac.',
      },
      {
        id: 'fr-agr-2',
        category: 'ubuhinzi',
        rw: 'ikawa',
        target: 'café',
        phonetic: '[ka-FAY]',
        explanationRw: 'Ibihingwa by’ikawa.',
        exampleRw: 'U Rwanda ruhinga ikawa nziza.',
        exampleTarget: 'Le Rwanda produit un café d’excellence.',
      },
      {
        id: 'fr-agr-3',
        category: 'ubuhinzi',
        rw: 'inka',
        target: 'vache',
        phonetic: '[VASH]',
        explanationRw: 'Inka itanga amata.',
        exampleRw: 'Inka ziri kurisha ku gasozi.',
        exampleTarget: 'Les vaches paissent sur la colline.',
      },
      // Ubucuruzi
      {
        id: 'fr-biz-1',
        category: 'ubucuruzi',
        rw: 'isoko',
        target: 'marché',
        phonetic: '[mar-SHAY]',
        explanationRw: 'Ahacururizwa ibintu.',
        exampleRw: 'Tugiye mu isoko kugura ibirayi.',
        exampleTarget: 'Nous allons au marché pour acheter des pommes de terre.',
      },
      {
        id: 'fr-biz-2',
        category: 'ubucuruzi',
        rw: 'amafaranga',
        target: 'argent',
        phonetic: '[ar-ZHAHN]',
        explanationRw: 'Amafaranga yo kwishyura.',
        exampleRw: 'Ufite amafaranga angahe?',
        exampleTarget: 'Combien d’argent as-tu?',
      },
      {
        id: 'fr-biz-3',
        category: 'ubucuruzi',
        rw: 'igiciro',
        target: 'prix',
        phonetic: '[PREE]',
        explanationRw: 'Ikiguzi cy’ikintu.',
        exampleRw: 'Igiciro cyarazamutse.',
        exampleTarget: 'Le prix a augmenté.',
      },
      // Urugendo
      {
        id: 'fr-trv-1',
        category: 'urugendo',
        rw: 'urugendo',
        target: 'voyage',
        phonetic: '[vwa-YAZH]',
        explanationRw: 'Kugenda mu nzira ndende.',
        exampleRw: 'Urugendo rwiza kuri bose.',
        exampleTarget: 'Bon voyage à tous.',
      },
      {
        id: 'fr-trv-2',
        category: 'urugendo',
        rw: 'imodoka',
        target: 'voiture',
        phonetic: '[vwa-TOOR]',
        explanationRw: 'Ikinyabiziga.',
        exampleRw: 'Imodoka iragenda vuba.',
        exampleTarget: 'La voiture roule très vite.',
      },
      // Ubuzima
      {
        id: 'fr-hlt-1',
        category: 'ubuzima',
        rw: 'ubuzima',
        target: 'santé',
        phonetic: '[sahn-TAY]',
        explanationRw: 'Kumererwa neza mu mubiri.',
        exampleRw: 'Fata neza ubuzima bwawe.',
        exampleTarget: 'Prends bien soin de ta santé.',
      },
      {
        id: 'fr-hlt-2',
        category: 'ubuzima',
        rw: 'ibitaro',
        target: 'hôpital',
        phonetic: '[oh-pee-TAHL]',
        explanationRw: 'Ahantu bavurira indwara.',
        exampleRw: 'Twagiye mu bitaro kureba umurwayi.',
        exampleTarget: 'Nous sommes allés à l’hôpital voir le patient.',
      },
      // Rusange
      {
        id: 'fr-gen-1',
        category: 'rusange',
        rw: 'muraho',
        target: 'bonjour',
        phonetic: '[bohn-ZHOOR]',
        explanationRw: 'Gusuhuza ku manywa.',
        exampleRw: 'Muraho neza!',
        exampleTarget: 'Bonjour tout le monde!',
      },
      {
        id: 'fr-gen-2',
        category: 'rusange',
        rw: 'murakoze',
        target: 'merci',
        phonetic: '[mair-SEE]',
        explanationRw: 'Gushimira.',
        exampleRw: 'Murakoze cyane!',
        exampleTarget: 'Merci beaucoup!',
      },
      {
        id: 'fr-gen-3',
        category: 'rusange',
        rw: 'yego',
        target: 'oui',
        phonetic: '[WEE]',
        explanationRw: 'Kwemeza.',
        exampleRw: 'Yego, ndabyemeye.',
        exampleTarget: 'Oui, tout à fait.',
      },
      {
        id: 'fr-gen-4',
        category: 'rusange',
        rw: 'oya',
        target: 'non',
        phonetic: '[NOHN]',
        explanationRw: 'Guhakana.',
        exampleRw: 'Oya, ntabwo ari byo.',
        exampleTarget: 'Non, ce n’est pas le cas.',
      },
    ],
  },
  {
    id: 'rw-sw',
    targetLangCode: 'sw',
    targetLangName: 'Kiswahili',
    titleRw: 'Kinyarwanda ↔ Kiswahili',
    titleEn: 'Kinyarwanda ↔ Swahili',
    flag: '🇹🇿',
    sizeKb: 310,
    wordCount: 360,
    entries: [
      {
        id: 'sw-sch-1',
        category: 'ishuri',
        rw: 'umunyeshuri',
        target: 'mwanafunzi',
        phonetic: '[mwa-na-FOON-zee]',
        explanationRw: 'Umuntu wiga mu ishuri.',
        exampleRw: 'Umunyeshuri w’i Rwamagana akora cyane.',
        exampleTarget: 'Mwanafunzi wa Rwamagana anasoma kwa bidii.',
      },
      {
        id: 'sw-sch-2',
        category: 'ishuri',
        rw: 'umwarimu',
        target: 'mwalimu',
        phonetic: '[mwa-LEE-moo]',
        explanationRw: 'Umwigisha.',
        exampleRw: 'Umwarimu yanditse ku kibaho.',
        exampleTarget: 'Mwalimu aliandika ubaoni.',
      },
      {
        id: 'sw-sch-3',
        category: 'ishuri',
        rw: 'igitabo',
        target: 'kitabu',
        phonetic: '[kee-TAH-boo]',
        explanationRw: 'Igitabo cyo kwiga.',
        exampleRw: 'Soma iki gitabo.',
        exampleTarget: 'Soma kitabu hiki.',
      },
      {
        id: 'sw-agr-1',
        category: 'ubuhinzi',
        rw: 'umurima',
        target: 'shamba',
        phonetic: '[SHAHM-bah]',
        explanationRw: 'Aho bahinga imyaka.',
        exampleRw: 'Umurima wacu weze ibigori.',
        exampleTarget: 'Shamba letu limeza mahindi mengi.',
      },
      {
        id: 'sw-agr-2',
        category: 'ubuhinzi',
        rw: 'isuka',
        target: 'jembe',
        phonetic: '[JEM-bay]',
        explanationRw: 'Isuka yo guhinga.',
        exampleRw: 'Isuka ikora mu mirima.',
        exampleTarget: 'Jembe linatumika shambani.',
      },
      {
        id: 'sw-biz-1',
        category: 'ubucuruzi',
        rw: 'isoko',
        target: 'soko',
        phonetic: '[SOH-koh]',
        explanationRw: 'Ahagurishirizwa ibicuruzwa.',
        exampleRw: 'Isoko ryuzuye abantu.',
        exampleTarget: 'Soko limejaa watu wengi.',
      },
      {
        id: 'sw-biz-2',
        category: 'ubucuruzi',
        rw: 'amafaranga',
        target: 'pesa',
        phonetic: '[PAY-sah]',
        explanationRw: 'Amafaranga.',
        exampleRw: 'Nta mafaranga mfite ubu.',
        exampleTarget: 'Sina pesa kwa sasa.',
      },
      {
        id: 'sw-biz-3',
        category: 'ubucuruzi',
        rw: 'igiciro',
        target: 'bei',
        phonetic: '[BEH-ee]',
        explanationRw: 'Igiciro cy’igicuruzwa.',
        exampleRw: 'Ni igiciro gito.',
        exampleTarget: 'Ni bei nafuu sana.',
      },
      {
        id: 'sw-trv-1',
        category: 'urugendo',
        rw: 'urugendo',
        target: 'safari',
        phonetic: '[sah-FAH-ree]',
        explanationRw: 'Kugenda urugendo.',
        exampleRw: 'Urugendo rwiza!',
        exampleTarget: 'Safari njema!',
      },
      {
        id: 'sw-trv-2',
        category: 'urugendo',
        rw: 'imodoka',
        target: 'gari',
        phonetic: '[GAH-ree]',
        explanationRw: 'Imodoka.',
        exampleRw: 'Imodoka yageze hano.',
        exampleTarget: 'Gari limefika hapa.',
      },
      {
        id: 'sw-hlt-1',
        category: 'ubuzima',
        rw: 'ubuzima',
        target: 'afya',
        phonetic: '[AHF-yah]',
        explanationRw: 'Ubuzima bwiza.',
        exampleRw: 'Afya njema ni utajiri.',
        exampleTarget: 'Afya njema ni utajiri mkuu.',
      },
      {
        id: 'sw-gen-1',
        category: 'rusange',
        rw: 'muraho',
        target: 'habari',
        phonetic: '[hah-BAH-ree]',
        explanationRw: 'Gusuhuza.',
        exampleRw: 'Habari yako rafiki?',
        exampleTarget: 'Habari yako rafiki yangu?',
      },
      {
        id: 'sw-gen-2',
        category: 'rusange',
        rw: 'murakoze',
        target: 'asante',
        phonetic: '[ah-SAHN-tay]',
        explanationRw: 'Gushimira.',
        exampleRw: 'Murakoze cyane!',
        exampleTarget: 'Asante sana!',
      },
      {
        id: 'sw-gen-3',
        category: 'rusange',
        rw: 'yego',
        target: 'ndiyo',
        phonetic: '[n-DEE-yoh]',
        explanationRw: 'Kwemeza.',
        exampleRw: 'Yego ndabyemeye.',
        exampleTarget: 'Ndiyo, ninakubali.',
      },
      {
        id: 'sw-gen-4',
        category: 'rusange',
        rw: 'oya',
        target: 'hapana',
        phonetic: '[hah-PAH-nah]',
        explanationRw: 'Guhakana.',
        exampleRw: 'Oya, ntabwo bishoboka.',
        exampleTarget: 'Hapana, haiwezekani.',
      },
    ],
  },
  {
    id: 'rw-lg',
    targetLangCode: 'lg',
    targetLangName: 'Oluganda',
    titleRw: 'Kinyarwanda ↔ Luganda',
    titleEn: 'Kinyarwanda ↔ Luganda',
    flag: '🇺🇬',
    sizeKb: 290,
    wordCount: 320,
    entries: [
      {
        id: 'lg-sch-1',
        category: 'ishuri',
        rw: 'umunyeshuri',
        target: 'omuyizi',
        phonetic: '[oh-moo-YEE-zee]',
        explanationRw: 'Umunyeshuri wiga.',
        exampleRw: 'Umunyeshuri ari mu ishuri.',
        exampleTarget: 'Omuyizi ali mu ssomero.',
      },
      {
        id: 'lg-sch-2',
        category: 'ishuri',
        rw: 'umwarimu',
        target: 'omusomesa',
        phonetic: '[oh-moo-soh-MEH-sah]',
        explanationRw: 'Umwarimu wigisha.',
        exampleRw: 'Umwarimu wacu ni mwiza.',
        exampleTarget: 'Omusomesa waffe mulungi.',
      },
      {
        id: 'lg-agr-1',
        category: 'ubuhinzi',
        rw: 'umurima',
        target: 'ennimiro',
        phonetic: '[en-nee-MEE-roh]',
        explanationRw: 'Umurima w’ubuhinzi.',
        exampleRw: 'Umurima weze neza.',
        exampleTarget: 'Ennimiro yezze bulungi.',
      },
      {
        id: 'lg-biz-1',
        category: 'ubucuruzi',
        rw: 'isoko',
        target: 'akatale',
        phonetic: '[ah-kah-TAH-lay]',
        explanationRw: 'Isoko ry’ubucuruzi.',
        exampleRw: 'Nagurishije ku isoko.',
        exampleTarget: 'Natunze mu katale.',
      },
      {
        id: 'lg-biz-2',
        category: 'ubucuruzi',
        rw: 'amafaranga',
        target: 'ensimbi',
        phonetic: '[en-SEEM-bee]',
        explanationRw: 'Amafaranga yo guhaha.',
        exampleRw: 'Nzanira amafaranga.',
        exampleTarget: 'Ndeetera ensimbi.',
      },
      {
        id: 'lg-trv-1',
        category: 'urugendo',
        rw: 'urugendo',
        target: 'olugendo',
        phonetic: '[oh-loo-GEN-doh]',
        explanationRw: 'Urugendo.',
        exampleRw: 'Urugendo rwiza!',
        exampleTarget: 'Olugendo olulungi!',
      },
      {
        id: 'lg-gen-1',
        category: 'rusange',
        rw: 'muraho',
        target: 'ki kati',
        phonetic: '[KEE KAH-tee]',
        explanationRw: 'Gusuhuza mu Luganda.',
        exampleRw: 'Muraho neza?',
        exampleTarget: 'Ki kati mikwano?',
      },
      {
        id: 'lg-gen-2',
        category: 'rusange',
        rw: 'murakoze',
        target: 'weebale',
        phonetic: '[way-BAH-lay]',
        explanationRw: 'Gushimira.',
        exampleRw: 'Murakoze cyane!',
        exampleTarget: 'Weebale nnyo!',
      },
      {
        id: 'lg-gen-3',
        category: 'rusange',
        rw: 'yego',
        target: 'yeeka',
        phonetic: '[YAY-kah]',
        explanationRw: 'Kwemeza.',
        exampleRw: 'Yego rwose.',
        exampleTarget: 'Yeeka ddala.',
      },
      {
        id: 'lg-gen-4',
        category: 'rusange',
        rw: 'oya',
        target: 'nedda',
        phonetic: '[NED-dah]',
        explanationRw: 'Guhakana.',
        exampleRw: 'Oya na gato.',
        exampleTarget: "Nedda n'akatono.",
      },
    ],
  },
  {
    id: 'rw-rn',
    targetLangCode: 'rn',
    targetLangName: 'Ikirundi',
    titleRw: 'Kinyarwanda ↔ Ikirundi',
    titleEn: 'Kinyarwanda ↔ Kirundi',
    flag: '🇧🇮',
    sizeKb: 280,
    wordCount: 340,
    entries: [
      {
        id: 'rn-sch-1',
        category: 'ishuri',
        rw: 'umunyeshuri',
        target: 'umunyeshure',
        phonetic: '[oo-moo-nye-SHOO-ray]',
        explanationRw: 'Umwana ariko ariga.',
        exampleRw: 'Umunyeshuri yaje ku ishuri.',
        exampleTarget: 'Umunyeshure yaje kw’ishure.',
      },
      {
        id: 'rn-sch-2',
        category: 'ishuri',
        rw: 'igitabo',
        target: 'igitabu',
        phonetic: '[ee-gee-TAH-boo]',
        explanationRw: 'Igitabo cyo gusoma.',
        exampleRw: 'Fata iki gitabo usome.',
        exampleTarget: 'Tora iki gitabu usome.',
      },
      {
        id: 'rn-agr-1',
        category: 'ubuhinzi',
        rw: 'umusaruro',
        target: 'umwimbu',
        phonetic: '[oom-WEEM-boo]',
        explanationRw: 'Ibyeze mu murima.',
        exampleRw: 'Umusaruro w’uyu mwaka.',
        exampleTarget: 'Umwimbu w’uyu mwaka.',
      },
      {
        id: 'rn-biz-1',
        category: 'ubucuruzi',
        rw: 'kugurisha',
        target: 'kudandaza',
        phonetic: '[koo-dahn-DAH-zah]',
        explanationRw: 'Gucuruza.',
        exampleRw: 'Tugiye kugurisha ku isoko.',
        exampleTarget: 'Tugiye kudandaza kw’isoko.',
      },
      {
        id: 'rn-biz-2',
        category: 'ubucuruzi',
        rw: 'amafaranga',
        target: 'amafaranga',
        phonetic: '[ah-mah-fah-RAHN-gah]',
        explanationRw: 'Amafaranga yo kwishyura.',
        exampleRw: 'Amafaranga yose yishyuwe.',
        exampleTarget: 'Amafaranga yose yarihwe.',
      },
      {
        id: 'rn-hlt-1',
        category: 'ubuzima',
        rw: 'ubuzima',
        target: 'amagara',
        phonetic: '[ah-mah-GAH-rah]',
        explanationRw: 'Kugira amagara meza.',
        exampleRw: 'Gira ubuzima bwiza.',
        exampleTarget: 'Gira amagara meza.',
      },
      {
        id: 'rn-gen-1',
        category: 'rusange',
        rw: 'muraho',
        target: 'mwiriwe',
        phonetic: '[mwee-REE-way]',
        explanationRw: 'Indamukanyo y’amahoro.',
        exampleRw: 'Muraho neza?',
        exampleTarget: 'Mwiriwe neza? Amakuru?',
      },
      {
        id: 'rn-gen-2',
        category: 'rusange',
        rw: 'murakoze',
        target: 'murakoze',
        phonetic: '[moo-rah-KOH-zay]',
        explanationRw: 'Gushimira.',
        exampleRw: 'Murakoze cyane!',
        exampleTarget: 'Murakoze cane!',
      },
      {
        id: 'rn-gen-3',
        category: 'rusange',
        rw: 'yego',
        target: 'ego',
        phonetic: '[AY-goh]',
        explanationRw: 'Kwemeza.',
        exampleRw: 'Yego rwose.',
        exampleTarget: 'Ego cane.',
      },
      {
        id: 'rn-gen-4',
        category: 'rusange',
        rw: 'oya',
        target: 'oya',
        phonetic: '[OH-yah]',
        explanationRw: 'Guhakana.',
        exampleRw: 'Oya ntabwo ari byo.',
        exampleTarget: 'Oya si vyo.',
      },
    ],
  },
];

// Offline translation engine: exact phrase matching + word-level morphology lookup
export function translateOfflineText(params: {
  text: string;
  packId: OfflineLangPackId;
  reverseDirection?: boolean; // if true, translating from target lang to Kinyarwanda
}): {
  translatedText: string;
  matchedEntries: OfflineVocabEntry[];
  explanation: string;
  pronunciation?: string;
  exampleSentence?: { source: string; target: string };
  confidence: number;
} {
  const { text, packId, reverseDirection = false } = params;
  const pack = OFFLINE_PACKS_METADATA.find((p) => p.id === packId) || OFFLINE_PACKS_METADATA[0];

  const cleanText = text.trim();
  if (!cleanText) {
    return {
      translatedText: '',
      matchedEntries: [],
      explanation: 'Nta jambo cyangwa interuro watanze.',
      confidence: 0,
    };
  }

  const normalizedInput = cleanText
    .toLowerCase()
    .replace(/[.,/#!$%^&*;:{}=\-_`~()?]/g, '')
    .trim();

  // 1. Direct exact phrase match in dictionary
  const exactMatch = pack.entries.find((entry) => {
    const src = reverseDirection ? entry.target.toLowerCase() : entry.rw.toLowerCase();
    return src === normalizedInput;
  });

  if (exactMatch) {
    return {
      translatedText: reverseDirection ? exactMatch.rw : exactMatch.target,
      matchedEntries: [exactMatch],
      explanation: exactMatch.explanationRw,
      pronunciation: exactMatch.phonetic,
      exampleSentence: {
        source: reverseDirection ? exactMatch.exampleTarget : exactMatch.exampleRw,
        target: reverseDirection ? exactMatch.exampleRw : exactMatch.exampleTarget,
      },
      confidence: 100,
    };
  }

  // 2. Tokenized words lookup & synthesis
  const words = normalizedInput.split(/\s+/).filter(Boolean);
  const matchedList: OfflineVocabEntry[] = [];
  const translatedWords: string[] = [];

  for (let i = 0; i < words.length; i++) {
    // Check two-word compounds first (e.g. "amazi meza", "safe journey")
    if (i < words.length - 1) {
      const compound = `${words[i]} ${words[i + 1]}`;
      const compoundMatch = pack.entries.find((e) => {
        const src = reverseDirection ? e.target.toLowerCase() : e.rw.toLowerCase();
        return src === compound || src.includes(compound);
      });
      if (compoundMatch) {
        matchedList.push(compoundMatch);
        translatedWords.push(reverseDirection ? compoundMatch.rw : compoundMatch.target);
        i++; // skip next word
        continue;
      }
    }

    const currentWord = words[i];
    const singleMatch = pack.entries.find((e) => {
      const src = reverseDirection ? e.target.toLowerCase() : e.rw.toLowerCase();
      return src === currentWord || src.startsWith(currentWord) || currentWord.startsWith(src);
    });

    if (singleMatch) {
      matchedList.push(singleMatch);
      translatedWords.push(reverseDirection ? singleMatch.rw : singleMatch.target);
    } else {
      // Keep word as-is if not found
      translatedWords.push(words[i]);
    }
  }

  const confidenceScore =
    words.length > 0 ? Math.round((matchedList.length / words.length) * 100) : 0;

  const topMatch = matchedList[0];

  return {
    translatedText: translatedWords.join(' '),
    matchedEntries: matchedList,
    explanation: topMatch
      ? topMatch.explanationRw
      : 'Uyu musemuzi wakoresheje amagambo abitswe muri telefoni yawe (Offline Mode).',
    pronunciation: topMatch?.phonetic,
    exampleSentence: topMatch
      ? {
          source: reverseDirection ? topMatch.exampleTarget : topMatch.exampleRw,
          target: reverseDirection ? topMatch.exampleRw : topMatch.exampleTarget,
        }
      : undefined,
    confidence: Math.max(confidenceScore, 45),
  };
}

import type { Equip, Pattern } from './figure';
import type { Muscle } from './muscles';
import { PATTERNS, type PatternId } from './patterns';

export interface Guide {
  /** Rörelsen som visas. */
  move: PatternId;
  /** Byter redskap i rörelsen, t.ex. hantlar i stället för skivstång. */
  eq?: Equip['kind'];
  primary: Muscle[];
  secondary: Muscle[];
  /** Korta tips om utförandet, i ordning. */
  tips: string[];
}

type Row = [move: PatternId, primary: Muscle[], secondary: Muscle[], tips: string[], eq?: Equip['kind']];

const G: Record<string, Row> = {
  // --- Ben ---
  knaboj: ['knaboj', ['framLar', 'sate'], ['bakLar', 'insidaLar', 'landrygg', 'mage'], [
    'Stången vilar på övre delen av ryggen, fötterna axelbrett och tårna lätt utåt.',
    'Andas in, spänn magen och sätt dig ner mellan hälarna. Knäna följer tårna.',
    'Gå ner tills höftleden är i höjd med knäna eller djupare, med rak rygg.',
    'Pressa upp genom hela foten och andas ut på vägen upp.',
  ]],
  frontboj: ['frontboj', ['framLar', 'sate'], ['mage', 'ovreRygg', 'insidaLar'], [
    'Stången vilar på framsidan av axlarna, armbågarna högt fram.',
    'Håll bålen upprätt och spänd hela vägen.',
    'Sätt dig rakt ner, knäna går fram över tårna.',
    'Driv upp med armbågarna kvar högt.',
  ]],
  'knaboj-smith': ['knaboj', ['framLar', 'sate'], ['bakLar', 'insidaLar'], [
    'Ställ fötterna en bit framför stången.',
    'Lås upp stången, spänn magen och sätt dig ner kontrollerat.',
    'Gå så djupt du kan med rak rygg och pressa upp genom hälarna.',
  ]],
  benpress: ['benpress', ['framLar', 'sate'], ['bakLar', 'insidaLar'], [
    'Fötterna axelbrett mitt på plattan, ryggen och baken mot dynan.',
    'Sänk tills knäna är nära bröstet utan att baken lyfter.',
    'Pressa upp utan att låsa knäna helt i toppen.',
  ]],
  'hack-squat': ['knaboj', ['framLar'], ['sate', 'insidaLar'], [
    'Ryggen mot dynan, axlarna under kuddarna.',
    'Sätt dig ner kontrollerat tills låren är parallella med plattan.',
    'Pressa upp genom hela foten.',
  ], 'ingen'],
  'rumanska-marklyft': ['rdl', ['bakLar', 'sate'], ['landrygg', 'trapets', 'underarm'], [
    'Stå höftbrett med stången mot låren, knäna lätt böjda.',
    'Skjut höften bakåt och låt stången glida längs benen.',
    'Gå ner tills du känner sträck i baksidan, oftast strax under knäna.',
    'Rak rygg hela tiden. Pressa höften fram för att resa dig.',
  ]],
  'rumanska-marklyft-hantlar': ['rdl', ['bakLar', 'sate'], ['landrygg', 'underarm'], [
    'Hantlarna framför låren, knäna lätt böjda.',
    'Skjut höften bakåt och för hantlarna nära benen.',
    'Vänd när du känner sträck i baksidan och pressa höften fram.',
  ], 'hantel'],
  'good-morning': ['goodmorning', ['bakLar', 'landrygg'], ['sate'], [
    'Stången på ryggen som i knäböj, knäna lätt böjda.',
    'Fäll fram i höften med rak rygg tills överkroppen är nästan vågrät.',
    'Res dig genom att pressa höften fram. Börja lätt.',
  ]],
  'bulgarisk-splitboj': ['splitboj', ['framLar', 'sate'], ['bakLar', 'insidaLar'], [
    'Bakre foten på en bänk, främre foten en stor kliv framför.',
    'Sänk dig rakt ner tills bakre knät nästan når golvet.',
    'Tyngden på främre foten. Pressa upp genom hälen.',
    'Gör alla reps på ena benet, sedan det andra.',
  ]],
  utfallssteg: ['utfall', ['framLar', 'sate'], ['bakLar', 'insidaLar'], [
    'Ta ett långt kliv framåt.',
    'Sänk tills bakre knät nästan når golvet, överkroppen upprätt.',
    'Tryck ifrån med främre foten tillbaka till start. Växla ben.',
  ]],
  gobletboj: ['gobletboj', ['framLar', 'sate'], ['mage', 'insidaLar'], [
    'Håll en hantel lodrätt mot bröstet med båda händerna.',
    'Sätt dig djupt ner mellan hälarna med armbågarna innanför knäna.',
    'Håll bröstet upp och pressa upp genom hela foten.',
  ]],
  'step-up': ['stepup', ['framLar', 'sate'], ['bakLar'], [
    'Ställ hela foten på en låda eller bänk i knähöjd.',
    'Kliv upp med kraften från det övre benet, inte genom att skjuta ifrån.',
    'Sänk dig kontrollerat. Gör alla reps per ben.',
  ]],
  benspark: ['benspark', ['framLar'], [], [
    'Ställ in dynan precis ovanför fotleden och knäleden i linje med maskinens led.',
    'Sträck benen helt och håll en sekund.',
    'Sänk långsamt.',
  ]],
  'larcurl-liggande': ['larcurlLiggande', ['bakLar'], ['vader'], [
    'Ligg på mage med dynan strax ovanför hälarna.',
    'Böj benen så långt det går utan att höften lyfter.',
    'Sänk långsamt hela vägen.',
  ]],
  'larcurl-sittande': ['larcurlSittande', ['bakLar'], ['vader'], [
    'Knäleden i linje med maskinens led, låsdynan över låren.',
    'Dra hälarna in under stolen.',
    'Släpp tillbaka långsamt.',
  ]],
  'hip-thrust': ['hipthrust', ['sate'], ['bakLar', 'framLar'], [
    'Övre delen av ryggen mot en bänk, stången över höften (använd en dyna).',
    'Fötterna höftbrett så att underbenen är lodräta i toppen.',
    'Pressa höften upp tills kroppen är rak från knä till axlar. Knip med sätet.',
    'Håll hakan mot bröstet och sänk kontrollerat.',
  ]],
  'vadpress-staende': ['vadpress', ['vader'], [], [
    'Stå på framfoten, gärna på en kant så att hälarna kan sjunka.',
    'Res dig så högt du kan och håll en sekund.',
    'Sänk långsamt till full sträckning.',
  ]],
  'vadpress-sittande': ['vadpress', ['vader'], [], [
    'Sitt med dynan över knäna och framfoten på kanten.',
    'Pressa upp så högt det går, håll en sekund.',
    'Sänk långsamt till full sträckning.',
  ], 'ingen'],
  adduktion: ['adduktion', ['insidaLar'], [], [
    'Sitt med ryggen mot dynan och benen isär.',
    'Pressa ihop benen kontrollerat.',
    'Släpp ut långsamt.',
  ]],
  abduktion: ['adduktion', ['sate'], [], [
    'Sitt med ryggen mot dynan och benen ihop.',
    'Pressa isär benen så långt det går.',
    'Släpp tillbaka långsamt.',
  ]],
  kettlebellswing: ['swing', ['sate', 'bakLar'], ['landrygg', 'mage', 'underarm'], [
    'Stå lite bredare än axelbrett. Fäll i höften, inte i knäna.',
    'För klotet bakåt mellan benen.',
    'Skjut fram höften explosivt så att klotet flyger upp till brösthöjd.',
    'Armarna styr bara. Kraften kommer från höften.',
  ]],
  frivandning: ['frivandning', ['sate', 'bakLar', 'trapets'], ['framLar', 'landrygg', 'framreAxel'], [
    'Starta som i marklyft med stången över mitten av foten.',
    'Lyft till knäna, sträck sedan explosivt i höft och knän.',
    'Dra dig under stången och fånga den på framsidan av axlarna.',
    'Lär dig tekniken med lätt vikt.',
  ]],
  enbensknaboj: ['enbensboj', ['framLar', 'sate'], ['mage', 'insidaLar'], [
    'Stå på ett ben med det andra benet rakt fram.',
    'Sätt dig ner så djupt du kan med armarna framåt som motvikt.',
    'Håll i något för balans tills du klarar den fritt.',
  ]],
  'nordic-hamstring': ['nordic', ['bakLar'], ['sate'], [
    'Stå på knä med hälarna fastlåsta.',
    'Fäll framåt så långsamt du kan med rak kropp från knä till huvud.',
    'Ta emot med händerna och tryck dig tillbaka upp.',
  ]],

  // --- Bröst ---
  bankpress: ['bankpress', ['brost'], ['triceps', 'framreAxel'], [
    'Ögonen under stången, skulderbladen ihop och ner, fötterna i golvet.',
    'Greppa lite bredare än axelbrett.',
    'Sänk stången till nedre delen av bröstet med armbågarna i cirka 45 grader.',
    'Pressa upp och lite bakåt mot ansiktet.',
  ]],
  'bankpress-lutande': ['lutandePress', ['brost', 'framreAxel'], ['triceps'], [
    'Bänken på 30–45 grader.',
    'Sänk stången till övre delen av bröstet.',
    'Pressa rakt upp med skulderbladen ihop.',
  ]],
  'bankpress-nedat': ['bankpress', ['brost'], ['triceps', 'framreAxel'], [
    'Lås fast benen och ligg med huvudet lägre än höften.',
    'Sänk stången till nedre delen av bröstet.',
    'Pressa upp kontrollerat.',
  ]],
  'bankpress-smith': ['bankpress', ['brost'], ['triceps', 'framreAxel'], [
    'Ligg så att stången landar på nedre delen av bröstet.',
    'Skulderbladen ihop och ner.',
    'Sänk kontrollerat och pressa upp.',
  ]],
  hantelpress: ['hantelpress', ['brost'], ['triceps', 'framreAxel'], [
    'Ligg med en hantel i varje hand över bröstet.',
    'Sänk hantlarna ut mot sidan av bröstet, armbågarna lite under bänkens nivå.',
    'Pressa upp och lite inåt.',
  ]],
  'hantelpress-lutande': ['lutandePress', ['brost', 'framreAxel'], ['triceps'], [
    'Bänken på 30–45 grader, hantlarna över övre bröstet.',
    'Sänk tills hantlarna är i höjd med bröstet.',
    'Pressa upp och lite inåt utan att slå ihop dem.',
  ], 'hantel'],
  'brostpress-maskin': ['bankpress', ['brost'], ['triceps', 'framreAxel'], [
    'Ställ in sitsen så att handtagen är i höjd med mitten av bröstet.',
    'Pressa fram utan att låsa armbågarna.',
    'Släpp tillbaka kontrollerat.',
  ], 'ingen'],
  'flyes-hantlar': ['flyes', ['brost'], ['framreAxel'], [
    'Ligg på bänken med hantlarna över bröstet och lätt böjda armar.',
    'Sänk ut åt sidorna i en båge tills du känner sträck i bröstet.',
    'För ihop i samma båge, som att krama ett träd.',
  ]],
  kabelcrossover: ['flyes', ['brost'], ['framreAxel'], [
    'Stå mitt emellan kablarna med ett steg fram.',
    'För ihop händerna framför kroppen i en båge med lätt böjda armar.',
    'Släpp tillbaka långsamt tills du känner sträck.',
  ], 'ingen'],
  butterfly: ['flyes', ['brost'], ['framreAxel'], [
    'Sitt med ryggen mot dynan och handtagen i brösthöjd.',
    'För ihop armarna framför bröstet.',
    'Släpp tillbaka kontrollerat.',
  ], 'ingen'],
  pullover: ['pullover', ['lats', 'brost'], ['triceps'], [
    'Ligg på bänken med en hantel rakt över bröstet.',
    'Sänk den bakom huvudet med lätt böjda armar.',
    'Dra tillbaka över bröstet i samma båge.',
  ]],
  dips: ['dips', ['brost', 'triceps'], ['framreAxel'], [
    'Stöd dig på raka armar mellan stängerna.',
    'Luta dig lätt framåt och sänk tills överarmarna är vågräta.',
    'Pressa upp till raka armar.',
  ]],
  armhavningar: ['armhavning', ['brost', 'triceps'], ['framreAxel', 'mage'], [
    'Händerna lite bredare än axelbrett, kroppen rak som en planka.',
    'Sänk bröstet nästan till golvet med armbågarna snett bakåt.',
    'Pressa upp utan att höften sjunker.',
  ]],

  // --- Rygg ---
  marklyft: ['marklyft', ['bakLar', 'sate', 'landrygg'], ['framLar', 'trapets', 'underarm', 'lats'], [
    'Stången över mitten av foten, fötterna höftbrett.',
    'Greppa precis utanför benen, raka armar, rak rygg och bröstet upp.',
    'Spänn magen och lyft genom att pressa golvet ifrån dig. Stången nära benen.',
    'Res dig helt i toppen och sänk samma väg.',
  ]],
  sumomarklyft: ['marklyft', ['sate', 'insidaLar', 'bakLar'], ['framLar', 'landrygg', 'trapets'], [
    'Bred fotställning med tårna utåt, greppa innanför knäna.',
    'Pressa knäna utåt, rak rygg och bröstet upp.',
    'Lyft genom att pressa isär golvet med fötterna.',
  ]],
  rackpull: ['rdl', ['landrygg', 'trapets', 'sate'], ['bakLar', 'underarm'], [
    'Stången på stöd strax under eller över knäna.',
    'Greppa, rak rygg, och res dig genom att pressa höften fram.',
    'Sänk kontrollerat tillbaka till stöden.',
  ]],
  skivstangsrodd: ['rodd', ['lats', 'ovreRygg'], ['biceps', 'bakreAxel', 'landrygg'], [
    'Fäll fram överkroppen till cirka 45 grader med lätt böjda knän.',
    'Dra stången mot naveln med armbågarna nära kroppen.',
    'Kläm ihop skulderbladen i toppen och sänk kontrollerat.',
    'Håll ryggen rak och still.',
  ]],
  'pendlay-rodd': ['rodd', ['lats', 'ovreRygg'], ['biceps', 'bakreAxel', 'landrygg'], [
    'Överkroppen nästan vågrät, stången startar på golvet.',
    'Dra explosivt till nedre delen av bröstet.',
    'Sätt ner stången helt mellan varje rep.',
  ]],
  't-bar-rodd': ['rodd', ['lats', 'ovreRygg'], ['biceps', 'bakreAxel'], [
    'Stå grensle över stången, överkroppen framfälld med rak rygg.',
    'Dra handtaget mot bröstet.',
    'Sänk kontrollerat.',
  ]],
  hantelrodd: ['hantelrodd', ['lats', 'ovreRygg'], ['biceps', 'bakreAxel'], [
    'Ena knät och handen på bänken, ryggen vågrät.',
    'Dra hanteln mot höften med armbågen nära kroppen.',
    'Sänk tills armen är rak. Byt sida.',
  ]],
  'brostodd-rodd': ['rodd', ['ovreRygg', 'lats'], ['biceps', 'bakreAxel'], [
    'Ligg med bröstet mot en lutande bänk.',
    'Dra hantlarna mot höften och kläm ihop skulderbladen.',
    'Sänk tills armarna är raka.',
  ], 'hantel'],
  kabelrodd: ['kabelrodd', ['lats', 'ovreRygg'], ['biceps', 'bakreAxel'], [
    'Sitt med lätt böjda knän och rak rygg.',
    'Dra handtaget mot magen och skjut fram bröstet.',
    'Släpp fram armarna kontrollerat utan att runda ryggen.',
  ]],
  'rodd-maskin': ['kabelrodd', ['lats', 'ovreRygg'], ['biceps', 'bakreAxel'], [
    'Bröstet mot dynan, armarna raka.',
    'Dra handtagen mot kroppen och kläm ihop skulderbladen.',
    'Släpp tillbaka kontrollerat.',
  ], 'ingen'],
  latsdrag: ['latsdrag', ['lats'], ['biceps', 'ovreRygg', 'bakreAxel'], [
    'Greppa lite bredare än axelbrett, låren under dynan.',
    'Luta dig lätt bakåt och dra stången till övre delen av bröstet.',
    'Tänk att du drar armbågarna ner mot fickorna.',
    'Släpp upp kontrollerat till raka armar.',
  ]],
  'latsdrag-smalt': ['latsdrag', ['lats'], ['biceps', 'ovreRygg'], [
    'Smalt handtag, handflatorna mot varandra.',
    'Dra handtaget till bröstet med armbågarna nära kroppen.',
    'Släpp upp till raka armar.',
  ]],
  'raka-armar-nedtag': ['rakaArmar', ['lats'], ['triceps', 'mage'], [
    'Stå framfälld med nästan raka armar och greppa stången högt.',
    'Dra stången i en båge ner till låren.',
    'Släpp upp kontrollerat.',
  ]],
  'shrugs-skivstang': ['shrugs', ['trapets'], ['underarm'], [
    'Stå med stången framför låren och raka armar.',
    'Lyft axlarna rakt upp mot öronen och håll en sekund.',
    'Sänk långsamt. Rulla inte med axlarna.',
  ]],
  'shrugs-hantlar': ['shrugs', ['trapets'], ['underarm'], [
    'En hantel i varje hand längs sidorna.',
    'Lyft axlarna rakt upp och håll en sekund.',
    'Sänk långsamt.',
  ], 'hantel'],
  chins: ['chins', ['lats', 'biceps'], ['ovreRygg', 'underarm'], [
    'Häng med handflatorna mot dig, axelbrett grepp.',
    'Dra dig upp tills hakan är över stången.',
    'Sänk dig hela vägen till raka armar.',
  ]],
  'pull-ups': ['chins', ['lats'], ['biceps', 'ovreRygg', 'underarm'], [
    'Häng med handflatorna bort från dig, lite bredare än axelbrett.',
    'Dra armbågarna ner mot sidorna tills hakan är över stången.',
    'Sänk dig kontrollerat till raka armar.',
  ]],
  'inverterad-rodd': ['inverteradRodd', ['ovreRygg', 'lats'], ['biceps', 'bakreAxel', 'mage'], [
    'Häng under en stång i höfthöjd med raka ben och rak kropp.',
    'Dra bröstet mot stången.',
    'Sänk tills armarna är raka.',
  ]],
  ryggresningar: ['ryggresning', ['landrygg'], ['sate', 'bakLar'], [
    'Höften mot dynan, fötterna fastlåsta.',
    'Fäll ner överkroppen med rak rygg.',
    'Res dig tills kroppen är rak. Svank inte i toppen.',
  ]],

  // --- Axlar ---
  militarpress: ['militarpress', ['framreAxel'], ['triceps', 'sidoAxel', 'mage'], [
    'Stå axelbrett med stången på framsidan av axlarna.',
    'Spänn sätet och magen så att du inte svankar.',
    'Pressa rakt upp, för huvudet lite bakåt så att stången går förbi.',
    'Lås ut ovanför huvudet och sänk kontrollerat.',
  ]],
  'push-press': ['militarpress', ['framreAxel'], ['triceps', 'framLar', 'sidoAxel'], [
    'Stången på framsidan av axlarna.',
    'Böj knäna lätt och sträck explosivt.',
    'Använd farten för att pressa stången upp.',
  ]],
  'axelpress-hantlar': ['axelpressHantlar', ['framreAxel'], ['triceps', 'sidoAxel'], [
    'Sitt eller stå med hantlarna i axelhöjd.',
    'Pressa upp tills armarna är raka.',
    'Sänk kontrollerat till axelhöjd.',
  ]],
  'axelpress-maskin': ['axelpressHantlar', ['framreAxel'], ['triceps', 'sidoAxel'], [
    'Ställ in sitsen så att handtagen är i axelhöjd.',
    'Pressa upp utan att låsa armbågarna hårt.',
    'Sänk kontrollerat.',
  ], 'ingen'],
  arnoldpress: ['axelpressHantlar', ['framreAxel', 'sidoAxel'], ['triceps'], [
    'Starta med hantlarna framför ansiktet, handflatorna mot dig.',
    'Vrid ut händerna samtidigt som du pressar upp.',
    'Vrid tillbaka på vägen ner.',
  ]],
  'landmine-press': ['landmine', ['framreAxel', 'brost'], ['triceps', 'mage'], [
    'Stången fäst i ena änden, håll den andra i axelhöjd.',
    'Pressa snett fram och upp.',
    'Sänk kontrollerat.',
  ]],
  sidolyft: ['sidolyft', ['sidoAxel'], ['trapets'], [
    'Stå med en hantel i varje hand och lätt böjda armbågar.',
    'Lyft ut åt sidorna till axelhöjd, armbågarna leder.',
    'Sänk långsamt. Använd lätt vikt.',
  ]],
  'sidolyft-kabel': ['sidolyft', ['sidoAxel'], ['trapets'], [
    'Stå med sidan mot kabeln och greppa handtaget med bortre handen.',
    'Lyft ut åt sidan till axelhöjd.',
    'Sänk långsamt.',
  ], 'ingen'],
  framatlyft: ['framatlyft', ['framreAxel'], ['sidoAxel'], [
    'Stå med hantlarna framför låren.',
    'Lyft rakt fram till axelhöjd med nästan raka armar.',
    'Sänk långsamt.',
  ]],
  'omvanda-flyes': ['omvandaFlyes', ['bakreAxel'], ['ovreRygg', 'trapets'], [
    'Fäll fram överkroppen nästan vågrätt, eller ligg på mage på en lutande bänk.',
    'Lyft hantlarna ut åt sidorna med lätt böjda armar.',
    'Kläm ihop skulderbladen och sänk långsamt.',
  ]],
  'omvand-butterfly': ['omvandaFlyes', ['bakreAxel'], ['ovreRygg'], [
    'Sitt med bröstet mot dynan och greppa handtagen framför dig.',
    'För armarna bakåt i en båge.',
    'Släpp tillbaka kontrollerat.',
  ], 'ingen'],
  'face-pulls': ['facepull', ['bakreAxel'], ['ovreRygg', 'trapets'], [
    'Kabeln i ansiktshöjd med rephandtag.',
    'Dra repet mot ansiktet och dra isär händerna.',
    'Armbågarna högt, kläm ihop skulderbladen.',
  ]],
  'uppratt-rodd': ['uppratRodd', ['sidoAxel', 'trapets'], ['framreAxel', 'biceps'], [
    'Greppa stången axelbrett framför låren.',
    'Dra upp längs kroppen tills armbågarna är i axelhöjd.',
    'Sänk kontrollerat. Gå inte högre om det känns i axlarna.',
  ]],

  // --- Armar ---
  skivstangscurl: ['curl', ['biceps'], ['underarm'], [
    'Stå med stången framför låren, axelbrett grepp.',
    'Böj armarna utan att flytta armbågarna framåt.',
    'Sänk långsamt till raka armar. Gunga inte med kroppen.',
  ], 'skivstång'],
  'ez-curl': ['curl', ['biceps'], ['underarm'], [
    'Greppa EZ-stången på de vinklade delarna.',
    'Böj armarna med armbågarna stilla vid sidorna.',
    'Sänk långsamt.',
  ], 'skivstång'],
  hantelcurl: ['curl', ['biceps'], ['underarm'], [
    'En hantel i varje hand, handflatorna framåt.',
    'Böj armarna, samtidigt eller växelvis.',
    'Sänk långsamt till raka armar.',
  ]],
  hammercurl: ['curl', ['biceps', 'underarm'], [], [
    'Håll hantlarna med handflatorna mot kroppen.',
    'Böj armarna med tummen uppåt hela vägen.',
    'Sänk långsamt.',
  ]],
  'lutande-hantelcurl': ['lutandeCurl', ['biceps'], ['underarm'], [
    'Sitt på en bänk lutad bakåt, armarna hänger rakt ner.',
    'Böj armarna utan att föra armbågarna framåt.',
    'Sänk långsamt till full sträckning.',
  ]],
  scottcurl: ['scottcurl', ['biceps'], ['underarm'], [
    'Baksidan av överarmarna mot dynan.',
    'Böj armarna upp.',
    'Sänk långsamt nästan till raka armar.',
  ]],
  koncentrationscurl: ['curl', ['biceps'], [], [
    'Sitt med armbågen mot insidan av låret.',
    'Böj armen upp mot axeln.',
    'Sänk långsamt. Byt arm.',
  ]],
  kabelcurl: ['curl', ['biceps'], ['underarm'], [
    'Stå framför kabeln med handtaget lågt.',
    'Böj armarna med armbågarna stilla.',
    'Sänk långsamt.',
  ], 'ingen'],
  'omvand-curl': ['curl', ['underarm', 'biceps'], [], [
    'Greppa stången med handflatorna nedåt.',
    'Böj armarna med raka handleder.',
    'Sänk långsamt.',
  ], 'skivstång'],
  handledscurl: ['curl', ['underarm'], [], [
    'Vila underarmarna mot låren eller en bänk, handlederna utanför kanten.',
    'Böj handlederna upp så långt det går.',
    'Sänk långsamt.',
  ]],
  'smal-bankpress': ['bankpress', ['triceps'], ['brost', 'framreAxel'], [
    'Greppa stången axelbrett.',
    'Sänk till nedre delen av bröstet med armbågarna nära kroppen.',
    'Pressa upp till raka armar.',
  ]],
  'fransk-press': ['franskPress', ['triceps'], [], [
    'Ligg på bänken med stången rakt över axlarna.',
    'Böj bara i armbågarna och sänk mot pannan eller strax bakom huvudet.',
    'Sträck armarna utan att flytta överarmarna.',
  ]],
  'triceps-pushdown': ['pushdown', ['triceps'], [], [
    'Stå nära kabeln med armbågarna intill sidorna.',
    'Pressa ner tills armarna är raka.',
    'Släpp upp till ungefär 90 grader. Armbågarna stilla.',
  ]],
  'triceps-pushdown-rep': ['pushdown', ['triceps'], [], [
    'Greppa repet med armbågarna intill sidorna.',
    'Pressa ner och dra isär repet i botten.',
    'Släpp upp kontrollerat.',
  ]],
  'tricepspress-kabel': ['tricepsOverHuvud', ['triceps'], [], [
    'Stå med ryggen mot kabeln och repet bakom huvudet.',
    'Sträck armarna fram och upp.',
    'Böj tillbaka med armbågarna pekande framåt.',
  ], 'ingen'],
  'tricepspress-hantel': ['tricepsOverHuvud', ['triceps'], [], [
    'Håll en hantel med båda händerna rakt ovanför huvudet.',
    'Sänk bakom huvudet genom att bara böja armbågarna.',
    'Sträck upp igen.',
  ]],
  'triceps-kickback': ['kickback', ['triceps'], [], [
    'Fäll fram överkroppen med överarmen längs sidan.',
    'Sträck armen bakåt tills den är rak.',
    'Sänk kontrollerat. Överarmen stilla.',
  ]],
  bankdips: ['bankdips', ['triceps'], ['brost', 'framreAxel'], [
    'Händerna på kanten av en bänk bakom dig, benen framför.',
    'Sänk dig tills armbågarna är i 90 grader.',
    'Pressa upp till raka armar.',
  ]],

  // --- Bål ---
  kabelcrunch: ['kabelcrunch', ['mage'], ['sneda'], [
    'Stå på knä framför kabeln med repet vid huvudet.',
    'Rulla ihop överkroppen mot knäna med magen.',
    'Släpp upp kontrollerat. Höften stilla.',
  ]],
  'pallof-press': ['pallof', ['sneda', 'mage'], [], [
    'Stå med sidan mot kabeln och handtaget mot bröstet.',
    'Pressa rakt fram och stå emot att vridas.',
    'Håll en sekund och dra tillbaka.',
  ]],
  sidobojning: ['sidoboj', ['sneda'], ['mage'], [
    'Stå med en hantel i ena handen.',
    'Böj dig åt sidan mot hanteln och res dig igen.',
    'Gör alla reps och byt sida.',
  ]],
  vedhuggare: ['vedhuggare', ['sneda'], ['mage', 'framreAxel'], [
    'Kabeln högt på ena sidan, greppa med båda händerna.',
    'Dra snett ner över kroppen mot motsatt knä och vrid med bålen.',
    'Gå tillbaka kontrollerat. Byt sida.',
  ]],
  situps: ['situps', ['mage', 'hoftbojare'], ['sneda'], [
    'Ligg med böjda knän och fötterna i golvet.',
    'Res dig hela vägen upp till sittande.',
    'Sänk långsamt tillbaka.',
  ]],
  crunches: ['crunch', ['mage'], ['sneda'], [
    'Ligg med böjda knän och händerna vid tinningarna.',
    'Rulla upp skulderbladen från golvet med magen.',
    'Sänk långsamt. Dra inte i nacken.',
  ]],
  'hangande-benlyft': ['hangandeBenlyft', ['mage', 'hoftbojare'], ['underarm', 'sneda'], [
    'Häng i en stång med raka armar.',
    'Lyft knäna eller raka ben upp mot bröstet utan att gunga.',
    'Sänk långsamt.',
  ]],
  'liggande-benlyft': ['liggandeBenlyft', ['mage', 'hoftbojare'], [], [
    'Ligg på rygg med händerna under baken.',
    'Lyft raka ben till lodrätt.',
    'Sänk långsamt utan att ländryggen lyfter.',
  ]],
  'knalyft-romersk-stol': ['hangandeBenlyft', ['mage', 'hoftbojare'], [], [
    'Stöd på underarmarna med ryggen mot dynan.',
    'Lyft knäna mot bröstet.',
    'Sänk kontrollerat utan att gunga.',
  ]],
  magrulle: ['magrulle', ['mage'], ['lats', 'framreAxel'], [
    'Stå på knä med hjulet framför dig.',
    'Rulla fram så långt du kan utan att svanka.',
    'Dra tillbaka med magen.',
  ]],
  'ryska-twister': ['twist', ['sneda'], ['mage', 'hoftbojare'], [
    'Sitt med böjda knän och luta dig bakåt med rak rygg.',
    'Vrid överkroppen från sida till sida med en vikt.',
    'Lyft fötterna för att göra det tyngre.',
  ]],
  'dead-bug': ['deadbug', ['mage'], ['hoftbojare'], [
    'Ligg på rygg med armarna upp och knäna i 90 grader.',
    'Sträck ut motsatt arm och ben, ländryggen mot golvet.',
    'Tillbaka och byt sida.',
  ]],

  // --- Rörlighet ---
  'stretch-hoftbojare': ['hoftbojare', ['hoftbojare'], ['framLar'], [
    'Stå på ena knät med andra foten fram.',
    'Spänn sätet och skjut höften försiktigt framåt.',
    'Håll och andas. Byt sida.',
  ]],
  'stretch-hamstring': ['hamstring', ['bakLar'], ['landrygg'], [
    'Stå med raka ben eller en häl på en bänk.',
    'Fäll fram från höften med rak rygg.',
    'Håll där du känner sträck i baksidan.',
  ]],
  'stretch-duvan': ['duvan', ['sate'], ['hoftbojare'], [
    'Främre benet böjt framför dig, bakre benet rakt bakåt.',
    'Fäll fram överkroppen över det främre benet.',
    'Håll och andas. Byt sida.',
  ]],
  'stretch-lar-framsida': ['larFramsida', ['framLar'], ['hoftbojare'], [
    'Stå på ett ben och greppa vristen bakom dig.',
    'Dra hälen mot sätet med knäna ihop.',
    'Skjut höften lätt framåt. Byt sida.',
  ]],
  'stretch-vad': ['vad', ['vader'], [], [
    'Händerna mot en vägg eller ställning, ena benet bak.',
    'Bakre benet rakt med hälen i golvet.',
    'Luta dig framåt tills du känner sträck. Byt sida.',
  ]],
  'stretch-brost': ['brost', ['brost'], ['framreAxel'], [
    'Underarmen mot ställningen med armbågen i axelhöjd.',
    'Vrid bort överkroppen tills du känner sträck i bröstet.',
    'Håll och byt sida.',
  ]],
  'stretch-lats': ['lats', ['lats'], ['triceps'], [
    'Greppa ställningen i höfthöjd.',
    'Skjut höften bakåt och låt överkroppen sjunka mellan armarna.',
    'Håll och andas.',
  ]],
  'stretch-axel': ['axel', ['bakreAxel'], ['ovreRygg'], [
    'Dra ena armen rakt över bröstet med den andra handen.',
    'Håll axeln nere.',
    'Byt sida.',
  ]],
  'stretch-triceps': ['triceps', ['triceps'], ['lats'], [
    'Lyft ena armen och böj den bakom huvudet.',
    'Tryck försiktigt på armbågen med andra handen.',
    'Byt sida.',
  ]],
  'stretch-barnets': ['barnets', ['landrygg', 'lats'], ['sate'], [
    'Sitt på hälarna och fäll fram överkroppen mot golvet.',
    'Sträck armarna framåt och slappna av.',
    'Andas djupt ner i magen.',
  ]],
};

const cache = new Map<string, Pattern>();

/** Rörelsen för en övning, med rätt redskap. */
export function patternFor(g: Guide): Pattern {
  const key = `${g.move}:${g.eq ?? ''}`;
  let p = cache.get(key);
  if (!p) {
    const base = PATTERNS[g.move] as Pattern;
    p = g.eq ? { ...base, equip: g.eq === 'ingen' ? undefined : ({ kind: g.eq } as Equip) } : base;
    cache.set(key, p);
  }
  return p;
}

export function guideFor(exerciseId: string): Guide | null {
  const r = G[exerciseId];
  if (!r) return null;
  return { move: r[0], primary: r[1], secondary: r[2], tips: r[3], eq: r[4] };
}

export const GUIDE_IDS = Object.keys(G);

/** Sökning på YouTube för att se en riktig video av övningen. */
export function videoUrl(name: string): string {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(`${name} övning teknik`)}`;
}

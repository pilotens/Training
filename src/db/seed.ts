import type { Category, Exercise, ExerciseKind, Template } from '../types';

type Row = [id: string, name: string, kind: ExerciseKind, restSec: number];

const V: ExerciseKind = 'vikt';
const K: ExerciseKind = 'kroppsvikt';
const S: ExerciseKind = 'stretch';

/**
 * Förifyllda övningar. Id:na är fasta så att backup-filer och
 * framtida uppdateringar av listan pekar på samma övning.
 */
const SEED: Record<Category, Row[]> = {
  Ben: [
    ['knaboj', 'Knäböj', V, 180],
    ['frontboj', 'Frontböj', V, 180],
    ['knaboj-smith', 'Knäböj i smithmaskin', V, 120],
    ['benpress', 'Benpress', V, 120],
    ['hack-squat', 'Hack squat', V, 120],
    ['rumanska-marklyft', 'Rumänska marklyft', V, 150],
    ['rumanska-marklyft-hantlar', 'Rumänska marklyft med hantlar', V, 120],
    ['good-morning', 'Good morning', V, 120],
    ['bulgarisk-splitboj', 'Bulgarisk splitböj', V, 90],
    ['utfallssteg', 'Utfallssteg', V, 90],
    ['gobletboj', 'Gobletböj', V, 90],
    ['step-up', 'Step-up', V, 90],
    ['benspark', 'Benspark', V, 90],
    ['larcurl-liggande', 'Liggande lårcurl', V, 90],
    ['larcurl-sittande', 'Sittande lårcurl', V, 90],
    ['hip-thrust', 'Hip thrust', V, 120],
    ['vadpress-staende', 'Stående vadpress', V, 60],
    ['vadpress-sittande', 'Sittande vadpress', V, 60],
    ['adduktion', 'Adduktion (maskin)', V, 60],
    ['abduktion', 'Abduktion (maskin)', V, 60],
    ['kettlebellswing', 'Kettlebellswing', V, 90],
    ['frivandning', 'Frivändning', V, 150],
    ['enbensknaboj', 'Enbensknäböj', K, 90],
    ['nordic-hamstring', 'Nordic hamstring', K, 90],
  ],
  Bröst: [
    ['bankpress', 'Bänkpress', V, 180],
    ['bankpress-lutande', 'Lutande bänkpress', V, 150],
    ['bankpress-nedat', 'Nedåtlutande bänkpress', V, 150],
    ['bankpress-smith', 'Bänkpress i smithmaskin', V, 120],
    ['hantelpress', 'Hantelpress', V, 120],
    ['hantelpress-lutande', 'Lutande hantelpress', V, 120],
    ['brostpress-maskin', 'Bröstpress (maskin)', V, 90],
    ['flyes-hantlar', 'Flyes med hantlar', V, 90],
    ['kabelcrossover', 'Kabelcrossover', V, 60],
    ['butterfly', 'Butterfly (maskin)', V, 60],
    ['pullover', 'Pullover med hantel', V, 90],
    ['dips', 'Dips', K, 120],
    ['armhavningar', 'Armhävningar', K, 60],
  ],
  Rygg: [
    ['marklyft', 'Marklyft', V, 180],
    ['sumomarklyft', 'Sumomarklyft', V, 180],
    ['rackpull', 'Rackpull', V, 150],
    ['skivstangsrodd', 'Skivstångsrodd', V, 120],
    ['pendlay-rodd', 'Pendlay-rodd', V, 120],
    ['t-bar-rodd', 'T-bar-rodd', V, 120],
    ['hantelrodd', 'Hantelrodd', V, 90],
    ['brostodd-rodd', 'Bröststödd hantelrodd', V, 90],
    ['kabelrodd', 'Sittande kabelrodd', V, 90],
    ['rodd-maskin', 'Rodd i maskin', V, 90],
    ['latsdrag', 'Latsdrag', V, 90],
    ['latsdrag-smalt', 'Latsdrag med smalt grepp', V, 90],
    ['raka-armar-nedtag', 'Raka armar-nedtag (kabel)', V, 60],
    ['shrugs-skivstang', 'Shrugs med skivstång', V, 60],
    ['shrugs-hantlar', 'Shrugs med hantlar', V, 60],
    ['chins', 'Chins', K, 120],
    ['pull-ups', 'Pull-ups', K, 120],
    ['inverterad-rodd', 'Inverterad rodd', K, 90],
    ['ryggresningar', 'Ryggresningar', K, 60],
  ],
  Axlar: [
    ['militarpress', 'Militärpress', V, 150],
    ['push-press', 'Push press', V, 150],
    ['axelpress-hantlar', 'Axelpress med hantlar', V, 120],
    ['axelpress-maskin', 'Axelpress (maskin)', V, 90],
    ['arnoldpress', 'Arnoldpress', V, 90],
    ['landmine-press', 'Landmine press', V, 90],
    ['sidolyft', 'Sidolyft', V, 60],
    ['sidolyft-kabel', 'Sidolyft i kabel', V, 60],
    ['framatlyft', 'Framåtlyft', V, 60],
    ['omvanda-flyes', 'Omvända flyes', V, 60],
    ['omvand-butterfly', 'Omvänd butterfly (maskin)', V, 60],
    ['face-pulls', 'Face pulls', V, 60],
    ['uppratt-rodd', 'Upprätt rodd', V, 90],
  ],
  Armar: [
    ['skivstangscurl', 'Skivstångscurl', V, 60],
    ['ez-curl', 'EZ-stångscurl', V, 60],
    ['hantelcurl', 'Hantelcurl', V, 60],
    ['hammercurl', 'Hammercurl', V, 60],
    ['lutande-hantelcurl', 'Lutande hantelcurl', V, 60],
    ['scottcurl', 'Scottcurl', V, 60],
    ['koncentrationscurl', 'Koncentrationscurl', V, 60],
    ['kabelcurl', 'Kabelcurl', V, 60],
    ['omvand-curl', 'Omvänd curl', V, 60],
    ['handledscurl', 'Handledscurl', V, 60],
    ['smal-bankpress', 'Smal bänkpress', V, 120],
    ['fransk-press', 'Fransk press', V, 90],
    ['triceps-pushdown', 'Triceps pushdown', V, 60],
    ['triceps-pushdown-rep', 'Triceps pushdown med rep', V, 60],
    ['tricepspress-kabel', 'Tricepspress över huvudet (kabel)', V, 60],
    ['tricepspress-hantel', 'Tricepspress över huvudet (hantel)', V, 60],
    ['triceps-kickback', 'Triceps kickback', V, 60],
    ['bankdips', 'Bänkdips', K, 60],
  ],
  Bål: [
    ['kabelcrunch', 'Kabelcrunch', V, 60],
    ['pallof-press', 'Pallof press', V, 60],
    ['sidobojning', 'Sidoböj med hantel', V, 60],
    ['vedhuggare', 'Vedhuggare (kabel)', V, 60],
    ['situps', 'Situps', K, 60],
    ['crunches', 'Crunches', K, 60],
    ['hangande-benlyft', 'Hängande benlyft', K, 60],
    ['liggande-benlyft', 'Liggande benlyft', K, 60],
    ['knalyft-romersk-stol', 'Knälyft i romersk stol', K, 60],
    ['magrulle', 'Magrulle', K, 60],
    ['ryska-twister', 'Ryska twister', K, 60],
    ['dead-bug', 'Dead bug', K, 60],
  ],
  Rörlighet: [
    ['stretch-hoftbojare', 'Höftböjarstretch', S, 0],
    ['stretch-hamstring', 'Hamstringsstretch', S, 0],
    ['stretch-duvan', 'Duvan (säte)', S, 0],
    ['stretch-lar-framsida', 'Lårstretch framsida', S, 0],
    ['stretch-vad', 'Vadstretch', S, 0],
    ['stretch-brost', 'Bröststretch mot ställningen', S, 0],
    ['stretch-lats', 'Lats-stretch i ställningen', S, 0],
    ['stretch-axel', 'Axelstretch över bröstet', S, 0],
    ['stretch-triceps', 'Tricepsstretch', S, 0],
    ['stretch-barnets', 'Barnets position', S, 0],
  ],
};

export function seedExercises(): Exercise[] {
  return (Object.keys(SEED) as Category[]).flatMap((category) =>
    SEED[category].map(([id, name, kind, restSec]) => ({
      id,
      name,
      category,
      kind,
      restSec,
      custom: false,
      archived: false,
    })),
  );
}

/** Stretch efter passet, ca 7 minuter. Set = en gång per sida, reps = sekunder. */
const STRETCH: Template['items'] = [
  { exerciseId: 'stretch-hoftbojare', sets: 2, reps: 30 },
  { exerciseId: 'stretch-hamstring', sets: 2, reps: 30 },
  { exerciseId: 'stretch-duvan', sets: 2, reps: 30 },
  { exerciseId: 'stretch-brost', sets: 2, reps: 30 },
  { exerciseId: 'stretch-lats', sets: 2, reps: 30 },
  { exerciseId: 'stretch-barnets', sets: 1, reps: 45 },
];

/**
 * Tre färdiga helkroppspass på ca 1 timme. Allt görs vid en station:
 * skivstångsställning med bänk, och hantlar i närheten. Ingen maskin.
 */
export function seedTemplates(): Template[] {
  return [
    {
      id: 'mall-helkropp-a',
      name: 'Helkropp A',
      items: [
        { exerciseId: 'knaboj', sets: 3, reps: 5 },
        { exerciseId: 'bankpress', sets: 3, reps: 5 },
        { exerciseId: 'skivstangsrodd', sets: 3, reps: 8 },
        { exerciseId: 'rumanska-marklyft', sets: 3, reps: 8 },
        ...STRETCH,
      ],
    },
    {
      id: 'mall-helkropp-b',
      name: 'Helkropp B',
      items: [
        { exerciseId: 'marklyft', sets: 3, reps: 5 },
        { exerciseId: 'militarpress', sets: 3, reps: 5 },
        { exerciseId: 'chins', sets: 3, reps: 8 },
        { exerciseId: 'utfallssteg', sets: 3, reps: 10 },
        ...STRETCH,
      ],
    },
    {
      id: 'mall-helkropp-c',
      name: 'Helkropp C',
      items: [
        { exerciseId: 'frontboj', sets: 3, reps: 6 },
        { exerciseId: 'hantelpress-lutande', sets: 3, reps: 8 },
        { exerciseId: 'hantelrodd', sets: 3, reps: 10 },
        { exerciseId: 'hip-thrust', sets: 3, reps: 10 },
        { exerciseId: 'fransk-press', sets: 3, reps: 10 },
        ...STRETCH,
      ],
    },
  ];
}

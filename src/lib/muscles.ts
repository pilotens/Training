export const MUSCLES = {
  brost: 'Bröst',
  framreAxel: 'Främre axel',
  sidoAxel: 'Sidoaxel',
  bakreAxel: 'Bakre axel',
  biceps: 'Biceps',
  triceps: 'Triceps',
  underarm: 'Underarmar',
  mage: 'Raka magmuskler',
  sneda: 'Sneda magmuskler',
  trapets: 'Kappmuskel',
  lats: 'Breda ryggmuskeln',
  ovreRygg: 'Övre rygg',
  landrygg: 'Ländrygg',
  sate: 'Säte',
  framLar: 'Framsida lår',
  bakLar: 'Baksida lår',
  insidaLar: 'Insida lår',
  hoftbojare: 'Höftböjare',
  vader: 'Vader',
} as const;

export type Muscle = keyof typeof MUSCLES;

type Shape =
  | { e: [cx: number, cy: number, rx: number, ry: number]; rot?: number }
  | { d: string };

/** Enkla former för kroppskartan. Vänster figur framifrån, höger bakifrån. */
const FRONT: Partial<Record<Muscle, Shape[]>> = {
  trapets: [{ d: 'M43 29 L33 37 L44 36 Z' }, { d: 'M57 29 L67 37 L56 36 Z' }],
  framreAxel: [{ e: [33, 43, 6, 7.5] }, { e: [67, 43, 6, 7.5] }],
  sidoAxel: [{ e: [27, 45, 3.5, 7] }, { e: [73, 45, 3.5, 7] }],
  brost: [{ d: 'M37 38 Q49 36 49 38 L49 55 Q41 58 36 52 Z' }, { d: 'M63 38 Q51 36 51 38 L51 55 Q59 58 64 52 Z' }],
  biceps: [{ e: [28, 59, 4.8, 10], rot: 8 }, { e: [72, 59, 4.8, 10], rot: -8 }],
  underarm: [{ e: [24, 81, 4.2, 11], rot: 10 }, { e: [76, 81, 4.2, 11], rot: -10 }],
  mage: [{ d: 'M43 58 L57 58 L56 89 Q50 92 44 89 Z' }],
  sneda: [{ d: 'M37 59 L42 59 L43 88 L38 82 Z' }, { d: 'M63 59 L58 59 L57 88 L62 82 Z' }],
  hoftbojare: [{ e: [42, 96, 4, 5], rot: -25 }, { e: [58, 96, 4, 5], rot: 25 }],
  framLar: [{ e: [41, 119, 7.5, 18], rot: 4 }, { e: [59, 119, 7.5, 18], rot: -4 }],
  insidaLar: [{ e: [47.6, 110, 2.6, 10] }, { e: [52.4, 110, 2.6, 10] }],
  vader: [{ e: [41.5, 158, 4.5, 13] }, { e: [58.5, 158, 4.5, 13] }],
};

const BACK: Partial<Record<Muscle, Shape[]>> = {
  trapets: [{ d: 'M150 27 L135 38 L150 63 L165 38 Z' }],
  bakreAxel: [{ e: [133, 43, 6, 7] }, { e: [167, 43, 6, 7] }],
  sidoAxel: [{ e: [127, 45, 3.5, 7] }, { e: [173, 45, 3.5, 7] }],
  ovreRygg: [{ e: [141, 51, 4.5, 6.5], rot: 30 }, { e: [159, 51, 4.5, 6.5], rot: -30 }],
  lats: [{ d: 'M135 50 L147 64 L147 82 L139 76 Q135 64 135 50 Z' }, { d: 'M165 50 L153 64 L153 82 L161 76 Q165 64 165 50 Z' }],
  landrygg: [{ d: 'M145 70 L155 70 L156 92 L144 92 Z' }],
  triceps: [{ e: [128, 59, 4.8, 10], rot: 8 }, { e: [172, 59, 4.8, 10], rot: -8 }],
  underarm: [{ e: [124, 81, 4.2, 11], rot: 10 }, { e: [176, 81, 4.2, 11], rot: -10 }],
  sate: [{ e: [143, 101, 7.5, 9] }, { e: [157, 101, 7.5, 9] }],
  bakLar: [{ e: [142, 127, 7, 17], rot: 3 }, { e: [158, 127, 7, 17], rot: -3 }],
  vader: [{ e: [142, 158, 5.5, 13] }, { e: [158, 158, 5.5, 13] }],
};

/** Delar som inte är muskler: huvud, hals, händer, höfter, fötter. */
export const BODY_PARTS: string[] = [
  'M40 16 a10 10 0 1 0 20 0 a10 10 0 1 0 -20 0 Z',
  'M140 16 a10 10 0 1 0 20 0 a10 10 0 1 0 -20 0 Z',
  'M45 25 L55 25 L56 31 L44 31 Z',
  'M145 25 L155 25 L156 31 L144 31 Z',
  'M36 88 L64 88 L66 100 L34 100 Z',
  'M17.5 97.5 a3.5 4.5 0 1 0 7 0 a3.5 4.5 0 1 0 -7 0 Z',
  'M75.5 97.5 a3.5 4.5 0 1 0 7 0 a3.5 4.5 0 1 0 -7 0 Z',
  'M117.5 97.5 a3.5 4.5 0 1 0 7 0 a3.5 4.5 0 1 0 -7 0 Z',
  'M175.5 97.5 a3.5 4.5 0 1 0 7 0 a3.5 4.5 0 1 0 -7 0 Z',
  'M37.2 143 a3.8 4 0 1 0 7.6 0 a3.8 4 0 1 0 -7.6 0 Z',
  'M55.2 143 a3.8 4 0 1 0 7.6 0 a3.8 4 0 1 0 -7.6 0 Z',
  'M138.2 149 a3.8 4 0 1 0 7.6 0 a3.8 4 0 1 0 -7.6 0 Z',
  'M154.2 149 a3.8 4 0 1 0 7.6 0 a3.8 4 0 1 0 -7.6 0 Z',
  'M37 172 L46 172 L47 177 L35 177 Z',
  'M54 172 L63 172 L65 177 L53 177 Z',
  'M138 172 L147 172 L147 177 L136 177 Z',
  'M153 172 L162 172 L164 177 L153 177 Z',
];

export const MAP_SHAPES: { muscle: Muscle; shape: Shape }[] = [FRONT, BACK].flatMap((side) =>
  Object.entries(side).flatMap(([muscle, shapes]) => shapes!.map((shape) => ({ muscle: muscle as Muscle, shape }))),
);

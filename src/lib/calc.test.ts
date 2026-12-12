import { describe, expect, it } from 'vitest';
import type { Run, Workout } from '../types';
import {
  estimate1RM,
  exerciseHistory,
  MAX_REPS_FOR_1RM,
  paceSecPerKm,
  personalBests,
  recordFlags,
  runBests,
} from './calc';

const DAY = 86400000;
let seq = 0;

/** Hjälpare: ett avslutat pass med en övning och set som [vikt, reps]. */
function workout(day: number, exerciseId: string, sets: [number, number][], opts: Partial<Workout> = {}): Workout {
  return {
    id: `w${++seq}`,
    templateId: null,
    name: 'Pass',
    startedAt: day * DAY,
    finishedAt: day * DAY + 3600000,
    exercises: [{ exerciseId, sets: sets.map(([weight, reps]) => ({ weight, reps, done: true })) }],
    ...opts,
  };
}

describe('estimate1RM (Epley)', () => {
  it('räknar vikt × (1 + reps/30)', () => {
    expect(estimate1RM(100, 5)).toBeCloseTo(116.667, 3);
    expect(estimate1RM(80, 10)).toBeCloseTo(106.667, 3);
    expect(estimate1RM(60, 3)).toBeCloseTo(66, 6);
  });

  it('ger själva vikten för 1 rep', () => {
    expect(estimate1RM(140, 1)).toBe(140);
  });

  it(`räknar set upp till ${MAX_REPS_FOR_1RM} reps men inte fler`, () => {
    expect(estimate1RM(50, MAX_REPS_FOR_1RM)).toBeCloseTo(70, 6);
    expect(estimate1RM(50, MAX_REPS_FOR_1RM + 1)).toBeNull();
  });

  it('ger null utan vikt eller reps', () => {
    expect(estimate1RM(0, 5)).toBeNull();
    expect(estimate1RM(100, 0)).toBeNull();
    expect(estimate1RM(-10, 5)).toBeNull();
    expect(estimate1RM(Number.NaN, 5)).toBeNull();
  });
});

describe('exerciseHistory', () => {
  it('ger en punkt per pass med tyngsta set, bästa 1RM och flest reps', () => {
    const w = workout(1, 'knaboj', [
      [100, 5],
      [110, 2],
      [90, 8],
    ]);
    const [p] = exerciseHistory([w], 'knaboj');
    expect(p.topWeight).toBe(110);
    expect(p.topWeightReps).toBe(2);
    // 110 × 2 ger 117,3 och slår 100 × 5 (116,7) och 90 × 8 (114).
    expect(p.e1rm).toBeCloseTo(110 * (1 + 2 / 30), 6);
    expect(p.e1rmSet).toEqual({ weight: 110, reps: 2 });
    expect(p.maxReps).toBe(8);
    expect(p.maxRepsWeight).toBe(90);
  });

  it('väljer flest reps när flera set har samma tyngsta vikt', () => {
    const [p] = exerciseHistory([workout(1, 'x', [[100, 3], [100, 5], [100, 4]])], 'x');
    expect(p.topWeight).toBe(100);
    expect(p.topWeightReps).toBe(5);
  });

  it('hoppar över pågående pass, olaggade set och andra övningar', () => {
    const ongoing = workout(3, 'x', [[200, 1]], { finishedAt: null });
    const other = workout(2, 'y', [[300, 1]]);
    const planned: Workout = {
      ...workout(1, 'x', [[50, 5]]),
      exercises: [{ exerciseId: 'x', sets: [{ weight: 50, reps: 5, done: true }, { weight: 500, reps: 5, done: false }] }],
    };
    const pts = exerciseHistory([ongoing, other, planned], 'x');
    expect(pts).toHaveLength(1);
    expect(pts[0].topWeight).toBe(50);
  });

  it('sorterar på datum och slår ihop samma övning två gånger i ett pass', () => {
    const late = workout(5, 'x', [[70, 5]]);
    const early: Workout = {
      ...workout(2, 'x', [[60, 5]]),
      exercises: [
        { exerciseId: 'x', sets: [{ weight: 60, reps: 5, done: true }] },
        { exerciseId: 'x', sets: [{ weight: 65, reps: 3, done: true }] },
      ],
    };
    const pts = exerciseHistory([late, early], 'x');
    expect(pts.map((p) => p.topWeight)).toEqual([65, 70]);
  });

  it('ger e1rm null när alla set har för många reps', () => {
    const [p] = exerciseHistory([workout(1, 'x', [[20, 15]])], 'x');
    expect(p.e1rm).toBeNull();
    expect(p.e1rmSet).toBeNull();
  });
});

describe('recordFlags', () => {
  it('markerar varje nytt rekord, första värdet räknas', () => {
    expect(recordFlags([100, 105, 105, 102, 110])).toEqual([true, true, false, false, true]);
  });

  it('lika med rekordet är inget nytt rekord', () => {
    expect(recordFlags([80, 80, 80])).toEqual([true, false, false]);
  });

  it('hoppar över null', () => {
    expect(recordFlags([null, 50, null, 60])).toEqual([false, true, false, true]);
  });

  it('kan räkna lägre som bättre (tempo)', () => {
    expect(recordFlags([330, 320, 325, 300], 'lower')).toEqual([true, true, false, true]);
  });
});

describe('personalBests', () => {
  it('hittar tyngsta set, bästa 1RM och flest reps', () => {
    const pts = exerciseHistory(
      [
        workout(1, 'b', [[80, 8]]), // 1RM 101,33
        workout(2, 'b', [[90, 3]]), // 1RM 99
        workout(3, 'b', [[85, 6]]), // 1RM 102
      ],
      'b',
    );
    const pb = personalBests(pts);
    expect(pb.heaviest).toMatchObject({ weight: 90, reps: 3, date: 2 * DAY });
    expect(pb.best1RM?.value).toBeCloseTo(102, 6);
    expect(pb.best1RM).toMatchObject({ weight: 85, reps: 6, date: 3 * DAY });
    expect(pb.mostReps).toMatchObject({ reps: 8, weight: 80 });
  });

  it('vid lika resultat gäller första tillfället', () => {
    const pts = exerciseHistory([workout(1, 'b', [[100, 5]]), workout(2, 'b', [[100, 5]])], 'b');
    const pb = personalBests(pts);
    expect(pb.heaviest?.date).toBe(1 * DAY);
    expect(pb.best1RM?.date).toBe(1 * DAY);
  });

  it('samma vikt med fler reps blir nytt tyngsta-rekord', () => {
    const pts = exerciseHistory([workout(1, 'b', [[100, 3]]), workout(2, 'b', [[100, 4]])], 'b');
    expect(personalBests(pts).heaviest).toMatchObject({ weight: 100, reps: 4, date: 2 * DAY });
  });

  it('kroppsvikt utan extravikt ger inget tyngsta set men flest reps', () => {
    const pts = exerciseHistory([workout(1, 'chins', [[0, 8], [0, 10]])], 'chins');
    const pb = personalBests(pts);
    expect(pb.heaviest).toBeNull();
    expect(pb.best1RM).toBeNull();
    expect(pb.mostReps).toMatchObject({ reps: 10, weight: 0 });
  });

  it('tom historik ger inga rekord', () => {
    expect(personalBests([])).toEqual({ heaviest: null, best1RM: null, mostReps: null });
  });
});

describe('löpning', () => {
  const run = (day: number, km: number, sec: number): Run => ({ id: `r${day}`, date: day * DAY, distanceKm: km, durationSec: sec });

  it('räknar tempo i sekunder per km', () => {
    expect(paceSecPerKm(5, 1500)).toBe(300);
    expect(paceSecPerKm(10, 3125)).toBe(312.5);
    expect(paceSecPerKm(0, 1500)).toBeNull();
    expect(paceSecPerKm(5, 0)).toBeNull();
  });

  it('hittar snabbaste tempo och längsta runda', () => {
    const pb = runBests([run(3, 10, 3300), run(1, 5, 1500), run(2, 5, 1450)]);
    expect(pb.fastest?.run.id).toBe('r2');
    expect(pb.fastest?.pace).toBe(290);
    expect(pb.longest?.id).toBe('r3');
  });
});

import { describe, expect, it } from 'vitest';
import type { Template, Workout } from '../types';
import {
  buildWorkoutFromTemplate,
  copyExercises,
  findPrevious,
  finishWorkout,
  nextOpenSet,
  repWindow,
  setWeight,
} from './workout';

const sets = (...xs: [number, number][]) => xs.map(([weight, reps]) => ({ weight, reps, done: true }));

const history: Workout[] = [
  {
    id: 'a1',
    templateId: 'A',
    name: 'Pass A',
    startedAt: 1000,
    finishedAt: 2000,
    exercises: [{ exerciseId: 'knaboj', sets: sets([80, 5], [80, 5], [80, 4]) }],
  },
  {
    id: 'b1',
    templateId: 'B',
    name: 'Pass B',
    startedAt: 3000,
    finishedAt: 4000,
    exercises: [{ exerciseId: 'knaboj', sets: sets([60, 10], [60, 10]) }],
  },
];

describe('findPrevious', () => {
  it('prioriterar samma mall', () => {
    expect(findPrevious(history, 'knaboj', 'A', 9999)?.sets[0].weight).toBe(80);
  });
  it('tar senaste passet om mallen saknas', () => {
    expect(findPrevious(history, 'knaboj', null, 9999)?.sets[0].weight).toBe(60);
  });
  it('tittar bara bakåt i tiden', () => {
    expect(findPrevious(history, 'knaboj', 'B', 2500)?.sets[0].weight).toBe(80);
  });
});

describe('buildWorkoutFromTemplate', () => {
  it('kopierar förra passets vikter och reps per set', () => {
    const t: Template = { id: 'A', name: 'Pass A', items: [{ exerciseId: 'knaboj', sets: 3, reps: 5 }] };
    const w = buildWorkoutFromTemplate(t, history, 9999, 'new');
    expect(w.exercises[0].sets).toEqual([
      { weight: 80, reps: 5, done: false },
      { weight: 80, reps: 5, done: false },
      { weight: 80, reps: 4, done: false },
    ]);
    expect(w.finishedAt).toBeNull();
  });

  it('fler set i mallen än förra gången: sista vikten och mallens reps', () => {
    const t: Template = { id: 'B', name: 'Pass B', items: [{ exerciseId: 'knaboj', sets: 3, reps: 8 }] };
    const w = buildWorkoutFromTemplate(t, history, 9999, 'new');
    expect(w.exercises[0].sets.map((s) => [s.weight, s.reps])).toEqual([
      [60, 10],
      [60, 10],
      [60, 8],
    ]);
  });

  it('ny övning utan historik får mallens set och reps utan vikt', () => {
    const t: Template = { id: 'A', name: 'Pass A', items: [{ exerciseId: 'ny', sets: 2, reps: 12 }] };
    const w = buildWorkoutFromTemplate(t, history, 9999, 'new');
    expect(w.exercises[0].sets).toEqual([
      { weight: 0, reps: 12, done: false },
      { weight: 0, reps: 12, done: false },
    ]);
  });
});

describe('setWeight', () => {
  it('följande olaggade set med samma vikt följer med', () => {
    const e = { exerciseId: 'x', sets: [80, 80, 80].map((weight) => ({ weight, reps: 5, done: false })) };
    expect(setWeight(e, 0, 82.5).sets.map((s) => s.weight)).toEqual([82.5, 82.5, 82.5]);
  });
  it('pyramid: set med annan vikt lämnas', () => {
    const e = { exerciseId: 'x', sets: [60, 70, 80].map((weight) => ({ weight, reps: 5, done: false })) };
    expect(setWeight(e, 0, 62.5).sets.map((s) => s.weight)).toEqual([62.5, 70, 80]);
  });
  it('loggade set och tidigare set ändras inte', () => {
    const e = {
      exerciseId: 'x',
      sets: [
        { weight: 80, reps: 5, done: true },
        { weight: 80, reps: 5, done: false },
        { weight: 80, reps: 5, done: true },
        { weight: 80, reps: 5, done: false },
      ],
    };
    expect(setWeight(e, 1, 85).sets.map((s) => s.weight)).toEqual([80, 85, 80, 85]);
  });
});

describe('nextOpenSet och finishWorkout', () => {
  const w: Workout = {
    id: 'w',
    templateId: null,
    name: 'Pass',
    startedAt: 0,
    finishedAt: null,
    exercises: [
      { exerciseId: 'a', sets: [{ weight: 1, reps: 1, done: true }, { weight: 1, reps: 1, done: false }] },
      { exerciseId: 'b', sets: [{ weight: 1, reps: 1, done: false }] },
      { exerciseId: 'c', sets: [{ weight: 1, reps: 1, done: false }] },
    ],
  };
  it('går vidare i samma övning först, sedan nästa, sist från början', () => {
    expect(nextOpenSet(w, { ex: 0, set: 0 })).toEqual({ ex: 0, set: 1 });
    expect(nextOpenSet(w, { ex: 1, set: 0 })).toEqual({ ex: 2, set: 0 });
    expect(nextOpenSet(w, { ex: 2, set: 0 })).toEqual({ ex: 0, set: 1 });
  });
  it('avslutat pass innehåller bara loggade set', () => {
    const done = finishWorkout(w, 99)!;
    expect(done.finishedAt).toBe(99);
    expect(done.exercises).toEqual([{ exerciseId: 'a', sets: [{ weight: 1, reps: 1, done: true }] }]);
  });
  it('inget loggat ger null', () => {
    expect(finishWorkout({ ...w, exercises: [{ exerciseId: 'a', sets: [{ weight: 1, reps: 1, done: false }] }] }, 1)).toBeNull();
  });
  it('kopiera pass tar loggade set och nollställer dem', () => {
    expect(copyExercises(history[0])[0].sets.every((s) => !s.done)).toBe(true);
    expect(copyExercises(history[0])[0].sets).toHaveLength(3);
  });
});

describe('repWindow', () => {
  it('visar fem knappar runt planerat antal', () => {
    expect(repWindow(5, 0)).toEqual([3, 4, 5, 6, 7]);
    expect(repWindow(1, 0)).toEqual([1, 2, 3, 4, 5]);
    expect(repWindow(5, 1)).toEqual([8, 9, 10, 11, 12]);
    expect(repWindow(5, -1)).toEqual([1, 2, 3, 4, 5]);
  });
});

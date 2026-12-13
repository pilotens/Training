import type { Template, Workout, WorkoutExercise, WorkoutSet } from '../types';

export const DEFAULT_SETS = 3;
export const DEFAULT_REPS = 10;

/** Bara loggade set, utan "done"-flaggan. */
function doneSets(e: WorkoutExercise): WorkoutSet[] {
  return e.sets.filter((s) => s.done);
}

/**
 * Hittar förra gången du gjorde en övning, före tidpunkten `before`.
 * Pass med samma mall prioriteras, annars tas senaste passet där övningen finns.
 * `history` ska vara sorterad med äldst först.
 */
export function findPrevious(
  history: Workout[],
  exerciseId: string,
  templateId: string | null,
  before: number,
  excludeId?: string,
): WorkoutExercise | undefined {
  const candidates: WorkoutExercise[] = [];
  for (let i = history.length - 1; i >= 0; i--) {
    const w = history[i];
    if (w.finishedAt === null || w.startedAt >= before || w.id === excludeId) continue;
    const e = w.exercises.find((x) => x.exerciseId === exerciseId && x.sets.some((s) => s.done));
    if (!e) continue;
    const entry = { exerciseId, sets: doneSets(e) };
    if (templateId !== null && w.templateId === templateId) return entry;
    candidates.push(entry);
  }
  return candidates[0];
}

/**
 * Bygger planerade set utifrån förra gången.
 * `count` = antal set enligt mallen (undefined = lika många som förra gången).
 */
export function plannedSets(prev: WorkoutExercise | undefined, count: number | undefined, reps: number): WorkoutSet[] {
  if (!prev || prev.sets.length === 0) {
    return Array.from({ length: count ?? DEFAULT_SETS }, () => ({ weight: 0, reps, done: false }));
  }
  const n = count ?? prev.sets.length;
  const last = prev.sets[prev.sets.length - 1];
  return Array.from({ length: n }, (_, i) => {
    const p = prev.sets[i];
    return p ? { weight: p.weight, reps: p.reps, done: false } : { weight: last.weight, reps, done: false };
  });
}

/** Nytt pass från en mall: mallens övningar och antal set, med vikter och reps från förra gången. */
export function buildWorkoutFromTemplate(t: Template, history: Workout[], now: number, id: string): Workout {
  return {
    id,
    templateId: t.id,
    name: t.name,
    startedAt: now,
    finishedAt: null,
    exercises: t.items.map((item) => ({
      exerciseId: item.exerciseId,
      sets: plannedSets(findPrevious(history, item.exerciseId, t.id, now), item.sets, item.reps),
    })),
  };
}

/** En övning som läggs till mitt i ett pass. */
export function newExerciseEntry(
  exerciseId: string,
  history: Workout[],
  templateId: string | null,
  now: number,
  defaultReps = DEFAULT_REPS,
): WorkoutExercise {
  const prev = findPrevious(history, exerciseId, templateId, now);
  return { exerciseId, sets: plannedSets(prev, undefined, defaultReps) };
}

/** Senaste avslutade passet. */
export function lastFinished(history: Workout[]): Workout | undefined {
  for (let i = history.length - 1; i >= 0; i--) if (history[i].finishedAt !== null) return history[i];
  return undefined;
}

/** Kopierar ett helt pass: samma övningar, set, vikter och reps, men inget loggat än. */
export function copyExercises(source: Workout): WorkoutExercise[] {
  return source.exercises
    .map((e) => ({ exerciseId: e.exerciseId, sets: doneSets(e).map((s) => ({ ...s, done: false })) }))
    .filter((e) => e.sets.length > 0);
}

/**
 * Sätter vikten på ett set. Senare set i samma övning som inte är loggade
 * och hade samma vikt följer med (så fungerar både raka set och pyramider).
 */
export function setWeight(e: WorkoutExercise, setIndex: number, weight: number): WorkoutExercise {
  const old = e.sets[setIndex].weight;
  return {
    ...e,
    sets: e.sets.map((s, i) => {
      if (i === setIndex) return { ...s, weight };
      if (i > setIndex && !s.done && s.weight === old) return { ...s, weight };
      return s;
    }),
  };
}

export interface SetRef {
  ex: number;
  set: number;
}

/** Första set som inte är loggat. */
export function firstOpenSet(w: Workout): SetRef | null {
  for (let ex = 0; ex < w.exercises.length; ex++) {
    const set = w.exercises[ex].sets.findIndex((s) => !s.done);
    if (set >= 0) return { ex, set };
  }
  return null;
}

/** Nästa olaggade set efter `from`: först i samma övning, sedan i följande övningar, sist från början. */
export function nextOpenSet(w: Workout, from: SetRef): SetRef | null {
  const same = w.exercises[from.ex]?.sets.findIndex((s, i) => i > from.set && !s.done) ?? -1;
  if (same >= 0) return { ex: from.ex, set: same };
  for (let k = 1; k <= w.exercises.length; k++) {
    const ex = (from.ex + k) % w.exercises.length;
    const set = w.exercises[ex].sets.findIndex((s) => !s.done);
    if (set >= 0) return { ex, set };
  }
  return null;
}

/** Avslutar ett pass: tar bort set som inte loggades och tomma övningar. Ger null om inget loggades. */
export function finishWorkout(w: Workout, now: number): Workout | null {
  const exercises = w.exercises
    .map((e) => ({ exerciseId: e.exerciseId, sets: doneSets(e) }))
    .filter((e) => e.sets.length > 0);
  if (exercises.length === 0) return null;
  return { ...w, exercises, finishedAt: now };
}

/** Fem reps-knappar runt det planerade antalet. `page` flyttar fönstret fem steg. */
export function repWindow(planned: number, page: number): number[] {
  const start = Math.max(1, Math.max(1, planned - 2) + page * 5);
  return [0, 1, 2, 3, 4].map((i) => start + i);
}

/** Antal loggade set och total tid, för listor. */
export function summarize(w: Workout): { exercises: number; sets: number; minutes: number | null } {
  const sets = w.exercises.reduce((n, e) => n + e.sets.filter((s) => s.done).length, 0);
  const minutes = w.finishedAt !== null ? Math.round((w.finishedAt - w.startedAt) / 60000) : null;
  return { exercises: w.exercises.length, sets, minutes };
}

import type { Run, Workout } from '../types';

/** Set med fler reps än så här ger för osäker 1RM-uppskattning och räknas inte. */
export const MAX_REPS_FOR_1RM = 12;

/**
 * Uppskattat 1RM enligt Epley: vikt × (1 + reps/30).
 * Ett set med 1 rep ger själva vikten. Ger null om setet inte går att räkna på
 * (ingen vikt, inga reps eller fler än MAX_REPS_FOR_1RM reps).
 */
export function estimate1RM(weight: number, reps: number): number | null {
  if (!Number.isFinite(weight) || !Number.isFinite(reps)) return null;
  if (weight <= 0 || reps < 1 || reps > MAX_REPS_FOR_1RM) return null;
  if (reps === 1) return weight;
  return weight * (1 + reps / 30);
}

/** En övnings resultat i ett pass: en punkt i grafen. */
export interface SessionPoint {
  workoutId: string;
  date: number;
  /** Tyngsta setet. */
  topWeight: number;
  /** Reps på det tyngsta setet (flest, om flera set hade samma vikt). */
  topWeightReps: number;
  /** Bästa uppskattade 1RM i passet, eller null om inget set gick att räkna på. */
  e1rm: number | null;
  e1rmSet: { weight: number; reps: number } | null;
  /** Flest reps i ett set. */
  maxReps: number;
  /** Vikten på setet med flest reps. */
  maxRepsWeight: number;
}

/** Alla avslutade pass där övningen loggades, äldst först. */
export function exerciseHistory(workouts: Workout[], exerciseId: string): SessionPoint[] {
  const points: SessionPoint[] = [];
  const sorted = [...workouts].sort((a, b) => a.startedAt - b.startedAt);
  for (const w of sorted) {
    if (w.finishedAt === null) continue;
    const sets = w.exercises
      .filter((e) => e.exerciseId === exerciseId)
      .flatMap((e) => e.sets)
      .filter((s) => s.done && s.reps > 0);
    if (sets.length === 0) continue;

    let top = sets[0];
    let most = sets[0];
    let best: { weight: number; reps: number } | null = null;
    let bestValue: number | null = null;
    for (const s of sets) {
      if (s.weight > top.weight || (s.weight === top.weight && s.reps > top.reps)) top = s;
      if (s.reps > most.reps || (s.reps === most.reps && s.weight > most.weight)) most = s;
      const e = estimate1RM(s.weight, s.reps);
      if (e !== null && (bestValue === null || e > bestValue)) {
        bestValue = e;
        best = { weight: s.weight, reps: s.reps };
      }
    }
    points.push({
      workoutId: w.id,
      date: w.startedAt,
      topWeight: top.weight,
      topWeightReps: top.reps,
      e1rm: bestValue,
      e1rmSet: best,
      maxReps: most.reps,
      maxRepsWeight: most.weight,
    });
  }
  return points;
}

/**
 * Markerar de punkter där ett nytt rekord sattes: värdet är strikt bättre än alla
 * tidigare värden. Första värdet räknas som rekord. null hoppas över.
 */
export function recordFlags(values: (number | null)[], better: 'higher' | 'lower' = 'higher'): boolean[] {
  let best: number | null = null;
  return values.map((v) => {
    if (v === null || !Number.isFinite(v)) return false;
    const isRecord = best === null || (better === 'higher' ? v > best : v < best);
    if (isRecord) best = v;
    return isRecord;
  });
}

export interface PersonalBests {
  heaviest: { weight: number; reps: number; date: number; workoutId: string } | null;
  best1RM: { value: number; weight: number; reps: number; date: number; workoutId: string } | null;
  mostReps: { reps: number; weight: number; date: number; workoutId: string } | null;
}

/**
 * Personbästa för en övning. Vid lika resultat gäller det första tillfället.
 * Tyngsta vikt med lika vikt avgörs av flest reps.
 */
export function personalBests(points: SessionPoint[]): PersonalBests {
  const pb: PersonalBests = { heaviest: null, best1RM: null, mostReps: null };
  for (const p of points) {
    const h = pb.heaviest;
    if (p.topWeight > 0 && (!h || p.topWeight > h.weight || (p.topWeight === h.weight && p.topWeightReps > h.reps))) {
      pb.heaviest = { weight: p.topWeight, reps: p.topWeightReps, date: p.date, workoutId: p.workoutId };
    }
    if (p.e1rm !== null && p.e1rmSet && (!pb.best1RM || p.e1rm > pb.best1RM.value)) {
      pb.best1RM = { value: p.e1rm, ...p.e1rmSet, date: p.date, workoutId: p.workoutId };
    }
    const m = pb.mostReps;
    if (!m || p.maxReps > m.reps || (p.maxReps === m.reps && p.maxRepsWeight > m.weight)) {
      pb.mostReps = { reps: p.maxReps, weight: p.maxRepsWeight, date: p.date, workoutId: p.workoutId };
    }
  }
  return pb;
}

// --- Löpning ---

/** Tempo i sekunder per km, eller null om distans eller tid saknas. */
export function paceSecPerKm(distanceKm: number, durationSec: number): number | null {
  if (!(distanceKm > 0) || !(durationSec > 0)) return null;
  return durationSec / distanceKm;
}

export interface RunBests {
  fastest: { run: Run; pace: number } | null;
  longest: Run | null;
}

/** Snabbaste tempo och längsta distans. Vid lika gäller det första tillfället. */
export function runBests(runs: Run[]): RunBests {
  const sorted = [...runs].sort((a, b) => a.date - b.date);
  const res: RunBests = { fastest: null, longest: null };
  for (const r of sorted) {
    const pace = paceSecPerKm(r.distanceKm, r.durationSec);
    if (pace !== null && (!res.fastest || pace < res.fastest.pace)) res.fastest = { run: r, pace };
    if (r.distanceKm > 0 && (!res.longest || r.distanceKm > res.longest.distanceKm)) res.longest = r;
  }
  return res;
}

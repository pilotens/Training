export const CATEGORIES = ['Ben', 'Bröst', 'Rygg', 'Axlar', 'Armar', 'Bål', 'Rörlighet'] as const;
export type Category = (typeof CATEGORIES)[number];

/**
 * vikt: vikt × reps. kroppsvikt: vikten är extravikt, grafen visar reps.
 * stretch: "reps" är antal sekunder att hålla, ingen vikt och ingen graf.
 */
export type ExerciseKind = 'vikt' | 'kroppsvikt' | 'stretch';

export interface Exercise {
  id: string;
  name: string;
  category: Category;
  kind: ExerciseKind;
  /** Standardvila i sekunder efter ett set. */
  restSec: number;
  /** true = en övning du har lagt till själv. */
  custom: boolean;
  /** Dold i listorna, men historiken finns kvar. */
  archived: boolean;
}

export interface TemplateItem {
  exerciseId: string;
  sets: number;
  reps: number;
}

export interface Template {
  id: string;
  name: string;
  /** I passets ordning. */
  items: TemplateItem[];
}

export interface WorkoutSet {
  weight: number;
  reps: number;
  /** true = loggat, false = planerat men inte gjort än. */
  done: boolean;
}

export interface WorkoutExercise {
  exerciseId: string;
  sets: WorkoutSet[];
}

export interface Workout {
  id: string;
  /** null = tomt pass där övningarna väljs under passet. */
  templateId: string | null;
  name: string;
  startedAt: number;
  /** null = passet pågår. */
  finishedAt: number | null;
  exercises: WorkoutExercise[];
}

export interface Run {
  id: string;
  date: number;
  distanceKm: number;
  durationSec: number;
}

export interface Settings {
  weightStep: number;
  sound: boolean;
  keepAwake: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  weightStep: 2.5,
  sound: true,
  keepAwake: true,
};

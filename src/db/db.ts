import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { Exercise, Run, Settings, Template, Workout } from '../types';
import { DEFAULT_SETTINGS } from '../types';
import { RETIRED_TEMPLATE_IDS, seedExercises, seedTemplates } from './seed';

interface TraningDB extends DBSchema {
  exercises: { key: string; value: Exercise };
  templates: { key: string; value: Template };
  workouts: { key: string; value: Workout; indexes: { startedAt: number } };
  runs: { key: string; value: Run; indexes: { date: number } };
  meta: { key: string; value: unknown };
}

export type StoreName = 'exercises' | 'templates' | 'workouts' | 'runs';

const DB_NAME = 'traning';
const DB_VERSION = 3;

let dbPromise: Promise<IDBPDatabase<TraningDB>> | null = null;

export function db(): Promise<IDBPDatabase<TraningDB>> {
  if (!dbPromise) {
    dbPromise = openDB<TraningDB>(DB_NAME, DB_VERSION, {
      async upgrade(database, oldVersion, _newVersion, tx) {
        if (oldVersion < 1) {
          database.createObjectStore('exercises', { keyPath: 'id' });
          database.createObjectStore('templates', { keyPath: 'id' });
          database.createObjectStore('workouts', { keyPath: 'id' }).createIndex('startedAt', 'startedAt');
          database.createObjectStore('runs', { keyPath: 'id' }).createIndex('date', 'date');
          database.createObjectStore('meta');
          await tx.objectStore('meta').put(DEFAULT_SETTINGS, 'settings');
        }
        if (oldVersion < 3) {
          // Lägg till övningar som saknas. Det du redan har ändras inte.
          const exStore = tx.objectStore('exercises');
          const haveEx = new Set(await exStore.getAllKeys());
          for (const e of seedExercises()) if (!haveEx.has(e.id)) await exStore.put(e);
          // De gamla helkroppspassen ersätts av ben/bröst/rygg. Dina egna mallar och
          // all historik ligger kvar.
          const tStore = tx.objectStore('templates');
          for (const id of RETIRED_TEMPLATE_IDS) await tStore.delete(id);
          const haveT = new Set(await tStore.getAllKeys());
          for (const t of seedTemplates()) if (!haveT.has(t.id)) await tStore.put(t);
        }
      },
    });
  }
  return dbPromise;
}

// --- Ändringsnotiser: skärmar som visar data laddar om när något sparas. ---

const listeners = new Set<() => void>();

export function onChange(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function changed() {
  for (const fn of listeners) fn();
}

// --- Övningar ---

export async function getExercises(): Promise<Exercise[]> {
  return (await db()).getAll('exercises');
}

export async function putExercise(e: Exercise): Promise<void> {
  await (await db()).put('exercises', e);
  changed();
}

export async function deleteExercise(id: string): Promise<void> {
  await (await db()).delete('exercises', id);
  changed();
}

// --- Passmallar ---

export async function getTemplates(): Promise<Template[]> {
  const all = await (await db()).getAll('templates');
  return all.sort((a, b) => a.name.localeCompare(b.name, 'sv', { numeric: true }));
}

export async function getTemplate(id: string): Promise<Template | undefined> {
  return (await db()).get('templates', id);
}

export async function putTemplate(t: Template): Promise<void> {
  await (await db()).put('templates', t);
  changed();
}

export async function deleteTemplate(id: string): Promise<void> {
  await (await db()).delete('templates', id);
  changed();
}

// --- Styrkepass ---

/** Alla pass, äldst först. */
export async function getWorkouts(): Promise<Workout[]> {
  return (await db()).getAllFromIndex('workouts', 'startedAt');
}

export async function getWorkout(id: string): Promise<Workout | undefined> {
  return (await db()).get('workouts', id);
}

export async function getOngoingWorkout(): Promise<Workout | undefined> {
  const all = await getWorkouts();
  return all.reverse().find((w) => w.finishedAt === null);
}

export async function putWorkout(w: Workout): Promise<void> {
  await (await db()).put('workouts', w);
  changed();
}

export async function deleteWorkout(id: string): Promise<void> {
  await (await db()).delete('workouts', id);
  changed();
}

// --- Löpning ---

/** Alla löprundor, äldst först. */
export async function getRuns(): Promise<Run[]> {
  return (await db()).getAllFromIndex('runs', 'date');
}

export async function getRun(id: string): Promise<Run | undefined> {
  return (await db()).get('runs', id);
}

export async function putRun(r: Run): Promise<void> {
  await (await db()).put('runs', r);
  changed();
}

export async function deleteRun(id: string): Promise<void> {
  await (await db()).delete('runs', id);
  changed();
}

// --- Inställningar och övrigt ---

export async function getSettings(): Promise<Settings> {
  const s = (await (await db()).get('meta', 'settings')) as Partial<Settings> | undefined;
  return { ...DEFAULT_SETTINGS, ...s };
}

export async function putSettings(s: Settings): Promise<void> {
  await (await db()).put('meta', s, 'settings');
  changed();
}

export async function getMeta<T>(key: string): Promise<T | undefined> {
  return (await (await db()).get('meta', key)) as T | undefined;
}

export async function putMeta(key: string, value: unknown): Promise<void> {
  await (await db()).put('meta', value, key);
  changed();
}

// --- Backup ---

export interface AllData {
  exercises: Exercise[];
  templates: Template[];
  workouts: Workout[];
  runs: Run[];
  settings: Settings;
}

export async function readAll(): Promise<AllData> {
  const [exercises, templates, workouts, runs, settings] = await Promise.all([
    getExercises(),
    getTemplates(),
    getWorkouts(),
    getRuns(),
    getSettings(),
  ]);
  return { exercises, templates, workouts, runs, settings };
}

/** Ersätter all data i en enda transaktion: antingen lyckas allt eller så ändras inget. */
export async function replaceAll(data: AllData): Promise<void> {
  const d = await db();
  const tx = d.transaction(['exercises', 'templates', 'workouts', 'runs', 'meta'], 'readwrite');
  await Promise.all([
    tx.objectStore('exercises').clear(),
    tx.objectStore('templates').clear(),
    tx.objectStore('workouts').clear(),
    tx.objectStore('runs').clear(),
  ]);
  await Promise.all([
    ...data.exercises.map((e) => tx.objectStore('exercises').put(e)),
    ...data.templates.map((t) => tx.objectStore('templates').put(t)),
    ...data.workouts.map((w) => tx.objectStore('workouts').put(w)),
    ...data.runs.map((r) => tx.objectStore('runs').put(r)),
    tx.objectStore('meta').put(data.settings, 'settings'),
  ]);
  await tx.done;
  changed();
}

import type { AllData } from '../db/db';
import { CATEGORIES, DEFAULT_SETTINGS, type Exercise, type Run, type Settings, type Template, type Workout } from '../types';

export const BACKUP_FORMAT = 'traning-backup';
export const BACKUP_VERSION = 1;

export interface BackupFile {
  format: typeof BACKUP_FORMAT;
  version: number;
  exportedAt: number;
  data: AllData;
}

export function makeBackup(data: AllData, now: number): BackupFile {
  return { format: BACKUP_FORMAT, version: BACKUP_VERSION, exportedAt: now, data };
}

export function backupFileName(now: number): string {
  const d = new Date(now);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `traning-backup-${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}.json`;
}

export type ParseResult = { ok: true; data: AllData; exportedAt: number } | { ok: false; error: string };

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const isStr = (v: unknown): v is string => typeof v === 'string' && v.length > 0;
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const isBool = (v: unknown): v is boolean => typeof v === 'boolean';

function checkExercise(v: unknown): v is Exercise {
  return (
    isObj(v) &&
    isStr(v.id) &&
    isStr(v.name) &&
    (CATEGORIES as readonly unknown[]).includes(v.category) &&
    (v.kind === 'vikt' || v.kind === 'kroppsvikt' || v.kind === 'stretch') &&
    isNum(v.restSec) &&
    isBool(v.custom) &&
    isBool(v.archived)
  );
}

function checkTemplate(v: unknown): v is Template {
  return (
    isObj(v) &&
    isStr(v.id) &&
    typeof v.name === 'string' &&
    Array.isArray(v.items) &&
    v.items.every((i) => isObj(i) && isStr(i.exerciseId) && isNum(i.sets) && isNum(i.reps))
  );
}

function checkWorkout(v: unknown): v is Workout {
  return (
    isObj(v) &&
    isStr(v.id) &&
    (v.templateId === null || isStr(v.templateId)) &&
    typeof v.name === 'string' &&
    isNum(v.startedAt) &&
    (v.finishedAt === null || isNum(v.finishedAt)) &&
    Array.isArray(v.exercises) &&
    v.exercises.every(
      (e) =>
        isObj(e) &&
        isStr(e.exerciseId) &&
        Array.isArray(e.sets) &&
        e.sets.every((s) => isObj(s) && isNum(s.weight) && s.weight >= 0 && isNum(s.reps) && s.reps >= 0 && isBool(s.done)),
    )
  );
}

function checkRun(v: unknown): v is Run {
  return isObj(v) && isStr(v.id) && isNum(v.date) && isNum(v.distanceKm) && isNum(v.durationSec);
}

/** Läser och kontrollerar en backup-fil. Ändrar ingenting. */
export function parseBackup(text: string): ParseResult {
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return { ok: false, error: 'Filen är inte en giltig JSON-fil.' };
  }
  if (!isObj(json) || json.format !== BACKUP_FORMAT || !isObj(json.data)) {
    return { ok: false, error: 'Filen är ingen backup från den här appen.' };
  }
  if (!isNum(json.version) || json.version > BACKUP_VERSION) {
    return { ok: false, error: 'Backupen kommer från en nyare version av appen. Uppdatera appen först.' };
  }
  const d = json.data;
  const lists: [string, unknown, (v: unknown) => boolean][] = [
    ['övningar', d.exercises, checkExercise],
    ['mallar', d.templates, checkTemplate],
    ['pass', d.workouts, checkWorkout],
    ['löprundor', d.runs, checkRun],
  ];
  for (const [label, list, check] of lists) {
    if (!Array.isArray(list)) return { ok: false, error: `Backupen saknar ${label}.` };
    const bad = list.findIndex((x) => !check(x));
    if (bad >= 0) return { ok: false, error: `Backupen är skadad (${label}, post ${bad + 1}).` };
  }
  const settings: Settings = { ...DEFAULT_SETTINGS, ...(isObj(d.settings) ? (d.settings as Partial<Settings>) : {}) };
  return {
    ok: true,
    exportedAt: isNum(json.exportedAt) ? json.exportedAt : 0,
    data: {
      exercises: d.exercises as Exercise[],
      templates: d.templates as Template[],
      workouts: d.workouts as Workout[],
      runs: d.runs as Run[],
      settings,
    },
  };
}

import { describe, expect, it } from 'vitest';
import { seedExercises } from '../db/seed';
import { DEFAULT_SETTINGS } from '../types';
import { backupFileName, makeBackup, parseBackup } from './backup';

const data = {
  exercises: seedExercises(),
  templates: [{ id: 't', name: 'Pass A', items: [{ exerciseId: 'knaboj', sets: 3, reps: 5 }] }],
  workouts: [
    {
      id: 'w',
      templateId: 't',
      name: 'Pass A',
      startedAt: 1,
      finishedAt: 2,
      exercises: [{ exerciseId: 'knaboj', sets: [{ weight: 100, reps: 5, done: true }] }],
    },
  ],
  runs: [{ id: 'r', date: 3, distanceKm: 5, durationSec: 1500 }],
  settings: DEFAULT_SETTINGS,
};

describe('backup', () => {
  it('export och import ger tillbaka samma data', () => {
    const res = parseBackup(JSON.stringify(makeBackup(data, 123)));
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.data).toEqual(data);
      expect(res.exportedAt).toBe(123);
    }
  });

  it('avvisar fel filer', () => {
    expect(parseBackup('inte json').ok).toBe(false);
    expect(parseBackup('{"hej":1}').ok).toBe(false);
    const future = { ...makeBackup(data, 1), version: 99 };
    expect(parseBackup(JSON.stringify(future)).ok).toBe(false);
  });

  it('avvisar skadade poster', () => {
    const broken = makeBackup(data, 1);
    (broken.data.workouts[0].exercises[0].sets[0] as { weight: unknown }).weight = 'tung';
    const res = parseBackup(JSON.stringify(broken));
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.error).toContain('pass');
  });

  it('filnamnet innehåller datumet', () => {
    expect(backupFileName(new Date(2026, 11, 8).getTime())).toBe('traning-backup-2026-12-08.json');
  });
});

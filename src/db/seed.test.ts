import { describe, expect, it } from 'vitest';
import { seedExercises, seedTemplates } from './seed';

describe('färdiga pass', () => {
  const byId = new Map(seedExercises().map((e) => [e.id, e]));

  it('alla övningar i passen finns i övningslistan', () => {
    for (const t of seedTemplates()) for (const i of t.items) expect(byId.has(i.exerciseId), i.exerciseId).toBe(true);
  });

  it('varje pass slutar med stretch och använder inga maskiner', () => {
    for (const t of seedTemplates()) {
      const kinds = t.items.map((i) => byId.get(i.exerciseId)!.kind);
      expect(kinds.at(-1)).toBe('stretch');
      const firstStretch = kinds.indexOf('stretch');
      expect(kinds.slice(firstStretch).every((k) => k === 'stretch')).toBe(true);
      for (const i of t.items) expect(byId.get(i.exerciseId)!.name).not.toMatch(/maskin|kabel/i);
    }
  });

  it('passen ryms på ungefär en timme', () => {
    for (const t of seedTemplates()) {
      let sec = 10 * 60; // uppvärmning
      for (const i of t.items) {
        const e = byId.get(i.exerciseId)!;
        if (e.kind === 'stretch') sec += i.sets * (i.reps + 15);
        // 45 s per set, vila mellan seten, 1,5 min byte, uppvärmningsset för de tunga lyften
        else sec += i.sets * 45 + (i.sets - 1) * e.restSec + 90 + (e.restSec >= 150 ? 4 * 60 : 0);
      }
      expect(sec / 60, t.name).toBeGreaterThan(50);
      expect(sec / 60, t.name).toBeLessThan(70);
    }
  });

  it('övnings-id:n är unika', () => {
    const ids = seedExercises().map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

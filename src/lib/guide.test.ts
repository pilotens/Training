import { describe, expect, it } from 'vitest';
import { seedExercises } from '../db/seed';
import { framePoints, frameAt, type Pattern } from './figure';
import { GUIDE_IDS, guideFor, patternFor, videoUrl } from './guide';
import { MUSCLES } from './muscles';
import { PATTERNS } from './patterns';

describe('övningsguider', () => {
  const seed = seedExercises();

  it('finns för alla förifyllda övningar', () => {
    const missing = seed.filter((e) => !guideFor(e.id)).map((e) => e.id);
    expect(missing).toEqual([]);
  });

  it('pekar bara på övningar som finns', () => {
    const ids = new Set(seed.map((e) => e.id));
    expect(GUIDE_IDS.filter((id) => !ids.has(id))).toEqual([]);
  });

  it('har giltiga muskler, minst en primär och några tips', () => {
    for (const id of GUIDE_IDS) {
      const g = guideFor(id)!;
      expect(g.primary.length, id).toBeGreaterThan(0);
      for (const m of [...g.primary, ...g.secondary]) expect(MUSCLES[m], `${id}: ${m}`).toBeDefined();
      expect(g.primary.filter((m) => g.secondary.includes(m)), id).toEqual([]);
      expect(g.tips.length, id).toBeGreaterThanOrEqual(2);
      expect(PATTERNS[g.move], id).toBeDefined();
    }
  });

  it('ger ändliga koordinater i alla lägen', () => {
    for (const [id, p] of Object.entries(PATTERNS)) {
      for (const t of [0, 0.3, 0.7, 1]) {
        for (const [x, y] of framePoints(frameAt(p as Pattern, t))) {
          expect(Number.isFinite(x) && Number.isFinite(y), id).toBe(true);
        }
      }
    }
  });

  it('byter redskap utan att ändra grundrörelsen', () => {
    const g = guideFor('hantelpress-lutande')!;
    const p = patternFor(g);
    expect(p.equip).toEqual({ kind: 'hantel' });
    expect(PATTERNS.lutandePress.equip).toEqual({ kind: 'skivstång' });
    expect(patternFor(guideFor('kabelcurl')!).equip).toBeUndefined();
  });

  it('länkar till en videosökning', () => {
    expect(videoUrl('Knäböj')).toBe('https://www.youtube.com/results?search_query=Kn%C3%A4b%C3%B6j%20%C3%B6vning%20teknik');
  });
});

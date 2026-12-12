import { describe, expect, it } from 'vitest';
import { bySearch, matches } from './search';

describe('sök', () => {
  it('hittar utan å, ä och ö', () => {
    expect(matches('Knäböj', 'knaboj')).toBe(true);
    expect(matches('Lutande bänkpress', 'bank lut')).toBe(true);
    expect(matches('Marklyft', 'böj')).toBe(false);
  });
  it('sorterar exakt träff och början av namnet först', () => {
    const names = ['Enbensknäböj', 'Knäböj i smithmaskin', 'Knäböj', 'Frontböj'].map((name) => ({ name }));
    expect(names.filter((n) => matches(n.name, 'knäböj')).sort(bySearch('knäböj')).map((n) => n.name)).toEqual([
      'Knäböj',
      'Knäböj i smithmaskin',
      'Enbensknäböj',
    ]);
  });
});

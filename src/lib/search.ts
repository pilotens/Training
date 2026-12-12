/** Gör text jämförbar: gemener och utan accenter, så att "knaboj" hittar "Knäböj". */
export function fold(text: string): string {
  return text
    .toLocaleLowerCase('sv')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
}

export function matches(name: string, query: string): boolean {
  const q = fold(query.trim());
  if (!q) return true;
  const n = fold(name);
  return q.split(/\s+/).every((part) => n.includes(part));
}

/** Lägre är bättre: exakt träff, sedan namn som börjar med sökordet, sedan ord som börjar med det. */
export function rank(name: string, query: string): number {
  const q = fold(query.trim());
  if (!q) return 0;
  const n = fold(name);
  if (n === q) return 0;
  if (n.startsWith(q)) return 1;
  if (n.split(/[\s(-]+/).some((w) => w.startsWith(q))) return 2;
  return 3;
}

/** Sorterar övningar efter hur väl de matchar sökningen, sedan i bokstavsordning. */
export function bySearch(query: string) {
  return (a: { name: string }, b: { name: string }) =>
    rank(a.name, query) - rank(b.name, query) || a.name.localeCompare(b.name, 'sv');
}

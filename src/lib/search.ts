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

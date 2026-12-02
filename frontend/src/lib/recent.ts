/* Onlangs bekeken producten, alleen voor deze browsersessie (sessionStorage; verdwijnt als het tabblad sluit). */
const KEY = 'rebazz.recent';
const MAX = 8;

export function getRecent(): string[] {
  try { const v = JSON.parse(sessionStorage.getItem(KEY) ?? '[]'); return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []; } catch { return []; }
}

export function pushRecent(id: string): void {
  try { sessionStorage.setItem(KEY, JSON.stringify([id, ...getRecent().filter(x => x !== id)].slice(0, MAX))); } catch { /* geen opslag */ }
}

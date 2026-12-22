// Winkelmandje in de browser van de bezoeker: { slug: aantal }.
const SLEUTEL = 'babyknuffeldoekjes-mandje';
export type Mandje = Record<string, number>;

export function lees(): Mandje {
  try {
    const m = JSON.parse(localStorage.getItem(SLEUTEL) || '{}');
    return Object.fromEntries(Object.entries(m).filter(([, n]) => Number.isInteger(n) && (n as number) > 0)) as Mandje;
  } catch { return {}; }
}
export function bewaar(m: Mandje) {
  try { localStorage.setItem(SLEUTEL, JSON.stringify(m)); } catch { /* opslag geblokkeerd */ }
  dispatchEvent(new Event('mandje'));
}
export function toonTeller() {
  const n = Object.values(lees()).reduce((a, b) => a + b, 0);
  for (const t of document.querySelectorAll<HTMLElement>('[data-teller]')) {
    t.hidden = n === 0;
    t.textContent = String(n);
    t.closest('a')?.setAttribute('aria-label', n === 1 ? 'Winkelmandje, 1 doekje' : `Winkelmandje, ${n} doekjes`);
  }
}

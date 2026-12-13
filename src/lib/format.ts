import type { ExerciseKind } from '../types';

const num = new Intl.NumberFormat('sv-SE', { maximumFractionDigits: 2, useGrouping: false });
const num1 = new Intl.NumberFormat('sv-SE', { maximumFractionDigits: 1, useGrouping: false });

/** 82.5 → "82,5" */
export function formatNumber(n: number): string {
  return num.format(n);
}

/** Avrundar till en decimal, för uppskattade värden som 1RM. */
export function formatNumber1(n: number): string {
  return num1.format(n);
}

/** Tolkar "82,5" och "82.5". Ger NaN om texten inte är ett tal. */
export function parseNumber(text: string): number {
  const t = text.trim().replace(',', '.');
  if (t === '') return NaN;
  return Number(t);
}

/** "80 kg", eller för kroppsviktsövningar "KV" / "+10 kg". */
export function formatWeight(weight: number, kind: ExerciseKind): string {
  if (kind === 'kroppsvikt') return weight > 0 ? `+${formatNumber(weight)} kg` : 'KV';
  return `${formatNumber(weight)} kg`;
}

/** "80 × 5", eller "KV × 12" / "+10 × 8". */
export function formatSet(weight: number, reps: number, kind: ExerciseKind): string {
  if (kind === 'stretch') return `${reps} s`;
  if (kind === 'kroppsvikt') return `${weight > 0 ? `+${formatNumber(weight)}` : 'KV'} × ${reps}`;
  return `${formatNumber(weight)} × ${reps}`;
}

/** "80 kg × 9", eller "KV × 12" / "+10 kg × 8". Tom vikt visas som "–". */
export function formatSetLong(weight: number, reps: number, kind: ExerciseKind): string {
  if (kind === 'stretch') return `Håll ${reps} s`;
  if (kind === 'kroppsvikt') return `${weight > 0 ? `+${formatNumber(weight)} kg` : 'KV'} × ${reps}`;
  return `${weight > 0 ? formatNumber(weight) : '–'} kg × ${reps}`;
}

/** 1650 → "27:30", 4530 → "1:15:30" */
export function formatDuration(totalSec: number): string {
  const s = Math.max(0, Math.round(totalSec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const mm = h > 0 ? String(m).padStart(2, '0') : String(m);
  return `${h > 0 ? `${h}:` : ''}${mm}:${String(sec).padStart(2, '0')}`;
}

/** Tempo i sekunder per km → "5:12" */
export function formatPace(secPerKm: number): string {
  return formatDuration(secPerKm);
}

const dayFmt = new Intl.DateTimeFormat('sv-SE', { weekday: 'short', day: 'numeric', month: 'short' });
const longFmt = new Intl.DateTimeFormat('sv-SE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const shortFmt = new Intl.DateTimeFormat('sv-SE', { day: 'numeric', month: 'short', year: 'numeric' });
const monthFmt = new Intl.DateTimeFormat('sv-SE', { month: 'long', year: 'numeric' });
const timeFmt = new Intl.DateTimeFormat('sv-SE', { hour: '2-digit', minute: '2-digit' });

/** "tis 8 dec." */
export const formatDay = (ts: number) => dayFmt.format(ts);
/** "tisdag 8 december 2026" */
export const formatDateLong = (ts: number) => longFmt.format(ts);
/** "8 dec. 2026" */
export const formatDateShort = (ts: number) => shortFmt.format(ts);
/** "December 2026" */
export const formatMonth = (ts: number) => {
  const s = monthFmt.format(ts);
  return s.charAt(0).toUpperCase() + s.slice(1);
};
/** "18:05" */
export const formatTime = (ts: number) => timeFmt.format(ts);

/** Datum som "2026-12-08" för <input type="date">, i lokal tid. */
export function toDateInput(ts: number): string {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** "2026-12-08" → tidsstämpel kl. 12:00 lokal tid (undviker tidszonsproblem). */
export function fromDateInput(value: string): number {
  const [y, m, d] = value.split('-').map(Number);
  return new Date(y, m - 1, d, 12, 0, 0).getTime();
}

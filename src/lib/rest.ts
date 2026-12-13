import { useEffect, useState } from 'preact/hooks';
import { beep } from './sound';

/**
 * Vilotimern bygger på en sluttid, inte på en nedräkning. Därför visar den rätt
 * tid även om skärmen har varit släckt eller appen legat i bakgrunden.
 */
export interface RestState {
  endsAt: number;
  totalSec: number;
  label: string;
  /** vila = vila mellan set, hold = håll en stretch. */
  mode?: 'vila' | 'hold';
  /** Satt när tiden har gått ut. */
  doneAt?: number;
}

const KEY = 'rest-timer';
/** Så länge "Vila klar" visas innan timern försvinner. */
const SHOW_DONE_MS = 6000;
/** Har appen varit borta längre än så här efter sluttiden spelas inget ljud. */
const LATE_MS = 5000;

let state: RestState | null = load();
let soundOn = true;
let flashCount = 0;
let loop: ReturnType<typeof setInterval> | null = null;
const subs = new Set<() => void>();

function load(): RestState | null {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? 'null') as RestState | null;
    return s && Date.now() - s.endsAt < SHOW_DONE_MS ? s : null;
  } catch {
    return null;
  }
}

function emit() {
  try {
    if (state) localStorage.setItem(KEY, JSON.stringify(state));
    else localStorage.removeItem(KEY);
  } catch {
    /* ignoreras */
  }
  for (const fn of subs) fn();
  ensureLoop();
}

function tick() {
  if (!state) return;
  const now = Date.now();
  if (!state.doneAt && now >= state.endsAt) {
    const late = now - state.endsAt > LATE_MS;
    state = { ...state, doneAt: now };
    if (!late) {
      if (soundOn) beep();
      flashCount++;
    }
    emit();
  } else if (state.doneAt && now - state.doneAt > SHOW_DONE_MS) {
    state = null;
    emit();
  }
}

function ensureLoop() {
  if (state && !loop) {
    loop = setInterval(tick, 250);
  } else if (!state && loop) {
    clearInterval(loop);
    loop = null;
  }
}

ensureLoop();
document.addEventListener('visibilitychange', tick);

export function setRestSound(on: boolean): void {
  soundOn = on;
}

export function startRest(sec: number, label: string, mode: 'vila' | 'hold' = 'vila'): void {
  state = { endsAt: Date.now() + sec * 1000, totalSec: sec, label, mode };
  emit();
}

export function adjustRest(deltaSec: number): void {
  if (!state || state.doneAt) return;
  const endsAt = Math.max(Date.now(), state.endsAt + deltaSec * 1000);
  state = { ...state, endsAt, totalSec: Math.max(1, state.totalSec + deltaSec) };
  emit();
  tick();
}

export function stopRest(): void {
  state = null;
  emit();
}

/** Aktuell vila och kvarvarande sekunder. Ritar om fyra gånger i sekunden medan timern går. */
export function useRest(): { rest: RestState | null; remainingSec: number; flash: number } {
  const [, force] = useState(0);
  useEffect(() => {
    const fn = () => force((n) => n + 1);
    subs.add(fn);
    return () => {
      subs.delete(fn);
    };
  }, []);
  const running = state !== null;
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => force((n) => n + 1), 250);
    return () => clearInterval(t);
  }, [running]);
  const remainingSec = state ? Math.max(0, Math.ceil((state.endsAt - Date.now()) / 1000)) : 0;
  return { rest: state, remainingSec, flash: flashCount };
}

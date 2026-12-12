import { useEffect, useState } from 'preact/hooks';
import { onChange } from '../db/db';

/**
 * Hämtar data från databasen och hämtar om den automatiskt när något sparas.
 * Ger undefined medan den laddar.
 */
export function useLive<T>(load: () => Promise<T>, deps: unknown[] = []): T | undefined {
  const [value, setValue] = useState<T | undefined>(undefined);
  useEffect(() => {
    let alive = true;
    let seq = 0;
    const run = () => {
      const mine = ++seq;
      void load().then((v) => {
        if (alive && mine === seq) setValue(() => v);
      });
    };
    run();
    const off = onChange(run);
    return () => {
      alive = false;
      off();
    };
  }, deps);
  return value;
}

/** Tvingar omritning med jämna mellanrum, t.ex. för klockor. */
export function useTick(ms: number, active = true): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(t);
  }, [ms, active]);
  return now;
}

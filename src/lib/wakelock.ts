import { useEffect } from 'preact/hooks';

/**
 * Håller skärmen tänd medan appen är öppen (om webbläsaren stöder det).
 * Låset släpps automatiskt när appen hamnar i bakgrunden, så det begärs
 * igen när appen visas och, för säkerhets skull, vid nästa tryck.
 */
export function useWakeLock(active: boolean): void {
  useEffect(() => {
    if (!active || !('wakeLock' in navigator)) return;
    let lock: WakeLockSentinel | null = null;
    let alive = true;
    let pending = false;

    const request = async () => {
      if (pending || (lock && !lock.released) || document.visibilityState !== 'visible') return;
      pending = true;
      try {
        const l = await navigator.wakeLock.request('screen');
        if (alive) lock = l;
        else void l.release();
      } catch {
        /* t.ex. lågt batteri eller inget tryck än: försöker igen vid nästa tryck */
      } finally {
        pending = false;
      }
    };
    const onVisible = () => {
      if (document.visibilityState === 'visible') void request();
    };
    const onTouch = () => void request();

    void request();
    document.addEventListener('visibilitychange', onVisible);
    document.addEventListener('pointerdown', onTouch, { passive: true });
    return () => {
      alive = false;
      document.removeEventListener('visibilitychange', onVisible);
      document.removeEventListener('pointerdown', onTouch);
      void lock?.release();
    };
  }, [active]);
}

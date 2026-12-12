/**
 * Ljud via Web Audio. iPhone kräver att ljudet "låses upp" i samband med ett tryck,
 * därför anropas unlockAudio() varje gång ett set loggas.
 * Obs: på iPhone kan ljudet tystas när telefonen står på ljudlöst.
 */
type Ctx = AudioContext;
let ctx: Ctx | null = null;

function getCtx(): Ctx | null {
  if (ctx) return ctx;
  const C: typeof AudioContext | undefined =
    window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!C) return null;
  ctx = new C();
  return ctx;
}

export function unlockAudio(): void {
  try {
    const c = getCtx();
    if (!c) return;
    if (c.state !== 'running') void c.resume();
    // En tyst, kort buffer räcker för att låsa upp ljudet på iOS.
    const src = c.createBufferSource();
    src.buffer = c.createBuffer(1, 1, 22050);
    src.connect(c.destination);
    src.start(0);
  } catch {
    /* inget ljud tillgängligt */
  }
}

/** Tre korta pip. */
export function beep(): void {
  try {
    const c = getCtx();
    if (!c) return;
    if (c.state !== 'running') void c.resume();
    const t0 = c.currentTime + 0.05;
    [0, 0.25, 0.5].forEach((offset, i) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      osc.frequency.value = i === 2 ? 1320 : 880;
      const t = t0 + offset;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.9, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
      osc.connect(gain).connect(c.destination);
      osc.start(t);
      osc.stop(t + 0.2);
    });
  } catch {
    /* inget ljud tillgängligt */
  }
}

import { useEffect, useState } from 'preact/hooks';
import { getOngoingWorkout } from '../db/db';
import { formatDuration } from '../lib/format';
import { adjustRest, stopRest, useRest } from '../lib/rest';

/** Vilotimern i loggningspanelen. */
export function RestBar() {
  const { rest, remainingSec } = useRest();
  if (!rest) return null;
  if (rest.doneAt) {
    return (
      <div class="rest done" onClick={stopRest}>
        <div class="time">
          <small>{rest.mode === 'hold' ? 'Klart' : 'Vila klar'}</small>{rest.mode === 'hold' ? 'Nästa!' : 'Kör!'}
        </div>
        <button onClick={stopRest}>OK</button>
      </div>
    );
  }
  const pct = Math.min(100, Math.max(0, (1 - remainingSec / rest.totalSec) * 100));
  return (
    <div class="rest">
      <div style="flex:1">
        <div class="time">
          <small>{rest.mode === 'hold' ? 'Håll' : 'Vila'}</small>
          {formatDuration(remainingSec)}
        </div>
        <div class="bar">
          <i style={{ width: `${pct}%` }} />
        </div>
      </div>
      <button onClick={() => adjustRest(-15)}>−15</button>
      <button onClick={() => adjustRest(15)}>+15</button>
      <button onClick={stopRest}>Hoppa</button>
    </div>
  );
}

/** Liten timer som syns på andra skärmar medan ett pass pågår. */
export function RestPill({ hidden }: { hidden: boolean }) {
  const { rest, remainingSec } = useRest();
  const [href, setHref] = useState('#/');
  useEffect(() => {
    void getOngoingWorkout().then((w) => setHref(w ? `#/pass/${w.id}` : '#/'));
  }, [rest?.endsAt]);
  if (hidden || !rest) return null;
  return (
    <a class="rest-pill" href={href}>
      {rest.doneAt
        ? 'Klart – tillbaka till passet'
        : `${rest.mode === 'hold' ? 'Håll' : 'Vila'} ${formatDuration(remainingSec)} · till passet`}
    </a>
  );
}

/** Blinkar skärmen när vilan är slut (iPhone tillåter inte vibration). */
export function RestFlash() {
  const { flash } = useRest();
  const [shown, setShown] = useState(0);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (flash === 0 || flash === shown) return;
    setShown(flash);
    setVisible(true);
    const t = setTimeout(() => setVisible(false), 1900);
    return () => clearTimeout(t);
  }, [flash]);
  return visible ? <div class="flash" key={shown} /> : null;
}

import { useEffect, useState } from 'preact/hooks';
import { deleteRun, getRun, putRun } from '../db/db';
import { TopBar } from '../components/TopBar';
import { paceSecPerKm } from '../lib/calc';
import { formatDateLong, formatPace, fromDateInput, parseNumber, toDateInput, formatNumber } from '../lib/format';
import { newId } from '../lib/id';
import { navigate } from '../lib/router';

export function RunFormScreen({ id }: { id: string }) {
  const isNew = id === 'ny';
  const [loaded, setLoaded] = useState(isNew);
  const [date, setDate] = useState(toDateInput(Date.now()));
  const [dist, setDist] = useState('');
  const [h, setH] = useState('');
  const [m, setM] = useState('');
  const [s, setS] = useState('');

  useEffect(() => {
    if (isNew) return;
    void getRun(id).then((r) => {
      if (!r) return navigate('/historik', true);
      setDate(toDateInput(r.date));
      setDist(formatNumber(r.distanceKm));
      const hh = Math.floor(r.durationSec / 3600);
      setH(hh ? String(hh) : '');
      setM(String(Math.floor((r.durationSec % 3600) / 60)));
      setS(String(Math.round(r.durationSec % 60)));
      setLoaded(true);
    });
  }, [id]);

  const toInt = (t: string) => (t.trim() === '' ? 0 : Number(t));
  const durationSec = toInt(h) * 3600 + toInt(m) * 60 + toInt(s);
  const distanceKm = parseNumber(dist);
  const pace = Number.isFinite(distanceKm) ? paceSecPerKm(distanceKm, durationSec) : null;

  const save = async (e: Event) => {
    e.preventDefault();
    if (!Number.isFinite(distanceKm) || distanceKm <= 0) {
      alert('Skriv distansen i km, t.ex. 5,2.');
      return;
    }
    if (![h, m, s].every((t) => t.trim() === '' || /^\d+$/.test(t.trim())) || durationSec <= 0) {
      alert('Skriv tiden i timmar, minuter och sekunder.');
      return;
    }
    if (!date) {
      alert('Välj ett datum.');
      return;
    }
    await putRun({ id: isNew ? newId() : id, date: fromDateInput(date), distanceKm: Math.round(distanceKm * 1000) / 1000, durationSec });
    navigate('/historik');
  };

  const remove = async () => {
    if (!confirm(`Radera löprundan från ${formatDateLong(fromDateInput(date))}?`)) return;
    await deleteRun(id);
    navigate('/historik', true);
  };

  return (
    <>
      <TopBar title={isNew ? 'Logga löpning' : 'Löprunda'} back={isNew ? '/' : '/historik'} />
      {loaded && (
        <form class="content" onSubmit={save}>
          <label class="field">
            <span>Datum</span>
            <input class="input" type="date" value={date} onInput={(e) => setDate(e.currentTarget.value)} />
          </label>
          <label class="field">
            <span>Distans (km)</span>
            <input
              class="input"
              inputMode="decimal"
              placeholder="t.ex. 5,2"
              value={dist}
              onInput={(e) => setDist(e.currentTarget.value)}
            />
          </label>
          <div class="field">
            <span>Tid</span>
            <div class="time-fields">
              <label>
                <input class="input" inputMode="numeric" pattern="[0-9]*" placeholder="0" value={h} onInput={(e) => setH(e.currentTarget.value)} />
                tim
              </label>
              <label>
                <input class="input" inputMode="numeric" pattern="[0-9]*" placeholder="0" value={m} onInput={(e) => setM(e.currentTarget.value)} />
                min
              </label>
              <label>
                <input class="input" inputMode="numeric" pattern="[0-9]*" placeholder="0" value={s} onInput={(e) => setS(e.currentTarget.value)} />
                sek
              </label>
            </div>
          </div>
          <div class="pace-preview">
            <div class="muted small">Tempo</div>
            <div class="v">{pace !== null ? `${formatPace(pace)} /km` : '–'}</div>
          </div>
          <button class="btn btn-primary btn-block btn-big" type="submit">
            Spara
          </button>
          {!isNew && (
            <button class="btn btn-danger btn-block" type="button" style="margin-top:12px" onClick={() => void remove()}>
              Radera löprundan
            </button>
          )}
        </form>
      )}
    </>
  );
}

import { useState } from 'preact/hooks';
import { formatNumber, parseNumber } from '../lib/format';
import type { ExerciseKind } from '../types';
import { Sheet } from './Sheet';

interface Props {
  title: string;
  kind: ExerciseKind;
  weight: number;
  reps: number;
  onSave: (weight: number, reps: number) => void;
  onDelete: () => void;
  /** Visas bara för loggade set under ett pågående pass. */
  onUndo?: () => void;
  onClose: () => void;
}

/** Rätta vikt och reps på ett set, eller ta bort det. */
export function SetEditSheet({ title, kind, weight, reps, onSave, onDelete, onUndo, onClose }: Props) {
  const [w, setW] = useState(weight ? formatNumber(weight) : '');
  const [r, setR] = useState(String(reps));

  const save = (e: Event) => {
    e.preventDefault();
    const wv = w.trim() === '' ? 0 : parseNumber(w);
    const rv = Number(r);
    if (!Number.isFinite(wv) || wv < 0) {
      alert('Skriv vikten som ett tal, t.ex. 82,5.');
      return;
    }
    if (!Number.isInteger(rv) || rv < 1) {
      alert('Antal reps måste vara ett heltal, minst 1.');
      return;
    }
    onSave(Math.round(wv * 100) / 100, rv);
  };

  return (
    <Sheet title={title} onClose={onClose}>
      <form onSubmit={save}>
        <div class="row-buttons">
          {kind !== 'stretch' && (
          <label class="field">
            <span>{kind === 'kroppsvikt' ? 'Extravikt (kg)' : 'Vikt (kg)'}</span>
            <input
              class="input"
              inputMode="decimal"
              value={w}
              placeholder="0"
              onInput={(e) => setW(e.currentTarget.value)}
            />
          </label>
          )}
          <label class="field">
            <span>{kind === 'stretch' ? 'Sekunder' : 'Reps'}</span>
            <input
              class="input"
              inputMode="numeric"
              pattern="[0-9]*"
              value={r}
              onInput={(e) => setR(e.currentTarget.value)}
            />
          </label>
        </div>
        <div class="stack">
          <button class="btn btn-primary btn-block" type="submit">
            Spara
          </button>
          {onUndo && (
            <button class="btn btn-block" type="button" onClick={onUndo}>
              Ångra loggningen
            </button>
          )}
          <button class="btn btn-danger btn-block" type="button" onClick={onDelete}>
            Ta bort setet
          </button>
        </div>
      </form>
    </Sheet>
  );
}

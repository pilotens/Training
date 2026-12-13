import { useState } from 'preact/hooks';
import { formatDuration } from '../lib/format';
import { CATEGORIES, type Category, type Exercise, type ExerciseKind } from '../types';

export interface ExerciseDraft {
  name: string;
  category: Category;
  kind: ExerciseKind;
  restSec: number;
}

interface Props {
  initial: ExerciseDraft;
  submitLabel: string;
  onSubmit: (draft: ExerciseDraft) => void;
  existing: Exercise[];
  editingId?: string;
}

export function ExerciseForm({ initial, submitLabel, onSubmit, existing, editingId }: Props) {
  const [d, setD] = useState<ExerciseDraft>(initial);
  const set = (patch: Partial<ExerciseDraft>) => setD((prev) => ({ ...prev, ...patch }));

  const submit = (e: Event) => {
    e.preventDefault();
    const name = d.name.trim();
    if (!name) {
      alert('Ge övningen ett namn.');
      return;
    }
    const dup = existing.find(
      (x) => x.id !== editingId && x.name.toLocaleLowerCase('sv') === name.toLocaleLowerCase('sv'),
    );
    if (dup && !confirm(`Det finns redan en övning som heter "${dup.name}". Spara ändå?`)) return;
    onSubmit({ ...d, name });
  };

  return (
    <form onSubmit={submit}>
      <label class="field">
        <span>Namn</span>
        <input
          class="input"
          value={d.name}
          onInput={(e) => set({ name: e.currentTarget.value })}
          placeholder="t.ex. Knäböj med paus"
          autocapitalize="sentences"
        />
      </label>

      <div class="field">
        <span>Muskelgrupp</span>
        <div class="chips" style="padding:0;flex-wrap:wrap">
          {CATEGORIES.map((c) => (
            <button type="button" key={c} class={`chip${d.category === c ? ' on' : ''}`} onClick={() => set({ category: c })}>
              {c}
            </button>
          ))}
        </div>
      </div>

      <div class="field">
        <span>Typ</span>
        <div class="segmented">
          <button type="button" class={d.kind === 'vikt' ? 'on' : ''} onClick={() => set({ kind: 'vikt', restSec: d.restSec || 90 })}>
            Vikt × reps
          </button>
          <button type="button" class={d.kind === 'kroppsvikt' ? 'on' : ''} onClick={() => set({ kind: 'kroppsvikt', restSec: d.restSec || 90 })}>
            Kroppsvikt
          </button>
          <button type="button" class={d.kind === 'stretch' ? 'on' : ''} onClick={() => set({ kind: 'stretch', restSec: 0 })}>
            Stretch
          </button>
        </div>
        <span class="small muted" style="font-weight:400">
          {d.kind === 'vikt'
            ? 'Grafen visar vikt och uppskattat 1RM.'
            : d.kind === 'kroppsvikt'
              ? 'Vikten du loggar är extravikt. Grafen visar antal reps.'
              : 'Loggas i sekunder med ett tryck, som startar en hålltimer.'}
        </span>
      </div>

      {d.kind !== 'stretch' && (
      <div class="field">
        <span>Vilotid</span>
        <div class="stepper">
          <button type="button" onClick={() => set({ restSec: Math.max(15, d.restSec - 15) })}>
            −
          </button>
          <span class="val" style="min-width:70px">{formatDuration(d.restSec)}</span>
          <button type="button" onClick={() => set({ restSec: Math.min(600, d.restSec + 15) })}>
            +
          </button>
        </div>
      </div>
      )}

      <button class="btn btn-primary btn-block" type="submit" style="margin-top:8px">
        {submitLabel}
      </button>
    </form>
  );
}

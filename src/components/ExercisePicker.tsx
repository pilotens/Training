import { ExerciseThumb } from './ExerciseGuide';
import { useMemo, useState } from 'preact/hooks';
import { getExercises, putExercise } from '../db/db';
import { useLive } from '../lib/hooks';
import { newId } from '../lib/id';
import { bySearch, matches } from '../lib/search';
import { CATEGORIES, type Category, type Exercise } from '../types';
import { ExerciseForm } from './ExerciseForm';
import { Sheet } from './Sheet';

interface Props {
  title?: string;
  onPick: (e: Exercise) => void;
  onClose: () => void;
  /** Övningar som redan är valda (visas med bock). */
  chosen?: string[];
}

export function ExercisePicker({ title = 'Välj övning', onPick, onClose, chosen = [] }: Props) {
  const all = useLive(getExercises);
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState<Category | null>(null);
  const [creating, setCreating] = useState(false);

  const visible = useMemo(() => {
    if (!all) return [];
    return all
      .filter((e) => !e.archived && (cat === null || e.category === cat) && matches(e.name, query))
      .sort(bySearch(query));
  }, [all, query, cat]);

  if (creating) {
    return (
      <Sheet title="Ny övning" onClose={() => setCreating(false)}>
        <ExerciseForm
          initial={{ name: query.trim(), category: cat ?? 'Ben', kind: 'vikt', restSec: 90 }}
          submitLabel="Skapa och välj"
          existing={all ?? []}
          onSubmit={async (d) => {
            const e: Exercise = { id: newId(), ...d, custom: true, archived: false };
            await putExercise(e);
            onPick(e);
          }}
        />
      </Sheet>
    );
  }

  const groups: [string, Exercise[]][] =
    cat === null && !query.trim()
      ? CATEGORIES.map((c) => [c, visible.filter((e) => e.category === c)] as [string, Exercise[]]).filter(
          ([, list]) => list.length > 0,
        )
      : [['', visible]];

  return (
    <Sheet title={title} onClose={onClose} full>
      <div class="search">
        <input
          class="input"
          type="search"
          placeholder="Sök övning"
          value={query}
          onInput={(e) => setQuery(e.currentTarget.value)}
          autocomplete="off"
          autocorrect="off"
        />
      </div>
      <div class="chips">
        <button class={`chip${cat === null ? ' on' : ''}`} onClick={() => setCat(null)}>
          Alla
        </button>
        {CATEGORIES.map((c) => (
          <button key={c} class={`chip${cat === c ? ' on' : ''}`} onClick={() => setCat(c)}>
            {c}
          </button>
        ))}
      </div>
      <div class="scroll" style="padding:0 16px 24px">
        <button class="btn btn-block" style="margin-bottom:8px" onClick={() => setCreating(true)}>
          + Ny övning{query.trim() ? `: "${query.trim()}"` : ''}
        </button>
        {groups.map(([label, list]) => (
          <div key={label}>
            {label && <div class="section-title">{label}</div>}
            <div class="list">
              {list.map((e) => (
                <button key={e.id} class="list-item" onClick={() => onPick(e)}>
                  <ExerciseThumb id={e.id} />
                  <div class="main">
                    <div class="title">{e.name}</div>
                    {(e.kind !== 'vikt' || e.custom) && (
                      <div class="sub">
                        {[e.kind === 'kroppsvikt' ? 'Kroppsvikt' : e.kind === 'stretch' ? 'Stretch' : null, e.custom ? 'Egen' : null]
                          .filter(Boolean)
                          .join(' · ')}
                      </div>
                    )}
                  </div>
                  {chosen.includes(e.id) && <span style="color:var(--good);font-weight:800">✓</span>}
                </button>
              ))}
            </div>
          </div>
        ))}
        {all && visible.length === 0 && <div class="empty">Ingen övning matchar. Skapa en ny ovan.</div>}
      </div>
    </Sheet>
  );
}

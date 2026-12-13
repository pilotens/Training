import { ExerciseThumb } from '../components/ExerciseGuide';
import { useMemo, useState } from 'preact/hooks';
import { getExercises } from '../db/db';
import { TopBar } from '../components/TopBar';
import { formatDuration } from '../lib/format';
import { useLive } from '../lib/hooks';
import { navigate } from '../lib/router';
import { bySearch, matches } from '../lib/search';
import { CATEGORIES, type Category, type Exercise } from '../types';

export function ExercisesScreen() {
  const all = useLive(getExercises);
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState<Category | null>(null);

  const filtered = useMemo(
    () =>
      (all ?? [])
        .filter((e) => (cat === null || e.category === cat) && matches(e.name, query))
        .sort(bySearch(query)),
    [all, query, cat],
  );
  const active = filtered.filter((e) => !e.archived);
  const hidden = filtered.filter((e) => e.archived);

  const row = (e: Exercise) => (
    <a key={e.id} class="list-item" href={`#/mer/ovningar/${e.id}`}>
      <ExerciseThumb id={e.id} />
      <div class="main">
        <div class="title">{e.name}</div>
        <div class="sub">
          {[
            e.category,
            e.kind === 'kroppsvikt' ? 'Kroppsvikt' : e.kind === 'stretch' ? 'Stretch' : null,
            e.kind !== 'stretch' ? `vila ${formatDuration(e.restSec)}` : null,
            e.custom ? 'Egen' : null,
          ]
            .filter(Boolean)
            .join(' · ')}
        </div>
      </div>
      <span class="chev">›</span>
    </a>
  );

  return (
    <>
      <TopBar title="Övningar" back="/mer">
        <button class="action" onClick={() => navigate('/mer/ovningar/ny')}>
          + Ny
        </button>
      </TopBar>
      <div class="search">
        <input
          class="input"
          type="search"
          placeholder={`Sök bland ${all?.length ?? ''} övningar`}
          value={query}
          onInput={(e) => setQuery(e.currentTarget.value)}
          autocomplete="off"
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
      <div class="content" style="padding-top:4px">
        <div class="list">{active.map(row)}</div>
        {all && active.length === 0 && <div class="empty">Ingen övning matchar.</div>}
        {hidden.length > 0 && (
          <>
            <div class="section-title">Dolda</div>
            <div class="list">{hidden.map(row)}</div>
          </>
        )}
      </div>
    </>
  );
}

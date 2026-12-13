import { useEffect, useState } from 'preact/hooks';
import { deleteTemplate, getExercises, getTemplate, putTemplate } from '../db/db';
import { ExercisePicker } from '../components/ExercisePicker';
import { TopBar } from '../components/TopBar';
import { useLive } from '../lib/hooks';
import { newId } from '../lib/id';
import { navigate } from '../lib/router';
import type { Template, TemplateItem } from '../types';

export function TemplateEditScreen({ id }: { id: string }) {
  const isNew = id === 'ny';
  const exercises = useLive(getExercises);
  const [tpl, setTpl] = useState<Template | null>(null);
  const [dirty, setDirty] = useState(false);
  const [picking, setPicking] = useState(false);

  useEffect(() => {
    if (isNew) {
      setTpl({ id: newId(), name: '', items: [] });
    } else {
      void getTemplate(id).then((t) => (t ? setTpl(t) : navigate('/', true)));
    }
  }, [id]);

  if (!tpl || !exercises) return <TopBar title={isNew ? 'Ny mall' : 'Redigera mall'} back="/" />;

  const byId = new Map(exercises.map((e) => [e.id, e]));
  const update = (patch: Partial<Template>) => {
    setTpl({ ...tpl, ...patch });
    setDirty(true);
  };
  const updateItem = (i: number, patch: Partial<TemplateItem>) =>
    update({ items: tpl.items.map((it, k) => (k === i ? { ...it, ...patch } : it)) });
  const move = (i: number, dir: -1 | 1) => {
    const items = [...tpl.items];
    [items[i], items[i + dir]] = [items[i + dir], items[i]];
    update({ items });
  };

  const save = async () => {
    const name = tpl.name.trim();
    if (!name) {
      alert('Ge mallen ett namn, t.ex. "Pass A".');
      return;
    }
    await putTemplate({ ...tpl, name });
    navigate('/');
  };

  const leave = () => {
    if (dirty && !confirm('Du har osparade ändringar. Lämna utan att spara?')) return;
    navigate('/');
  };

  const remove = async () => {
    if (!confirm(`Radera mallen "${tpl.name}"? Passen du redan har kört finns kvar i historiken.`)) return;
    await deleteTemplate(tpl.id);
    navigate('/');
  };

  return (
    <>
      <header class="topbar">
        <button class="back" aria-label="Tillbaka" onClick={leave}>
          ‹
        </button>
        <h1>{isNew ? 'Ny mall' : 'Redigera mall'}</h1>
        <button class="action" onClick={() => void save()}>
          Spara
        </button>
      </header>
      <div class="content">
        <label class="field">
          <span>Namn</span>
          <input
            class="input"
            value={tpl.name}
            placeholder="t.ex. Pass A"
            onInput={(e) => update({ name: e.currentTarget.value })}
          />
        </label>

        <div class="section-title">Övningar</div>
        {tpl.items.length > 0 && (
          <div class="list" style="margin-bottom:10px">
            {tpl.items.map((it, i) => (
              <div class="tpl-item" key={`${it.exerciseId}-${i}`}>
                <div class="head">
                  <span class="name">{byId.get(it.exerciseId)?.name ?? 'Okänd övning'}</span>
                  <button class="icon-btn" aria-label="Flytta upp" disabled={i === 0} onClick={() => move(i, -1)}>
                    ↑
                  </button>
                  <button
                    class="icon-btn"
                    aria-label="Flytta ned"
                    disabled={i === tpl.items.length - 1}
                    onClick={() => move(i, 1)}
                  >
                    ↓
                  </button>
                  <button
                    class="icon-btn"
                    aria-label="Ta bort"
                    onClick={() => update({ items: tpl.items.filter((_, k) => k !== i) })}
                  >
                    ✕
                  </button>
                </div>
                <div class="controls">
                  <div class="stepper">
                    <button onClick={() => updateItem(i, { sets: Math.max(1, it.sets - 1) })}>−</button>
                    <span class="val">{it.sets}</span>
                    <button onClick={() => updateItem(i, { sets: Math.min(20, it.sets + 1) })}>+</button>
                    <span class="muted small">set</span>
                  </div>
                  {byId.get(it.exerciseId)?.kind === 'stretch' ? (
                    <div class="stepper">
                      <button onClick={() => updateItem(i, { reps: Math.max(5, it.reps - 5) })}>−</button>
                      <span class="val">{it.reps}</span>
                      <button onClick={() => updateItem(i, { reps: Math.min(300, it.reps + 5) })}>+</button>
                      <span class="muted small">sek</span>
                    </div>
                  ) : (
                    <div class="stepper">
                      <button onClick={() => updateItem(i, { reps: Math.max(1, it.reps - 1) })}>−</button>
                      <span class="val">{it.reps}</span>
                      <button onClick={() => updateItem(i, { reps: Math.min(100, it.reps + 1) })}>+</button>
                      <span class="muted small">reps</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
        <button class="btn btn-block" onClick={() => setPicking(true)}>
          + Lägg till övning
        </button>

        <button class="btn btn-primary btn-block btn-big" style="margin-top:24px" onClick={() => void save()}>
          Spara mallen
        </button>
        {!isNew && (
          <button class="btn btn-danger btn-block" style="margin-top:12px" onClick={() => void remove()}>
            Radera mallen
          </button>
        )}
      </div>

      {picking && (
        <ExercisePicker
          chosen={tpl.items.map((i) => i.exerciseId)}
          onClose={() => setPicking(false)}
          onPick={(e) => {
            const item =
              e.kind === 'stretch'
                ? { exerciseId: e.id, sets: 2, reps: 30 }
                : { exerciseId: e.id, sets: 3, reps: e.kind === 'kroppsvikt' ? 10 : 8 };
            update({ items: [...tpl.items, item] });
            setPicking(false);
          }}
        />
      )}
    </>
  );
}

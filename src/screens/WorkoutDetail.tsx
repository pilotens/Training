import { useState } from 'preact/hooks';
import { deleteWorkout, getExercises, getWorkout, putWorkout } from '../db/db';
import { SetEditSheet } from '../components/SetEditSheet';
import { TopBar } from '../components/TopBar';
import { estimate1RM } from '../lib/calc';
import { formatDateLong, formatNumber1, formatSetLong, formatTime } from '../lib/format';
import { useLive } from '../lib/hooks';
import { navigate } from '../lib/router';
import { summarize } from '../lib/workout';
import type { Workout } from '../types';

export function WorkoutDetailScreen({ id }: { id: string }) {
  const data = useLive(async () => {
    const [w, exercises] = await Promise.all([getWorkout(id), getExercises()]);
    return { w, byId: new Map(exercises.map((e) => [e.id, e])) };
  }, [id]);
  const [editing, setEditing] = useState<{ ex: number; set: number } | null>(null);

  if (!data) return <TopBar title="Pass" back="/historik" />;
  const { w, byId } = data;
  if (!w) {
    return (
      <>
        <TopBar title="Pass" back="/historik" />
        <div class="empty">Passet finns inte längre.</div>
      </>
    );
  }

  const s = summarize(w);
  const save = (next: Workout) => putWorkout(next);

  const remove = async () => {
    if (!confirm(`Radera "${w.name}" från ${formatDateLong(w.startedAt)}?`)) return;
    await deleteWorkout(w.id);
    navigate('/historik', true);
  };

  const editSheet = (() => {
    if (!editing) return null;
    const e = w.exercises[editing.ex];
    const set = e?.sets[editing.set];
    if (!set) return null;
    const info = byId.get(e.exerciseId);
    return (
      <SetEditSheet
        title={`${info?.name ?? ''} · set ${editing.set + 1}`}
        kind={info?.kind ?? 'vikt'}
        weight={set.weight}
        reps={set.reps}
        onClose={() => setEditing(null)}
        onSave={async (weight, reps) => {
          await save({
            ...w,
            exercises: w.exercises.map((x, i) =>
              i === editing.ex
                ? { ...x, sets: x.sets.map((y, k) => (k === editing.set ? { ...y, weight, reps } : y)) }
                : x,
            ),
          });
          setEditing(null);
        }}
        onDelete={async () => {
          const exercises = w.exercises
            .map((x, i) => (i === editing.ex ? { ...x, sets: x.sets.filter((_, k) => k !== editing.set) } : x))
            .filter((x) => x.sets.length > 0);
          if (exercises.length === 0) {
            setEditing(null);
            await remove();
            return;
          }
          await save({ ...w, exercises });
          setEditing(null);
        }}
      />
    );
  })();

  return (
    <>
      <TopBar title={w.name} back="/historik" />
      <div class="content">
        <p class="muted" style="margin:0 4px 12px">
          {formatDateLong(w.startedAt)}, {formatTime(w.startedAt)}
        </p>
        <div class="stats">
          <div class="stat">
            <div class="k">Tid</div>
            <div class="v">{s.minutes !== null ? `${s.minutes} min` : 'pågår'}</div>
          </div>
          <div class="stat">
            <div class="k">Övningar</div>
            <div class="v">{s.exercises}</div>
          </div>
          <div class="stat">
            <div class="k">Set</div>
            <div class="v">{s.sets}</div>
          </div>
        </div>

        {w.exercises.map((e, exIdx) => {
          const info = byId.get(e.exerciseId);
          const kind = info?.kind ?? 'vikt';
          return (
            <div class="list detail-ex" key={exIdx}>
              {kind === 'stretch' ? (
                <div class="name">{info?.name ?? 'Okänd övning'}</div>
              ) : (
                <a class="name" href={`#/utveckling/${e.exerciseId}`} style="display:block;color:inherit;text-decoration:none">
                  {info?.name ?? 'Okänd övning'} <span class="muted small">›</span>
                </a>
              )}
              {e.sets.map((set, k) => {
                const e1 = kind === 'vikt' ? estimate1RM(set.weight, set.reps) : null;
                return (
                  <button key={k} class="detail-set" onClick={() => setEditing({ ex: exIdx, set: k })}>
                    <span class="no">{k + 1}</span>
                    <span>{formatSetLong(set.weight, set.reps, kind)}</span>
                    {e1 !== null && <span class="e1rm">1RM ≈ {formatNumber1(e1)}</span>}
                  </button>
                );
              })}
            </div>
          );
        })}
        <p class="small muted" style="margin:4px 4px 20px">Tryck på ett set för att rätta det.</p>
        <button class="btn btn-danger btn-block" onClick={() => void remove()}>
          Radera passet
        </button>
      </div>
      {editSheet}
    </>
  );
}

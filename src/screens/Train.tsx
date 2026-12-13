import { getExercises, getOngoingWorkout, getTemplates, getWorkouts, putWorkout } from '../db/db';
import { TopBar } from '../components/TopBar';
import { formatDay, formatTime } from '../lib/format';
import { useLive } from '../lib/hooks';
import { newId } from '../lib/id';
import { navigate } from '../lib/router';
import { buildWorkoutFromTemplate } from '../lib/workout';
import type { Template, Workout } from '../types';

export function TrainScreen() {
  const data = useLive(async () => {
    const [ongoing, templates, exercises, workouts] = await Promise.all([
      getOngoingWorkout(),
      getTemplates(),
      getExercises(),
      getWorkouts(),
    ]);
    return { ongoing, templates, byId: new Map(exercises.map((e) => [e.id, e])), workouts };
  });

  if (!data) return <TopBar title="Träna" />;
  const { ongoing, templates, byId, workouts } = data;

  const lastDone = (t: Template) => {
    for (let i = workouts.length - 1; i >= 0; i--) {
      if (workouts[i].templateId === t.id && workouts[i].finishedAt !== null) return workouts[i].startedAt;
    }
    return null;
  };

  const start = async (make: () => Workout) => {
    if (ongoing) {
      if (confirm(`"${ongoing.name}" pågår redan. Vill du fortsätta det i stället?`)) navigate(`/pass/${ongoing.id}`);
      return;
    }
    const w = make();
    await putWorkout(w);
    navigate(`/pass/${w.id}`);
  };

  const startTemplate = (t: Template) => start(() => buildWorkoutFromTemplate(t, workouts, Date.now(), newId()));

  const startEmpty = () =>
    start(() => ({
      id: newId(),
      templateId: null,
      name: 'Fritt pass',
      startedAt: Date.now(),
      finishedAt: null,
      exercises: [],
    }));

  return (
    <>
      <TopBar title="Träna" />
      <div class="content">
        {ongoing && (
          <a class="ongoing" href={`#/pass/${ongoing.id}`} style="margin-bottom:8px">
            <div class="label">Pågår sedan {formatTime(ongoing.startedAt)}</div>
            <div class="name">{ongoing.name} – fortsätt ›</div>
          </a>
        )}

        <div class="section-title">Starta pass</div>
        <div class="stack">
          {templates.map((t) => {
            const last = lastDone(t);
            const strength = t.items.filter((i) => byId.get(i.exerciseId)?.kind !== 'stretch');
            const hasStretch = strength.length < t.items.length;
            const exNames = [...strength.map((i) => byId.get(i.exerciseId)?.name ?? '?'), hasStretch ? 'stretch' : null]
              .filter(Boolean)
              .join(', ');
            return (
              <div key={t.id} style="display:flex;align-items:center;gap:6px">
                <button class="template-btn" onClick={() => void startTemplate(t)}>
                  <div class="main">
                    <div class="title">{t.name}</div>
                    <div class="sub">{exNames || 'Inga övningar än'}</div>
                    <div class="sub">{last ? `Senast ${formatDay(last)}` : 'Inte kört än'}</div>
                  </div>
                  <span class="go">▶</span>
                </button>
                <button class="edit-link" aria-label={`Redigera ${t.name}`} onClick={() => navigate(`/mall/${t.id}`)}>
                  ✎
                </button>
              </div>
            );
          })}
          {templates.length === 0 && (
            <div class="card muted">Du har inga passmallar än. Skapa en med de övningar du brukar köra.</div>
          )}
          <div class="row-buttons">
            <button class="btn" onClick={() => navigate('/mall/ny')}>
              + Ny mall
            </button>
            <button class="btn" onClick={() => void startEmpty()}>
              Tomt pass
            </button>
          </div>
        </div>

        <div class="section-title">Löpning</div>
        <button class="btn btn-block btn-big" onClick={() => navigate('/lopning/ny')}>
          Logga löpning
        </button>
      </div>
    </>
  );
}

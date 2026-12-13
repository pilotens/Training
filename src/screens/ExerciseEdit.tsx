import { deleteExercise, getExercises, getTemplates, getWorkouts, putExercise } from '../db/db';
import { ExerciseForm } from '../components/ExerciseForm';
import { TopBar } from '../components/TopBar';
import { useLive } from '../lib/hooks';
import { newId } from '../lib/id';
import { navigate } from '../lib/router';

export function ExerciseEditScreen({ id }: { id: string }) {
  const isNew = id === 'ny';
  const data = useLive(async () => {
    const [exercises, workouts, templates] = await Promise.all([getExercises(), getWorkouts(), getTemplates()]);
    const used =
      workouts.some((w) => w.exercises.some((e) => e.exerciseId === id)) ||
      templates.some((t) => t.items.some((i) => i.exerciseId === id));
    return { exercises, used };
  }, [id]);

  if (!data) return <TopBar title={isNew ? 'Ny övning' : 'Övning'} back="/mer/ovningar" />;
  const ex = data.exercises.find((e) => e.id === id);
  if (!isNew && !ex) {
    return (
      <>
        <TopBar title="Övning" back="/mer/ovningar" />
        <div class="empty">Övningen finns inte längre.</div>
      </>
    );
  }

  return (
    <>
      <TopBar title={isNew ? 'Ny övning' : (ex?.name ?? '')} back={isNew ? '/mer/ovningar' : `/mer/ovningar/${id}`} />
      <div class="content">
        <ExerciseForm
          key={id}
          initial={ex ?? { name: '', category: 'Ben', kind: 'vikt', restSec: 90 }}
          submitLabel="Spara"
          existing={data.exercises}
          editingId={ex?.id}
          onSubmit={async (d) => {
            await putExercise(ex ? { ...ex, ...d } : { id: newId(), ...d, custom: true, archived: false });
            navigate('/mer/ovningar');
          }}
        />

        {ex && (
          <div class="stack" style="margin-top:24px">
            <button
              class="btn btn-block"
              onClick={async () => {
                await putExercise({ ...ex, archived: !ex.archived });
                navigate('/mer/ovningar');
              }}
            >
              {ex.archived ? 'Visa övningen igen' : 'Dölj övningen'}
            </button>
            <p class="small muted" style="margin:0 4px">
              {ex.archived
                ? 'Dolda övningar syns inte när du väljer övning, men historiken finns kvar.'
                : 'Dölj övningar du aldrig kör. Historiken finns kvar.'}
            </p>
            {ex.custom && !data.used && (
              <button
                class="btn btn-danger btn-block"
                onClick={async () => {
                  if (!confirm(`Radera "${ex.name}"?`)) return;
                  await deleteExercise(ex.id);
                  navigate('/mer/ovningar');
                }}
              >
                Radera övningen
              </button>
            )}
          </div>
        )}
      </div>
    </>
  );
}

import { getExercises } from '../db/db';
import { ExerciseGuide } from '../components/ExerciseGuide';
import { TopBar } from '../components/TopBar';
import { useLive } from '../lib/hooks';
import { navigate } from '../lib/router';

export function ExerciseInfoScreen({ id }: { id: string }) {
  const all = useLive(getExercises);
  const ex = all?.find((e) => e.id === id);
  if (!all) return <TopBar title="Övning" back="/mer/ovningar" />;
  if (!ex) {
    return (
      <>
        <TopBar title="Övning" back="/mer/ovningar" />
        <div class="empty">Övningen finns inte längre.</div>
      </>
    );
  }
  return (
    <>
      <TopBar title={ex.name} back="/mer/ovningar">
        <button class="action" onClick={() => navigate(`/mer/ovningar/${id}/redigera`)}>
          Ändra
        </button>
      </TopBar>
      <div class="content">
        <ExerciseGuide exercise={ex} />
        {ex.kind !== 'stretch' && (
          <a class="btn btn-block" style="margin-top:12px" href={`#/utveckling/${id}`}>
            Visa utveckling
          </a>
        )}
      </div>
    </>
  );
}

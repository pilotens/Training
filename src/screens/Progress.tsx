import { getExercises, getRuns, getWorkouts } from '../db/db';
import { TopBar } from '../components/TopBar';
import { exerciseHistory, personalBests, runBests } from '../lib/calc';
import { formatDay, formatNumber, formatNumber1, formatPace } from '../lib/format';
import { useLive } from '../lib/hooks';

export function ProgressScreen() {
  const data = useLive(async () => {
    const [workouts, exercises, runs] = await Promise.all([getWorkouts(), getExercises(), getRuns()]);
    const rows = exercises
      .filter((e) => e.kind !== 'stretch')
      .map((e) => {
        const points = exerciseHistory(workouts, e.id);
        if (points.length === 0) return null;
        return { e, points, pb: personalBests(points), last: points[points.length - 1].date };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null)
      .sort((a, b) => b.last - a.last);
    return { rows, runs, runPb: runBests(runs) };
  });

  return (
    <>
      <TopBar title="Utveckling" />
      <div class="content">
        {data && data.rows.length === 0 && data.runs.length === 0 && (
          <div class="empty">Här ser du grafer och personbästa för varje övning när du har loggat några pass.</div>
        )}

        {data && data.runs.length > 0 && (
          <>
            <div class="section-title">Löpning</div>
            <div class="list">
              <a class="list-item" href="#/utveckling/lopning">
                <div class="main">
                  <div class="title">Löpning</div>
                  <div class="sub">
                    {[
                      data.runPb.fastest ? `Snabbast ${formatPace(data.runPb.fastest.pace)} /km` : null,
                      data.runPb.longest ? `längst ${formatNumber(data.runPb.longest.distanceKm)} km` : null,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </div>
                </div>
                <span class="chev">›</span>
              </a>
            </div>
          </>
        )}

        {data && data.rows.length > 0 && (
          <>
            <div class="section-title">Övningar · senast körda först</div>
            <div class="list">
              {data.rows.map(({ e, pb, points, last }) => (
                <a key={e.id} class="list-item" href={`#/utveckling/${e.id}`}>
                  <div class="main">
                    <div class="title">{e.name}</div>
                    <div class="sub">
                      {e.kind === 'vikt'
                        ? [
                            pb.best1RM ? `1RM ${formatNumber1(pb.best1RM.value)} kg` : null,
                            pb.heaviest ? `tyngst ${formatNumber(pb.heaviest.weight)} kg` : null,
                          ]
                            .filter(Boolean)
                            .join(' · ')
                        : pb.mostReps
                          ? `Flest reps ${pb.mostReps.reps}`
                          : ''}
                    </div>
                    <div class="sub">
                      {points.length} pass · senast {formatDay(last)}
                    </div>
                  </div>
                  <span class="chev">›</span>
                </a>
              ))}
            </div>
          </>
        )}
      </div>
    </>
  );
}

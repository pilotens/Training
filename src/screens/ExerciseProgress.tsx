import { getExercises, getWorkouts } from '../db/db';
import { Chart, SERIES_COLORS } from '../components/Chart';
import { TopBar } from '../components/TopBar';
import { exerciseHistory, MAX_REPS_FOR_1RM, personalBests, recordFlags } from '../lib/calc';
import { formatDateShort, formatNumber, formatNumber1, formatSet } from '../lib/format';
import { useLive } from '../lib/hooks';

export function ExerciseProgressScreen({ id }: { id: string }) {
  const data = useLive(async () => {
    const [workouts, exercises] = await Promise.all([getWorkouts(), getExercises()]);
    const ex = exercises.find((e) => e.id === id);
    const points = exerciseHistory(workouts, id);
    return { ex, points, pb: personalBests(points) };
  }, [id]);

  if (!data) return <TopBar title="Utveckling" back="/utveckling" />;
  const { ex, points, pb } = data;
  const kind = ex?.kind ?? 'vikt';
  const xs = points.map((p) => p.date);

  return (
    <>
      <TopBar title={ex?.name ?? 'Övning'} back="/utveckling" />
      <div class="content">
        {points.length === 0 ? (
          <div class="empty">Du har inte loggat den här övningen än.</div>
        ) : kind === 'vikt' ? (
          <>
            <div class="pb-cards">
              <div class="pb-card">
                <div class="k">
                  <span class="star">★</span> Tyngsta set
                </div>
                <div class="v">
                  {pb.heaviest ? formatNumber(pb.heaviest.weight) : '–'}
                  <small>kg{pb.heaviest ? ` × ${pb.heaviest.reps}` : ''}</small>
                </div>
                <div class="d">{pb.heaviest ? formatDateShort(pb.heaviest.date) : ''}</div>
              </div>
              <div class="pb-card">
                <div class="k">
                  <span class="star">★</span> Bästa 1RM
                </div>
                <div class="v">
                  {pb.best1RM ? formatNumber1(pb.best1RM.value) : '–'}
                  <small>kg</small>
                </div>
                <div class="d">
                  {pb.best1RM
                    ? `${formatNumber(pb.best1RM.weight)} × ${pb.best1RM.reps} · ${formatDateShort(pb.best1RM.date)}`
                    : `Bara set med 1–${MAX_REPS_FOR_1RM} reps räknas`}
                </div>
              </div>
            </div>
            <div class="chart-card">
              <Chart
                xs={xs}
                formatY={(v) => formatNumber(v)}
                series={[
                  {
                    name: 'Tyngsta vikt',
                    color: SERIES_COLORS[0],
                    values: points.map((p) => p.topWeight),
                    records: recordFlags(points.map((p) => p.topWeight)),
                  },
                  {
                    name: 'Uppskattat 1RM',
                    color: SERIES_COLORS[1],
                    values: points.map((p) => p.e1rm),
                    records: recordFlags(points.map((p) => p.e1rm)),
                  },
                ]}
                readout={(i) => {
                  const p = points[i];
                  return (
                    <>
                      <div class="date">{formatDateShort(p.date)}</div>
                      <div class="vals">
                        Tyngsta {formatNumber(p.topWeight)} kg × {p.topWeightReps}
                        {p.e1rm !== null && ` · 1RM ≈ ${formatNumber1(p.e1rm)} kg`}
                      </div>
                    </>
                  );
                }}
              />
            </div>
          </>
        ) : (
          <>
            <div class="pb-cards">
              <div class="pb-card">
                <div class="k">
                  <span class="star">★</span> Flest reps
                </div>
                <div class="v">{pb.mostReps?.reps ?? '–'}</div>
                <div class="d">
                  {pb.mostReps
                    ? `${pb.mostReps.weight > 0 ? `+${formatNumber(pb.mostReps.weight)} kg · ` : ''}${formatDateShort(pb.mostReps.date)}`
                    : ''}
                </div>
              </div>
              <div class="pb-card">
                <div class="k">
                  <span class="star">★</span> Tyngsta extravikt
                </div>
                <div class="v">
                  {pb.heaviest ? `+${formatNumber(pb.heaviest.weight)}` : '–'}
                  <small>{pb.heaviest ? `kg × ${pb.heaviest.reps}` : ''}</small>
                </div>
                <div class="d">{pb.heaviest ? formatDateShort(pb.heaviest.date) : 'Ingen extravikt än'}</div>
              </div>
            </div>
            <div class="chart-card">
              <h3>Flest reps i ett set</h3>
              <Chart
                xs={xs}
                formatY={(v) => formatNumber(v)}
                ySteps={[1, 2, 5, 10, 20, 50]}
                series={[
                  {
                    name: 'Flest reps',
                    color: SERIES_COLORS[0],
                    values: points.map((p) => p.maxReps),
                    records: recordFlags(points.map((p) => p.maxReps)),
                  },
                ]}
                readout={(i) => {
                  const p = points[i];
                  return (
                    <>
                      <div class="date">{formatDateShort(p.date)}</div>
                      <div class="vals">{formatSet(p.maxRepsWeight, p.maxReps, 'kroppsvikt')}</div>
                    </>
                  );
                }}
              />
            </div>
          </>
        )}

        {points.length > 0 && (
          <>
            <div class="section-title">Alla pass</div>
            <div class="list">
              {[...points].reverse().map((p) => (
                <a key={p.workoutId} class="list-item" href={`#/historik/pass/${p.workoutId}`}>
                  <div class="main">
                    <div class="title">{formatDateShort(p.date)}</div>
                    <div class="sub">
                      {kind === 'vikt'
                        ? `Tyngsta ${formatNumber(p.topWeight)} kg × ${p.topWeightReps}${p.e1rm !== null ? ` · 1RM ≈ ${formatNumber1(p.e1rm)} kg` : ''}`
                        : `Flest reps ${formatSet(p.maxRepsWeight, p.maxReps, 'kroppsvikt')}`}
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

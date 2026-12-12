import { getRuns } from '../db/db';
import { Chart, SERIES_COLORS } from '../components/Chart';
import { TopBar } from '../components/TopBar';
import { paceSecPerKm, recordFlags, runBests } from '../lib/calc';
import { formatDateShort, formatDuration, formatNumber, formatPace } from '../lib/format';
import { useLive } from '../lib/hooks';

export function RunProgressScreen() {
  const runs = useLive(getRuns);
  if (!runs) return <TopBar title="Löpning" back="/utveckling" />;

  const pb = runBests(runs);
  const xs = runs.map((r) => r.date);
  const paces = runs.map((r) => paceSecPerKm(r.distanceKm, r.durationSec));
  const dists = runs.map((r) => r.distanceKm);
  const readout = (i: number) => {
    const r = runs[i];
    const p = paces[i];
    return (
      <>
        <div class="date">{formatDateShort(r.date)}</div>
        <div class="vals">
          {formatNumber(r.distanceKm)} km · {formatDuration(r.durationSec)}
          {p !== null && ` · ${formatPace(p)} /km`}
        </div>
      </>
    );
  };

  return (
    <>
      <TopBar title="Löpning" back="/utveckling" />
      <div class="content">
        {runs.length === 0 ? (
          <div class="empty">Inga löprundor än.</div>
        ) : (
          <>
            <div class="pb-cards">
              <div class="pb-card">
                <div class="k">
                  <span class="star">★</span> Snabbaste tempo
                </div>
                <div class="v">
                  {pb.fastest ? formatPace(pb.fastest.pace) : '–'}
                  <small>/km</small>
                </div>
                <div class="d">
                  {pb.fastest ? `${formatNumber(pb.fastest.run.distanceKm)} km · ${formatDateShort(pb.fastest.run.date)}` : ''}
                </div>
              </div>
              <div class="pb-card">
                <div class="k">
                  <span class="star">★</span> Längsta runda
                </div>
                <div class="v">
                  {pb.longest ? formatNumber(pb.longest.distanceKm) : '–'}
                  <small>km</small>
                </div>
                <div class="d">{pb.longest ? formatDateShort(pb.longest.date) : ''}</div>
              </div>
            </div>

            <div class="chart-card">
              <h3>Tempo (min/km) · snabbare är högre upp</h3>
              <Chart
                xs={xs}
                invert
                formatY={(v) => formatPace(v)}
                ySteps={[5, 10, 15, 30, 60, 120, 300]}
                series={[{ name: 'Tempo', color: SERIES_COLORS[0], values: paces, records: recordFlags(paces, 'lower') }]}
                readout={readout}
              />
            </div>
            <div class="chart-card">
              <h3>Distans (km)</h3>
              <Chart
                xs={xs}
                formatY={(v) => formatNumber(v)}
                series={[{ name: 'Distans', color: SERIES_COLORS[0], values: dists, records: recordFlags(dists) }]}
                readout={readout}
              />
            </div>

            <div class="section-title">Alla rundor</div>
            <div class="list">
              {[...runs].reverse().map((r) => {
                const p = paceSecPerKm(r.distanceKm, r.durationSec);
                return (
                  <a key={r.id} class="list-item" href={`#/lopning/${r.id}`}>
                    <div class="main">
                      <div class="title">{formatDateShort(r.date)}</div>
                      <div class="sub">
                        {formatNumber(r.distanceKm)} km · {formatDuration(r.durationSec)}
                        {p !== null && ` · ${formatPace(p)} /km`}
                      </div>
                    </div>
                    <span class="chev">›</span>
                  </a>
                );
              })}
            </div>
          </>
        )}
      </div>
    </>
  );
}

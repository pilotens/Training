import { getRuns, getWorkouts } from '../db/db';
import { TopBar } from '../components/TopBar';
import { paceSecPerKm } from '../lib/calc';
import { formatDay, formatDuration, formatMonth, formatNumber, formatPace } from '../lib/format';
import { useLive } from '../lib/hooks';
import { summarize } from '../lib/workout';

interface Item {
  key: string;
  date: number;
  href: string;
  title: string;
  sub: string;
  run: boolean;
}

export function HistoryScreen() {
  const items = useLive(async () => {
    const [workouts, runs] = await Promise.all([getWorkouts(), getRuns()]);
    const list: Item[] = [];
    for (const w of workouts) {
      if (w.finishedAt === null) continue;
      const s = summarize(w);
      list.push({
        key: `w-${w.id}`,
        date: w.startedAt,
        href: `#/historik/pass/${w.id}`,
        title: w.name,
        sub: [
          formatDay(w.startedAt),
          `${s.exercises} ${s.exercises === 1 ? 'övning' : 'övningar'}`,
          `${s.sets} set`,
          s.minutes !== null ? `${s.minutes} min` : null,
        ]
          .filter(Boolean)
          .join(' · '),
        run: false,
      });
    }
    for (const r of runs) {
      const pace = paceSecPerKm(r.distanceKm, r.durationSec);
      list.push({
        key: `r-${r.id}`,
        date: r.date,
        href: `#/lopning/${r.id}`,
        title: 'Löpning',
        sub: [
          formatDay(r.date),
          `${formatNumber(r.distanceKm)} km`,
          formatDuration(r.durationSec),
          pace !== null ? `${formatPace(pace)} /km` : null,
        ]
          .filter(Boolean)
          .join(' · '),
        run: true,
      });
    }
    return list.sort((a, b) => b.date - a.date);
  });

  const groups: [string, Item[]][] = [];
  for (const it of items ?? []) {
    const m = formatMonth(it.date);
    const g = groups[groups.length - 1];
    if (g && g[0] === m) g[1].push(it);
    else groups.push([m, [it]]);
  }

  return (
    <>
      <TopBar title="Historik" />
      <div class="content">
        {items && items.length === 0 && (
          <div class="empty">Inga pass än. När du avslutar ett pass eller loggar en löprunda hamnar det här.</div>
        )}
        {groups.map(([month, list]) => (
          <div key={month}>
            <div class="section-title">
              {month} <span style="text-transform:none;font-weight:500">· {list.length}</span>
            </div>
            <div class="list">
              {list.map((it) => (
                <a key={it.key} class="list-item" href={it.href}>
                  <div class="main">
                    <div class="title">
                      {it.title} {it.run && <span class="badge">Löpning</span>}
                    </div>
                    <div class="sub">{it.sub}</div>
                  </div>
                  <span class="chev">›</span>
                </a>
              ))}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { deleteWorkout, getExercises, getSettings, getWorkout, getWorkouts, putWorkout } from '../db/db';
import { ExerciseGuide, ExerciseThumb } from '../components/ExerciseGuide';
import { ExercisePicker } from '../components/ExercisePicker';
import { RestBar } from '../components/Rest';
import { SetEditSheet } from '../components/SetEditSheet';
import { Sheet } from '../components/Sheet';
import { formatDay, formatDuration, formatNumber, formatSet, formatSetLong, parseNumber } from '../lib/format';
import { useLive, useTick } from '../lib/hooks';
import { startRest, stopRest } from '../lib/rest';
import { navigate } from '../lib/router';
import { unlockAudio } from '../lib/sound';
import {
  copyExercises,
  findPrevious,
  finishWorkout,
  firstOpenSet,
  lastFinished,
  newExerciseEntry,
  nextOpenSet,
  plannedSets,
  repWindow,
  setWeight,
  type SetRef,
} from '../lib/workout';
import type { Exercise, ExerciseKind, Workout, WorkoutExercise } from '../types';

type SheetState =
  | null
  | { type: 'menu'; ex: number }
  | { type: 'guide'; ex: number }
  | { type: 'set'; ex: number; set: number }
  | { type: 'add' }
  | { type: 'swap'; ex: number }
  | { type: 'finish' };

const round2 = (n: number) => Math.round(n * 100) / 100;
const weightText = (n: number) => (n > 0 ? formatNumber(n) : '');

export function WorkoutScreen({ id }: { id: string }) {
  const [w, setW] = useState<Workout | null>(null);
  const ref = useRef<Workout | null>(null);
  const saving = useRef<Promise<void>>(Promise.resolve());
  const [history, setHistory] = useState<Workout[]>([]);
  const exercises = useLive(getExercises);
  const settings = useLive(getSettings);
  const [active, setActive] = useState<SetRef | null>(null);
  const [repPage, setRepPage] = useState(0);
  const [wText, setWText] = useState('');
  const [sheet, setSheet] = useState<SheetState>(null);
  const loggerRef = useRef<HTMLDivElement>(null);
  const [loggerH, setLoggerH] = useState(280);
  const now = useTick(1000);

  // Ladda passet och historiken.
  useEffect(() => {
    let alive = true;
    void Promise.all([getWorkout(id), getWorkouts()]).then(([wk, all]) => {
      if (!alive) return;
      if (!wk) return navigate('/', true);
      if (wk.finishedAt !== null) return navigate(`/historik/pass/${wk.id}`, true);
      ref.current = wk;
      setW(wk);
      setHistory(all.filter((x) => x.id !== wk.id));
      setActive(firstOpenSet(wk));
    });
    return () => {
      alive = false;
    };
  }, [id]);

  // Gör plats under listan för panelen längst ned.
  useEffect(() => {
    const el = loggerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setLoggerH(el.offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  });

  const exById = useMemo(() => new Map((exercises ?? []).map((e) => [e.id, e])), [exercises]);
  const exKey = w?.exercises.map((e) => e.exerciseId).join('|') ?? '';
  const prevById = useMemo(() => {
    const m = new Map<string, WorkoutExercise | undefined>();
    if (!w) return m;
    for (const e of w.exercises) {
      if (!m.has(e.exerciseId)) m.set(e.exerciseId, findPrevious(history, e.exerciseId, w.templateId, w.startedAt, w.id));
    }
    return m;
  }, [history, exKey, w?.templateId]);

  // Aktuellt set: det du har valt, annars första som inte är loggat.
  const cur: SetRef | null = (() => {
    if (!w) return null;
    const s = active && w.exercises[active.ex]?.sets[active.set];
    return s && !s.done ? active : firstOpenSet(w);
  })();
  const curEx = cur && w ? w.exercises[cur.ex] : null;
  const curSet = cur && curEx ? curEx.sets[cur.set] : null;
  const curInfo: Exercise | undefined = curEx ? exById.get(curEx.exerciseId) : undefined;

  // Layout-effekter körs direkt efter omritningen, så rutan visar rätt vikt innan du hinner skriva.
  useLayoutEffect(() => setRepPage(0), [cur?.ex, cur?.set]);
  useLayoutEffect(() => setWText(curSet ? weightText(curSet.weight) : ''), [cur?.ex, cur?.set, curSet?.weight]);

  // Se till att aktuellt set syns ovanför panelen.
  useEffect(() => {
    const el = document.querySelector('.set-row.active');
    if (!el) return;
    const r = el.getBoundingClientRect();
    const bottomLimit = innerHeight - loggerH - 8;
    if (r.bottom > bottomLimit) scrollBy({ top: r.bottom - bottomLimit + 40, behavior: 'smooth' });
    else if (r.top < 70) scrollBy({ top: r.top - 90, behavior: 'smooth' });
  }, [cur?.ex, cur?.set]);

  if (!w || !exercises || !settings) {
    return (
      <header class="topbar">
        <h1>Pass</h1>
      </header>
    );
  }

  // --- Ändringar: sparas direkt, i tur och ordning. ---

  const commit = (next: Workout) => {
    ref.current = next;
    setW(next);
    saving.current = saving.current
      .then(() => putWorkout(next))
      .catch(() => alert('Kunde inte spara passet. Försök igen.'));
  };

  const updateExercise = (base: Workout, exIdx: number, fn: (e: WorkoutExercise) => WorkoutExercise): Workout => ({
    ...base,
    exercises: base.exercises.map((e, i) => (i === exIdx ? fn(e) : e)),
  });

  /** Sparar vikten i rutan om den har ändrats. */
  const applyTypedWeight = (): Workout => {
    const base = ref.current!;
    if (!cur) return base;
    const v = wText.trim() === '' ? 0 : parseNumber(wText);
    const set = base.exercises[cur.ex].sets[cur.set];
    if (!Number.isFinite(v) || v < 0 || round2(v) === set.weight) return base;
    const next = updateExercise(base, cur.ex, (e) => setWeight(e, cur.set, round2(v)));
    commit(next);
    return next;
  };

  const stepWeight = (dir: 1 | -1) => {
    if (!cur) return;
    const base = ref.current!;
    const typed = parseNumber(wText);
    const from = Number.isFinite(typed) ? typed : base.exercises[cur.ex].sets[cur.set].weight;
    const v = Math.max(0, round2(from + dir * settings.weightStep));
    commit(updateExercise(base, cur.ex, (e) => setWeight(e, cur.set, v)));
    setWText(weightText(v));
  };

  /** Ändrar hålltiden för en stretch (5 s åt gången), även för följande sidor. */
  const setHold = (delta: number) => {
    if (!cur) return;
    const base = ref.current!;
    const old = base.exercises[cur.ex].sets[cur.set].reps;
    const v = Math.max(5, Math.min(300, old + delta));
    commit(
      updateExercise(base, cur.ex, (e) => ({
        ...e,
        sets: e.sets.map((s, k) => (k === cur.set || (k > cur.set && !s.done && s.reps === old) ? { ...s, reps: v } : s)),
      })),
    );
  };

  /** Loggar aktuellt set med valt antal reps och startar vilan. */
  const log = (reps: number) => {
    if (!cur) return;
    unlockAudio();
    const base = applyTypedWeight();
    const next = updateExercise(base, cur.ex, (e) => ({
      ...e,
      sets: e.sets.map((s, k) => (k === cur.set ? { ...s, reps, done: true } : s)),
    }));
    commit(next);
    const following = nextOpenSet(next, cur);
    setActive(following);
    const info = exById.get(next.exercises[cur.ex].exerciseId);
    if (info?.kind === 'stretch') startRest(reps, info.name, 'hold');
    else if (following && (info?.restSec ?? 90) > 0) startRest(info?.restSec ?? 90, info?.name ?? '');
    else stopRest();
    (document.activeElement as HTMLElement | null)?.blur?.();
  };

  const addSet = (exIdx: number) => {
    const base = ref.current!;
    const e = base.exercises[exIdx];
    const last = e.sets[e.sets.length - 1];
    const prev = prevById.get(e.exerciseId);
    const fresh = last
      ? { weight: last.weight, reps: last.reps, done: false }
      : plannedSets(prev, 1, 10)[0];
    const next = updateExercise(base, exIdx, (x) => ({ ...x, sets: [...x.sets, fresh] }));
    commit(next);
    setActive({ ex: exIdx, set: e.sets.length });
  };

  const removeExercise = (exIdx: number) => {
    const base = ref.current!;
    const e = base.exercises[exIdx];
    const name = exById.get(e.exerciseId)?.name ?? 'övningen';
    if (e.sets.some((s) => s.done) && !confirm(`Ta bort ${name} och de set du har loggat?`)) return;
    const next = { ...base, exercises: base.exercises.filter((_, i) => i !== exIdx) };
    commit(next);
    setActive(firstOpenSet(next));
    setSheet(null);
  };

  const moveExercise = (exIdx: number, dir: -1 | 1) => {
    const base = ref.current!;
    const list = [...base.exercises];
    [list[exIdx], list[exIdx + dir]] = [list[exIdx + dir], list[exIdx]];
    const next = { ...base, exercises: list };
    commit(next);
    setActive(firstOpenSet(next));
    setSheet(null);
  };

  const addExercise = (ex: Exercise) => {
    const base = ref.current!;
    const entry = newExerciseEntry(ex.id, history, base.templateId, base.startedAt, ex.kind === 'stretch' ? 30 : 10);
    const next = { ...base, exercises: [...base.exercises, entry] };
    commit(next);
    setActive({ ex: next.exercises.length - 1, set: 0 });
    setSheet(null);
  };

  const swapExercise = (exIdx: number, ex: Exercise) => {
    const base = ref.current!;
    const old = base.exercises[exIdx];
    if (old.sets.some((s) => s.done)) {
      const name = exById.get(old.exerciseId)?.name ?? 'övningen';
      if (!confirm(`De set du har loggat för ${name} tas bort. Byta ändå?`)) return;
    }
    const prev = findPrevious(history, ex.id, base.templateId, base.startedAt, base.id);
    const reps = old.sets[0]?.reps ?? 10;
    const next = updateExercise(base, exIdx, () => ({
      exerciseId: ex.id,
      sets: plannedSets(prev, Math.max(1, old.sets.length), reps),
    }));
    commit(next);
    setActive({ ex: exIdx, set: 0 });
    setSheet(null);
  };

  const copyLast = () => {
    const src = lastFinished(history);
    if (!src) return;
    const next = { ...ref.current!, name: src.name, templateId: src.templateId, exercises: copyExercises(src) };
    commit(next);
    setActive(firstOpenSet(next));
  };

  const finish = async () => {
    const done = finishWorkout(ref.current!, Date.now());
    if (!done) {
      alert('Inget set är loggat. Logga minst ett set, eller släng passet.');
      return;
    }
    stopRest();
    await saving.current;
    await putWorkout(done);
    navigate(`/historik/pass/${done.id}`, true);
  };

  const discard = async () => {
    if (!confirm('Släng passet? Inget av det sparas.')) return;
    stopRest();
    await saving.current;
    await deleteWorkout(w.id);
    navigate('/', true);
  };

  // --- Visning ---

  const kindOf = (exerciseId: string): ExerciseKind => exById.get(exerciseId)?.kind ?? 'vikt';
  const last = lastFinished(history);
  const openSets = w.exercises.reduce((n, e) => n + e.sets.filter((s) => !s.done).length, 0);
  const doneSets = w.exercises.reduce((n, e) => n + e.sets.filter((s) => s.done).length, 0);

  const prevForCur = curEx ? prevById.get(curEx.exerciseId)?.sets[cur!.set] : undefined;
  const planned = curSet?.reps ?? 5;
  const reps = repWindow(planned, repPage);

  return (
    <>
      <header class="topbar">
        <button class="back" aria-label="Till startsidan" onClick={() => navigate('/')}>
          ‹
        </button>
        <h1>{w.name}</h1>
        <span class="muted" style="font-variant-numeric:tabular-nums">{formatDuration((now - w.startedAt) / 1000)}</span>
        <button class="action" onClick={() => setSheet({ type: 'finish' })}>
          Avsluta
        </button>
      </header>

      <div class="workout">
        {w.exercises.length === 0 && (
          <div class="card stack" style="margin-bottom:12px">
            <div class="muted">Passet är tomt. Lägg till övningar eller kopiera ett tidigare pass.</div>
            {last && (
              <button class="btn btn-primary btn-block" onClick={copyLast}>
                Kopiera förra passet ({last.name}, {formatDay(last.startedAt)})
              </button>
            )}
          </div>
        )}

        {w.exercises.map((e, exIdx) => {
          const info = exById.get(e.exerciseId);
          const kind = kindOf(e.exerciseId);
          const prev = prevById.get(e.exerciseId);
          return (
            <section class="ex-card" key={`${e.exerciseId}-${exIdx}`}>
              <div class="ex-head">
                <button class="name" onClick={() => setSheet({ type: 'guide', ex: exIdx })}>
                  <ExerciseThumb id={e.exerciseId} />
                  <span>{info?.name ?? 'Okänd övning'}</span>
                  <span class="info" aria-label="Så gör du">
                    i
                  </span>
                </button>
                <button class="icon-btn" aria-label="Ändra övning" onClick={() => setSheet({ type: 'menu', ex: exIdx })}>
                  ⋯
                </button>
              </div>
              {e.sets.map((s, k) => {
                const isActive = cur?.ex === exIdx && cur.set === k;
                const p = prev?.sets[k];
                return (
                  <button
                    key={k}
                    class={`set-row${s.done ? ' done' : ''}${isActive ? ' active' : ''}`}
                    onClick={() => (s.done ? setSheet({ type: 'set', ex: exIdx, set: k }) : setActive({ ex: exIdx, set: k }))}
                  >
                    <span class="no">{k + 1}</span>
                    <span class="val">{formatSetLong(s.weight, s.reps, kind)}</span>
                    <span class="mark">{s.done ? '✓' : isActive ? '●' : ''}</span>
                    <span class="prev">{p ? `förra ${formatSet(p.weight, p.reps, kind)}` : ''}</span>
                  </button>
                );
              })}
              <div class="ex-foot">
                <button onClick={() => addSet(exIdx)}>+ Lägg till set</button>
              </div>
            </section>
          );
        })}

        <button class="btn btn-block" onClick={() => setSheet({ type: 'add' })}>
          + Lägg till övning
        </button>
        <div style={{ height: `${loggerH + 16}px` }} />
      </div>

      <div class="logger" ref={loggerRef}>
        <RestBar />
        {cur && curEx && curSet ? (
          <>
            <div class="what">
              <span class="ex">
                {curInfo?.name} · set {cur.set + 1} av {curEx.sets.length}
              </span>
              <span class="prev">
                {prevForCur ? `förra ${formatSet(prevForCur.weight, prevForCur.reps, curInfo?.kind ?? 'vikt')}` : ''}
              </span>
            </div>
            {curInfo?.kind === 'stretch' ? (
              <>
                <div class="weight-row">
                  <button aria-label="Kortare" onClick={() => setHold(-5)}>
                    −
                  </button>
                  <div class="hold-time">{curSet.reps} s</div>
                  <button aria-label="Längre" onClick={() => setHold(5)}>
                    +
                  </button>
                </div>
                <button class="btn btn-primary btn-block btn-big" onClick={() => log(curSet.reps)}>
                  Starta · håll {curSet.reps} s
                </button>
              </>
            ) : (
            <>
            <div class="weight-row">
              <button aria-label="Minska vikten" onClick={() => stepWeight(-1)}>
                −
              </button>
              <div class="weight-input">
                <input
                  inputMode="decimal"
                  aria-label={curInfo?.kind === 'kroppsvikt' ? 'Extravikt' : 'Vikt'}
                  value={wText}
                  placeholder="0"
                  onInput={(e) => setWText(e.currentTarget.value)}
                  onFocus={(e) => {
                    const el = e.currentTarget;
                    setTimeout(() => el.select(), 0);
                  }}
                  onBlur={() => applyTypedWeight()}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') e.currentTarget.blur();
                  }}
                />
                <span class="unit">{curInfo?.kind === 'kroppsvikt' ? 'kg extra' : 'kg'}</span>
              </div>
              <button aria-label="Öka vikten" onClick={() => stepWeight(1)}>
                +
              </button>
            </div>
            <div class="reps-label">Tryck på antal reps för att logga setet</div>
            <div class="reps-row">
              <button class="shift" aria-label="Färre reps" disabled={reps[0] === 1} onClick={() => setRepPage((p) => p - 1)}>
                ‹
              </button>
              {reps.map((r) => (
                <button key={r} class={r === planned ? 'plan' : ''} onClick={() => log(r)}>
                  {r}
                </button>
              ))}
              <button class="shift" aria-label="Fler reps" onClick={() => setRepPage((p) => p + 1)}>
                ›
              </button>
            </div>
            </>
            )}
          </>
        ) : w.exercises.length > 0 ? (
          <div class="all-done">
            <p>Alla set är loggade. Bra jobbat!</p>
            <button class="btn btn-primary btn-block btn-big" onClick={() => setSheet({ type: 'finish' })}>
              Avsluta passet
            </button>
          </div>
        ) : null}
      </div>

      {sheet?.type === 'guide' &&
        (() => {
          const info = exById.get(w.exercises[sheet.ex]?.exerciseId ?? '');
          return info ? (
            <Sheet title={info.name} full onClose={() => setSheet(null)}>
              <div class="scroll" style="padding:0 16px 24px">
                <ExerciseGuide exercise={info} />
              </div>
            </Sheet>
          ) : null;
        })()}

      {sheet?.type === 'menu' &&
        (() => {
          const exIdx = sheet.ex;
          const e = w.exercises[exIdx];
          if (!e) return null;
          const lastSet = e.sets[e.sets.length - 1];
          return (
            <Sheet title={exById.get(e.exerciseId)?.name ?? 'Övning'} onClose={() => setSheet(null)}>
              <div class="stack">
                <button class="btn btn-block" onClick={() => setSheet({ type: 'swap', ex: exIdx })}>
                  Byt övning
                </button>
                <div class="row-buttons">
                  <button class="btn" disabled={exIdx === 0} onClick={() => moveExercise(exIdx, -1)}>
                    ↑ Flytta upp
                  </button>
                  <button
                    class="btn"
                    disabled={exIdx === w.exercises.length - 1}
                    onClick={() => moveExercise(exIdx, 1)}
                  >
                    ↓ Flytta ned
                  </button>
                </div>
                {lastSet && !lastSet.done && (
                  <button
                    class="btn btn-block"
                    onClick={() => {
                      commit(updateExercise(ref.current!, exIdx, (x) => ({ ...x, sets: x.sets.slice(0, -1) })));
                      setSheet(null);
                    }}
                  >
                    Ta bort sista setet
                  </button>
                )}
                <button class="btn btn-danger btn-block" onClick={() => removeExercise(exIdx)}>
                  Ta bort övningen
                </button>
              </div>
            </Sheet>
          );
        })()}

      {sheet?.type === 'set' &&
        (() => {
          const { ex: exIdx, set: setIdx } = sheet;
          const e = w.exercises[exIdx];
          const s = e?.sets[setIdx];
          if (!s) return null;
          const name = exById.get(e.exerciseId)?.name ?? '';
          const replaceSets = (fn: (sets: typeof e.sets) => typeof e.sets) => {
            const next = updateExercise(ref.current!, exIdx, (x) => ({ ...x, sets: fn(x.sets) }));
            commit(next);
            setSheet(null);
            return next;
          };
          return (
            <SetEditSheet
              title={`${name} · set ${setIdx + 1}`}
              kind={kindOf(e.exerciseId)}
              weight={s.weight}
              reps={s.reps}
              onClose={() => setSheet(null)}
              onSave={(weight, r) => replaceSets((sets) => sets.map((x, k) => (k === setIdx ? { ...x, weight, reps: r } : x)))}
              onUndo={() => {
                replaceSets((sets) => sets.map((x, k) => (k === setIdx ? { ...x, done: false } : x)));
                setActive({ ex: exIdx, set: setIdx });
              }}
              onDelete={() => {
                const next = replaceSets((sets) => sets.filter((_, k) => k !== setIdx));
                setActive(firstOpenSet(next));
              }}
            />
          );
        })()}

      {sheet?.type === 'add' && (
        <ExercisePicker
          title="Lägg till övning"
          chosen={w.exercises.map((e) => e.exerciseId)}
          onClose={() => setSheet(null)}
          onPick={addExercise}
        />
      )}

      {sheet?.type === 'swap' && (
        <ExercisePicker
          title="Byt till"
          onClose={() => setSheet(null)}
          onPick={(ex) => swapExercise(sheet.ex, ex)}
        />
      )}

      {sheet?.type === 'finish' && (
        <Sheet title="Avsluta passet" onClose={() => setSheet(null)}>
          <p class="muted" style="margin-top:0">
            {doneSets === 1 ? '1 set loggat.' : `${doneSets} set loggade.`}
            {openSets > 0 && ` ${openSets} set som inte är loggade tas bort.`}
          </p>
          <div class="stack">
            <button class="btn btn-primary btn-block btn-big" onClick={() => void finish()}>
              Spara passet
            </button>
            <button class="btn btn-block" onClick={() => setSheet(null)}>
              Fortsätt träna
            </button>
            <button class="btn btn-danger btn-block" onClick={() => void discard()}>
              Släng passet
            </button>
          </div>
        </Sheet>
      )}
    </>
  );
}

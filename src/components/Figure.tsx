import { useEffect, useState } from 'preact/hooks';
import { frameAt, GROUND, HEAD_R, phase, tightBoxFor, viewBoxFor, type Equip, type Frame, type Pattern, type Pt, type Prop } from '../lib/figure';

const BODY = '#d5d9df';
const BODY_FAR = '#7b828d';
const PROP = '#3b414c';
const IRON = '#8e96a3';

function propEl(p: Prop, i: number) {
  switch (p.type) {
    case 'bänk':
      return (
        <g key={i} fill={PROP}>
          <rect x={p.x} y={p.y} width={p.w} height={7} rx={3} />
          <rect x={p.x + 8} y={p.y + 7} width={5} height={GROUND - p.y - 7} />
          <rect x={p.x + p.w - 13} y={p.y + 7} width={5} height={GROUND - p.y - 7} />
        </g>
      );
    case 'lutande': {
      const r = (p.angle * Math.PI) / 180;
      const x2 = p.x + Math.cos(r) * p.len;
      const y2 = p.y - Math.sin(r) * p.len;
      return (
        <g key={i} stroke={PROP} stroke-linecap="round">
          <line x1={p.x} y1={p.y} x2={x2} y2={y2} stroke-width={7} />
          <line x1={p.x - 16} y1={p.y + 2} x2={p.x + 4} y2={p.y + 2} stroke-width={7} />
          <line x1={p.x - 6} y1={p.y} x2={p.x - 6} y2={GROUND} stroke-width={5} />
          <line x1={(p.x + x2) / 2} y1={(p.y + y2) / 2} x2={(p.x + x2) / 2} y2={GROUND} stroke-width={5} />
        </g>
      );
    }
    case 'låda':
      return <rect key={i} x={p.x} y={p.y} width={p.w} height={p.h} rx={3} fill={PROP} />;
    case 'stång':
      return (
        <g key={i} stroke={PROP} stroke-linecap="round">
          <line x1={p.x - p.w / 2} y1={p.y} x2={p.x + p.w / 2} y2={p.y} stroke-width={5} />
          <line x1={p.x - p.w / 2} y1={p.y} x2={p.x - p.w / 2} y2={-200} stroke-width={5} />
        </g>
      );
    case 'ställning':
      return <line key={i} x1={p.x} y1={-200} x2={p.x} y2={GROUND} stroke={PROP} stroke-width={6} stroke-linecap="round" />;
    case 'räcke':
      return (
        <g key={i} stroke={PROP} stroke-linecap="round">
          <line x1={p.x - p.w / 2} y1={p.y} x2={p.x + p.w / 2} y2={p.y} stroke-width={5} />
          <line x1={p.x + p.w / 2} y1={p.y} x2={p.x + p.w / 2} y2={GROUND} stroke-width={5} />
        </g>
      );
    case 'matta':
      return <rect key={i} x={p.x} y={GROUND - 4} width={p.w} height={4} rx={2} fill={PROP} />;
  }
}

function anchor(f: Frame, at: 'hand' | 'hip' | 'chest' | undefined): Pt[] {
  if (at === 'hip') return [f.hip];
  if (at === 'chest') return [f.chest];
  return f.hands;
}

function equipEl(e: Equip | undefined, f: Frame) {
  if (!e || e.kind === 'ingen') return null;
  if (e.kind === 'hjul') {
    const c = f.hands[0];
    return <circle cx={c[0]} cy={c[1] + 2} r={7} fill="none" stroke={IRON} stroke-width={4} />;
  }
  if (e.kind === 'kabel') {
    return (
      <g>
        <circle cx={e.from[0]} cy={e.from[1]} r={5} fill={PROP} />
        {f.hands.slice(0, 1).map((h, i) => (
          <line key={i} x1={e.from[0]} y1={e.from[1]} x2={h[0]} y2={h[1]} stroke={IRON} stroke-width={1.5} />
        ))}
      </g>
    );
  }
  const pts = anchor(f, e.at);
  if (e.kind === 'skivstång') {
    if (f.view === 'front') {
      const [l, r] = f.hands;
      const y = (l[1] + r[1]) / 2;
      return (
        <g fill={IRON}>
          <rect x={l[0] - 34} y={y - 1.5} width={r[0] - l[0] + 68} height={3} rx={1.5} />
          <rect x={l[0] - 34} y={y - 13} width={6} height={26} rx={2} />
          <rect x={r[0] + 28} y={y - 13} width={6} height={26} rx={2} />
        </g>
      );
    }
    const c = pts[0];
    return (
      <g>
        <circle cx={c[0]} cy={c[1]} r={13} fill="none" stroke={IRON} stroke-width={4} />
        <circle cx={c[0]} cy={c[1]} r={2.5} fill={IRON} />
      </g>
    );
  }
  if (e.kind === 'kettlebell') {
    const c = pts[0];
    return (
      <g fill={IRON}>
        <circle cx={c[0]} cy={c[1] + 9} r={8} />
        <rect x={c[0] - 4} y={c[1] - 1} width={8} height={4} rx={2} />
      </g>
    );
  }
  return (
    <g fill={IRON}>
      {pts.map((c, i) => (
        <g key={i}>
          <rect x={c[0] - 7} y={c[1] - 4} width={4} height={8} rx={1.5} />
          <rect x={c[0] + 3} y={c[1] - 4} width={4} height={8} rx={1.5} />
          <rect x={c[0] - 4} y={c[1] - 1} width={8} height={2} />
        </g>
      ))}
    </g>
  );
}

export function FigureSvg({ pattern, p, class: cls, thumb }: { pattern: Pattern; p: number; class?: string; thumb?: boolean }) {
  const f = frameAt(pattern, p);
  const handsBehind = pattern.equip?.kind === 'skivstång' && pattern.view === 'side';
  return (
    <svg class={cls} viewBox={thumb ? tightBoxFor(pattern, p, 52 / 42) : viewBoxFor(pattern)} role="img" aria-hidden="true">
      <line x1={-400} y1={GROUND + 1} x2={600} y2={GROUND + 1} stroke={PROP} stroke-width={2} stroke-linecap="round" />
      {pattern.props?.map(propEl)}
      {handsBehind && equipEl(pattern.equip, f)}
      <g stroke-linecap="round">
        {f.bones.map((b, i) => (
          <line key={i} x1={b.from[0]} y1={b.from[1]} x2={b.to[0]} y2={b.to[1]} stroke={b.far ? BODY_FAR : BODY} stroke-width={b.w} />
        ))}
      </g>
      <circle cx={f.head[0]} cy={f.head[1]} r={HEAD_R} fill={BODY} />
      {!handsBehind && equipEl(pattern.equip, f)}
    </svg>
  );
}

const reduceMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Animerad figur. Står still i vändläget om telefonen är inställd på reducerad rörelse. */
export function AnimatedFigure({ pattern, class: cls }: { pattern: Pattern; class?: string }) {
  const [p, setP] = useState(0);
  useEffect(() => {
    if (reduceMotion()) {
      setP(1);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const period = pattern.period ?? 3;
    const tick = (now: number) => {
      setP(phase((now - start) / 1000, period));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [pattern]);
  return <FigureSvg pattern={pattern} p={p} class={cls} />;
}

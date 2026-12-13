import { BODY_PARTS, MAP_SHAPES, type Muscle } from '../lib/muscles';

const BASE = '#2b3039';
const PART = '#20242b';
export const PRIMARY = '#e76624';
export const SECONDARY = 'rgba(231, 102, 36, 0.42)';

/** Kroppskarta framifrån och bakifrån med de muskler som arbetar markerade. */
export function BodyMap({ primary, secondary, class: cls }: { primary: Muscle[]; secondary: Muscle[]; class?: string }) {
  const fill = (m: Muscle) => (primary.includes(m) ? PRIMARY : secondary.includes(m) ? SECONDARY : BASE);
  return (
    <svg class={cls} viewBox="10 0 180 182" role="img" aria-label="Muskler som arbetar">
      {BODY_PARTS.map((d, i) => (
        <path key={`p${i}`} d={d} fill={PART} />
      ))}
      {MAP_SHAPES.map(({ muscle, shape }, i) =>
        'e' in shape ? (
          <ellipse
            key={i}
            cx={shape.e[0]}
            cy={shape.e[1]}
            rx={shape.e[2]}
            ry={shape.e[3]}
            transform={shape.rot ? `rotate(${shape.rot} ${shape.e[0]} ${shape.e[1]})` : undefined}
            fill={fill(muscle)}
          />
        ) : (
          <path key={i} d={shape.d} fill={fill(muscle)} />
        ),
      )}
    </svg>
  );
}

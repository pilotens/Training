/**
 * En enkel ritad figur som visar hur en övning görs. Figuren ses från sidan
 * (vänd åt höger) eller framifrån. Varje rörelse beskrivs med två lägen,
 * start (a) och vändläge (b), och animeras fram och tillbaka mellan dem.
 *
 * Vinklar är i grader. För ben och armar är 0 = rakt ner och positiva värden
 * vrider framåt (åt höger). Bålen mäts från rakt upp: 0 = upprätt, 90 = bålen
 * pekar rakt fram (som när man ligger på rygg med huvudet åt höger).
 */

export type Pt = [number, number];

export interface SidePose {
  /** Bålens vinkel från rakt upp. */
  t: number;
  /** Huvudets lutning relativt bålen. */
  n?: number;
  /** Lår, underben, fot (fotens böjning nedåt i grader) – närmaste benet. */
  h: number;
  k: number;
  f?: number;
  /** Bortre benet, om det ska skilja sig. */
  h2?: number;
  k2?: number;
  f2?: number;
  /** Överarm och underarm. Används om hx/hy saknas. */
  s?: number;
  e?: number;
  /** Handens läge relativt axeln – armbågen räknas ut. */
  hx?: number;
  hy?: number;
  /** Händerna håller en stång på ryggen (nacke) eller framför axlarna (rack). */
  grip?: 'nacke' | 'rack' | 'huvud';
  /** Bortre armen (vinklar), om den ska skilja sig. */
  s2?: number;
  e2?: number;
}

export interface FrontPose {
  /** Överarmens och underarmens vinkel ut från kroppen, 0 = rakt ner, 90 = vågrätt ut, 180 = rakt upp. */
  a: number;
  b: number;
  /** Höger arm (bildens högra sida), om den ska skilja sig. */
  a2?: number;
  b2?: number;
  /** Axlarna lyfts uppåt (shrugs). */
  sh?: number;
  /** Bålen lutar åt sidan, grader. */
  lean?: number;
  /** Benen isär, grader från lodrätt. */
  legs?: number;
}

export type Joint = 'hip' | 'knee' | 'ankle' | 'toe' | 'hand' | 'shoulder' | 'head' | 'knee2' | 'ankle2' | 'toe2';

export type Equip =
  | { kind: 'skivstång' | 'hantel' | 'kettlebell'; at?: 'hand' | 'hip' | 'chest' }
  | { kind: 'kabel'; from: Pt; at?: 'hand' }
  | { kind: 'hjul' }
  | { kind: 'ingen' };

export type Prop =
  | { type: 'bänk'; x: number; y: number; w: number }
  | { type: 'lutande'; x: number; y: number; angle: number; len: number }
  | { type: 'låda'; x: number; y: number; w: number; h: number }
  | { type: 'stång'; x: number; y: number; w: number }
  | { type: 'ställning'; x: number }
  | { type: 'matta'; x: number; w: number }
  | { type: 'räcke'; x: number; y: number; w: number };

interface Base {
  /** Vilken led som står still, och var. */
  pin: { joint: Joint; at: Pt };
  equip?: Equip;
  props?: Prop[];
  /** Armbågen böjer åt det här hållet när handens läge anges (1 = medsols). */
  bend?: 1 | -1;
  /** Sekunder för en hel repetition. */
  period?: number;
}

export interface SidePattern extends Base {
  view: 'side';
  a: SidePose;
  b: SidePose;
}

export interface FrontPattern extends Base {
  view: 'front';
  a: FrontPose;
  b: FrontPose;
}

export type Pattern = SidePattern | FrontPattern;

export const VIEW_W = 200;
export const VIEW_H = 160;
export const GROUND = 150;

const L = { torso: 41, neck: 3, head: 8, thigh: 35, shin: 33, foot: 11, ua: 25, fa: 24 };
/** hx/hy anges i en skala där armen är 54 lång. */
const ARM_SCALE = (L.ua + L.fa) / 54;
export const HEAD_R = L.head;

const rad = (d: number) => (d * Math.PI) / 180;
const down = (deg: number, len: number): Pt => [Math.sin(rad(deg)) * len, Math.cos(rad(deg)) * len];
const add = (a: Pt, b: Pt): Pt => [a[0] + b[0], a[1] + b[1]];
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

/** Tvålänkad arm: armbågen givet axel, hand och längder. */
export function solveElbow(s: Pt, w: Pt, l1: number, l2: number, bend: 1 | -1): Pt {
  const dx = w[0] - s[0];
  const dy = w[1] - s[1];
  let d = Math.hypot(dx, dy);
  const max = l1 + l2 - 0.01;
  const min = Math.abs(l1 - l2) + 0.01;
  const ux = d > 0 ? dx / d : 0;
  const uy = d > 0 ? dy / d : 1;
  d = Math.min(max, Math.max(min, d));
  const along = (d * d + l1 * l1 - l2 * l2) / (2 * d);
  const off = Math.sqrt(Math.max(0, l1 * l1 - along * along));
  // Vinkelrätt mot linjen axel–hand.
  return [s[0] + ux * along - uy * off * bend, s[1] + uy * along + ux * off * bend];
}

export interface Bone {
  from: Pt;
  to: Pt;
  w: number;
  far?: boolean;
}

export interface Frame {
  bones: Bone[];
  head: Pt;
  joints: Partial<Record<Joint, Pt>>;
  /** Händer (en eller två) för redskap. */
  hands: Pt[];
  hip: Pt;
  chest: Pt;
  view: 'side' | 'front';
}

function sideFrame(p: SidePose, bend: 1 | -1, grip?: 'nacke' | 'rack' | 'huvud'): Frame {
  const hip: Pt = [0, 0];
  const up = (deg: number, len: number): Pt => [Math.sin(rad(deg)) * len, -Math.cos(rad(deg)) * len];
  const shoulder = add(hip, up(p.t, L.torso));
  const head = add(shoulder, up(p.t + (p.n ?? 0), L.neck + L.head));
  const chest = add(hip, up(p.t, L.torso * 0.72));

  const leg = (h: number, k: number, f: number) => {
    const knee = add(hip, down(h, L.thigh));
    const ankle = add(knee, down(k, L.shin));
    const toe = add(ankle, down(k + 90 - f, L.foot));
    return { knee, ankle, toe };
  };
  const near = leg(p.h, p.k, p.f ?? 0);
  const far = leg(p.h2 ?? p.h, p.k2 ?? p.k, p.f2 ?? p.f ?? 0);

  let elbow: Pt;
  let hand: Pt;
  // Bålens riktning uppåt och vinkelrätt framåt.
  const tu: Pt = [Math.sin(rad(p.t)), -Math.cos(rad(p.t))];
  const tf: Pt = [Math.cos(rad(p.t)), Math.sin(rad(p.t))];
  if (grip === 'huvud') {
    hand = add(head, [-tf[0] * 4, -tf[1] * 4]);
    elbow = solveElbow(shoulder, hand, L.ua, L.fa, bend);
  } else if (grip) {
    const d = grip === 'nacke' ? -7 : 8;
    hand = add(shoulder, [tf[0] * d + tu[0] * 2, tf[1] * d + tu[1] * 2]);
    elbow = solveElbow(shoulder, hand, L.ua, L.fa, grip === 'nacke' ? -1 : 1);
  } else if (p.hx !== undefined && p.hy !== undefined) {
    hand = add(shoulder, [p.hx * ARM_SCALE, p.hy * ARM_SCALE]);
    elbow = solveElbow(shoulder, hand, L.ua, L.fa, bend);
  } else {
    elbow = add(shoulder, down(p.s ?? 0, L.ua));
    hand = add(elbow, down(p.e ?? p.s ?? 0, L.fa));
  }
  let elbow2 = elbow;
  let hand2 = hand;
  if (p.s2 !== undefined) {
    elbow2 = add(shoulder, down(p.s2, L.ua));
    hand2 = add(elbow2, down(p.e2 ?? p.s2, L.fa));
  }

  const bones: Bone[] = [
    { from: hip, to: far.knee, w: 9, far: true },
    { from: far.knee, to: far.ankle, w: 8, far: true },
    { from: far.ankle, to: far.toe, w: 6, far: true },
    { from: shoulder, to: elbow2, w: 7, far: true },
    { from: elbow2, to: hand2, w: 6, far: true },
    { from: hip, to: shoulder, w: 15 },
    { from: hip, to: near.knee, w: 10 },
    { from: near.knee, to: near.ankle, w: 8 },
    { from: near.ankle, to: near.toe, w: 6 },
    { from: shoulder, to: elbow, w: 7 },
    { from: elbow, to: hand, w: 6 },
  ];
  return {
    bones,
    head,
    hip,
    chest,
    hands: [hand],
    view: 'side',
    joints: {
      hip,
      knee: near.knee,
      ankle: near.ankle,
      toe: near.toe,
      knee2: far.knee,
      ankle2: far.ankle,
      toe2: far.toe,
      hand,
      shoulder,
      head,
    },
  };
}

function frontFrame(p: FrontPose): Frame {
  const lean = rad(p.lean ?? 0);
  const hip: Pt = [0, 0];
  const upv: Pt = [Math.sin(lean), -Math.cos(lean)];
  const side: Pt = [Math.cos(lean), Math.sin(lean)];
  const neckBase = add(hip, [upv[0] * L.torso, upv[1] * L.torso]);
  const sh = p.sh ?? 0;
  const halfS = 14;
  const halfH = 8;
  const sL = add(neckBase, [-side[0] * halfS, -side[1] * halfS + 4 - sh]);
  const sR = add(neckBase, [side[0] * halfS, side[1] * halfS + 4 - sh]);
  const head = add(neckBase, [upv[0] * (L.neck + L.head), upv[1] * (L.neck + L.head)]);
  const hL = add(hip, [-halfH, 0]);
  const hR = add(hip, [halfH, 0]);
  const chest = add(hip, [upv[0] * L.torso * 0.72, upv[1] * L.torso * 0.72]);

  // Vänster arm (bildens vänstra) pekar åt -x när den lyfts ut.
  const arm = (s: Pt, a: number, b: number, dir: -1 | 1) => {
    const elbow = add(s, [Math.sin(rad(a)) * L.ua * dir, Math.cos(rad(a)) * L.ua]);
    const hand = add(elbow, [Math.sin(rad(b)) * L.fa * dir, Math.cos(rad(b)) * L.fa]);
    return { elbow, hand };
  };
  const armL = arm(sL, p.a, p.b, -1);
  const armR = arm(sR, p.a2 ?? p.a, p.b2 ?? p.b, 1);
  const legs = p.legs ?? 4;
  const leg = (h: Pt, dir: -1 | 1) => {
    const knee = add(h, [Math.sin(rad(legs)) * L.thigh * dir, Math.cos(rad(legs)) * L.thigh]);
    const ankle = add(knee, [Math.sin(rad(legs)) * L.shin * dir, Math.cos(rad(legs)) * L.shin]);
    const toe = add(ankle, [dir * 8, 2]);
    return { knee, ankle, toe };
  };
  const lL = leg(hL, -1);
  const lR = leg(hR, 1);

  const bones: Bone[] = [
    { from: hL, to: lL.knee, w: 10 },
    { from: lL.knee, to: lL.ankle, w: 8 },
    { from: lL.ankle, to: lL.toe, w: 6 },
    { from: hR, to: lR.knee, w: 10 },
    { from: lR.knee, to: lR.ankle, w: 8 },
    { from: lR.ankle, to: lR.toe, w: 6 },
    { from: hL, to: hR, w: 12 },
    { from: hip, to: neckBase, w: 17 },
    { from: sL, to: sR, w: 10 },
    { from: sL, to: armL.elbow, w: 7 },
    { from: armL.elbow, to: armL.hand, w: 6 },
    { from: sR, to: armR.elbow, w: 7 },
    { from: armR.elbow, to: armR.hand, w: 6 },
  ];
  // "ankle" = mitt emellan fötterna, så att figuren kan stå på golvet.
  const ankle: Pt = [(lL.ankle[0] + lR.ankle[0]) / 2, Math.max(lL.ankle[1], lR.ankle[1])];
  return {
    bones,
    head,
    hip,
    chest,
    hands: [armL.hand, armR.hand],
    view: 'front',
    joints: { hip, ankle, hand: armL.hand, shoulder: neckBase, head },
  };
}

function lerpSide(a: SidePose, b: SidePose, p: number): SidePose {
  const out: Record<string, number> = {};
  for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const va = (a as unknown as Record<string, number | undefined>)[key];
    const vb = (b as unknown as Record<string, number | undefined>)[key];
    if (typeof va === 'string' || typeof vb === 'string') continue;
    out[key] = lerp(va ?? vb ?? 0, vb ?? va ?? 0, p);
  }
  return out as unknown as SidePose;
}

const lerpFront = lerpSide as unknown as (a: FrontPose, b: FrontPose, p: number) => FrontPose;

function translate(f: Frame, d: Pt): Frame {
  const m = (q: Pt): Pt => [q[0] + d[0], q[1] + d[1]];
  const joints: Partial<Record<Joint, Pt>> = {};
  for (const [k, v] of Object.entries(f.joints)) joints[k as Joint] = m(v);
  return {
    ...f,
    bones: f.bones.map((b) => ({ ...b, from: m(b.from), to: m(b.to) })),
    head: m(f.head),
    hip: m(f.hip),
    chest: m(f.chest),
    hands: f.hands.map(m),
    joints,
  };
}

/** Figuren i läge p, där 0 = start och 1 = vändläge. */
export function frameAt(pattern: Pattern, p: number): Frame {
  const raw =
    pattern.view === 'side'
      ? sideFrame(lerpSide(pattern.a, pattern.b, p), pattern.bend ?? 1, pattern.view === 'side' ? pattern.a.grip : undefined)
      : frontFrame(lerpFront(pattern.a, pattern.b, p));
  const j = raw.joints[pattern.pin.joint] ?? raw.hip;
  return translate(raw, [pattern.pin.at[0] - j[0], pattern.pin.at[1] - j[1]]);
}

/**
 * Tid → läge. Vilar kort i båda ändlägena och rör sig mjukt däremellan.
 * Returnerar ett värde mellan 0 och 1.
 */
export function phase(timeSec: number, period: number): number {
  const x = (((timeSec / period) % 1) + 1) % 1;
  const hold = 0.12;
  const move = 0.5 - hold;
  const ease = (u: number) => 0.5 - Math.cos(Math.PI * u) / 2;
  if (x < hold) return 0;
  if (x < 0.5) return ease((x - hold) / move);
  if (x < 0.5 + hold) return 1;
  return 1 - ease((x - 0.5 - hold) / move);
}

/** Alla punkter som ritas, för att kontrollera att figuren ryms i bilden. */
export function framePoints(f: Frame): Pt[] {
  return [...f.bones.flatMap((b) => [b.from, b.to]), f.head, ...f.hands];
}

const boxCache = new WeakMap<Pattern, string>();

/**
 * Bildens utsnitt. Normalt 200 × 160, men zoomar ut (med golvet kvar i
 * nederkant) om figuren eller redskapen går utanför, t.ex. vid press över huvudet.
 */
export function viewBoxFor(pattern: Pattern): string {
  const hit = boxCache.get(pattern);
  if (hit) return hit;
  let minX = 0;
  let maxX = VIEW_W;
  let minY = 0;
  for (const p of [0, 0.25, 0.5, 0.75, 1]) {
    const f = frameAt(pattern, p);
    const pts = framePoints(f);
    if (pattern.equip?.kind === 'skivstång' && f.view === 'side') {
      const c = pattern.equip.at === 'hip' ? f.hip : f.hands[0];
      pts.push([c[0], c[1] - 15], [c[0] - 15, c[1]], [c[0] + 15, c[1]]);
    }
    pts.push([f.head[0], f.head[1] - L.head]);
    for (const [x, y] of pts) {
      minX = Math.min(minX, x - 8);
      maxX = Math.max(maxX, x + 8);
      minY = Math.min(minY, y - 8);
    }
  }
  const h = VIEW_H - minY;
  const w = Math.max(maxX - minX, (h * VIEW_W) / VIEW_H);
  const hh = (w * VIEW_H) / VIEW_W;
  const cx = (minX + maxX) / 2;
  const box = `${(cx - w / 2).toFixed(1)} ${(VIEW_H - hh).toFixed(1)} ${w.toFixed(1)} ${hh.toFixed(1)}`;
  boxCache.set(pattern, box);
  return box;
}

/** Tätt utsnitt runt figuren i ett visst läge, för små bilder i listor. */
export function tightBoxFor(pattern: Pattern, p: number, aspect: number): string {
  const f = frameAt(pattern, p);
  const pts = framePoints(f);
  pts.push([f.head[0], f.head[1] - L.head]);
  let [minX, minY, maxX, maxY] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const [x, y] of pts) {
    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x);
    minY = Math.min(minY, y);
    maxY = Math.max(maxY, y);
  }
  const m = 9;
  let w = maxX - minX + 2 * m;
  let h = maxY - minY + 2 * m;
  if (w / h < aspect) w = h * aspect;
  else h = w / aspect;
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  return `${(cx - w / 2).toFixed(1)} ${(cy - h / 2).toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`;
}

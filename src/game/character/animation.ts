import type { BoneName, Pose, Rig } from './rig';

/**
 * Pose-based animation system for the Clawd rig.
 * Each state returns a target pose; applyPose blends the rig toward it,
 * so transitions between states are always smooth.
 * Phase 1 states: idle, stance, walk, run, showcase.
 * Phase 2 adds: jab, cross, hook, uppercut, block, dodge, hit, stagger, knockdown, getUp, victory, defeat.
 */
export type AnimState = 'idle' | 'stance' | 'walk' | 'run' | 'showcase';

export interface AnimInput {
  t: number;          // seconds
  phase: number;      // gait phase in radians
  runAmt: number;     // 0 walk .. 1 sprint
  strafe: number;     // -1..1 local sideways movement
  forward: number;    // -1..1 local forward movement
  vy: number;         // vertical speed, for antenna follow-through
}

type R = [number, number, number];
const add = (a: R, b: R): R => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

/** Orthodox boxing stance: left hand lead, chin tucked, knees soft. Character faces +Z. */
function stance(t: number): Pose {
  const bounce = Math.sin(t * 5.2) * 0.022;
  const sway = Math.sin(t * 2.6) * 0.04;
  return {
    hipsY: -0.07 + bounce,
    squash: 1,
    rot: {
      hips: [0, -0.28, 0],
      spine: [0.06, 0, 0],
      chest: [0.06, 0.22 + sway * 0.5, sway * 0.3],
      neck: [-0.08, 0.06, 0],
      shoulderL: [-0.62, 0, -0.32], elbowL: [-1.95, 0, 0], handL: [0.25, 0, 0],
      shoulderR: [-0.42, 0, 0.36], elbowR: [-2.2, 0, 0], handR: [0.3, 0, 0],
      thighL: [-0.32, 0.1, -0.06], kneeL: [0.38, 0, 0], footL: [-0.06, -0.1, 0],
      thighR: [0.22, 0.25, 0.06], kneeR: [0.42, 0, 0], footR: [-0.64, -0.2, 0]
    }
  };
}

function idle(t: number): Pose {
  const br = Math.sin(t * 2);
  return {
    hipsY: br * 0.01,
    squash: 1 + br * 0.012,
    rot: {
      chest: [0.02, 0, 0], neck: [Math.sin(t * 0.7) * 0.05, Math.sin(t * 0.45) * 0.12, Math.sin(t * 0.9) * 0.06],
      shoulderL: [-0.1, 0, -0.12], elbowL: [-0.5, 0, 0],
      shoulderR: [-0.1, 0, 0.12], elbowR: [-0.5, 0, 0],
      thighL: [0, 0, -0.03], kneeL: [0.04, 0, 0], thighR: [0, 0, 0.03], kneeR: [0.04, 0, 0]
    }
  };
}

/** Footwork: keeps the guard up and moves the legs with the gait phase. */
function locomotion(t: number, a: AnimInput, run: boolean): Pose {
  const base = stance(t);
  const amp = run ? 0.85 : 0.42, kn = run ? 1.25 : 0.55;
  const sL = Math.sin(a.phase), sR = Math.sin(a.phase + Math.PI);
  const kL = Math.max(0, -Math.sin(a.phase + 0.9)) * kn + 0.2;
  const kR = Math.max(0, -Math.sin(a.phase + Math.PI + 0.9)) * kn + 0.2;
  const fwd = run ? 1 : Math.max(0.35, Math.abs(a.forward));
  const r = base.rot;
  r.hips = [0, run ? 0 : -0.22, -a.strafe * 0.06];
  r.thighL = [-sL * amp * fwd, 0, -0.06 - a.strafe * sL * 0.2];
  r.thighR = [-sR * amp * fwd, 0, 0.06 - a.strafe * sR * 0.2];
  r.kneeL = [kL, 0, 0]; r.kneeR = [kR, 0, 0];
  r.footL = [sL * amp * fwd - kL * 0.6, 0, 0]; r.footR = [sR * amp * fwd - kR * 0.6, 0, 0];
  if (run) {
    r.spine = [0.22, 0, 0];
    r.chest = [0.1, 0, 0];
    r.shoulderL = [-0.5 + sR * 0.7, 0, -0.25]; r.elbowL = [-1.7, 0, 0];
    r.shoulderR = [-0.5 + sL * 0.7, 0, 0.25]; r.elbowR = [-1.7, 0, 0];
  }
  base.hipsY = (run ? -0.04 : -0.07) + Math.abs(Math.cos(a.phase)) * (run ? 0.07 : 0.03);
  return base;
}

/** Shadow-boxing loop for menus: stance plus a jab-jab-cross rhythm. Display only, no combat logic. */
function showcase(t: number): Pose {
  const p = stance(t), cyc = t % 3.2;
  const punch = (start: number) => { const k = (cyc - start) / 0.28; return k > 0 && k < 1 ? Math.sin(k * Math.PI) : 0; };
  const j1 = punch(0.6), j2 = punch(1.05), cr = punch(1.6);
  const jab = Math.max(j1, j2);
  p.rot.shoulderL = add(p.rot.shoulderL as R, [-0.9 * jab, 0, 0.15 * jab]);
  p.rot.elbowL = add(p.rot.elbowL as R, [1.75 * jab, 0, 0]);
  p.rot.shoulderR = add(p.rot.shoulderR as R, [-1.1 * cr, 0, -0.2 * cr]);
  p.rot.elbowR = add(p.rot.elbowR as R, [2.0 * cr, 0, 0]);
  p.rot.chest = add(p.rot.chest as R, [0, -0.45 * cr + 0.12 * jab, 0]);
  p.rot.hips = add(p.rot.hips as R, [0, -0.25 * cr, 0]);
  return p;
}

export function samplePose(state: AnimState, a: AnimInput): Pose {
  switch (state) {
    case 'idle': return idle(a.t);
    case 'walk': return locomotion(a.t, a, false);
    case 'run': return locomotion(a.t, a, true);
    case 'showcase': return showcase(a.t);
    default: return stance(a.t);
  }
}

const ZERO: R = [0, 0, 0];
const DRIVEN: BoneName[] = ['hips', 'spine', 'chest', 'neck', 'shoulderL', 'elbowL', 'handL', 'shoulderR', 'elbowR', 'handR', 'thighL', 'kneeL', 'footL', 'thighR', 'kneeR', 'footR'];
const rest = new WeakMap<object, R>();

/** Blend the rig toward a pose. k = 0..1 blend for this frame. */
export function applyPose(rig: Rig, pose: Pose, k: number, a: AnimInput) {
  for (const name of DRIVEN) {
    const b = rig[name]; if (!b) continue;
    const target = pose.rot[name] || ZERO;
    b.rotation.x += (target[0] - b.rotation.x) * k;
    b.rotation.y += (target[1] - b.rotation.y) * k;
    b.rotation.z += (target[2] - b.rotation.z) * k;
  }
  const hips = rig.hips;
  if (hips) hips.position.y += (0.86 + pose.hipsY - hips.position.y) * k;
  const chest = rig.chest;
  if (chest) {
    const s = chest.scale.y + (pose.squash - chest.scale.y) * k;
    chest.scale.set(1 + (1 - s) * 0.6, s, 1 + (1 - s) * 0.6);
  }
  // antennae: secondary motion layered on their authored curve
  const sway = Math.sin(a.t * 2.4) * 0.06 + Math.sin(a.phase * 2) * 0.08 * a.runAmt - a.vy * 0.02;
  (['antennaL1', 'antennaL2', 'antennaL3', 'antennaR1', 'antennaR2', 'antennaR3'] as BoneName[]).forEach((n, i) => {
    const b = rig[n]; if (!b) return;
    if (!rest.has(b)) rest.set(b, [b.rotation.x, b.rotation.y, b.rotation.z]);
    const r0 = rest.get(b)!, depth = (i % 3) + 1;
    b.rotation.x = r0[0] + sway * depth * 0.6 - a.forward * 0.12 * depth;
  });
}

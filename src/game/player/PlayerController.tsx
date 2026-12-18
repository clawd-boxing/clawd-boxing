import { useFrame, useThree } from '@react-three/fiber';
import { useRef, type MutableRefObject } from 'react';
import { Vector3 } from 'three';
import type { Motion } from '../character/Fighter';
import { RING_HALF } from '../arena/Arena';

export interface PlayerStats {
  stamina: number;    // 0..100 (local in Phase 1; server-owned from Phase 3)
  sprinting: boolean;
}

const WALK = 1.9, SPRINT = 3.6, MIN_GAP = 1.05;
const fwd = new Vector3(), right = new Vector3();

/**
 * Phase 1 movement: camera-relative WASD footwork, Shift sprint with stamina,
 * always squared up to the opponent, kept inside the ropes.
 */
export function PlayerController({ me, opponent, held, stats }: {
  me: Motion; opponent: Motion; held: MutableRefObject<Set<string>>; stats: MutableRefObject<PlayerStats>;
}) {
  const { camera } = useThree();
  const vel = useRef({ x: 0, z: 0 });

  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05), k = held.current;
    let ix = 0, iz = 0;
    if (k.has('KeyW') || k.has('ArrowUp')) iz += 1;
    if (k.has('KeyS') || k.has('ArrowDown')) iz -= 1;
    if (k.has('KeyD') || k.has('ArrowRight')) ix += 1;
    if (k.has('KeyA') || k.has('ArrowLeft')) ix -= 1;
    const len = Math.hypot(ix, iz); if (len > 1) { ix /= len; iz /= len; }

    // camera-relative directions on the ground plane
    camera.getWorldDirection(fwd); fwd.y = 0; fwd.normalize();
    right.set(-fwd.z, 0, fwd.x);

    const s = stats.current;
    const wantsSprint = (k.has('ShiftLeft') || k.has('ShiftRight')) && len > 0;
    s.sprinting = wantsSprint && s.stamina > 4;
    s.stamina = Math.max(0, Math.min(100, s.stamina + (s.sprinting ? -22 : 12) * dt));

    const speed = s.sprinting ? SPRINT : WALK;
    const tx = (right.x * ix + fwd.x * iz) * speed, tz = (right.z * ix + fwd.z * iz) * speed;
    const acc = Math.min(1, dt * 10);
    vel.current.x += (tx - vel.current.x) * acc;
    vel.current.z += (tz - vel.current.z) * acc;

    me.x += vel.current.x * dt;
    me.z += vel.current.z * dt;

    // stay inside the ropes and out of the opponent's body
    const lim = RING_HALF - 0.5;
    me.x = Math.max(-lim, Math.min(lim, me.x));
    me.z = Math.max(-lim, Math.min(lim, me.z));
    let dx = me.x - opponent.x, dz = me.z - opponent.z, d = Math.hypot(dx, dz);
    if (d < MIN_GAP) { if (d < 1e-4) { dx = 1; dz = 0; d = 1; } me.x = opponent.x + (dx / d) * MIN_GAP; me.z = opponent.z + (dz / d) * MIN_GAP; }

    // face the opponent; express velocity in the fighter's local frame for the animation
    me.yaw = Math.atan2(opponent.x - me.x, opponent.z - me.z);
    const sp = Math.hypot(vel.current.x, vel.current.z);
    const cy = Math.cos(me.yaw), sy = Math.sin(me.yaw);
    me.forward = sp > 0.05 ? (vel.current.x * sy + vel.current.z * cy) / speed : 0;
    me.strafe = sp > 0.05 ? (vel.current.x * cy - vel.current.z * sy) / speed : 0;
    me.speed = sp;
    me.anim = sp < 0.25 ? 'stance' : s.sprinting ? 'run' : 'walk';

    // sparring partner turns to keep facing you
    opponent.yaw = Math.atan2(me.x - opponent.x, me.z - opponent.z);
  });

  return null;
}

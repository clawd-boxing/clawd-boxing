import { useFrame, useThree } from '@react-three/fiber';
import { useRef, type MutableRefObject } from 'react';
import { Vector3 } from 'three';
import type { Motion } from '../character/Fighter';

/**
 * Third-person boxing camera. Frames both fighters from the player's side,
 * pulls back as they separate, never drops below rope height and never
 * swings across the fighters' axis. `shake` is ready for impacts (Phase 2).
 */
export function FightCamera({ me, opponent, shake }: { me: Motion; opponent: Motion; shake?: MutableRefObject<number> }) {
  const { camera } = useThree();
  const look = useRef(new Vector3(0, 1.2, 0));
  const desired = new Vector3(), mid = new Vector3();

  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05);
    mid.set((me.x + opponent.x) / 2, 1.15, (me.z + opponent.z) / 2);
    let ax = opponent.x - me.x, az = opponent.z - me.z;
    const sep = Math.hypot(ax, az) || 1; ax /= sep; az /= sep;
    const dist = Math.min(7.2, Math.max(4.4, 2.6 + sep * 1.4));
    // behind the player, slightly off to their right, above the top rope
    desired.set(mid.x - ax * dist * 0.92 + az * dist * 0.38, 2.75 + sep * 0.15, mid.z - az * dist * 0.92 - ax * dist * 0.38);
    const k = 1 - Math.exp(-dt * 4);
    camera.position.lerp(desired, k);
    look.current.lerp(mid, k);
    if (shake && shake.current > 0) {
      shake.current = Math.max(0, shake.current - dt);
      const a = shake.current * 0.15;
      camera.position.x += (Math.random() - 0.5) * a;
      camera.position.y += (Math.random() - 0.5) * a;
    }
    camera.lookAt(look.current);
  });

  return null;
}

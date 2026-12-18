import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { ClawdModel } from './ClawdModel';
import { applyPose, samplePose, type AnimState } from './animation';
import type { Rig } from './rig';

/** Mutable motion state shared between a controller and the visual fighter. */
export interface Motion {
  x: number;
  z: number;
  yaw: number;
  speed: number;      // m/s on the ground
  strafe: number;     // -1..1 in the fighter's local frame
  forward: number;    // -1..1 in the fighter's local frame
  anim: AnimState;
  phase: number;
}

export function createMotion(x = 0, z = 0, yaw = 0, anim: AnimState = 'stance'): Motion {
  return { x, z, yaw, speed: 0, strafe: 0, forward: 0, anim, phase: 0 };
}

export function Fighter({ motion, gloveHex }: { motion: Motion; gloveHex: string }) {
  const group = useRef<Group>(null);
  const rig = useRef<Rig>({});
  const t = useRef(Math.random() * 10);

  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05);
    t.current += dt;
    if (motion.anim === 'walk' || motion.anim === 'run') motion.phase += dt * (4.5 + motion.speed * 1.6);
    const input = {
      t: t.current, phase: motion.phase, runAmt: motion.anim === 'run' ? 1 : 0,
      strafe: motion.strafe, forward: motion.forward, vy: 0
    };
    const pose = samplePose(motion.anim, input);
    applyPose(rig.current, pose, Math.min(1, dt * (motion.anim === 'showcase' ? 18 : 12)), input);
    const g = group.current;
    if (g) {
      g.position.set(motion.x, 0, motion.z);
      g.rotation.y = motion.yaw;
    }
  });

  return (
    <group ref={group}>
      <ClawdModel rigRef={rig} gloveHex={gloveHex} />
    </group>
  );
}

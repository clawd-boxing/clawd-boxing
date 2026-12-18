import type { Object3D } from 'three';

/**
 * Bone names for every Clawd fighter. The procedural prototype creates these
 * as Object3D groups. A future GLB only has to use the same bone names
 * (see bindGlbSkeleton) and every animation keeps working.
 */
export const BONES = [
  'root', 'hips', 'spine', 'chest', 'neck', 'head',
  'antennaL1', 'antennaL2', 'antennaL3', 'antennaR1', 'antennaR2', 'antennaR3',
  'shoulderL', 'elbowL', 'handL', 'shoulderR', 'elbowR', 'handR',
  'thighL', 'kneeL', 'footL', 'thighR', 'kneeR', 'footR'
] as const;

export type BoneName = (typeof BONES)[number];
export type Rig = Partial<Record<BoneName, Object3D>>;

/** Rotation per bone in radians [x, y, z] plus root offsets. */
export interface Pose {
  rot: Partial<Record<BoneName, [number, number, number]>>;
  hipsY: number;
  squash: number;
}

/**
 * Map a loaded GLB scene onto the rig by bone name.
 * Usage later: const { scene } = useGLTF('/models/clawd.glb'); bindGlbSkeleton(scene, rigRef.current)
 */
export function bindGlbSkeleton(scene: Object3D, rig: Rig): Rig {
  for (const name of BONES) {
    const bone = scene.getObjectByName(name);
    if (bone) rig[name] = bone;
  }
  return rig;
}

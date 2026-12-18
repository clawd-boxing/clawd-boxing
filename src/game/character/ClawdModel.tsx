import { useMemo, type MutableRefObject } from 'react';
import type { Object3D } from 'three';
import { GEO, baseMaterials, gloveMaterial } from './materials';
import type { BoneName, Rig } from './rig';

/**
 * Procedural Clawd fighter (prototype). Faces +Z.
 * Every joint is a named group, so animations drive bones, not meshes,
 * and a GLB with the same bone names can replace this file later.
 */
interface Props {
  rigRef: MutableRefObject<Rig>;
  gloveHex: string;
}

export function ClawdModel({ rigRef, gloveHex }: Props) {
  const m = baseMaterials();
  const glove = useMemo(() => gloveMaterial(gloveHex), [gloveHex]);
  const bone = (name: BoneName) => (o: Object3D | null) => { if (o) { o.name = name; rigRef.current[name] = o; } };

  const leg = (s: 1 | -1) => {
    const L = s < 0 ? 'L' : 'R';
    return (
      <group ref={bone(`thigh${L}` as BoneName)} position={[s * 0.19, -0.02, 0]}>
        <mesh geometry={GEO.thigh} material={m.fabric} position={[0, -0.18, 0]} castShadow />
        <group ref={bone(`knee${L}` as BoneName)} position={[0, -0.36, 0]}>
          <mesh geometry={GEO.shin} material={m.fabric} position={[0, -0.17, 0]} castShadow />
          <mesh geometry={GEO.cyl} material={m.fabricDark} position={[0, -0.36, 0]} scale={[0.14, 0.07, 0.14]} castShadow />
          <group ref={bone(`foot${L}` as BoneName)} position={[0, -0.42, 0.05]}>
            {/* sneaker: red outsole, white midsole, black upper, red heel, white toe cap, side swoosh, laces */}
            <mesh geometry={GEO.box} material={m.shoeRed} position={[0, -0.055, 0.04]} scale={[0.27, 0.055, 0.48]} castShadow />
            <mesh geometry={GEO.box} material={m.soleWhite} position={[0, -0.005, 0.04]} scale={[0.265, 0.06, 0.47]} castShadow />
            <mesh geometry={GEO.sphere} material={m.shoeBlack} position={[0, 0.06, 0.03]} scale={[0.135, 0.1, 0.25]} castShadow />
            <mesh geometry={GEO.sphere} material={m.shoeRed} position={[0, 0.07, -0.13]} scale={[0.125, 0.095, 0.095]} castShadow />
            <mesh geometry={GEO.sphere} material={m.soleWhite} position={[0, 0.045, 0.21]} scale={[0.115, 0.06, 0.1]} />
            <mesh geometry={GEO.sphere} material={m.shoeRed} position={[s * 0.1, 0.05, 0.02]} scale={[0.04, 0.06, 0.14]} />
            {[0, 1, 2].map((i) => (
              <mesh key={i} geometry={GEO.box} material={m.lace} position={[0, 0.15 - i * 0.025, 0.06 + i * 0.05]} rotation={[-0.5, 0, 0]} scale={[0.13, 0.018, 0.03]} />
            ))}
          </group>
        </group>
      </group>
    );
  };

  const arm = (s: 1 | -1) => {
    const L = s < 0 ? 'L' : 'R';
    return (
      <group ref={bone(`shoulder${L}` as BoneName)} position={[s * 0.43, 0.46, 0]}>
        <mesh geometry={GEO.sphere} material={m.fabric} scale={0.19} castShadow />
        <mesh geometry={GEO.upperArm} material={m.fabric} position={[0, -0.15, 0]} castShadow />
        <group ref={bone(`elbow${L}` as BoneName)} position={[0, -0.3, 0]}>
          <mesh geometry={GEO.foreArm} material={m.fabric} position={[0, -0.13, 0]} castShadow />
          <group ref={bone(`hand${L}` as BoneName)} position={[0, -0.3, 0]}>
            {/* boxing glove: padded fist, thumb, white cuff, lace strip */}
            <mesh geometry={GEO.cyl} material={m.cuff} position={[0, 0.02, 0]} scale={[0.125, 0.12, 0.125]} castShadow />
            <mesh geometry={GEO.sphere} material={glove} position={[0, -0.13, 0.02]} scale={[0.17, 0.17, 0.2]} castShadow />
            <mesh geometry={GEO.sphere} material={glove} position={[0, -0.24, 0.05]} scale={[0.15, 0.1, 0.17]} castShadow />
            <mesh geometry={GEO.sphere} material={glove} position={[-s * 0.12, -0.08, 0.08]} rotation={[0.3, 0, s * 0.4]} scale={[0.065, 0.1, 0.07]} castShadow />
            <mesh geometry={GEO.box} material={m.cuff} position={[0, -0.02, 0.12]} scale={[0.03, 0.12, 0.02]} />
          </group>
        </group>
      </group>
    );
  };

  const antenna = (s: 1 | -1) => {
    const L = s < 0 ? 'L' : 'R';
    return (
      <>
        <mesh geometry={GEO.cyl} material={m.fabricDark} position={[s * 0.2, 0.55, -0.02]} rotation={[0, 0, -s * 0.35]} scale={[0.09, 0.05, 0.09]} />
        <group ref={bone(`antenna${L}1` as BoneName)} position={[s * 0.2, 0.54, -0.02]} rotation={[0, 0, -s * 0.35]}>
          <mesh geometry={GEO.antenna} material={m.skin} position={[0, 0.1, 0]} castShadow />
          <group ref={bone(`antenna${L}2` as BoneName)} position={[0, 0.2, 0]} rotation={[0, 0, -s * 0.55]}>
            <mesh geometry={GEO.antenna} material={m.skin} position={[0, 0.1, 0]} castShadow />
            <group ref={bone(`antenna${L}3` as BoneName)} position={[0, 0.2, 0]} rotation={[0, 0, -s * 0.75]}>
              <mesh geometry={GEO.antenna} material={m.skin} position={[0, 0.1, 0]} castShadow />
              <mesh geometry={GEO.sphere} material={m.skin} position={[0, 0.21, 0]} scale={0.068} />
            </group>
          </group>
        </group>
      </>
    );
  };

  const earcup = (s: 1 | -1) => (
    <group position={[s * 0.66, -0.02, -0.08]} rotation={[0, 0, Math.PI / 2]}>
      <mesh geometry={GEO.cyl} material={m.plastic} scale={[0.26, 0.2, 0.26]} castShadow />
      <mesh geometry={GEO.torus} material={m.pad} position={[0, s * 0.1, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.23, 0.23, 0.18]} />
      <mesh geometry={GEO.cyl} material={m.glow} position={[0, -s * 0.11, 0]} scale={[0.225, 0.025, 0.225]} />
      <mesh geometry={GEO.cyl} material={m.cap} position={[0, -s * 0.125, 0]} scale={[0.19, 0.02, 0.19]} />
      <mesh geometry={GEO.emblem} material={m.glow} position={[0, -s * 0.14, 0]} rotation={[s * Math.PI / 2, s > 0 ? Math.PI : 0, 0]} />
    </group>
  );

  return (
    <group ref={bone('root')}>
      <group ref={bone('hips')} position={[0, 0.86, 0]}>
        <mesh geometry={GEO.sphere} material={m.fabricDark} scale={[0.34, 0.17, 0.27]} castShadow />
        {leg(-1)}
        {leg(1)}
        <group ref={bone('spine')} position={[0, 0.06, 0]}>
          <group ref={bone('chest')}>
            {/* oversized hoodie body, ribbed hem, kangaroo pocket, drawstrings */}
            <mesh geometry={GEO.sphere} material={m.fabric} position={[0, 0.28, -0.01]} scale={[0.5, 0.42, 0.37]} castShadow receiveShadow />
            <mesh geometry={GEO.cyl} material={m.fabricDark} scale={[0.43, 0.1, 0.32]} castShadow />
            <mesh geometry={GEO.box} material={m.fabricDark} position={[0, 0.15, 0.33]} rotation={[-0.16, 0, 0]} scale={[0.5, 0.22, 0.06]} />
            {[-1, 1].map((d) => (
              <group key={d} position={[d * 0.09, 0.56, 0.36]} rotation={[-0.15, 0, 0]}>
                <mesh geometry={GEO.cyl} material={m.fabricDark} position={[0, -0.12, 0]} scale={[0.018, 0.24, 0.018]} />
                <mesh geometry={GEO.cyl} material={m.metal} position={[0, -0.26, 0]} scale={[0.026, 0.05, 0.026]} />
              </group>
            ))}
            {arm(-1)}
            {arm(1)}
            <group ref={bone('neck')} position={[0, 0.62, 0]}>
              <group ref={bone('head')} position={[0, 0.3, 0]}>
                {/* hood shell + thick rim around the face opening */}
                <mesh geometry={GEO.sphere} material={m.fabric} position={[0, 0.04, -0.12]} scale={[0.66, 0.62, 0.56]} castShadow />
                <mesh geometry={GEO.torus} material={m.fabric} position={[0, -0.05, 0.33]} scale={[0.53, 0.48, 0.5]} castShadow />
                {/* face */}
                <mesh geometry={GEO.sphere} material={m.skin} position={[0, -0.05, 0.18]} scale={[0.52, 0.46, 0.38]} />
                {[-1, 1].map((e) => (
                  <group key={e} position={[e * 0.19, e > 0 ? 0.05 : -0.03, 0.5]}>
                    <mesh geometry={GEO.sphere} material={m.eye} scale={[0.12, 0.13, 0.08]} />
                    <mesh geometry={GEO.sphereLow} material={m.catchlight} position={[-0.04, 0.05, 0.065]} scale={[0.026, 0.03, 0.015]} />
                  </group>
                ))}
                {antenna(-1)}
                {antenna(1)}
                {/* headphones */}
                <mesh geometry={GEO.headband} material={m.plastic} castShadow />
                {earcup(-1)}
                {earcup(1)}
              </group>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}

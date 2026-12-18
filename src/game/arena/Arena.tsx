import { useEffect, useMemo, useRef, type ReactElement } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ledTexture } from './ledTexture';

export const RING_HALF = 3.9;          // inner rope square half-size (m)
const POST = RING_HALF + 0.05;
const ROPE_Y = [0.48, 0.88, 1.28];

/* shared arena materials */
const MAT = {
  canvas: new THREE.MeshStandardMaterial({ color: '#0c0c0c', roughness: 0.82 }),
  apron: new THREE.MeshStandardMaterial({ color: '#080808', roughness: 0.6 }),
  post: new THREE.MeshStandardMaterial({ color: '#141414', roughness: 0.25, metalness: 0.9 }),
  rope: new THREE.MeshStandardMaterial({ color: '#ff2a20', emissive: '#ff140c', emissiveIntensity: 2.6, roughness: 0.35 }),
  pad: new THREE.MeshStandardMaterial({ color: '#b3140f', roughness: 0.45 }),
  floor: new THREE.MeshStandardMaterial({ color: '#0a0a0a', roughness: 0.3, metalness: 0.35 }),
  barrier: new THREE.MeshStandardMaterial({ color: '#0d0d0d', roughness: 0.5, metalness: 0.4 }),
  redLine: new THREE.MeshStandardMaterial({ color: '#ff2a20', emissive: '#ff140c', emissiveIntensity: 2, roughness: 0.4 }),
  frame: new THREE.MeshStandardMaterial({ color: '#101010', roughness: 0.3, metalness: 0.8 }),
  beam: new THREE.MeshBasicMaterial({ color: '#ff2a20', transparent: true, opacity: 0.05, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }),
  beamWhite: new THREE.MeshBasicMaterial({ color: '#fff3e8', transparent: true, opacity: 0.035, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })
};

function Ring() {
  const mat = useMemo(() => {
    const t = ledTexture([{ text: 'CLAWD', size: 150, color: '#3a0b09' }, { text: 'BOXING', size: 110, color: '#3a0b09' }], 1024, 1024, '#0c0c0c');
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.82 });
  }, []);
  const apronSign = useMemo(() => new THREE.MeshBasicMaterial({
    map: ledTexture([{ text: 'CLAWD BOXING', size: 120, color: '#ff2a20' }], 2048, 256), toneMapped: false
  }), []);
  const ropes: ReactElement[] = [];
  const up = new THREE.Vector3(0, 1, 0);
  const corners: [number, number][] = [[-POST, -POST], [POST, -POST], [POST, POST], [-POST, POST]];
  corners.forEach(([x, z], i) => {
    const [nx, nz] = corners[(i + 1) % 4];
    const len = Math.hypot(nx - x, nz - z);
    const q = new THREE.Quaternion().setFromUnitVectors(up, new THREE.Vector3((nx - x) / len, 0, (nz - z) / len));
    ROPE_Y.forEach((y, j) => ropes.push(
      <mesh key={`${i}-${j}`} position={[(x + nx) / 2, y, (z + nz) / 2]} quaternion={q} material={MAT.rope} castShadow>
        <cylinderGeometry args={[0.035, 0.035, len, 10]} />
      </mesh>
    ));
  });
  return (
    <group>
      {/* platform + apron with branding */}
      <mesh position={[0, -0.32, 0]} material={MAT.apron} receiveShadow castShadow>
        <boxGeometry args={[POST * 2 + 0.7, 0.62, POST * 2 + 0.7]} />
      </mesh>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[Math.sin((i * Math.PI) / 2) * (POST + 0.352), -0.32, Math.cos((i * Math.PI) / 2) * (POST + 0.352)]} rotation={[0, (i * Math.PI) / 2, 0]} material={apronSign}>
          <planeGeometry args={[POST * 2 + 0.6, 0.5]} />
        </mesh>
      ))}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]} material={mat} receiveShadow>
        <planeGeometry args={[POST * 2 + 0.6, POST * 2 + 0.6]} />
      </mesh>
      {/* posts, glowing caps, turnbuckle pads */}
      {corners.map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, 0.8, 0]} material={MAT.post} castShadow><cylinderGeometry args={[0.09, 0.1, 1.6, 16]} /></mesh>
          <mesh position={[0, 1.62, 0]} material={MAT.rope}><cylinderGeometry args={[0.11, 0.11, 0.06, 16]} /></mesh>
          {ROPE_Y.map((y) => (
            <mesh key={y} position={[-Math.sign(x) * 0.08, y, -Math.sign(z) * 0.08]} rotation={[0, Math.atan2(-x, -z), 0]} material={MAT.pad} castShadow>
              <boxGeometry args={[0.22, 0.24, 0.16]} />
            </mesh>
          ))}
        </group>
      ))}
      {ropes}
    </group>
  );
}

/** ~760 spectators in one draw call, plus phone lights. */
function Crowd() {
  const people = useRef<THREE.InstancedMesh>(null);
  const lights = useRef<THREE.InstancedMesh>(null);
  const data = useMemo(() => {
    const seats: { x: number; y: number; z: number; ry: number; s: number }[] = [];
    for (let tier = 0; tier < 8; tier++) {
      const r = 10 + tier * 1.3, n = Math.floor((2 * Math.PI * r) / 0.75);
      for (let i = 0; i < n; i++) {
        if (Math.random() < 0.12) continue;
        const a = (i / n) * Math.PI * 2 + tier * 0.2;
        seats.push({ x: Math.sin(a) * r, y: -0.6 + tier * 0.55, z: Math.cos(a) * r, ry: a + Math.PI, s: 0.85 + Math.random() * 0.3 });
      }
    }
    return seats.slice(0, 760);
  }, []);
  const phoneIdx = useMemo(() => data.map((_, i) => i).filter(() => Math.random() < 0.09), [data]);

  useEffect(() => {
    const m = new THREE.Object3D(), c = new THREE.Color();
    data.forEach((p, i) => {
      m.position.set(p.x, p.y + 0.55 * p.s, p.z); m.rotation.set(0, p.ry, 0); m.scale.setScalar(p.s); m.updateMatrix();
      people.current!.setMatrixAt(i, m.matrix);
      c.setHSL(0, 0.15 + Math.random() * 0.2, 0.04 + Math.random() * 0.05);
      people.current!.setColorAt(i, c);
    });
    people.current!.instanceMatrix.needsUpdate = true;
    if (people.current!.instanceColor) people.current!.instanceColor.needsUpdate = true;
    phoneIdx.forEach((idx, i) => {
      const p = data[idx];
      m.position.set(p.x * 0.97, p.y + 1.05 * p.s, p.z * 0.97); m.scale.setScalar(1); m.updateMatrix();
      lights.current!.setMatrixAt(i, m.matrix);
      lights.current!.setColorAt(i, c.set(Math.random() < 0.6 ? '#ff3a2e' : '#fff1e0'));
    });
    lights.current!.instanceMatrix.needsUpdate = true;
    if (lights.current!.instanceColor) lights.current!.instanceColor.needsUpdate = true;
  }, [data, phoneIdx]);

  return (
    <group>
      <instancedMesh ref={people} args={[undefined, undefined, data.length]} receiveShadow>
        <capsuleGeometry args={[0.24, 0.5, 4, 8]} />
        <meshStandardMaterial roughness={0.9} />
      </instancedMesh>
      <instancedMesh ref={lights} args={[undefined, undefined, phoneIdx.length]}>
        <boxGeometry args={[0.06, 0.1, 0.02]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
    </group>
  );
}

/** Hanging four-sided jumbotron plus two big wall screens. */
function Screens({ subtitle }: { subtitle: string }) {
  const face = useMemo(() => new THREE.MeshBasicMaterial({
    map: ledTexture([{ text: 'CLAWD', size: 150, color: '#ff2a20' }, { text: 'BOXING', size: 112, color: '#ffffff' }, { text: subtitle, size: 48, color: '#ff6a60' }]),
    toneMapped: false
  }), [subtitle]);
  const wall = useMemo(() => new THREE.MeshBasicMaterial({
    map: ledTexture([{ text: 'CLAWD BOXING', size: 120, color: '#ff2a20' }, { text: 'FUTURE FIGHT NIGHT', size: 52, color: '#f4f2ee' }], 2048, 640),
    toneMapped: false
  }), []);
  const cube = useRef<THREE.Group>(null);
  useFrame((_, dt) => { if (cube.current) cube.current.rotation.y += dt * 0.08; });
  return (
    <group>
      <group ref={cube} position={[0, 7.2, 0]}>
        <mesh material={MAT.frame}><boxGeometry args={[3.4, 2, 3.4]} /></mesh>
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} position={[Math.sin((i * Math.PI) / 2) * 1.71, 0, Math.cos((i * Math.PI) / 2) * 1.71]} rotation={[0, (i * Math.PI) / 2, 0]} material={face}>
            <planeGeometry args={[3.2, 1.8]} />
          </mesh>
        ))}
        <mesh position={[0, -1.06, 0]} material={MAT.redLine}><boxGeometry args={[3.5, 0.06, 3.5]} /></mesh>
        <mesh position={[0, 3.6, 0]} material={MAT.frame}><cylinderGeometry args={[0.04, 0.04, 5.2, 8]} /></mesh>
      </group>
      {[-1, 1].map((s) => (
        <group key={s} position={[0, 5.5, s * 21]} rotation={[0, s > 0 ? Math.PI : 0, 0]}>
          <mesh material={MAT.frame} position={[0, 0, -0.08]}><boxGeometry args={[14.4, 4.8, 0.12]} /></mesh>
          <mesh material={wall}><planeGeometry args={[14, 4.4]} /></mesh>
        </group>
      ))}
    </group>
  );
}

/** Corner spotlights in red, a white key light over the ring, faint light shafts. */
function Lights() {
  const targets = useMemo(() => {
    const t = new THREE.Object3D(); t.position.set(0, 0, 0); return t;
  }, []);
  const red = [[-9, 9, -9], [9, 9, -9], [9, 9, 9], [-9, 9, 9]] as const;
  return (
    <>
      <primitive object={targets} />
      <ambientLight intensity={0.12} />
      <hemisphereLight args={['#3a1412', '#050505', 0.35]} />
      <spotLight
        position={[1.5, 11, 2]} target={targets} angle={0.42} penumbra={0.55} intensity={3.2} decay={0}
        color="#fff4ea" castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-bias={-0.0004}
        shadow-camera-near={4} shadow-camera-far={20}
      />
      {red.map((p, i) => (
        <spotLight key={i} position={p as unknown as [number, number, number]} target={targets} angle={0.32} penumbra={0.8} intensity={2.2} decay={0} color="#ff2a1f" />
      ))}
      {/* light shafts (cheap additive cones) */}
      {red.map((p, i) => {
        const dir = new THREE.Vector3(-p[0], -p[1], -p[2]).normalize();
        const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir);
        return (
          <mesh key={`b${i}`} position={[p[0] * 0.5, p[1] * 0.5, p[2] * 0.5]} quaternion={q} material={MAT.beam}>
            <coneGeometry args={[2.6, Math.hypot(p[0], p[1], p[2]), 24, 1, true]} />
          </mesh>
        );
      })}
      <mesh position={[0.75, 5.5, 1]} rotation={[0.13, 0, -0.13]} material={MAT.beamWhite}>
        <coneGeometry args={[4.2, 11, 32, 1, true]} />
      </mesh>
    </>
  );
}

export function Arena({ subtitle = 'PRACTICE ROUND' }: { subtitle?: string }) {
  return (
    <group>
      <color attach="background" args={['#030202']} />
      <fog attach="fog" args={['#040202', 16, 46]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.63, 0]} material={MAT.floor} receiveShadow>
        <planeGeometry args={[90, 90]} />
      </mesh>
      {/* barrier between ring and seats */}
      <mesh position={[0, -0.15, 0]} material={MAT.barrier}><cylinderGeometry args={[8.4, 8.4, 0.9, 64, 1, true]} /></mesh>
      <mesh position={[0, 0.31, 0]} rotation={[Math.PI / 2, 0, 0]} material={MAT.redLine}><torusGeometry args={[8.4, 0.03, 8, 96]} /></mesh>
      <Ring />
      <Crowd />
      <Screens subtitle={subtitle} />
      <Lights />
    </group>
  );
}

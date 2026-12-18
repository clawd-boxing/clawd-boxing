import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { Fighter, createMotion } from './character/Fighter';

/** Turntable of Clawd shadow-boxing on a lit pedestal (landing + lobby preview). */
export function ShowcaseScene({ gloveHex, spin = true }: { gloveHex: string; spin?: boolean }) {
  const motion = useMemo(() => createMotion(0, 0, 0.35, 'showcase'), []);
  const turn = useRef<Group>(null);
  useFrame((state) => {
    if (turn.current && spin) turn.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.35) * 0.55;
  });
  return (
    <>
      <color attach="background" args={['#070303']} />
      <fog attach="fog" args={['#070303', 7, 16]} />
      <ambientLight intensity={0.25} />
      <spotLight position={[2.5, 6, 4]} angle={0.45} penumbra={0.6} intensity={3.4} decay={0} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} />
      <spotLight position={[-4, 3, -3]} angle={0.5} penumbra={0.8} intensity={3.5} decay={0} color="#ff2a1f" />
      <spotLight position={[4, 2.5, -3]} angle={0.5} penumbra={0.8} intensity={2.4} decay={0} color="#ff3a2e" />
      <group ref={turn}>
        <Fighter motion={motion} gloveHex={gloveHex} />
      </group>
      <mesh position={[0, -0.06, 0]} receiveShadow>
        <cylinderGeometry args={[1.25, 1.35, 0.12, 64]} />
        <meshStandardMaterial color="#0d0d0d" roughness={0.35} metalness={0.6} />
      </mesh>
      <mesh position={[0, 0.005, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.25, 0.018, 8, 96]} />
        <meshStandardMaterial color="#ff2a20" emissive="#ff140c" emissiveIntensity={2.5} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.12, 0]} receiveShadow>
        <planeGeometry args={[30, 30]} />
        <meshStandardMaterial color="#0a0606" roughness={0.6} />
      </mesh>
    </>
  );
}

import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { AdaptiveDpr } from '@react-three/drei';
import { PCFSoftShadowMap } from 'three';
import { Link } from 'react-router-dom';
import { GameScene } from '../game/GameScene';
import { createMotion } from '../game/character/Fighter';
import { useKeyboard } from '../game/player/useKeyboard';
import type { PlayerStats } from '../game/player/PlayerController';
import { GLOVE_HEX, updateProfile, useProfile } from '../state/profile';

const ROUND_SECONDS = 180;
const SOON: Record<string, string> = { KeyQ: 'Hook', KeyE: 'Uppercut', KeyF: 'Block', Space: 'Dodge' };

export default function ArenaScreen() {
  const profile = useProfile();
  const me = useMemo(() => createMotion(0, 1.6, Math.PI), []);
  const opponent = useMemo(() => createMotion(0, -1.6, 0), []);
  const stats = useRef<PlayerStats>({ stamina: 100, sprinting: false });
  const shake = useRef(0);
  const [hud, setHud] = useState({ stamina: 100, clock: ROUND_SECONDS, round: 1, status: 'PRACTICE · FOOTWORK' });
  const [tutorial, setTutorial] = useState(!profile.tutorialSeen);
  const flash = useRef<{ text: string; until: number } | null>(null);

  const say = (text: string) => { flash.current = { text, until: performance.now() + 1400 }; };
  const held = useKeyboard((code) => { if (SOON[code]) say(`${SOON[code].toUpperCase()} · ARRIVES IN PHASE 2`); });

  // HUD refresh at 10 Hz (the 3D loop runs separately at full frame rate)
  useEffect(() => {
    const start = performance.now();
    const id = window.setInterval(() => {
      const el = (performance.now() - start) / 1000;
      const round = Math.floor(el / ROUND_SECONDS) + 1;
      const clock = Math.max(0, ROUND_SECONDS - (el % ROUND_SECONDS));
      const f = flash.current && flash.current.until > performance.now() ? flash.current.text : null;
      const status = f ?? (stats.current.sprinting ? 'SPRINTING' : stats.current.stamina < 15 ? 'OUT OF BREATH' : 'PRACTICE · FOOTWORK');
      setHud({ stamina: stats.current.stamina, clock, round, status });
    }, 100);
    return () => window.clearInterval(id);
  }, []);

  const mm = Math.floor(hud.clock / 60), ss = Math.floor(hud.clock % 60).toString().padStart(2, '0');
  const closeTutorial = () => { setTutorial(false); updateProfile({ tutorialSeen: true }); };

  return (
    <div className="arena">
      <Canvas
        shadows={{ type: PCFSoftShadowMap }}
        dpr={[1, 1.75]}
        camera={{ position: [3, 3, 7], fov: 50, near: 0.1, far: 120 }}
        onContextMenu={(e) => e.preventDefault()}
        onPointerDown={(e) => { if (e.button === 0) say('JAB · ARRIVES IN PHASE 2'); if (e.button === 2) say('HEAVY PUNCH · ARRIVES IN PHASE 2'); }}
      >
        <AdaptiveDpr pixelated />
        <GameScene me={me} opponent={opponent} held={held} stats={stats} gloveHex={GLOVE_HEX[profile.glove]} shake={shake} />
      </Canvas>

      <div className="hud">
        <div className="hud-top">
          <div className="fighter">
            <span className="name">{profile.name || 'Guest'}</span>
            <div className="bar" role="meter" aria-label="Your health" aria-valuenow={100} aria-valuemin={0} aria-valuemax={100}><i style={{ width: '100%' }} /></div>
            <div className="bar thin stam" role="meter" aria-label="Your stamina" aria-valuenow={Math.round(hud.stamina)} aria-valuemin={0} aria-valuemax={100}><i style={{ width: `${hud.stamina}%` }} /></div>
          </div>
          <div className="clock"><b>{mm}:{ss}</b><small>ROUND {hud.round} · PRACTICE</small></div>
          <div className="fighter right">
            <span className="name">Sparring partner</span>
            <div className="bar" role="meter" aria-label="Sparring partner health" aria-valuenow={100} aria-valuemin={0} aria-valuemax={100}><i style={{ width: '100%' }} /></div>
            <div className="bar thin stam"><i style={{ width: '100%' }} /></div>
          </div>
        </div>
        <Link to="/lobby" className="btn btn-ghost hud-exit">← Lobby</Link>
        <div className="hud-status" role="status">{hud.status}</div>

        {tutorial && (
          <div className="tutorial" role="dialog" aria-modal="true" aria-labelledby="tut-h">
            <div className="card">
              <p className="eyebrow">Before your first fight</p>
              <h2 id="tut-h" className="display">Controls</h2>
              <p>This build has footwork only. Punches, blocks and dodges come in Phase 2 — pressing them now shows a note instead.</p>
              <div className="controls" style={{ margin: '18px 0 22px' }}>
                {[['W A S D', 'Move'], ['Shift', 'Sprint (uses stamina)'], ['Left click', 'Jab · Phase 2'], ['Right click', 'Heavy punch · Phase 2'], ['Q', 'Hook · Phase 2'], ['E', 'Uppercut · Phase 2'], ['F', 'Block · Phase 2'], ['Space', 'Dodge · Phase 2']].map(([k, l]) => (
                  <div className="key" key={k}><span>{l}</span><kbd>{k}</kbd></div>
                ))}
              </div>
              <button type="button" className="btn btn-red" onClick={closeTutorial} autoFocus>Got it, let's go</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

import { Canvas } from '@react-three/fiber';
import { AdaptiveDpr } from '@react-three/drei';
import { Link } from 'react-router-dom';
import { Logo } from '../ui/Logo';
import { ShowcaseScene } from '../game/ShowcaseScene';
import { useProfile, GLOVE_HEX } from '../state/profile';

const PHASES = [
  { n: '01', title: 'Visual foundation', text: 'Branding, landing, lobby, the arena and the playable Clawd prototype with footwork.', live: true },
  { n: '02', title: 'Playable boxing', text: 'Jab, cross, hooks, uppercut, block, dodge, hit detection, health, stamina, knockouts.', live: false },
  { n: '03', title: 'Real multiplayer', text: '1v1 rooms on a Colyseus server. The server decides every hit, health value and result.', live: false },
  { n: '04', title: 'Progression', text: 'XP, levels, ranking, match history and unlockable gloves, saved on the backend.', live: false },
  { n: '05', title: 'Web3', text: 'Wallet linking and owned cosmetics, added after the game itself is solid.', live: false }
];

const KEYS: [string, string, boolean][] = [
  ['W A S D', 'Move', true], ['Shift', 'Sprint', true], ['Left click', 'Jab', false], ['Right click', 'Heavy punch', false],
  ['Q', 'Hook', false], ['E', 'Uppercut', false], ['F', 'Block', false], ['Space', 'Dodge', false]
];

export default function Landing() {
  const profile = useProfile();
  return (
    <>
      <header className="topbar">
        <Logo />
        <nav aria-label="Main">
          <a href="#fight">The fight</a>
          <a href="#roadmap">Roadmap</a>
          <a href="#controls">Controls</a>
          <Link to="/lobby" className="btn btn-red">Enter lobby</Link>
        </nav>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">3D boxing · Browser · Built for Base</p>
          <h1 className="display" style={{ marginTop: 22 }}>Clawd<span>Boxing.</span></h1>
          <p className="lead">Step into a red-lit ring and trade punches with another player in real time. Read their guard, slip the jab, land the counter.</p>
          <div className="hero-cta">
            <Link to="/lobby" className="btn btn-red">Enter lobby</Link>
            <Link to="/arena" className="btn btn-ghost">Practice ring</Link>
          </div>
        </div>
        <div className="hero-stage" aria-label="Clawd shadow-boxing in 3D">
          <Canvas shadows camera={{ position: [0.6, 1.55, 4.2], fov: 38 }} dpr={[1, 1.75]} onCreated={({ camera }) => camera.lookAt(0, 1.05, 0)}>
            <AdaptiveDpr pixelated />
            <ShowcaseScene gloveHex={GLOVE_HEX[profile.glove]} />
          </Canvas>
          <span className="stage-label">CLAWD · DEFAULT FIGHTER</span>
        </div>
      </section>

      <div className="strip" aria-hidden="true">
        <div>{Array.from({ length: 2 }).flatMap((_, k) => ['Jab', '×', 'Slip', '×', 'Counter', '×', 'Knockout', '×', '1v1 live', '×'].map((w, i) => <span key={`${k}-${i}`}>{w}</span>))}</div>
      </div>

      <section className="section" id="fight">
        <h2 className="display">Skill over<br />button mashing.</h2>
        <div className="grid3">
          <div><span className="tag">Combat</span><h3>Every punch is real</h3><p>Damage comes from actual hits on valid attack frames. Blocks, dodges and stamina decide who is still standing.</p></div>
          <div><span className="tag">Multiplayer</span><h3>Two players, one ring</h3><p>Matchmaking, ready-up and a live countdown. The server is the referee, so nobody can edit their own health bar.</p></div>
          <div><span className="tag">Style</span><h3>Your Clawd, your gloves</h3><p>Earn gloves, outfits and accessories as you climb. Owned cosmetics can later link to your wallet.</p></div>
        </div>
      </section>

      <section className="section" id="roadmap" style={{ paddingTop: 0 }}>
        <h2 className="display">Build status</h2>
        <div className="phases">
          {PHASES.map((p) => (
            <div className="phase" key={p.n}>
              <b>{p.n}</b>
              <h3>{p.title} {p.live ? <span className="tag tag-live">Live in this build</span> : <span className="tag">Coming</span>}</h3>
              <p>{p.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section" id="controls" style={{ paddingTop: 0 }}>
        <h2 className="display">Controls</h2>
        <div className="controls">
          {KEYS.map(([k, label, live]) => (
            <div className={`key${live ? '' : ' soon'}`} key={k}><span>{label}</span><kbd>{k}</kbd></div>
          ))}
        </div>
      </section>

      <footer className="foot"><div><span>© 2026 CLAWD BOXING</span><span>Prototype build · Phase 1</span></div></footer>
    </>
  );
}

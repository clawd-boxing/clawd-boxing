import { Canvas } from '@react-three/fiber';
import { AdaptiveDpr } from '@react-three/drei';
import { Link, useNavigate } from 'react-router-dom';
import { Logo } from '../ui/Logo';
import { ShowcaseScene } from '../game/ShowcaseScene';
import { GLOVE_HEX, updateProfile, useProfile, type GloveColor } from '../state/profile';

const GLOVES: { id: GloveColor; label: string }[] = [
  { id: 'red', label: 'Red' }, { id: 'black', label: 'Black' }, { id: 'white', label: 'White' }, { id: 'gold', label: 'Gold' }
];

export default function Lobby() {
  const profile = useProfile();
  const nav = useNavigate();
  return (
    <>
      <header className="topbar">
        <Logo />
        <nav aria-label="Lobby"><Link to="/">Home</Link><Link to="/arena" className="btn btn-red">Practice ring</Link></nav>
      </header>

      <main className="lobby">
        {/* fighter + cosmetics */}
        <section className="panel" aria-labelledby="fighter-h">
          <div className="panel-h"><span id="fighter-h">FIGHTER</span><span>CLAWD · DEFAULT</span></div>
          <div className="preview">
            <Canvas shadows camera={{ position: [0.4, 1.5, 4.0], fov: 38 }} dpr={[1, 1.75]} onCreated={({ camera }) => camera.lookAt(0, 1.05, 0)}>
              <AdaptiveDpr pixelated />
              <ShowcaseScene gloveHex={GLOVE_HEX[profile.glove]} />
            </Canvas>
          </div>
          <div className="swatches" role="group" aria-label="Glove colour">
            <span className="eyebrow" style={{ marginRight: 8 }}>Gloves</span>
            {GLOVES.map((g) => (
              <button key={g.id} type="button" className="swatch" aria-label={`${g.label} gloves`} aria-pressed={profile.glove === g.id}
                style={{ background: GLOVE_HEX[g.id] }} onClick={() => updateProfile({ glove: g.id })} />
            ))}
          </div>
          <p className="note">Glove colours are free in this build. Unlockable gloves, outfits and accessories arrive with progression (Phase 4).</p>
        </section>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* guest profile */}
          <section className="panel" aria-labelledby="profile-h">
            <div className="panel-h"><span id="profile-h">PROFILE</span><span>GUEST</span></div>
            <div className="profile">
              <div className="avatar" aria-hidden="true">{(profile.name || 'G').slice(0, 1).toUpperCase()}</div>
              <div className="field">
                <label htmlFor="pname">FIGHTER NAME</label>
                <input id="pname" value={profile.name} maxLength={16} onChange={(e) => updateProfile({ name: e.target.value })} />
              </div>
            </div>
            <div className="stats">
              <div><small>LEVEL</small><strong>—</strong></div>
              <div><small>XP</small><strong>—</strong></div>
              <div><small>WINS</small><strong>—</strong></div>
              <div><small>RANK</small><strong>—</strong></div>
            </div>
            <p className="note">Stats stay empty until the backend exists (Phase 4). They will never be calculated in the browser.</p>
          </section>

          {/* modes */}
          <section className="panel" aria-labelledby="modes-h">
            <div className="panel-h"><span id="modes-h">PLAY</span><span>MODES</span></div>
            <div className="modes">
              <div className="mode">
                <div><h3>Practice ring</h3><p>Move around the arena with your fighter. A sparring partner tracks you so you can learn the footwork.</p></div>
                <button type="button" className="btn btn-red" onClick={() => nav('/arena')}>Enter ring</button>
              </div>
              <div className="mode">
                <div><h3>Quick match</h3><p>Matchmaking against a real player. Needs the Colyseus server from Phase 3.</p></div>
                <button type="button" className="btn btn-ghost" disabled>Phase 3</button>
              </div>
              <div className="mode">
                <div><h3>Create / join room</h3><p>Private 1v1 room with a code and a ready-up check. Also Phase 3.</p></div>
                <button type="button" className="btn btn-ghost" disabled>Phase 3</button>
              </div>
              <div className="mode">
                <div><h3>Wallet</h3><p>Link a wallet to owned cosmetics. Comes after the core game works (Phase 5).</p></div>
                <button type="button" className="btn btn-ghost" disabled>Phase 5</button>
              </div>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}

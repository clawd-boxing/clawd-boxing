import type { MutableRefObject } from 'react';
import { Arena } from './arena/Arena';
import { Fighter, type Motion } from './character/Fighter';
import { PlayerController, type PlayerStats } from './player/PlayerController';
import { FightCamera } from './camera/FightCamera';

/** The practice arena: you, a sparring partner who tracks you, and the fight camera. */
export function GameScene({ me, opponent, held, stats, gloveHex, shake }: {
  me: Motion; opponent: Motion; held: MutableRefObject<Set<string>>; stats: MutableRefObject<PlayerStats>; gloveHex: string; shake: MutableRefObject<number>;
}) {
  return (
    <>
      <Arena subtitle="PRACTICE ROUND" />
      <Fighter motion={me} gloveHex={gloveHex} />
      <Fighter motion={opponent} gloveHex="#1a1a1a" />
      <PlayerController me={me} opponent={opponent} held={held} stats={stats} />
      <FightCamera me={me} opponent={opponent} shake={shake} />
    </>
  );
}

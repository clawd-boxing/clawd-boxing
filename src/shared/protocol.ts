/**
 * Message and state shapes shared by client and the future Colyseus server (Phase 3).
 * Nothing here talks to a network yet. The server will own health, stamina,
 * damage and match results; clients only send inputs.
 */
export type AttackKind = 'jab' | 'cross' | 'hookL' | 'hookR' | 'uppercut';

export interface InputFrame {
  seq: number;          // client input sequence, for reconciliation
  moveX: number;        // -1..1, camera-relative strafe
  moveZ: number;        // -1..1, camera-relative forward
  sprint: boolean;
  block: boolean;
  dodge: boolean;
  attack: AttackKind | null;
}

export interface FighterState {
  id: string;
  name: string;
  x: number;
  z: number;
  yaw: number;
  health: number;       // 0..100, server-authoritative
  stamina: number;      // 0..100, server-authoritative
  action: string;       // current animation state name
}

export type MatchPhase = 'waiting' | 'ready' | 'countdown' | 'fighting' | 'knockout' | 'finished';

export interface MatchState {
  phase: MatchPhase;
  round: number;
  clock: number;        // seconds left in round
  fighters: FighterState[];
  winnerId: string | null;
}

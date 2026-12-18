import { useSyncExternalStore } from 'react';

/**
 * Local guest profile. Phase 1 keeps it in localStorage only.
 * Progression values (XP, wins, rank) are NOT trusted from the client:
 * from Phase 4 they come from the backend and this store only caches them.
 */
export type GloveColor = 'red' | 'black' | 'white' | 'gold';

export interface Profile {
  name: string;
  glove: GloveColor;
  tutorialSeen: boolean;
}

const KEY = 'clawd-boxing/profile';
const DEFAULTS: Profile = { name: 'Guest', glove: 'red', tutorialSeen: false };

function load(): Profile {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...DEFAULTS, ...JSON.parse(raw) } : DEFAULTS;
  } catch {
    return DEFAULTS;
  }
}

let current: Profile = load();
const listeners = new Set<() => void>();

export function updateProfile(patch: Partial<Profile>) {
  current = { ...current, ...patch };
  try { localStorage.setItem(KEY, JSON.stringify(current)); } catch { /* private mode */ }
  listeners.forEach((l) => l());
}

export function useProfile(): Profile {
  return useSyncExternalStore(
    (cb) => { listeners.add(cb); return () => listeners.delete(cb); },
    () => current
  );
}

export const GLOVE_HEX: Record<GloveColor, string> = {
  red: '#d81e18',
  black: '#1a1a1a',
  white: '#eeeeee',
  gold: '#d9a23a'
};

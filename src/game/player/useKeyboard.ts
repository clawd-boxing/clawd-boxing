import { useEffect, useRef } from 'react';

/**
 * Tracks held keys by KeyboardEvent.code. Prevents the browser defaults that
 * would fight the game (Space scrolling, Shift-select, F quick-find) while the
 * arena is open, and ignores keys typed into form fields.
 */
const GAME_KEYS = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'Space', 'ShiftLeft', 'ShiftRight', 'KeyF', 'KeyQ', 'KeyE', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);

export function useKeyboard(onPress?: (code: string) => void) {
  const held = useRef(new Set<string>());
  const cb = useRef(onPress);
  cb.current = onPress;

  useEffect(() => {
    const typing = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      return !!el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable);
    };
    const down = (e: KeyboardEvent) => {
      if (typing(e) || !GAME_KEYS.has(e.code)) return;
      e.preventDefault();
      if (!held.current.has(e.code)) cb.current?.(e.code);
      held.current.add(e.code);
    };
    const up = (e: KeyboardEvent) => { held.current.delete(e.code); };
    const clear = () => held.current.clear();
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', clear);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', clear);
    };
  }, []);

  return held;
}

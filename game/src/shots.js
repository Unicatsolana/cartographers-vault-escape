// Screenshot presets: ?shot=cover|shadow|keypad|out poses the real
// game state mid-escape so screenshots are honest renders of play,
// not mock-ups. Normal play never passes a shot parameter.

import { give, say } from './puzzles.js';

export function applyShot(state, name) {
  if (!name) return false;
  state.phase = 'play';
  if (name === 'cover') {
    // Mid-escape: drawer and vent open, orrery wound, lamp near the
    // notch so the shadow digits read on the wall.
    state.flags.rugLifted = true;
    state.flags.drawerOpen = true;
    state.flags.ventOpen = true;
    state.flags.orreryWound = true;
    state.flags.note1Read = true;
    give(state, 'brassKey');
    give(state, 'screwdriver');
    give(state, 'crank');
    state.lamp = 0.72;
    state.timeLeft = 487;
    state.elapsed = 113;
    say(state, 'The orrery shadow sharpens into three digits: 7 · 2 · 9');
    return true;
  }
  if (name === 'shadow') {
    state.flags.rugLifted = true;
    state.flags.drawerOpen = true;
    state.flags.ventOpen = true;
    state.flags.orreryWound = true;
    give(state, 'brassKey');
    give(state, 'screwdriver');
    give(state, 'crank');
    state.lamp = 0.72;
    state.dials = [7, 2, 0];
    state.panel = 'safe';
    state.timeLeft = 452;
    state.elapsed = 148;
    return true;
  }
  if (name === 'keypad') {
    state.flags.rugLifted = true;
    state.flags.drawerOpen = true;
    state.flags.ventOpen = true;
    state.flags.orreryWound = true;
    state.flags.safeOpen = true;
    state.flags.fuseIn = true;
    give(state, 'brassKey');
    give(state, 'screwdriver');
    give(state, 'crank');
    give(state, 'ironKey');
    give(state, 'fuse');
    state.keypad = '114';
    state.panel = 'keypad';
    state.timeLeft = 301;
    state.elapsed = 299;
    return true;
  }
  if (name === 'out') {
    state.flags.rugLifted = true;
    state.flags.drawerOpen = true;
    state.flags.ventOpen = true;
    state.flags.orreryWound = true;
    state.flags.safeOpen = true;
    state.flags.fuseIn = true;
    state.flags.keypadDone = true;
    state.flags.doorOpen = true;
    give(state, 'brassKey');
    give(state, 'screwdriver');
    give(state, 'crank');
    give(state, 'ironKey');
    give(state, 'fuse');
    state.phase = 'won';
    state.timeLeft = 264;
    state.elapsed = 336;
    return true;
  }
  return false;
}

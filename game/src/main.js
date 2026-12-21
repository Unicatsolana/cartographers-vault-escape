// The Cartographer's Vault — input, timing, and the lock chain.
// You escape by aiming a lamp: the orrery's shadow, thrown on the
// wall at the right angle, is the safe combination.

import { drawRoom, HOTSPOTS, inventorySlot, lampX, W, H } from './room.js';
import { drawPanel, drawScreens, panelButtons, screenButton } from './panels.js';
import {
  freshState, give, say, nextHint, shadowClarity,
  SAFE_CODE, DOOR_CODE,
} from './puzzles.js';
import { applyShot } from './shots.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

let state = freshState();
const shotName = new URLSearchParams(location.search).get('shot');
const shotMode = applyShot(state, shotName);

function announce(text) {
  statusEl.textContent = text;
}

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
}
window.addEventListener('resize', resize);
resize();

// Letterbox transform: logical 1280x720 fitted into the window.
function view() {
  const scale = Math.min(canvas.width / W, canvas.height / H);
  return {
    scale,
    ox: (canvas.width - W * scale) / 2,
    oy: (canvas.height - H * scale) / 2,
  };
}

function toLogical(ev) {
  const rect = canvas.getBoundingClientRect();
  const px = (ev.clientX - rect.left) * (canvas.width / rect.width);
  const py = (ev.clientY - rect.top) * (canvas.height / rect.height);
  const v = view();
  return { x: (px - v.ox) / v.scale, y: (py - v.oy) / v.scale };
}

function inRect(p, r) {
  return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
}

function restart() {
  state = freshState();
  state.phase = 'play';
  say(state, 'The door seals behind you. Ten minutes to midnight.');
  announce('New game. Ten minutes to midnight.');
}

function useHint() {
  if (state.phase !== 'play' || state.panel) return;
  state.hintsUsed++;
  state.timeLeft = Math.max(1, state.timeLeft - 30);
  say(state, `Hint: ${nextHint(state)}`);
  sfx.beep(true);
}

function wrong(text) {
  state.wrongTries++;
  say(state, text);
  sfx.locked();
}

// ---- the lock chain -------------------------------------------------

function clickHotspot(id) {
  const f = state.flags;
  const sel = state.selected;
  switch (id) {
    case 'rug': {
      if (!f.rugLifted) {
        f.rugLifted = true;
        sfx.click();
        say(state, 'Under the curled corner: a brass key, still warm from the lamp.');
      } else if (!state.inventory.includes('brassKey') && !f.drawerOpen) {
        give(state, 'brassKey');
        state.selected = 'brassKey';
        sfx.pickup();
        say(state, 'Brass key taken. One lock in this room is its size.');
      } else {
        say(state, 'Just rug now. The pattern is a coastline, if you squint.');
        sfx.click();
      }
      break;
    }
    case 'drawer': {
      if (f.drawerOpen) {
        state.panel = 'note1';
        f.note1Read = true;
        sfx.click();
      } else if (sel === 'brassKey') {
        f.drawerOpen = true;
        state.selected = null;
        sfx.unlock();
        give(state, 'screwdriver');
        say(state, 'The drawer sighs open: a screwdriver, and a note. Click the drawer to read it.');
        announce('Drawer open. Screwdriver taken.');
      } else {
        wrong('Locked. A small brass keyhole, recently oiled.');
      }
      break;
    }
    case 'vent': {
      if (f.ventOpen) {
        say(state, 'Empty dark. Whatever lived here left with the crank.');
        sfx.click();
      } else if (sel === 'screwdriver') {
        f.ventOpen = true;
        state.selected = null;
        sfx.screw();
        give(state, 'crank');
        say(state, 'Four screws, one crank handle hiding in the duct. Taken.');
        announce('Vent open. Crank handle taken.');
      } else {
        wrong('Screwed shut. The screw heads are bright from use.');
      }
      break;
    }
    case 'orrery': {
      if (f.orreryWound) {
        const clarity = shadowClarity(state);
        if (clarity > 0.85) {
          say(state, `The rings' shadow reads true on the wall: ${SAFE_CODE.join(' · ')}`);
        } else {
          say(state, 'The rings turn, but their shadow smears. Move the lamp along its rail.');
        }
        sfx.chime();
      } else if (sel === 'crank') {
        f.orreryWound = true;
        state.selected = null;
        sfx.crank();
        setTimeout(() => sfx.chime(), 550);
        say(state, 'The orrery wakes. Its shadow crawls across the wall as the lamp moves.');
        announce('Orrery wound. Drag the lamp.');
      } else {
        wrong('Brass rings, planets, and an empty crank socket.');
      }
      break;
    }
    case 'safe': {
      if (f.safeOpen) {
        state.panel = 'note2';
        f.note2Read = true;
        sfx.click();
      } else {
        state.panel = 'safe';
        sfx.click();
      }
      break;
    }
    case 'clock':
      state.panel = 'clock';
      sfx.click();
      break;
    case 'painting':
      state.panel = 'painting';
      sfx.click();
      break;
    case 'shelf':
      say(state, 'Atlases of invented countries. Vane shelved fiction by coastline length.');
      sfx.click();
      break;
    case 'fusebox': {
      if (f.fuseIn) {
        say(state, 'The fuse hums. The keypad has power.');
        sfx.click();
      } else if (sel === 'fuse') {
        f.fuseIn = true;
        state.selected = null;
        sfx.power();
        say(state, 'The fuse seats with a click. Beside the door, the keypad wakes green.');
        announce('Keypad powered.');
      } else {
        wrong('An empty fuse socket, and a smell of hot dust.');
      }
      break;
    }
    case 'keypad': {
      if (!f.fuseIn) {
        wrong('Dead glass. No power reaches the keypad.');
      } else if (f.keypadDone) {
        say(state, 'OPEN. The seal is released; the iron key does the rest.');
        sfx.beep(true);
      } else {
        state.panel = 'keypad';
        sfx.beep(true);
      }
      break;
    }
    case 'door': {
      if (f.doorOpen) break;
      if (!f.keypadDone) {
        wrong('Sealed. The wheel will not turn while the keypad sleeps.');
      } else if (sel === 'ironKey') {
        f.doorOpen = true;
        state.phase = 'won';
        sfx.door();
        setTimeout(() => sfx.win(), 500);
        announce('You escaped.');
      } else {
        wrong('Unsealed, but the iron keyhole still wants its key. Select it first.');
      }
      break;
    }
    default:
      break;
  }
}

function clickPanelButton(id) {
  const f = state.flags;
  if (id === 'close') {
    state.panel = null;
    sfx.click();
    return;
  }
  if (id.startsWith('dial')) {
    const i = Number(id.slice(4));
    state.dials[i] = (state.dials[i] + 1) % 10;
    sfx.dial();
    return;
  }
  if (id === 'trySafe') {
    if (state.dials.every((d, i) => d === SAFE_CODE[i])) {
      f.safeOpen = true;
      state.panel = null;
      give(state, 'ironKey');
      give(state, 'fuse');
      sfx.unlock();
      say(state, 'The safe swings open: an iron key, a fuse, and a second note. Click the safe to read it.');
      announce('Safe open. Iron key and fuse taken.');
    } else {
      wrong('The handle turns a quarter inch and stops. Wrong digits.');
    }
    return;
  }
  if (id.startsWith('key')) {
    const k = id.slice(3);
    if (k === 'C') {
      state.keypad = '';
      sfx.beep(false);
    } else if (k === '⌫') {
      state.keypad = state.keypad.slice(0, -1);
      sfx.dial();
    } else if (state.keypad.length < 4) {
      state.keypad += k;
      sfx.beep(true);
      if (state.keypad.length === 4) {
        if (state.keypad === DOOR_CODE) {
          f.keypadDone = true;
          state.panel = null;
          sfx.unlock();
          say(state, 'Eleven forty-seven. The seal releases with a deep clunk. Now the iron key.');
          announce('Keypad accepted. Turn the iron key in the door.');
        } else {
          state.keypad = '';
          wrong('The keypad buzzes red. That minute meant nothing to this door.');
        }
      }
    }
  }
}

// ---- pointer --------------------------------------------------------

let draggingLamp = false;

function hotspotAt(p) {
  // Lamp first: its grab zone rides with it.
  const lx = lampX(state);
  if (p.x >= lx - 44 && p.x <= lx + 44 && p.y >= 66 && p.y <= 196) return 'lamp';
  for (const h of HOTSPOTS) {
    if (h.id === 'lamp') continue;
    if (inRect(p, h)) return h.id;
  }
  return null;
}

canvas.addEventListener('pointerdown', (ev) => {
  const p = toLogical(ev);
  if (state.phase !== 'play') {
    const b = screenButton(state);
    if (b && inRect(p, b)) {
      sfx.click();
      restart();
    }
    return;
  }
  if (state.panel) {
    const b = panelButtons(state).find(btn => inRect(p, btn));
    if (b) clickPanelButton(b.id);
    return;
  }
  // Inventory + buttons strip.
  if (p.y >= 640) {
    for (let i = 0; i < state.inventory.length; i++) {
      if (inRect(p, inventorySlot(i))) {
        const item = state.inventory[i];
        state.selected = state.selected === item ? null : item;
        sfx.click();
        return;
      }
    }
    if (inRect(p, { x: 880, y: 648, w: 140, h: 60 })) { useHint(); return; }
    if (inRect(p, { x: 1040, y: 648, w: 140, h: 60 })) { restart(); return; }
    return;
  }
  const id = hotspotAt(p);
  if (id === 'lamp') {
    draggingLamp = true;
    canvas.setPointerCapture(ev.pointerId);
    moveLamp(p.x);
    return;
  }
  if (id) clickHotspot(id);
});

function moveLamp(x) {
  const before = shadowClarity(state);
  state.lamp = Math.min(1, Math.max(0, (x - 220) / 840));
  const after = shadowClarity(state);
  if (state.flags.orreryWound && !state.flags.safeOpen
      && before <= 0.85 && after > 0.85) {
    say(state, `The shadow locks into focus: ${SAFE_CODE.join(' · ')} — three digits for the safe.`);
    sfx.chime();
    announce('The shadow shows the safe combination.');
  }
}

canvas.addEventListener('pointermove', (ev) => {
  const p = toLogical(ev);
  if (draggingLamp) {
    moveLamp(p.x);
    return;
  }
  state.hover = state.phase === 'play' && !state.panel && p.y < 640
    ? hotspotAt(p)
    : null;
});

canvas.addEventListener('pointerup', () => { draggingLamp = false; });
canvas.addEventListener('pointercancel', () => { draggingLamp = false; });

// ---- keyboard -------------------------------------------------------

window.addEventListener('keydown', (ev) => {
  const k = ev.key;
  if (state.phase !== 'play') {
    if (k === 'Enter' || k === ' ') { sfx.click(); restart(); }
    return;
  }
  if (k === 'Escape') { state.panel = null; return; }
  if (state.panel === 'keypad' && /^[0-9]$/.test(k)) {
    clickPanelButton(`key${k}`);
    return;
  }
  if (state.panel === 'keypad' && k === 'Backspace') {
    clickPanelButton('key⌫');
    return;
  }
  if (state.panel) return;
  if (k === 'h' || k === 'H') useHint();
  else if (k === 'r' || k === 'R') restart();
  else if (k === 'ArrowLeft') moveLamp(lampX(state) - 18);
  else if (k === 'ArrowRight') moveLamp(lampX(state) + 18);
  else if (/^[1-5]$/.test(k)) {
    const item = state.inventory[Number(k) - 1];
    if (item) {
      state.selected = state.selected === item ? null : item;
      sfx.click();
    }
  }
});

// ---- loop -----------------------------------------------------------

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shotMode && state.phase === 'play') {
    state.elapsed += dt;
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      state.phase = 'lost';
      state.panel = null;
      sfx.lose();
      announce('Midnight. The vault seals.');
    }
  }
  const v = view();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0b0e14';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(v.scale, 0, 0, v.scale, v.ox, v.oy);
  const t = shotMode ? 2.4 : now / 1000;
  drawRoom(ctx, state, t);
  drawPanel(ctx, state);
  drawScreens(ctx, state, t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

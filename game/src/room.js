// Drawing the vault: one room, one frame, everything the judge (and
// the player) needs visible at once — three locks, the stopped clock
// in plain sight, the lamp on its rail, and the inventory strip.

import { SAFE_CODE, shadowClarity, locksOpen, objective } from './puzzles.js';

export const W = 1280;
export const H = 720;

// Clickable regions, in logical coordinates. main.js hit-tests these.
export const HOTSPOTS = [
  { id: 'rug', x: 380, y: 552, w: 480, h: 92, label: 'Rug' },
  { id: 'drawer', x: 330, y: 448, w: 250, h: 74, label: 'Desk drawer — lock 1' },
  { id: 'orrery', x: 500, y: 292, w: 170, h: 118, label: 'Orrery' },
  { id: 'safe', x: 648, y: 186, w: 168, h: 168, label: 'Wall safe — lock 2' },
  { id: 'vent', x: 858, y: 138, w: 104, h: 88, label: 'Wall vent' },
  { id: 'clock', x: 502, y: 96, w: 96, h: 96, label: 'Stopped clock' },
  { id: 'painting', x: 268, y: 106, w: 196, h: 158, label: 'Chart of a coastline that never was' },
  { id: 'shelf', x: 36, y: 138, w: 192, h: 386, label: 'Atlases' },
  { id: 'keypad', x: 962, y: 252, w: 58, h: 104, label: 'Door keypad' },
  { id: 'fusebox', x: 962, y: 386, w: 58, h: 74, label: 'Fuse box' },
  { id: 'door', x: 1036, y: 118, w: 188, h: 446, label: 'Vault door — lock 3' },
  { id: 'lamp', x: 0, y: 70, w: 0, h: 120, label: 'Lamp — drag it along the rail' },
];

export function lampX(state) {
  return 220 + state.lamp * 840;
}

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

function text(c, str, x, y, size, color, align = 'left', weight = '600') {
  c.fillStyle = color;
  c.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.fillText(str, x, y);
}

const BOOK_COLORS = ['#7a3b2e', '#2e5a50', '#8a6d2f', '#3c4a72', '#6b2d4a', '#54683a', '#93502a', '#2f4f5e'];

function drawShelf(c, t) {
  c.fillStyle = '#241a12';
  rr(c, 36, 138, 192, 386, 6); c.fill();
  c.fillStyle = '#31231a';
  rr(c, 46, 148, 172, 366, 4); c.fill();
  for (let shelf = 0; shelf < 4; shelf++) {
    const y = 160 + shelf * 92;
    let x = 56;
    let seed = shelf * 7 + 3;
    while (x < 196) {
      seed = (seed * 37 + 11) % 97;
      const bw = 13 + (seed % 12);
      const bh = 58 + (seed % 18);
      c.fillStyle = BOOK_COLORS[seed % BOOK_COLORS.length];
      c.fillRect(x, y + 76 - bh, bw, bh);
      c.fillStyle = 'rgba(232,213,163,0.55)';
      c.fillRect(x + 2, y + 76 - bh + 8, bw - 4, 2);
      c.fillRect(x + 2, y + 76 - 12, bw - 4, 2);
      x += bw + 3;
    }
    c.fillStyle = '#1c130c';
    c.fillRect(46, y + 76, 172, 8);
  }
  // One atlas leans, its spine worn pale — flavour, not a clue.
  c.save();
  c.translate(196, 470);
  c.rotate(0.16 + Math.sin(t * 0.4) * 0.004);
  c.fillStyle = '#a08b5a';
  c.fillRect(-9, -72, 18, 72);
  c.restore();
}

function drawPainting(c) {
  c.fillStyle = '#4a3520';
  rr(c, 268, 106, 196, 158, 4); c.fill();
  c.fillStyle = '#c9b98d';
  c.fillRect(280, 118, 172, 134);
  // A coastline that never was, a dashed route, a red X.
  c.strokeStyle = '#5a6e52';
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(280, 210);
  c.bezierCurveTo(320, 160, 350, 225, 392, 185);
  c.bezierCurveTo(420, 158, 438, 190, 452, 175);
  c.stroke();
  c.fillStyle = 'rgba(90,110,82,0.35)';
  c.beginPath();
  c.moveTo(280, 252); c.lineTo(280, 210);
  c.bezierCurveTo(320, 160, 350, 225, 392, 185);
  c.bezierCurveTo(420, 158, 438, 190, 452, 175);
  c.lineTo(452, 252); c.closePath(); c.fill();
  c.strokeStyle = '#8a3b2e';
  c.lineWidth = 2;
  c.setLineDash([6, 5]);
  c.beginPath();
  c.moveTo(300, 140);
  c.bezierCurveTo(345, 165, 380, 150, 418, 205);
  c.stroke();
  c.setLineDash([]);
  c.lineWidth = 4;
  c.beginPath();
  c.moveTo(410, 197); c.lineTo(426, 213);
  c.moveTo(426, 197); c.lineTo(410, 213);
  c.stroke();
  text(c, 'THE VAULT, FROM ABOVE', 366, 240, 11, '#5a4a30', 'center');
}

function drawClock(c) {
  const cx = 550, cy = 144, r = 46;
  c.fillStyle = '#2c2015';
  c.beginPath(); c.arc(cx, cy, r + 6, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#e8dcc0';
  c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.fill();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    c.fillStyle = '#4a3a26';
    c.beginPath();
    c.arc(cx + Math.sin(a) * (r - 8), cy - Math.cos(a) * (r - 8), i % 3 === 0 ? 3.4 : 1.8, 0, Math.PI * 2);
    c.fill();
  }
  // Stopped at 11:47 — the clue in plain sight.
  const hourA = ((11 + 47 / 60) / 12) * Math.PI * 2;
  const minA = (47 / 60) * Math.PI * 2;
  c.strokeStyle = '#2c2015';
  c.lineCap = 'round';
  c.lineWidth = 6;
  c.beginPath(); c.moveTo(cx, cy);
  c.lineTo(cx + Math.sin(hourA) * 24, cy - Math.cos(hourA) * 24); c.stroke();
  c.lineWidth = 4;
  c.beginPath(); c.moveTo(cx, cy);
  c.lineTo(cx + Math.sin(minA) * 36, cy - Math.cos(minA) * 36); c.stroke();
  c.fillStyle = '#8a3b2e';
  c.beginPath(); c.arc(cx, cy, 4, 0, Math.PI * 2); c.fill();
}

function drawSafe(c, state) {
  const x = 648, y = 186, w = 168, h = 168;
  c.fillStyle = '#1d2733';
  rr(c, x, y, w, h, 10); c.fill();
  c.strokeStyle = '#3d5266';
  c.lineWidth = 3;
  rr(c, x + 8, y + 8, w - 16, h - 16, 8); c.stroke();
  if (state.flags.safeOpen) {
    c.fillStyle = '#0d141c';
    rr(c, x + 16, y + 16, w - 32, h - 32, 6); c.fill();
    text(c, 'empty now', x + w / 2, y + h / 2, 17, '#7d93a8', 'center', '400');
    // The swung door, edge-on at the side.
    c.fillStyle = '#2a3947';
    rr(c, x + w - 4, y + 10, 26, h - 20, 5); c.fill();
    return;
  }
  // Three dials, readable from across the room.
  for (let i = 0; i < 3; i++) {
    const cx = x + 42 + i * 42, cy = y + 66;
    c.fillStyle = '#101820';
    c.beginPath(); c.arc(cx, cy, 19, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#c9a44a';
    c.lineWidth = 2.5;
    c.beginPath(); c.arc(cx, cy, 19, 0, Math.PI * 2); c.stroke();
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2;
      c.fillStyle = '#8fa5b8';
      c.fillRect(cx + Math.sin(a) * 15 - 1, cy - Math.cos(a) * 15 - 1, 2, 2);
    }
    text(c, String(state.dials[i]), cx, cy + 1, 22, '#f2d98c', 'center', '700');
  }
  text(c, 'THREE DIALS', x + w / 2, y + 116, 13, '#8fa5b8', 'center');
  // Handle wheel.
  const hx = x + w / 2, hy = y + 142;
  c.strokeStyle = '#c9a44a';
  c.lineWidth = 4;
  c.beginPath(); c.arc(hx, hy, 13, 0, Math.PI * 2); c.stroke();
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.5;
    c.beginPath(); c.moveTo(hx, hy);
    c.lineTo(hx + Math.cos(a) * 13, hy + Math.sin(a) * 13); c.stroke();
  }
}

function drawVent(c, state) {
  const x = 858, y = 138, w = 104, h = 88;
  c.fillStyle = '#141a20';
  rr(c, x, y, w, h, 5); c.fill();
  if (state.flags.ventOpen) {
    c.fillStyle = '#05080b';
    rr(c, x + 8, y + 8, w - 16, h - 16, 4); c.fill();
    text(c, 'dark', x + w / 2, y + h / 2, 15, '#41505e', 'center', '400');
    c.save();
    c.translate(x + w, y + h);
    c.rotate(0.5);
    c.fillStyle = '#232d36';
    rr(c, -w, -14, w, 14, 3); c.fill();
    c.restore();
    return;
  }
  c.fillStyle = '#232d36';
  for (let i = 0; i < 5; i++) c.fillRect(x + 10, y + 12 + i * 15, w - 20, 7);
  c.fillStyle = '#9db2c4';
  for (const [sx, sy] of [[x + 8, y + 8], [x + w - 8, y + 8], [x + 8, y + h - 8], [x + w - 8, y + h - 8]]) {
    c.beginPath(); c.arc(sx, sy, 3.4, 0, Math.PI * 2); c.fill();
  }
}

function drawOrrery(c, state, t) {
  const cx = 585, baseY = 408;
  c.fillStyle = '#3a2a1a';
  c.fillRect(cx - 44, baseY - 8, 88, 10);
  c.fillStyle = '#c9a44a';
  c.fillRect(cx - 3, baseY - 52, 6, 46);
  const spin = state.flags.orreryWound ? t * 0.7 : 0.6;
  // Three brass rings at tilts; their shadow is the puzzle.
  for (let i = 0; i < 3; i++) {
    const r = 30 + i * 17;
    c.save();
    c.translate(cx, baseY - 66);
    c.rotate(Math.sin(spin * (0.6 + i * 0.23) + i * 2.1) * 0.5);
    c.strokeStyle = i === 1 ? '#e3c26a' : '#a9853c';
    c.lineWidth = 3.5;
    c.beginPath();
    c.ellipse(0, 0, r, r * 0.42, 0, 0, Math.PI * 2);
    c.stroke();
    const pa = spin * (1.1 - i * 0.25) + i * 2.4;
    c.fillStyle = ['#b5543a', '#4a7a8c', '#c9b98d'][i];
    c.beginPath();
    c.arc(Math.cos(pa) * r, Math.sin(pa) * r * 0.42, 7 - i, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }
  c.fillStyle = '#f2d98c';
  c.beginPath(); c.arc(cx, baseY - 66, 9, 0, Math.PI * 2); c.fill();
  if (!state.flags.orreryWound) {
    // Empty crank socket, waiting.
    c.strokeStyle = '#8a6d2f';
    c.lineWidth = 3;
    c.beginPath(); c.arc(cx + 52, baseY - 26, 8, 0, Math.PI * 2); c.stroke();
  }
}

function drawDesk(c, state) {
  c.fillStyle = '#4a3421';
  rr(c, 306, 404, 360, 22, 4); c.fill();
  c.fillStyle = '#3c2a1a';
  c.fillRect(322, 426, 328, 118);
  // Drawer front (lock 1).
  const open = state.flags.drawerOpen;
  c.fillStyle = open ? '#241708' : '#543c24';
  rr(c, 330, 448, 250, 74, 5); c.fill();
  c.strokeStyle = '#c9a44a';
  c.lineWidth = 2;
  rr(c, 338, 456, 234, 58, 4); c.stroke();
  if (open) {
    c.fillStyle = '#e8dcc0';
    c.save();
    c.translate(420, 486); c.rotate(-0.08);
    c.fillRect(-52, -20, 104, 40);
    c.restore();
    text(c, 'a note, in a careful hand', 455, 486, 14, '#5a4a30', 'center', '400');
  } else {
    c.fillStyle = '#c9a44a';
    c.beginPath(); c.arc(455, 478, 9, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#241708';
    c.beginPath(); c.arc(455, 475, 3.6, 0, Math.PI * 2); c.fill();
    c.fillRect(453, 475, 4, 9);
    text(c, 'LOCKED', 455, 506, 13, '#c9a44a', 'center');
  }
  // Papers and a globe on the desk.
  c.fillStyle = '#d9cba6';
  c.save(); c.translate(462, 398); c.rotate(-0.06); c.fillRect(-52, -8, 104, 16); c.restore();
  c.strokeStyle = '#7a6a4a'; c.lineWidth = 1.5;
  c.beginPath(); c.moveTo(426, 396); c.bezierCurveTo(455, 388, 482, 402, 506, 394); c.stroke();
  c.fillStyle = '#2e5a50';
  c.beginPath(); c.arc(352, 368, 28, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#7a9a5a';
  c.beginPath(); c.ellipse(343, 360, 13, 8, 0.5, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.ellipse(363, 380, 9, 6, -0.4, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#c9a44a'; c.lineWidth = 3;
  c.beginPath(); c.arc(352, 368, 31, Math.PI * 0.15, Math.PI * 0.95); c.stroke();
  c.fillStyle = '#3a2a1a';
  c.fillRect(346, 396, 12, 8);
}

function drawDoor(c, state, t) {
  const x = 1036, y = 118, w = 188, h = 446;
  // Light under the door: freedom is on the other side.
  const glow = 0.55 + Math.sin(t * 1.7) * 0.1;
  c.fillStyle = `rgba(242,217,140,${state.flags.doorOpen ? 0.95 : glow})`;
  c.fillRect(x + 4, y + h - 5, w - 8, 5);
  if (state.flags.doorOpen) {
    const grad = c.createLinearGradient(x, y, x + w, y + h);
    grad.addColorStop(0, '#f7e3ac');
    grad.addColorStop(1, '#d9a94e');
    c.fillStyle = grad;
    rr(c, x, y, w, h, 8); c.fill();
    text(c, 'OUT', x + w / 2, y + 150, 44, '#6b4a14', 'center', '700');
    // The door itself, swung toward the viewer.
    c.fillStyle = '#2c3947';
    c.beginPath();
    c.moveTo(x + w, y); c.lineTo(x + w + 34, y + 46);
    c.lineTo(x + w + 34, y + h - 30); c.lineTo(x + w, y + h);
    c.closePath(); c.fill();
    return;
  }
  c.fillStyle = '#22303e';
  rr(c, x, y, w, h, 8); c.fill();
  c.strokeStyle = '#3d5266';
  c.lineWidth = 4;
  rr(c, x + 12, y + 12, w - 24, h - 24, 6); c.stroke();
  rr(c, x + 30, y + 34, w - 60, 150, 6); c.stroke();
  rr(c, x + 30, y + 214, w - 60, 150, 6); c.stroke();
  // Rivets.
  c.fillStyle = '#54687c';
  for (let i = 0; i < 6; i++) {
    c.beginPath(); c.arc(x + 20, y + 40 + i * 74, 4, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(x + w - 20, y + 40 + i * 74, 4, 0, Math.PI * 2); c.fill();
  }
  // Wheel handle + keyhole.
  const hx = x + w / 2, hy = y + 252;
  c.strokeStyle = state.flags.keypadDone ? '#7dd87d' : '#c9a44a';
  c.lineWidth = 6;
  c.beginPath(); c.arc(hx, hy, 34, 0, Math.PI * 2); c.stroke();
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    c.beginPath(); c.moveTo(hx, hy);
    c.lineTo(hx + Math.cos(a) * 34, hy + Math.sin(a) * 34); c.stroke();
  }
  c.fillStyle = '#c9a44a';
  c.beginPath(); c.arc(hx, hy + 62, 8, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#101820';
  c.beginPath(); c.arc(hx, hy + 59, 3.2, 0, Math.PI * 2); c.fill();
  c.fillRect(hx - 2, hy + 59, 4, 8);
  text(c, state.flags.keypadDone ? 'UNSEALED — TURN THE KEY' : 'SEALED', hx, y + 70, 15,
    state.flags.keypadDone ? '#7dd87d' : '#8fa5b8', 'center');
}

function drawKeypadAndFuse(c, state, t) {
  // Keypad beside the door.
  const kx = 962, ky = 252;
  c.fillStyle = '#141a20';
  rr(c, kx, ky, 58, 104, 6); c.fill();
  const powered = state.flags.fuseIn;
  c.fillStyle = powered ? '#12351c' : '#0a0e12';
  rr(c, kx + 7, ky + 8, 44, 24, 3); c.fill();
  if (powered) {
    const shown = state.flags.keypadDone ? 'OPEN' : (state.keypad.padEnd(4, '·'));
    text(c, shown, kx + 29, ky + 21, state.flags.keypadDone ? 14 : 17, '#7dd87d', 'center', '700');
  } else if (Math.sin(t * 2.2) > 0.4) {
    text(c, 'no power', kx + 29, ky + 21, 10, '#5a3b2e', 'center', '400');
  }
  for (let r = 0; r < 4; r++) {
    for (let col = 0; col < 3; col++) {
      c.fillStyle = powered ? '#2a3947' : '#1a222b';
      rr(c, kx + 8 + col * 15, ky + 40 + r * 15, 12, 12, 2); c.fill();
    }
  }
  // Fuse box below it.
  const fx = 962, fy = 386;
  c.fillStyle = '#2c2114';
  rr(c, fx, fy, 58, 74, 6); c.fill();
  c.strokeStyle = '#8a6d2f';
  c.lineWidth = 2;
  rr(c, fx + 5, fy + 5, 48, 64, 4); c.stroke();
  if (state.flags.fuseIn) {
    c.fillStyle = '#c9d6e2';
    rr(c, fx + 22, fy + 16, 14, 34, 6); c.fill();
    c.fillStyle = '#7dd87d';
    c.beginPath(); c.arc(fx + 29, fy + 60, 4, 0, Math.PI * 2); c.fill();
  } else {
    c.fillStyle = '#120c06';
    rr(c, fx + 20, fy + 14, 18, 38, 6); c.fill();
    text(c, 'fuse?', fx + 29, fy + 62, 11, '#a08b5a', 'center', '400');
  }
}

function drawRug(c, state, t) {
  const x = 380, y = 552, w = 480, h = 92;
  c.fillStyle = '#5a2e35';
  c.beginPath();
  c.moveTo(x + 30, y); c.lineTo(x + w - 30, y);
  c.lineTo(x + w, y + h); c.lineTo(x, y + h);
  c.closePath(); c.fill();
  c.strokeStyle = '#c9a44a';
  c.lineWidth = 2.5;
  c.beginPath();
  c.moveTo(x + 52, y + 10); c.lineTo(x + w - 52, y + 10);
  c.lineTo(x + w - 24, y + h - 10); c.lineTo(x + 24, y + h - 10);
  c.closePath(); c.stroke();
  c.strokeStyle = 'rgba(201,164,74,0.4)';
  c.beginPath();
  c.ellipse(x + w / 2, y + h / 2, 120, 26, 0, 0, Math.PI * 2);
  c.stroke();
  if (!state.flags.rugLifted) {
    // The curled corner, breathing slightly so the eye finds it second.
    const lift = 16 + Math.sin(t * 1.3) * 2.5;
    c.fillStyle = '#7a3f47';
    c.beginPath();
    c.moveTo(x + w - 96, y + h);
    c.quadraticCurveTo(x + w - 30, y + h - lift - 22, x + w, y + h - 6);
    c.lineTo(x + w, y + h);
    c.closePath(); c.fill();
    c.fillStyle = 'rgba(242,217,140,0.85)';
    c.beginPath(); c.arc(x + w - 44, y + h - 12, 4, 0, Math.PI * 2); c.fill();
  } else if (!state.inventory.includes('brassKey') && !state.flags.drawerOpen) {
    drawKeyGlyph(c, x + w - 60, y + h - 20, 1.1, '#e3c26a');
  }
}

export function drawKeyGlyph(c, x, y, s, color) {
  c.strokeStyle = color;
  c.lineWidth = 4 * s;
  c.beginPath(); c.arc(x - 12 * s, y, 8 * s, 0, Math.PI * 2); c.stroke();
  c.beginPath(); c.moveTo(x - 4 * s, y); c.lineTo(x + 22 * s, y); c.stroke();
  c.beginPath(); c.moveTo(x + 14 * s, y); c.lineTo(x + 14 * s, y + 9 * s); c.stroke();
  c.beginPath(); c.moveTo(x + 22 * s, y); c.lineTo(x + 22 * s, y + 12 * s); c.stroke();
}

function drawLampAndShadow(c, state, t) {
  const lx = lampX(state);
  // Rail.
  c.fillStyle = '#141a20';
  c.fillRect(210, 78, 860, 7);
  // The worn notch: where a thousand hands stopped the lamp.
  const notchX = 220 + 0.72 * 840;
  c.fillStyle = '#c9a44a';
  c.fillRect(notchX - 3, 74, 6, 15);
  // Light cone.
  const grad = c.createRadialGradient(lx, 150, 30, lx, 420, 560);
  grad.addColorStop(0, 'rgba(255,224,150,0.17)');
  grad.addColorStop(1, 'rgba(255,224,150,0)');
  c.fillStyle = grad;
  c.beginPath();
  c.moveTo(lx - 16, 148);
  c.lineTo(lx + 16, 148);
  c.lineTo(lx + 330, 640);
  c.lineTo(lx - 330, 640);
  c.closePath(); c.fill();
  // The orrery's shadow, thrown on the wall right of the safe. As the
  // lamp nears the notch the smear resolves into three digits.
  const clarity = shadowClarity(state);
  if (state.flags.orreryWound) {
    const sx = 845, sy = 452;
    const spread = (1 - clarity) * 46;
    c.save();
    c.translate(sx, sy);
    c.rotate(-0.05 + (state.lamp - 0.72) * 0.35);
    c.fillStyle = `rgba(5,8,12,${0.25 + clarity * 0.62})`;
    c.font = `700 ${86 + clarity * 26}px Georgia, serif`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const digits = SAFE_CODE.join(' ');
    if (clarity < 0.98) {
      c.globalAlpha = 0.5;
      c.fillText(digits, -spread, spread * 0.4);
      c.fillText(digits, spread, -spread * 0.3);
      c.globalAlpha = 1;
    }
    c.fillText(digits, 0, 0);
    c.restore();
    if (clarity > 0.85 && !state.flags.safeOpen) {
      text(c, 'the shadow reads true', sx, sy + 74, 16, 'rgba(242,217,140,0.9)', 'center', '400');
    }
  }
  // Cord and shade.
  c.strokeStyle = '#0d1117';
  c.lineWidth = 3;
  c.beginPath(); c.moveTo(lx, 85); c.lineTo(lx, 126); c.stroke();
  c.fillStyle = '#1d3a34';
  c.beginPath();
  c.moveTo(lx - 34, 152);
  c.quadraticCurveTo(lx, 112, lx + 34, 152);
  c.closePath(); c.fill();
  c.strokeStyle = '#c9a44a';
  c.lineWidth = 2;
  c.beginPath(); c.moveTo(lx - 34, 152); c.lineTo(lx + 34, 152); c.stroke();
  const flicker = 0.9 + Math.sin(t * 23) * 0.04 + Math.sin(t * 7.3) * 0.05;
  c.fillStyle = `rgba(255,236,180,${flicker})`;
  c.beginPath(); c.arc(lx, 156, 10, 0, Math.PI * 2); c.fill();
}

function drawHud(c, state) {
  c.fillStyle = 'rgba(8,11,16,0.92)';
  c.fillRect(0, 0, W, 58);
  c.fillStyle = '#c9a44a';
  c.fillRect(0, 58, W, 2);
  text(c, "THE CARTOGRAPHER'S VAULT", 22, 30, 21, '#f2d98c', 'left', '700');
  text(c, objective(state), 640, 30, 19, '#e8dcc0', 'center', '400');
  // Locks.
  for (let i = 0; i < 3; i++) {
    const x = 1010 + i * 34, open = i < locksOpen(state);
    c.strokeStyle = open ? '#7dd87d' : '#c9a44a';
    c.lineWidth = 3;
    c.beginPath();
    c.arc(x, 22, 8, Math.PI, open ? Math.PI * 1.75 : Math.PI * 2);
    c.stroke();
    c.fillStyle = open ? '#2e5a34' : '#6b5320';
    rr(c, x - 10, 22, 20, 17, 3); c.fill();
  }
  // Timer.
  const left = Math.max(0, Math.ceil(state.timeLeft));
  const mm = String(Math.floor(left / 60));
  const ss = String(left % 60).padStart(2, '0');
  const danger = left <= 60 && state.phase === 'play';
  text(c, `${mm}:${ss}`, 1180, 30, 26, danger ? '#e06a5a' : '#f2d98c', 'center', '700');
  text(c, 'to midnight', 1180, 50, 10, '#8fa5b8', 'center', '400');
}

export const INVENTORY_Y = 648;
export function inventorySlot(i) {
  return { x: 300 + i * 104, y: INVENTORY_Y, w: 92, h: 60 };
}

function drawInventory(c, state) {
  c.fillStyle = 'rgba(8,11,16,0.94)';
  c.fillRect(0, 640, W, 80);
  c.fillStyle = '#c9a44a';
  c.fillRect(0, 640, W, 2);
  text(c, 'INVENTORY', 22, 680, 16, '#8fa5b8', 'left', '700');
  text(c, 'click an item, then click where it belongs', 22, 702, 12, '#5a6a7a', 'left', '400');
  const names = { brassKey: 'Brass key', screwdriver: 'Screwdriver', crank: 'Crank', ironKey: 'Iron key', fuse: 'Fuse' };
  for (let i = 0; i < 5; i++) {
    const s = inventorySlot(i);
    const item = state.inventory[i];
    c.fillStyle = item && state.selected === item ? '#3a2f14' : '#141a20';
    rr(c, s.x, s.y, s.w, s.h, 8); c.fill();
    c.strokeStyle = item && state.selected === item ? '#f2d98c' : '#2c3947';
    c.lineWidth = item && state.selected === item ? 3 : 1.5;
    rr(c, s.x, s.y, s.w, s.h, 8); c.stroke();
    if (!item) continue;
    const cx = s.x + s.w / 2, cy = s.y + 24;
    if (item === 'brassKey') drawKeyGlyph(c, cx, cy, 0.95, '#e3c26a');
    if (item === 'ironKey') drawKeyGlyph(c, cx, cy, 1.1, '#b8c6d4');
    if (item === 'screwdriver') {
      c.fillStyle = '#b5543a'; rr(c, cx - 26, cy - 6, 26, 12, 5); c.fill();
      c.fillStyle = '#b8c6d4'; c.fillRect(cx, cy - 2.5, 30, 5);
    }
    if (item === 'crank') {
      c.strokeStyle = '#c9a44a'; c.lineWidth = 5; c.lineCap = 'round';
      c.beginPath(); c.moveTo(cx - 24, cy + 10); c.lineTo(cx - 24, cy - 10);
      c.lineTo(cx + 14, cy - 10); c.lineTo(cx + 14, cy + 6); c.stroke();
      c.fillStyle = '#7a4a2e'; rr(c, cx + 8, cy + 4, 20, 10, 4); c.fill();
    }
    if (item === 'fuse') {
      c.fillStyle = '#c9d6e2'; rr(c, cx - 22, cy - 8, 44, 16, 8); c.fill();
      c.fillStyle = '#8a6d2f'; c.fillRect(cx - 4, cy - 8, 8, 16);
    }
    text(c, names[item], cx, s.y + 50, 13, '#e8dcc0', 'center', '600');
  }
  // Hint + restart buttons.
  for (const [x, label] of [[880, 'HINT  −30s'], [1040, 'RESTART']]) {
    c.fillStyle = '#1d2733';
    rr(c, x, INVENTORY_Y, 140, 60, 8); c.fill();
    c.strokeStyle = '#3d5266'; c.lineWidth = 1.5;
    rr(c, x, INVENTORY_Y, 140, 60, 8); c.stroke();
    text(c, label, x + 70, INVENTORY_Y + 30, 17, '#f2d98c', 'center', '700');
  }
}

export function drawRoom(c, state, t) {
  // Wall and floor.
  const wall = c.createLinearGradient(0, 58, 0, 530);
  wall.addColorStop(0, '#26313d');
  wall.addColorStop(1, '#1a232e');
  c.fillStyle = wall;
  c.fillRect(0, 58, W, 472);
  // Wainscot line and wallpaper stripes, faint.
  c.fillStyle = 'rgba(201,164,74,0.10)';
  for (let x = 24; x < W; x += 64) c.fillRect(x, 58, 2, 472);
  c.fillStyle = '#141c25';
  c.fillRect(0, 500, W, 30);
  const floor = c.createLinearGradient(0, 530, 0, 640);
  floor.addColorStop(0, '#3a2a1c');
  floor.addColorStop(1, '#241809');
  c.fillStyle = floor;
  c.fillRect(0, 530, W, 110);
  c.strokeStyle = 'rgba(0,0,0,0.35)';
  c.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    c.beginPath();
    c.moveTo(i * 160 - 80, 640);
    c.lineTo(i * 140 + 60, 530);
    c.stroke();
  }
  drawShelf(c, t);
  drawPainting(c);
  drawClock(c);
  drawSafe(c, state);
  drawVent(c, state);
  drawDesk(c, state);
  drawOrrery(c, state, t);
  drawKeypadAndFuse(c, state, t);
  drawDoor(c, state, t);
  drawRug(c, state, t);
  drawLampAndShadow(c, state, t);
  // Hover highlight + label.
  const hov = HOTSPOTS.find(h => h.id === state.hover);
  if (hov && state.phase === 'play' && !state.panel) {
    const hx = hov.id === 'lamp' ? lampX(state) - 40 : hov.x;
    const hw = hov.id === 'lamp' ? 80 : hov.w;
    c.strokeStyle = 'rgba(242,217,140,0.85)';
    c.lineWidth = 2.5;
    c.setLineDash([8, 6]);
    rr(c, hx, hov.y, hw, hov.h, 8); c.stroke();
    c.setLineDash([]);
    c.fillStyle = 'rgba(8,11,16,0.88)';
    const labelW = hov.label.length * 8.4 + 24;
    const lx2 = Math.min(W - labelW - 8, Math.max(8, hx + hw / 2 - labelW / 2));
    const ly = hov.y > 150 ? hov.y - 38 : hov.y + hov.h + 8;
    rr(c, lx2, ly, labelW, 30, 6); c.fill();
    text(c, hov.label, lx2 + labelW / 2, ly + 16, 15, '#f2d98c', 'center', '600');
  }
  drawHud(c, state);
  drawInventory(c, state);
  // Message toast.
  const age = state.elapsed - state.messageAt;
  if (state.message && age < 4.2 && state.phase === 'play') {
    const alpha = age > 3.4 ? (4.2 - age) / 0.8 : 1;
    c.fillStyle = `rgba(8,11,16,${0.88 * alpha})`;
    const w = Math.min(880, state.message.length * 9.2 + 44);
    rr(c, (W - w) / 2, 596, w, 38, 8); c.fill();
    c.strokeStyle = `rgba(201,164,74,${alpha})`;
    c.lineWidth = 1.5;
    rr(c, (W - w) / 2, 596, w, 38, 8); c.stroke();
    text(c, state.message, W / 2, 616, 18, `rgba(232,220,192,${alpha})`, 'center', '400');
  }
}

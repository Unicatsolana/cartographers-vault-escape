// Close-up panels: the safe dials, the door keypad, the two notes,
// the stopped clock — plus title, win and lose screens. Each panel
// lists its own buttons so main.js can hit-test one shared shape.

import { W, H } from './room.js';
import { score } from './puzzles.js';

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

function text(c, str, x, y, size, color, align = 'center', weight = '600') {
  c.fillStyle = color;
  c.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.fillText(str, x, y);
}

function dim(c) {
  c.fillStyle = 'rgba(4,6,10,0.72)';
  c.fillRect(0, 0, W, H);
}

function card(c, w, h) {
  const x = (W - w) / 2, y = (H - h) / 2;
  c.fillStyle = '#18222d';
  rr(c, x, y, w, h, 16); c.fill();
  c.strokeStyle = '#c9a44a';
  c.lineWidth = 2.5;
  rr(c, x, y, w, h, 16); c.stroke();
  return { x, y, w, h };
}

function button(c, b, label, accent = false) {
  c.fillStyle = accent ? '#3a2f14' : '#22303e';
  rr(c, b.x, b.y, b.w, b.h, 10); c.fill();
  c.strokeStyle = accent ? '#f2d98c' : '#3d5266';
  c.lineWidth = 2;
  rr(c, b.x, b.y, b.w, b.h, 10); c.stroke();
  text(c, label, b.x + b.w / 2, b.y + b.h / 2 + 1, b.size || 24, '#f2d98c', 'center', '700');
}

// Returns the clickable buttons for the open panel.
export function panelButtons(state) {
  if (!state.panel) return [];
  const cx = W / 2, cy = H / 2;
  if (state.panel === 'safe') {
    const btns = [];
    for (let i = 0; i < 3; i++) {
      btns.push({ id: `dial${i}`, x: cx - 190 + i * 140, y: cy - 70, w: 110, h: 140 });
    }
    btns.push({ id: 'trySafe', x: cx - 130, y: cy + 100, w: 260, h: 58, size: 22 });
    btns.push({ id: 'close', x: cx - 70, y: cy + 176, w: 140, h: 46, size: 18 });
    return btns;
  }
  if (state.panel === 'keypad') {
    const btns = [];
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'];
    keys.forEach((k, i) => {
      btns.push({
        id: `key${k}`,
        x: cx - 150 + (i % 3) * 104,
        y: cy - 84 + Math.floor(i / 3) * 84,
        w: 92, h: 72, size: 30,
      });
    });
    btns.push({ id: 'close', x: cx - 70, y: cy + 268, w: 140, h: 46, size: 18 });
    return btns;
  }
  return [{ id: 'close', x: cx - 80, y: cy + 150, w: 160, h: 52, size: 20 }];
}

export function drawPanel(c, state) {
  if (!state.panel) return;
  dim(c);
  const cx = W / 2, cy = H / 2;
  const btns = panelButtons(state);

  if (state.panel === 'safe') {
    card(c, 560, 520);
    text(c, 'WALL SAFE', cx, cy - 208, 34, '#f2d98c', 'center', '700');
    text(c, 'Click a dial to turn it. The shadow knew the numbers.', cx, cy - 168, 18, '#b8c6d4', 'center', '400');
    for (let i = 0; i < 3; i++) {
      const b = btns[i];
      const dcx = b.x + b.w / 2, dcy = b.y + b.h / 2;
      c.fillStyle = '#101820';
      c.beginPath(); c.arc(dcx, dcy, 56, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#c9a44a'; c.lineWidth = 4;
      c.beginPath(); c.arc(dcx, dcy, 56, 0, Math.PI * 2); c.stroke();
      for (let k = 0; k < 10; k++) {
        const a = (k / 10) * Math.PI * 2;
        c.fillStyle = k === state.dials[i] ? '#f2d98c' : '#54687c';
        c.beginPath();
        c.arc(dcx + Math.sin(a) * 44, dcy - Math.cos(a) * 44, k === state.dials[i] ? 5 : 3, 0, Math.PI * 2);
        c.fill();
      }
      text(c, String(state.dials[i]), dcx, dcy + 2, 58, '#f2d98c', 'center', '700');
      text(c, '▲ turn', dcx, dcy + 84, 15, '#8fa5b8', 'center', '400');
    }
    button(c, btns[3], 'TRY THE HANDLE', true);
    button(c, btns[4], 'STEP BACK');
    return;
  }

  if (state.panel === 'keypad') {
    card(c, 460, 680);
    text(c, 'DOOR KEYPAD', cx, cy - 296, 32, '#f2d98c', 'center', '700');
    c.fillStyle = '#0d2a16';
    rr(c, cx - 150, cy - 262, 300, 64, 8); c.fill();
    const shown = state.flags.keypadDone ? 'OPEN' : state.keypad.padEnd(4, '·').split('').join(' ');
    text(c, shown, cx, cy - 228, 42, '#7dd87d', 'center', '700');
    text(c, 'Four digits. The clock in this room stopped at one minute.', cx, cy - 172, 16, '#b8c6d4', 'center', '400');
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'];
    keys.forEach((k, i) => button(c, btns[i], k));
    button(c, btns[12], 'STEP BACK');
    return;
  }

  if (state.panel === 'note1' || state.panel === 'note2') {
    const { x, y } = card(c, 620, 460);
    c.fillStyle = '#e8dcc0';
    rr(c, x + 36, y + 36, 548, 300, 6); c.fill();
    c.strokeStyle = 'rgba(90,74,48,0.35)';
    c.lineWidth = 1;
    for (let i = 0; i < 6; i++) {
      c.beginPath();
      c.moveTo(x + 66, y + 110 + i * 38);
      c.lineTo(x + 554, y + 110 + i * 38);
      c.stroke();
    }
    if (state.panel === 'note1') {
      text(c, 'SHADOWS COUNT WHAT', cx, y + 118, 34, '#3c2f1c', 'center', '700');
      text(c, 'LIGHT FORGETS.', cx, y + 160, 34, '#3c2f1c', 'center', '700');
      text(c, 'Wind the rings. Drag the lamp to the worn notch.', cx, y + 222, 21, '#5a4a30', 'center', '400');
      text(c, 'Read the wall, not the brass.', cx, y + 256, 21, '#5a4a30', 'center', '400');
      text(c, '— E. Vane, cartographer', cx, y + 306, 18, '#8a6d4a', 'center', '400');
    } else {
      text(c, 'THE DOOR REMEMBERS', cx, y + 118, 34, '#3c2f1c', 'center', '700');
      text(c, 'THE MINUTE THE CLOCK DIED.', cx, y + 160, 30, '#3c2f1c', 'center', '700');
      text(c, 'It has been telling you the time all along.', cx, y + 222, 21, '#5a4a30', 'center', '400');
      text(c, 'Feed the keypad first. Then turn my iron key.', cx, y + 256, 21, '#5a4a30', 'center', '400');
      text(c, '— E. Vane', cx, y + 306, 18, '#8a6d4a', 'center', '400');
    }
    button(c, btns[0], 'PUT IT DOWN');
    return;
  }

  if (state.panel === 'clock') {
    card(c, 520, 460);
    text(c, 'THE STOPPED CLOCK', cx, cy - 182, 30, '#f2d98c', 'center', '700');
    const ccx = cx, ccy = cy - 20, r = 104;
    c.fillStyle = '#e8dcc0';
    c.beginPath(); c.arc(ccx, ccy, r, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#4a3520'; c.lineWidth = 8;
    c.beginPath(); c.arc(ccx, ccy, r, 0, Math.PI * 2); c.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      text(c, String(i === 0 ? 12 : i), ccx + Math.sin(a) * (r - 24), ccy - Math.cos(a) * (r - 24),
        24, '#4a3a26', 'center', '700');
    }
    const hourA = ((11 + 47 / 60) / 12) * Math.PI * 2;
    const minA = (47 / 60) * Math.PI * 2;
    c.strokeStyle = '#2c2015'; c.lineCap = 'round';
    c.lineWidth = 11;
    c.beginPath(); c.moveTo(ccx, ccy);
    c.lineTo(ccx + Math.sin(hourA) * 56, ccy - Math.cos(hourA) * 56); c.stroke();
    c.lineWidth = 7;
    c.beginPath(); c.moveTo(ccx, ccy);
    c.lineTo(ccx + Math.sin(minA) * 84, ccy - Math.cos(minA) * 84); c.stroke();
    text(c, 'Eleven forty-seven. It never ticked again.', cx, cy + 122, 20, '#b8c6d4', 'center', '400');
    button(c, btns[0], 'STEP BACK');
    return;
  }

  if (state.panel === 'painting') {
    card(c, 620, 460);
    text(c, 'A COASTLINE THAT NEVER WAS', cx, cy - 182, 28, '#f2d98c', 'center', '700');
    text(c, 'Vane charted places she invented, then hid her', cx, cy - 110, 21, '#e8dcc0', 'center', '400');
    text(c, 'real vault behind the fiction. The dashed route ends', cx, cy - 76, 21, '#e8dcc0', 'center', '400');
    text(c, 'at a red X — roughly where you are standing.', cx, cy - 42, 21, '#e8dcc0', 'center', '400');
    text(c, 'No numbers here. She was never that careless.', cx, cy + 22, 19, '#8fa5b8', 'center', '400');
    button(c, btns[0], 'STEP BACK');
  }
}

export function drawScreens(c, state, t) {
  const cx = W / 2;
  if (state.phase === 'title') {
    c.fillStyle = 'rgba(4,6,10,0.58)';
    c.fillRect(0, 0, W, H);
    text(c, "THE CARTOGRAPHER'S", cx, 196, 64, '#f2d98c', 'center', '700');
    text(c, 'VAULT', cx, 262, 84, '#f2d98c', 'center', '700');
    text(c, 'One room. Three locks. Ten minutes to midnight.', cx, 330, 26, '#e8dcc0', 'center', '400');
    text(c, 'Click what looks loose. Drag the lamp. Read the shadows.', cx, 368, 21, '#b8c6d4', 'center', '400');
    const pulse = 0.75 + Math.sin(t * 2.4) * 0.25;
    c.fillStyle = `rgba(58,47,20,${pulse})`;
    rr(c, cx - 170, 424, 340, 72, 12); c.fill();
    c.strokeStyle = '#f2d98c'; c.lineWidth = 2.5;
    rr(c, cx - 170, 424, 340, 72, 12); c.stroke();
    text(c, 'STEP INSIDE', cx, 461, 30, '#f2d98c', 'center', '700');
    text(c, 'mouse + keyboard · H for a hint (−30s) · R to restart', cx, 540, 17, '#8fa5b8', 'center', '400');
  }
  if (state.phase === 'won' || state.phase === 'lost') {
    c.fillStyle = state.phase === 'won' ? 'rgba(30,22,4,0.55)' : 'rgba(4,6,10,0.78)';
    c.fillRect(0, 0, W, H);
    if (state.phase === 'won') {
      text(c, 'YOU ARE OUT', cx, 220, 76, '#f2d98c', 'center', '700');
      const left = Math.max(0, Math.ceil(state.timeLeft));
      text(c, `Escaped with ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')} to spare · ${state.hintsUsed} hint${state.hintsUsed === 1 ? '' : 's'} · score ${score(state)}`,
        cx, 292, 26, '#e8dcc0', 'center', '400');
      text(c, 'The shadow on the wall keeps the combination. You keep the story.', cx, 338, 21, '#b8c6d4', 'center', '400');
    } else {
      text(c, 'MIDNIGHT', cx, 220, 76, '#e06a5a', 'center', '700');
      text(c, 'The vault seals itself, politely, forever.', cx, 292, 26, '#e8dcc0', 'center', '400');
      text(c, 'The clock on the wall was never the only one counting.', cx, 338, 21, '#b8c6d4', 'center', '400');
    }
    c.fillStyle = '#3a2f14';
    rr(c, cx - 170, 404, 340, 72, 12); c.fill();
    c.strokeStyle = '#f2d98c'; c.lineWidth = 2.5;
    rr(c, cx - 170, 404, 340, 72, 12); c.stroke();
    text(c, 'PLAY AGAIN', cx, 441, 30, '#f2d98c', 'center', '700');
  }
}

export function screenButton(state) {
  const cx = W / 2;
  if (state.phase === 'title') return { id: 'start', x: cx - 170, y: 424, w: 340, h: 72 };
  if (state.phase === 'won' || state.phase === 'lost') return { id: 'restart', x: cx - 170, y: 404, w: 340, h: 72 };
  return null;
}

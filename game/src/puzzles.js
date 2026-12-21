// The vault's logic: one room, three locks, one chain of clues.
//
// The chain (each step is readable from the room itself):
//   1. A brass key hides under the rug's lifted corner.
//   2. It opens the desk drawer: a screwdriver and a note —
//      "SHADOWS COUNT WHAT LIGHT FORGETS. MOVE THE LAMP."
//   3. The screwdriver opens the wall vent: a crank handle.
//   4. The crank winds the orrery. Its rings only cast a readable
//      shadow when the hanging lamp is dragged to the worn notch on
//      its rail — the shadow on the wall spells the safe's three digits.
//      (The novel mechanic: you read a combination off a shadow you
//      aim yourself, not off a note.)
//   5. The wall safe's three dials take those digits: inside, an iron
//      key, a fuse, and a second note — "THE DOOR REMEMBERS THE
//      MINUTE THE CLOCK DIED."
//   6. The fuse powers the door keypad. The wall clock stopped at
//      11:47, in plain sight the whole game. Type 1147, turn the iron
//      key, and walk out.
//
// Ten minutes on the clock. A hint costs 30 seconds and only ever
// names the next step, never the answer outright.

export const SAFE_CODE = [7, 2, 9];
export const DOOR_CODE = '1147';
export const LAMP_NOTCH = 0.72; // lamp position (0..1 along its rail) where the shadow reads true
export const TIME_LIMIT = 600; // seconds

export const ITEMS = {
  brassKey: { name: 'Brass key', glyph: 'key' },
  screwdriver: { name: 'Screwdriver', glyph: 'driver' },
  crank: { name: 'Crank handle', glyph: 'crank' },
  ironKey: { name: 'Iron key', glyph: 'ironkey' },
  fuse: { name: 'Fuse', glyph: 'fuse' },
};

export function freshState() {
  return {
    phase: 'title', // title | play | won | lost
    timeLeft: TIME_LIMIT,
    elapsed: 0,
    inventory: [],
    selected: null,
    flags: {
      rugLifted: false,
      drawerOpen: false,
      ventOpen: false,
      orreryWound: false,
      safeOpen: false,
      fuseIn: false,
      keypadDone: false,
      doorOpen: false,
      note1Read: false,
      note2Read: false,
    },
    lamp: 0.3, // 0..1 along the rail
    dials: [0, 0, 0],
    keypad: '',
    panel: null, // null | 'safe' | 'keypad' | 'note1' | 'note2' | 'clock' | 'painting'
    message: '',
    messageAt: -99,
    hintsUsed: 0,
    wrongTries: 0,
    hover: null,
  };
}

// How readable the orrery's shadow is right now: 0 = smear, 1 = digits.
export function shadowClarity(state) {
  if (!state.flags.orreryWound) return 0;
  const d = Math.abs(state.lamp - LAMP_NOTCH);
  return Math.max(0, 1 - d / 0.16);
}

export function locksOpen(state) {
  return (state.flags.drawerOpen ? 1 : 0)
    + (state.flags.safeOpen ? 1 : 0)
    + (state.flags.doorOpen ? 1 : 0);
}

// The objective line: always the next readable step, never a spoiler
// beyond what the room has already told the player.
export function objective(state) {
  const f = state.flags;
  if (state.phase === 'won') return 'You are out. The vault keeps its maps.';
  if (state.phase === 'lost') return 'The vault seals at midnight.';
  if (!f.rugLifted) return 'Search the room. Something here is not lying flat.';
  if (!state.inventory.includes('brassKey') && !f.drawerOpen) return 'Take what the rug was hiding.';
  if (!f.drawerOpen) return 'The brass key fits one lock in this room.';
  if (!f.ventOpen) return 'A screwdriver, and screws that look loose.';
  if (!f.orreryWound) return 'The crank belongs to something that turns.';
  if (!f.safeOpen) return 'Drag the lamp along its rail. Watch the wall, not the rings.';
  if (!f.fuseIn) return 'The keypad is dead. The safe held something for that.';
  if (!f.keypadDone) return 'The door remembers the minute the clock died.';
  if (!f.doorOpen) return 'Turn the iron key.';
  return 'Walk out.';
}

const HINTS = [
  [s => !s.flags.rugLifted, 'The rug corner curls up. Click it.'],
  [s => !s.flags.drawerOpen, 'Select the brass key, then click the desk drawer.'],
  [s => !s.flags.ventOpen, 'Select the screwdriver, then click the wall vent.'],
  [s => !s.flags.orreryWound, 'Select the crank, then click the orrery on the desk.'],
  [s => !s.flags.safeOpen, 'Drag the lamp right, toward the worn notch. The orrery shadow sharpens into three digits for the safe dials.'],
  [s => !s.flags.fuseIn, 'Select the fuse, then click the fuse box beside the door.'],
  [s => !s.flags.keypadDone, 'Click the wall clock. It stopped at a minute worth typing.'],
  [s => !s.flags.doorOpen, 'Select the iron key, then click the door.'],
];

export function nextHint(state) {
  for (const [test, text] of HINTS) if (test(state)) return text;
  return 'You already know the way out.';
}

export function say(state, text) {
  state.message = text;
  state.messageAt = state.elapsed;
}

export function give(state, item) {
  if (!state.inventory.includes(item)) state.inventory.push(item);
}

export function score(state) {
  const base = Math.max(0, Math.round(state.timeLeft)) * 10;
  return Math.max(0, base - state.hintsUsed * 150 - state.wrongTries * 40);
}

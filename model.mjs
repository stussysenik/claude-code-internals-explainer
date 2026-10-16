export const TRACK = { x: -150, y: -70, w: 300, d: 140, r: 46 };
export const RADIUS = TRACK.r;
export const ARC = (Math.PI / 2) * RADIUS;
export const STRAIGHT_X = TRACK.w - 2 * RADIUS;
export const STRAIGHT_Y = TRACK.d - 2 * RADIUS;
export const PERIMETER =
  2 * STRAIGHT_X + 2 * STRAIGHT_Y + 2 * Math.PI * RADIUS;

export const SEGMENTS = [
  { end: STRAIGHT_X },
  { end: STRAIGHT_X + ARC },
  { end: STRAIGHT_X + ARC + STRAIGHT_Y },
  { end: STRAIGHT_X + 2 * ARC + STRAIGHT_Y },
  { end: 2 * STRAIGHT_X + 2 * ARC + STRAIGHT_Y },
  { end: 2 * STRAIGHT_X + 3 * ARC + STRAIGHT_Y },
  { end: 2 * STRAIGHT_X + 3 * ARC + 2 * STRAIGHT_Y },
  { end: PERIMETER },
];

export const STATIONS = {
  printer: { name: "printer", s: 24, label: "F · result printer" },
  desk: { name: "desk", s: 164, label: "A · prompt desk" },
  dock: { name: "dock", s: 304, label: "B · loading dock" },
  cabinet: { name: "cabinet", s: 504.5, label: "C · model cabinet" },
  gate: { name: "gate", s: 692, label: "D · permission gate" },
  hold: { name: "hold", s: 669, label: "D · carriage hold" },
  bench: { name: "bench", s: 737.6, label: "E · tool bench" },
};

export const STEPS = [
  "You type a prompt into the chat box.",
  "Claude Code assembles context: system prompt, tools, CLAUDE.md, memory, message.",
  "One API call leaves for the model with the whole conversation.",
  "stop_reason routes the turn: tool_use keeps working; end_turn answers.",
  "Gated edits and Bash wait for your permission.",
  "The selected tool runs locally.",
  "The tool result is appended for the next call.",
  "Loop: every cycle is another full API call.",
  "end_turn: the final answer appears in your terminal.",
  "Auto-compact summarizes history near the context limit.",
];

const wrap = (s) => ((s % PERIMETER) + PERIMETER) % PERIMETER;

export function alongTrack(input) {
  const s = wrap(input);
  const [b0, b1, b2, b3, b4, b5, b6, b7] = SEGMENTS.map((x) => x.end);
  if (s < b0) return { x: 104 - s, y: 70, dx: -1, dy: 0 };
  if (s < b1) {
    const a = Math.PI / 2 + (s - b0) / RADIUS;
    return { x: -104 + RADIUS * Math.cos(a), y: 24 + RADIUS * Math.sin(a), dx: -Math.sin(a), dy: Math.cos(a) };
  }
  if (s < b2) return { x: -150, y: 24 - (s - b1), dx: 0, dy: -1 };
  if (s < b3) {
    const a = Math.PI + (s - b2) / RADIUS;
    return { x: -104 + RADIUS * Math.cos(a), y: -24 + RADIUS * Math.sin(a), dx: -Math.sin(a), dy: Math.cos(a) };
  }
  if (s < b4) return { x: -104 + (s - b3), y: -70, dx: 1, dy: 0 };
  if (s < b5) {
    const a = (3 * Math.PI) / 2 + (s - b4) / RADIUS;
    return { x: 104 + RADIUS * Math.cos(a), y: -24 + RADIUS * Math.sin(a), dx: -Math.sin(a), dy: Math.cos(a) };
  }
  if (s < b6) return { x: 150, y: -24 + (s - b5), dx: 0, dy: 1 };
  const a = (s - b6) / RADIUS;
  return { x: 104 + RADIUS * Math.cos(a), y: 24 + RADIUS * Math.sin(a), dx: -Math.sin(a), dy: Math.cos(a) };
}

export function posLocal(s, u, v) {
  const p = alongTrack(s);
  const ox = p.dy;
  const oy = -p.dx;
  return { x: p.x + ox * u + p.dx * v, y: p.y + oy * u + p.dy * v, dx: p.dx, dy: p.dy, ox, oy };
}

export const BEATS = [
  { name: "ready", dur: 2.0, to: 164, step: 0, phase: "ready · full context is on board" },
  { name: "type1", dur: 2.4, to: null, step: 0, phase: "typing prompt", type: ["> fix the failing test", 0.12, 0.88] },
  { name: "toB", dur: 1.6, to: 304, step: 1, phase: "to the loading dock" },
  { name: "clamp1", dur: 2.2, to: null, step: 1, phase: "assembling context", clamp: [0.18, 0.78], events: [[0.15, { cards: 1 }], [0.45, { cards: 2 }], [0.72, { cards: 3, ctx: 14 }]] },
  { name: "toC", dur: 1.4, to: 504.5, step: 1, phase: "to the model" },
  { name: "call1", dur: 2.2, to: null, step: 2, phase: "API call · stop_reason: tool_use → Read", events: [[0.22, { drum: 1 }], [0.52, { msgs: 2 }], [0.78, { ctx: 23 }]] },
  { name: "toE1", dur: 2.2, to: 737.6, step: 3, phase: "read-only tool · gate stays open" },
  { name: "run1", dur: 2.4, to: null, step: 5, phase: "Read: date.ts", press: { tool: 0, at0: 0.12, at1: 0.82 } },
  { name: "toF1", dur: 1.8, to: 24, step: 6, phase: "to the printer" },
  { name: "print1", dur: 2.2, to: null, step: 6, phase: "tool_result appended", events: [[0.5, { msgs: 3 }], [0.72, { ctx: 30 }]] },
  { name: "toB2", dur: 1.6, to: 304, step: 7, phase: "loop back · resend everything" },
  { name: "clamp2", dur: 1.4, to: null, step: 7, phase: "context grows", clamp: [0.15, 0.82] },
  { name: "toC2", dur: 1.4, to: 504.5, step: 7, phase: "to the model" },
  { name: "call2", dur: 2.2, to: null, step: 2, phase: "API call · gated Edit", events: [[0.22, { drum: 4 }], [0.52, { msgs: 4 }], [0.78, { ctx: 40 }]] },
  { name: "toD2", dur: 1.6, to: 669, step: 4, phase: "bar drops · permission needed", events: [[0.86, { gate: 1 }]] },
  { name: "hold2", dur: 2.6, to: null, step: 4, hold: true, phase: "waiting for your answer", wheel: [0.95, 1.0] },
  { name: "grant2", dur: 1.3, to: null, step: 4, phase: "allowed · bar up", wheel: [0.12, 0.65], events: [[0.62, { gate: 0, hold: false }]] },
  { name: "toE2", dur: 0.9, to: 737.6, step: 5, phase: "through the gate" },
  { name: "run2", dur: 2.4, to: null, step: 5, phase: "Edit applied", press: { tool: 3, at0: 0.12, at1: 0.82 } },
  { name: "toF2", dur: 1.8, to: 24, step: 6, phase: "to the printer" },
  { name: "print2", dur: 2.2, to: null, step: 6, phase: "tool_result appended", events: [[0.5, { msgs: 5 }], [0.72, { ctx: 49 }]] },
  { name: "ff", dur: 2.8, to: 504.5, step: 7, phase: "fast-forward · more read/edit cycles", events: [[0.18, { drum: 6 }], [0.36, { msgs: 6 }], [0.58, { msgs: 7, ctx: 58 }], [0.86, { ctx: 66 }]] },
  { name: "call4", dur: 2.4, to: null, step: 8, phase: "stop_reason: end_turn", events: [[0.22, { drum: 7 }], [0.52, { msgs: 8 }], [0.78, { ctx: 75 }]] },
  { name: "toA1", dur: 2.8, to: 164, back: true, step: 8, phase: "returning to you" },
  { name: "answer1", dur: 2.8, to: null, step: 8, phase: "answer · 12 tests pass", type: ["fixed — 12 tests pass", 0.12, 0.88] },
  { name: "ff2", dur: 2.6, to: 304, step: 9, phase: "turn 2 begins · compact soon", type: ["> add a --since flag", 0.08, 0.48], events: [[0.56, { msgs: 9, ctx: 79 }], [0.72, { drum: 4, msgs: 10, ctx: 86 }], [0.9, { msgs: 11, ctx: 92 }]] },
  { name: "compact", dur: 3.2, to: null, step: 9, phase: "auto-compact · summarizing transcript", events: [[0.52, { msgs: 5, ctx: 34, splice: 1 }]] },
  { name: "clamp6", dur: 1.2, to: null, step: 9, phase: "summary kept · context re-clamped", clamp: [0.18, 0.82] },
  { name: "toC6", dur: 1.4, to: 504.5, step: 2, phase: "to the model" },
  { name: "call6", dur: 2.4, to: null, step: 8, phase: "end_turn · final answer", events: [[0.22, { drum: 7 }], [0.52, { msgs: 6 }], [0.7, { ctx: 40 }]] },
  { name: "toA2", dur: 2.8, to: 164, back: true, step: 8, phase: "returning to you", screen: "…" },
  { name: "answer2", dur: 2.6, to: null, step: 8, phase: "answer · --since added", type: ["added --since — 14 pass", 0.12, 0.88] },
  { name: "toB_r", dur: 1.2, to: 304, step: 0, phase: "rewind · to the dock" },
  { name: "unload", dur: 1.4, to: null, step: 0, phase: "unload · session reset", events: [[0.3, { cards: 0 }], [0.55, { msgs: 0, ctx: 0, splice: 0, screen: "" }], [0.78, { wheel: 0 }]] },
  { name: "toA_r", dur: 1.2, to: 164, back: true, step: 0, phase: "ready" },
];

export const STILL_INDEX = 15;
export const INITIAL = { s: 164, cards: 0, msgs: 1, ctx: 12, drum: 0, gate: 0, wheel: 0, press: null, rod: 0, clamp: 0, splice: 0, hold: false, screen: "> fix the failing test" };

const ease = (t) => t * t * (3 - 2 * t);
const wave = (frac, at0, at1) => {
  if (!(frac > at0 && frac < at1) || at1 <= at0) return 0;
  return Math.sin((Math.PI * (frac - at0)) / (at1 - at0));
};

export function stateAt(beatIndex, time = 0) {
  const state = { ...INITIAL };
  const clampBeat = (k) => (k < 0 ? INITIAL.s : BEATS[k].to ?? clampBeat(k - 1));
  const beat = BEATS[beatIndex];
  const frac = Math.max(0, Math.min(1, time / beat.dur));
  for (let k = 0; k < beatIndex; k++) for (const [, patch] of BEATS[k].events ?? []) Object.assign(state, patch);
  for (const [at, patch] of beat.events ?? []) if (frac >= at - 1e-9) Object.assign(state, patch);
  const start = clampBeat(beatIndex - 1);
  const target = clampBeat(beatIndex);
  const span = beat.back ? (start - target + PERIMETER) % PERIMETER : (target - start + PERIMETER) % PERIMETER;
  state.s = wrap(start + (beat.back ? -1 : 1) * span * ease(frac));
  state.hold = Boolean(beat.hold && state.gate === 1 && state.wheel < 90);
  state.press = null;
  state.rod = 0;
  state.clamp = 0;
  if (beat.press) {
    state.rod = wave(frac, beat.press.at0, beat.press.at1);
    state.press = state.rod > 0.001 ? beat.press.tool : null;
  }
  if (beat.clamp) state.clamp = wave(frac, beat.clamp[0], beat.clamp[1]);
  state.wheel = state.wheel;
  if (beat.wheel) {
    const f = Math.max(0, Math.min(1, (frac - beat.wheel[0]) / (beat.wheel[1] - beat.wheel[0])));
    state.wheel = beat.name === "hold2" ? state.wheel : 90 * ease(f);
  }
  if (beat.type) {
    const f = Math.max(0, Math.min(1, (frac - beat.type[1]) / (beat.type[2] - beat.type[1])));
    state.screen = beat.type[0].slice(0, Math.round(beat.type[0].length * f));
  } else if (beat.screen !== undefined && !("screen" in state && beat.events?.some(([, patch]) => "screen" in patch))) {
    state.screen = beat.screen;
  }
  state.beat = beatIndex;
  state.time = Math.max(0, Math.min(beat.dur, time));
  return state;
}

export function stillState() {
  return stateAt(STILL_INDEX, 0);
}

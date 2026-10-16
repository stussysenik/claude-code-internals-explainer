import {
  iso, depthOf, extrude, ringOf, slabOf, cylinder, circleRing, insetPlan, planOutline,
  lineOnTop, segment, rise, ring, dotGrid, boxCorners, sideArc, topTicks, sideTicks,
  radialTicks, haloOf, translateAlong, topMatrix, sideMatrix, faceTextSvg, solidSvg,
  lineSvg, dotsSvg, pathOf
} from "/home/senik/.config/opencode/skills/anatomy/kit/iso-kit.mjs";
import {
  frameAlong, frameOf, pointOf, disc, rodOut, spokesOf, dotsOf, arcOf,
  fillet, resample, pathLength, pointAlong, tangentAlong, scaleOf
} from "/home/senik/.config/opencode/skills/anatomy/kit/lathe.mjs";
import { tubePieces, tubeSvg } from "/home/senik/.config/opencode/skills/anatomy/kit/tube.mjs";
import * as A from "/home/senik/.config/opencode/skills/anatomy/kit/audit.mjs";
import {
  TRACK, PERIMETER, STATIONS, alongTrack, posLocal, stillState
} from "./model.mjs";

const S = (paths, style) => solidSvg(paths, style);
const LN = (d, style) => lineSvg(d, style);
const DT = (points, style) => dotsSvg(points, style);
const FZ = (x, y, z = 0) => frameAlong([x, y, z], [0, 0, 1]);

export const DECK_BASE = { x: -220, y: -128, w: 440, d: 256, r: 14 };
export const DECK_PLINTH = { x: -208, y: -116, w: 416, d: 232, r: 58 };
export const GUIDE_Z = 14;
export const GUIDE_H = 3;
export const RAILS = [
  { x: -104, y: 66, w: 208, d: 8, r: 3 },
  { x: -104, y: -74, w: 208, d: 8, r: 3 },
  { x: -154, y: -24, w: 8, d: 48, r: 3 },
  { x: 146, y: -24, w: 8, d: 48, r: 3 },
];
export const CORNERS = [[104, 24], [104, -24], [-104, -24], [-104, 24]];
export const CARRIAGE_STILL = stillState();
export const TAPE_Y = 84;
export const TAPE_D = 12;
export const TAPE_Z = 14;
export const TOOLS = [
  { name: "Read", x: 166 },
  { name: "Glob", x: 171 },
  { name: "Grep", x: 176 },
  { name: "Edit", x: 181 },
  { name: "Write", x: 186 },
  { name: "Bash", x: 191 },
];
export const SELECTOR_PARK = 178.5;
export const CLAMP_STROKE = 6.2;
export const ROD_STROKE = 5.8;
export const BAR_LIFT = 12.6;

export const cablePoints = () => fillet([
  [168.5, -8, 17], [168.5, -5, 17], [171, -2, 16.4], [177, 1, 15.4],
  [184, 4, 15.15], [192, 7, 15.05], [199, 12, 15.05], [202, 30, 15.05],
  [202, 54, 15.05], [200, 66, 15.05], [193, 73.5, 15.05], [150, 76, 15.05],
  [80, 76, 15.05], [30, 76, 15.05], [-30, 76, 15.05], [-52, 76.5, 15.3],
  [-57, 78.5, 16.4], [-60, 79, 17.6], [-60, 81.59, 17.6],
], 3, 7, { P: null, tube: 1.24 });

function mappedRing(cx, cy, ox, oy, hx, hy, plan, steps = 8) {
  return ringOf(plan, steps).map(([x, y]) => [cx + ox * x + hx * y, cy + oy * x + hy * y]);
}
function localPoint(cx, cy, ox, oy, hx, hy, u, v) {
  return [cx + ox * u + hx * v, cy + oy * u + hy * v];
}
export function spoolRadius(msgs) {
  return 2.4 + 0.28 * Math.max(0, Math.min(11, msgs));
}
export function tapeLength(msgs) {
  return 8 + 3.4 * Math.max(0, msgs);
}
export function tapeTicks(msgs) {
  const n = Math.max(0, Math.round(msgs));
  return Array.from({ length: n }, (_, i) => 54 - 3.4 * (n - 1 - i));
}
function faceDots(x0, yFace, z0, columns, rows, gap, P) {
  const pts = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < columns; c++) pts.push(iso([x0 + c * gap, yFace, z0 - r * gap], P));
  return DT(pts, { size: 0.42, tone: "lo" });
}
function recess(P, x0, x1, z0, z1, yFace, yBack) {
  const q = (pts) => pathOf(pts.map(([x, y, z]) => iso([x, y, z], P)), true);
  return [
    `<path class="iso-shade" data-shade="0" d="${q([[x0, yBack, z1], [x1, yBack, z1], [x1, yBack, z0], [x0, yBack, z0]])}"/>`,
    `<path class="iso-shade" data-shade="2" d="${q([[x0, yFace, z1], [x1, yFace, z1], [x1, yBack, z1], [x0, yBack, z1]])}"/>`,
    `<path class="iso-shade" data-shade="0" d="${q([[x0, yFace, z0], [x1, yFace, z0], [x1, yBack, z0], [x0, yBack, z0]])}"/>`,
    `<path class="iso-shade" data-shade="1" d="${q([[x0, yFace, z1], [x0, yBack, z1], [x0, yBack, z0], [x0, yFace, z0]])}"/>`,
    `<path class="iso-shade" data-shade="3" d="${q([[x1, yFace, z1], [x1, yBack, z1], [x1, yBack, z0], [x1, yFace, z0]])}"/>`,
    LN(q([[x0, yFace, z1], [x1, yFace, z1], [x1, yFace, z0], [x0, yFace, z0]]), { tone: "lo" }),
  ].join("");
}

export function carriageFrame(state) {
  const c = posLocal(state.s, 0, 0);
  return { cx: c.x, cy: c.y, ox: c.ox, oy: c.oy, hx: c.dx, hy: c.dy };
}
export function carriageCenter(state) {
  const c = carriageFrame(state);
  return [c.cx, c.cy, 27];
}
export function carriageSvg(state, P) {
  const f = carriageFrame(state);
  const at = (u, v) => localPoint(f.cx, f.cy, f.ox, f.oy, f.hx, f.hy, u, v);
  const out = [];
  out.push(`<path class="iso-halo" d="${extrude(mappedRing(f.cx, f.cy, f.ox, f.oy, f.hx, f.hy, { x: -20, y: -8, w: 40, d: 16, r: 3 }, 6), 17.05, 0.1, P, { convex: true }).fill}"/>`);
  for (const [u, v] of [[-6.5, -14], [6.5, -14], [-6.5, 14], [6.5, 14]]) {
    const [x, y] = at(u, v);
    out.push(S(cylinder(x, y, 1.8, GUIDE_Z + GUIDE_H, 4.4, P, 20), { tone: "mid" }));
  }
  out.push(S(extrude(mappedRing(f.cx, f.cy, f.ox, f.oy, f.hx, f.hy, { x: -8, y: -20, w: 16, d: 40, r: 3 }, 8), 21.4, 2, P, { convex: true }), { tone: "mid" }));
  out.push(S(cylinder(f.cx, f.cy, 10.5, 23.4, 9, P, 48), { tone: "hi", lit: true }));
  out.push(LN(ring(f.cx, f.cy, 10.5, 26.5, P, 48), { tone: "faint" }));
  out.push(LN(ring(f.cx, f.cy, 7.5, 32.4, P, 40), { tone: "faint" }));
  out.push(S(extrude(mappedRing(f.cx, f.cy, f.ox, f.oy, f.hx, f.hy, { x: -6, y: -17, w: 12, d: 34, r: 2 }, 5), 32.4, 1, P, { convex: true }), { tone: "lo" }));
  for (let i = 0; i < Math.max(0, Math.min(3, state.cards)); i++) {
    out.push(S(extrude(mappedRing(f.cx, f.cy, f.ox, f.oy, f.hx, f.hy, { x: -4.5, y: -7.5, w: 9, d: 15, r: 1 }, 3), 33.4 + i * 0.9, 0.9, P, { convex: true }), { tone: "hi" }));
  }
  const [sx, sy] = at(7.5, 1.2);
  out.push(S(cylinder(sx, sy, 0.9, 33.4, 5.2, P, 16), { tone: "mid" }));
  const roll = spoolRadius(state.msgs);
  out.push(S(cylinder(sx, sy, roll, 33.4, 4.4, P, 40), { tone: "hi" }));
  out.push(LN(ring(sx, sy, roll, 37.8, P, 40), { tone: "mid" }));
  out.push(LN(ring(sx, sy, Math.max(1, roll - 0.9), 37.85, P, 36), { tone: "lo" }));
  const [tx, ty] = localPoint(sx, sy, f.ox, f.oy, f.hx, f.hy, 0, roll + 3.2);
  out.push(LN(lineOnTop([sx, sy], [tx, ty], 37.6, P), { tone: "mid", free: true }));
  if (state.splice) out.push(LN(ring(sx, sy, roll + 0.25, 38.05, P, 40), { tone: "hi" }));
  return out.join("");
}

export function tapeSvg(state, P) {
  const n = Math.max(0, Math.round(state.msgs));
  const length = tapeLength(n);
  const x0 = 60 - length;
  const out = [S(slabOf({ x: x0, y: TAPE_Y, w: length, d: TAPE_D, r: 0.8 }, TAPE_Z, 0.9, P, 4), { tone: "lo" })];
  out.push(LN(lineOnTop([x0 + 1, 87.5], [59, 87.5], 15.05, P), { tone: "faint" }));
  out.push(LN(lineOnTop([x0 + 1, 92.5], [59, 92.5], 15.05, P), { tone: "faint" }));
  for (const x of tapeTicks(n)) {
    out.push(LN(lineOnTop([x, 85], [x, 95], 15.05, P), { tone: "mid" }));
    for (const y of [86.5, 89.5, 92.5]) out.push(LN(lineOnTop([x + 0.8, y], [x + 2.6, y], 15.05, P), { tone: "faint", free: true }));
  }
  if (state.splice && n > 0) {
    const first = tapeTicks(n)[0];
    out.push(S(slabOf({ x: first - 1.2, y: 84.2, w: 1.6, d: 11.6, r: 0.3 }, 14.95, 0.5, P, 2), { tone: "mid" }));
    out.push(LN(lineOnTop([first - 1.2, 84.2], [first + 0.4, 95.8], 15.5, P), { tone: "hi" }));
  }
  return out.join("");
}

export function needleSvg(state, P) {
  const phi = ((-140 + 280 * Math.max(0, Math.min(100, state.ctx)) / 100) * Math.PI) / 180;
  const x1 = 16 + 9 * Math.sin(phi);
  const y1 = -93 - 9 * Math.cos(phi);
  return LN(lineOnTop([16, -93], [x1, y1], 51.15, P), { tone: "hi" });
}
export function pointerSvg(state, P) {
  const a = ((state.drum % 8) * Math.PI) / 4;
  const x1 = -30 + 6.5 * Math.sin(a);
  const y1 = -93 - 6.5 * Math.cos(a);
  return LN(lineOnTop([-30, -93], [x1, y1], 51.15, P), { tone: "lit" });
}
export function wheelSvg(angleDeg, P) {
  const a0 = (angleDeg * Math.PI) / 180;
  const out = [LN(ring(168.5, -12.77, 5.4, 31.6, P, 48), { tone: "faint" })];
  for (let i = 0; i < 10; i++) {
    const a = a0 + (i * Math.PI) / 5;
    out.push(S(cylinder(168.5 + 5.4 * Math.sin(a), -12.77 + 5.4 * Math.cos(a), 1.05, 30, 1.6, P, 16), { tone: "hi" }));
  }
  for (const extra of [0, (2 * Math.PI) / 3, (4 * Math.PI) / 3]) {
    const a = a0 + extra;
    out.push(LN(lineOnTop([168.5 + 2.2 * Math.sin(a), -12.77 + 2.2 * Math.cos(a)], [168.5 + 5.4 * Math.sin(a), -12.77 + 5.4 * Math.cos(a)], 31.15, P), { tone: "mid" }));
  }
  return out.join("");
}
export function rollerDots(phi, P) {
  const pts = [0, (2 * Math.PI) / 3, (4 * Math.PI) / 3].map((o) => {
    const a = phi + o;
    return iso([61.5 + 1.4 * Math.cos(a), 90, 15.4 + 1.4 * Math.sin(a)], P);
  });
  return DT(pts, { size: 0.45, tone: "hi" });
}
export function toolHeadSvg(index, P) {
  const x = TOOLS[index].x;
  const y = 38;
  if (index === 0) return S(cylinder(x, y, 2.2, 27, 3.5, P, 28), { tone: "hi" }) + LN(ring(x, y, 1.4, 30.5, P, 24), { tone: "lo" });
  if (index === 1) return S(slabOf({ x: x - 2, y: y - 2, w: 4, d: 4, r: 0.8 }, 27.5, 3, P, 3), { tone: "hi" }) + LN(lineOnTop([x - 1.2, y], [x + 1.2, y], 30.5, P), { tone: "lo" });
  if (index === 2) return S(cylinder(x, y, 1.8, 28, 2.5, P, 24), { tone: "hi" }) + DT([[-0.6, 0], [0.6, 0], [0, 0.7]].map(([dx, dy]) => iso([x + dx, y + dy, 30.5], P)), { size: 0.35, tone: "mid" });
  if (index === 3) return S(slabOf({ x: x - 0.9, y: y - 2.6, w: 1.8, d: 5.2, r: 0.4 }, 26.5, 4, P, 2), { tone: "hi", lit: index === 3 }) + LN(rise([x, y], 29.2, 30.5, P), { tone: "lit" });
  if (index === 4) return S(cylinder(x, y, 1.7, 27.5, 3, P, 24), { tone: "hi" }) + S(cylinder(x, y, 0.9, 26.5, 1, P, 16), { tone: "mid" });
  return S(cylinder(x, y, 2.4, 33.5, 1.4, P, 28), { tone: "mid" }) + LN(ring(x, y, 2.4, 34.9, P, 28), { tone: "lo" });
}
export function spokesSvg(index, angle, P) {
  const x = TOOLS[index].x;
  const y = 38;
  const lines = [];
  for (const extra of [0, (2 * Math.PI) / 3, (4 * Math.PI) / 3]) {
    const a = angle + extra;
    lines.push(lineOnTop([x + 0.5 * Math.sin(a), y + 0.5 * Math.cos(a)], [x + 2.2 * Math.sin(a), y + 2.2 * Math.cos(a)], 34.95, P));
  }
  const pin = angle;
  lines.push(rise([x + 1.6 * Math.sin(pin), y + 1.6 * Math.cos(pin)], 34.9, 35.7, P));
  return LN(lines.join(""), { tone: "mid" });
}

export function recordStatic(R, P) {
  const at = (p) => iso(p, P);
  const sol = (shape) => R.solid(shape);
  const put = (name, ref, svg, shapes, extra = {}) => R.put({ name, at: ref, depth: depthOf(ref, P), svg, shapes, ...extra });
  const still = CARRIAGE_STILL;

  put("stand.base", [0, 0, -3],
    S(slabOf(DECK_BASE, -3, 3, P, 8, 1), { tone: "mid" }) +
    LN(sideTicks(-180, 180, 8, 5, 128, 0, [1.2, 2.2], P, "x"), { tone: "faint" }),
    [sol(A.slab(DECK_BASE, -3, 3, { name: "stand.base", ground: true }, 8))],
    { hot: "Stand: the machine bolts to this deck." });
  const screws = [];
  const screwShapes = [];
  for (const [x, y] of [[-192, -100], [192, -100], [-192, 100], [192, 100]]) {
    screws.push(S(cylinder(x, y, 2, GUIDE_Z, 1.2, P, 20), { tone: "mid" }));
    screwShapes.push(sol(A.cylinder(x, y, 2, GUIDE_Z, 1.2, { name: `stand.screw.${x}.${y}`, owner: "stand" })));
  }
  put("stand.plinth", [0, 0, 7],
    S(slabOf(DECK_PLINTH, 0, 14, P, 8, 1.4), { tone: "mid" }) +
    LN(planOutline(insetPlan(DECK_PLINTH, 6), 14.15, P, 8), { tone: "faint" }) +
    screws.join("") +
    S(slabOf({ x: -60, y: 118, w: 120, d: 6, r: 1 }, 0, 1.6, P, 3), { tone: "lo" }) +
    faceTextSvg(sideMatrix([-54, 124], 1.6, P, "left"), "AGENT LOOP", { size: 3, tone: "lo" }),
    [sol(A.slab(DECK_PLINTH, 0, 14, { name: "stand.plinth", owner: "stand", ground: true }, 8)),
     sol(A.slab({ x: -60, y: 118, w: 120, d: 6, r: 1 }, 0, 1.6, { name: "stand.label", owner: "stand" }, 3)),
     ...screwShapes],
    { hot: "Plinth: every station stands on this plate." });

  const railSvg = [];
  const railShapes = [];
  RAILS.forEach((rail, i) => {
    railSvg.push(S(slabOf(rail, GUIDE_Z, GUIDE_H, P, 4, 0.4), { tone: "mid" }));
    railShapes.push(sol(A.slab(rail, GUIDE_Z, GUIDE_H, { name: `guide.rail.${i}`, owner: "guide" }, 4)));
  });
  const cornerShapes = [];
  CORNERS.forEach(([x, y], i) => {
    railSvg.push(S(cylinder(x, y, 50, GUIDE_Z, GUIDE_H, P, 48), { tone: "mid" }));
    cornerShapes.push(sol(A.cylinder(x, y, 50, GUIDE_Z, GUIDE_H, { name: `guide.corner.${i}`, owner: "guide" })));
  });
  railSvg.push(LN(planOutline({ x: -154, y: -74, w: 308, d: 148, r: 50 }, 17.15, P, 12), { tone: "faint" }));
  railSvg.push(LN(planOutline({ x: -146, y: -66, w: 292, d: 132, r: 42 }, 17.15, P, 12), { tone: "faint" }));
  railSvg.push(LN(planOutline({ x: -150, y: -70, w: 300, d: 140, r: 46 }, 17.15, P, 12), { tone: "lo", dotted: true }));
  for (const key of Object.keys(STATIONS)) {
    const p = alongTrack(STATIONS[key].s);
    const a = posLocal(STATIONS[key].s, -2, 0);
    const b = posLocal(STATIONS[key].s, 2, 0);
    railSvg.push(LN(lineOnTop([a.x, a.y], [b.x, b.y], 17.15, P), { tone: "faint" }));
  }
  put("guide.track", [0, 0, 15.5], railSvg.join(""), [...railShapes, ...cornerShapes], { hot: "Guideway: one lap is one API call." });

  const f = carriageFrame(still);
  const legShapes = [];
  let carriageSvgText = `<g id="live-carriage">${carriageSvg(still, P)}</g>`;
  for (const [u, v] of [[-6.5, -14], [6.5, -14], [-6.5, 14], [6.5, 14]]) {
    const [x, y] = localPoint(f.cx, f.cy, f.ox, f.oy, f.hx, f.hy, u, v);
    legShapes.push(sol(A.cylinder(x, y, 1.8, GUIDE_Z + GUIDE_H, 4.4, { name: `carriage.leg.${u}.${v}`, owner: "carriage" })));
  }
  legShapes.push(sol(A.orientedBox([f.cx, f.cy, 22.4], [[f.ox, f.oy, 0], [f.hx, f.hy, 0], [0, 0, 1]], [8, 20, 1], { name: "carriage.plate", owner: "carriage" })));
  legShapes.push(sol(A.cylinder(f.cx, f.cy, 10.5, 23.4, 9, { name: "carriage.canister", owner: "carriage" })));
  legShapes.push(sol(A.orientedBox([f.cx, f.cy, 32.9], [[f.ox, f.oy, 0], [f.hx, f.hy, 0], [0, 0, 1]], [6, 17, 0.5], { name: "carriage.tray", owner: "carriage" })));
  for (let i = 0; i < 3; i++) legShapes.push(sol(A.orientedBox([f.cx, f.cy, 33.85 + i * 0.9], [[f.ox, f.oy, 0], [f.hx, f.hy, 0], [0, 0, 1]], [4.5, 7.5, 0.45], { name: `carriage.card.${i}`, owner: "carriage" })));
  const [spx, spy] = localPoint(f.cx, f.cy, f.ox, f.oy, f.hx, f.hy, 7.5, 1.2);
  legShapes.push(sol(A.cylinder(spx, spy, 0.9, 33.4, 5.2, { name: "carriage.spool.core", owner: "carriage" })));
  legShapes.push(sol(A.cylinder(spx, spy, spoolRadius(still.msgs), 33.4, 4.4, { name: "carriage.spool.roll", owner: "carriage" })));
  put("dyn.carriage", [f.cx, f.cy, 27], carriageSvgText, legShapes, { hot: "Carriage: context, cards, and history ride this lap." });

  put("gate.posts", [150, -12.77, 32],
    S(cylinder(140, -12.77, 2.6, 17, 29, P, 24), { tone: "mid" }) +
    S(cylinder(160, -12.77, 2.6, 17, 29, P, 24), { tone: "mid" }) +
    S(cylinder(140, -12.77, 3.4, 46, 1.4, P, 24), { tone: "mid" }) +
    S(cylinder(160, -12.77, 3.4, 46, 1.4, P, 24), { tone: "mid" }) +
    LN(rise([142.6, -12.77], 29, 45, P) + rise([157.4, -12.77], 29, 45, P), { tone: "faint" }),
    [sol(A.cylinder(140, -12.77, 2.6, 17, 29, { name: "gate.post.west", owner: "gate" })),
     sol(A.cylinder(160, -12.77, 2.6, 17, 29, { name: "gate.post.east", owner: "gate" })),
     sol(A.cylinder(140, -12.77, 3.4, 46, 1.4, { name: "gate.cap.west", owner: "gate" })),
     sol(A.cylinder(160, -12.77, 3.4, 46, 1.4, { name: "gate.cap.east", owner: "gate" }))],
    { hot: "Gate posts: the bar slides between them." });
  const barFx = frameAlong([143, -12.77, 30.5], [1, 0, 0]);
  const barFx2 = frameAlong([157, -12.77, 30.5], [1, 0, 0]);
  put("dyn.gate.bar", [150, -12.77, 30.5],
    `<g id="live-bar">${S(slabOf({ x: 142, y: -14.28, w: 16, d: 3.02, r: 1.4 }, 29, 3, P, 4), { tone: "hi" }) + S(disc(-1, 1, 1.4, barFx, P, { steps: 20 }), { tone: "mid" }) + S(disc(-1, 1, 1.4, barFx2, P, { steps: 20 }), { tone: "mid" })}</g>`,
    [sol(A.slab({ x: 142, y: -14.28, w: 16, d: 3.02, r: 1.4 }, 29, 3, { name: "gate.bar", owner: "gate" }, 4)),
     sol(A.disc(barFx, -1, 1, 1.4, { name: "gate.roller.west", owner: "gate" })),
     sol(A.disc(barFx2, -1, 1, 1.4, { name: "gate.roller.east", owner: "gate" }))],
    { hot: "Gate bar: down means a gated call is waiting." });

  const spokeShapes = [];
  for (const extra of [Math.PI / 2, (7 * Math.PI) / 6, (11 * Math.PI) / 6]) {
    const dx = Math.sin(extra);
    const dy = Math.cos(extra);
    const px = [[168.5 + dx * 2.2, -12.77 + dy * 2.2], [168.5 + dx * 5.4, -12.77 + dy * 5.4]];
    const normal = [dy, -dx];
    const w = 0.35;
    const poly = [
      [px[0][0] + normal[0] * w, px[0][1] + normal[1] * w],
      [px[1][0] + normal[0] * w, px[1][1] + normal[1] * w],
      [px[1][0] - normal[0] * w, px[1][1] - normal[1] * w],
      [px[0][0] - normal[0] * w, px[0][1] - normal[1] * w],
    ];
    spokeShapes.push(sol(A.prism({ o: [0, 0, 0], a: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] }, poly, 31, 31.3, { name: `gate.spoke.${Math.round(extra * 100)}`, owner: "gate" })));
  }
  put("dyn.gate.wheel", [168.5, -12.77, 24],
    S(slabOf({ x: 164, y: -17.5, w: 9, d: 9.5, r: 2 }, 14, 4.5, P, 4), { tone: "mid" }) +
    S(slabOf({ x: 165, y: -16.5, w: 7, d: 7.5, r: 1.5 }, 18.5, 1, P, 3), { tone: "mid" }) +
    S(cylinder(168.5, -12.77, 1.9, 19.5, 10.5, P, 24), { tone: "mid" }) +
    S(cylinder(168.5, -12.77, 2.4, 30, 1.6, P, 24), { tone: "mid" }) +
    S(cylinder(173.9, -12.77, 1.2, 30, 2.6, P, 18), { tone: "mid" }) +
    `<g id="live-wheel">${wheelSvg(still.wheel, P)}</g>`,
    [sol(A.slab({ x: 164, y: -17.5, w: 9, d: 9.5, r: 2 }, 14, 4.5, { name: "gate.pedestal", owner: "gate" }, 4)),
     sol(A.slab({ x: 165, y: -16.5, w: 7, d: 7.5, r: 1.5 }, 18.5, 1, { name: "gate.pedestal.cap", owner: "gate" }, 3)),
     sol(A.cylinder(168.5, -12.77, 1.9, 19.5, 10.5, { name: "gate.column", owner: "gate" })),
     sol(A.cylinder(168.5, -12.77, 2.4, 30, 1.6, { name: "gate.hub", owner: "gate" })),
     sol(A.cylinder(173.9, -12.77, 1.2, 30, 2.6, { name: "gate.knob", owner: "gate" })),
     sol(A.ring(FZ(168.5, -12.77), 30, 31.6, 2, 5.8, { name: "gate.wheel.rim", owner: "gate" })),
     ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => {
       const a = (i * Math.PI) / 5;
       return sol(A.cylinder(168.5 + 5.4 * Math.sin(a), -12.77 + 5.4 * Math.cos(a), 1.05, 30, 1.6, { name: `gate.ball.${i}`, owner: "gate" }));
     }),
     ...spokeShapes],
    { hot: "Handwheel: click it to allow the waiting call." });

  const dock = posLocal(STATIONS.dock.s, 0, 0);
  const footRing = mappedRing(dock.x, dock.y, -1, 0, 0, -1, { x: -6, y: -6, w: 10, d: 12, r: 1.5 }, 5);
  put("dock.gantry", [-150, 0.26, 31],
    S(cylinder(-160, 0.26, 2.5, 17, 27, P, 24), { tone: "mid" }) +
    S(cylinder(-140, 0.26, 2.5, 17, 27, P, 24), { tone: "mid" }) +
    S(slabOf({ x: -162, y: -3.7, w: 24, d: 8, r: 2 }, 44, 3, P, 4), { tone: "mid" }) +
    S(cylinder(-150, 0.26, 2.4, 41, 8.5, P, 24), { tone: "mid" }) +
    `<g id="live-clamp">${S(extrude(footRing, 41.5, 2.5, P, { convex: true }), { tone: "hi" }) + S(cylinder(-150, 0.26, 1.2, 44, 4.5, P, 16), { tone: "mid" })}</g>`,
    [sol(A.cylinder(-160, 0.26, 2.5, 17, 27, { name: "dock.post.west", owner: "dock" })),
     sol(A.cylinder(-140, 0.26, 2.5, 17, 27, { name: "dock.post.east", owner: "dock" })),
     sol(A.slab({ x: -162, y: -3.7, w: 24, d: 8, r: 2 }, 44, 3, { name: "dock.beam", owner: "dock" }, 4)),
     sol(A.cylinder(-150, 0.26, 2.4, 41, 8.5, { name: "dock.sleeve", owner: "dock" })),
     sol(A.orientedBox([-150, 0.26, 42.75], [[-1, 0, 0], [0, -1, 0], [0, 0, 1]], [5, 6, 1.25], { name: "dock.clamp", owner: "dock" })),
     sol(A.cylinder(-150, 0.26, 1.2, 44, 4.5, { name: "dock.piston", owner: "dock" }))],
    { hot: "Loading dock: the clamp seats the full context." });

  const benchSvg = [S(slabOf({ x: 154, y: 24, w: 44, d: 28, r: 3 }, 14, 6, P, 5), { tone: "mid" })];
  const benchShapes = [sol(A.slab({ x: 154, y: 24, w: 44, d: 28, r: 3 }, 14, 6, { name: "bench.base", owner: "bench" }, 5))];
  for (let i = 0; i < 5; i++) {
    benchSvg.push(S(slabOf({ x: 164, y: 30, w: 24, d: 16, r: 1.5 }, 20 + i * 0.9, 0.9, P, 3), { tone: i === 4 ? "hi" : "mid" }));
    benchShapes.push(sol(A.slab({ x: 164, y: 30, w: 24, d: 16, r: 1.5 }, 20 + i * 0.9, 0.9, { name: `bench.file.${i}`, owner: "bench" }, 3)));
  }
  for (const y of [32, 34.5, 37, 39.5, 42]) benchSvg.push(LN(lineOnTop([166, y], [186, y], 24.5, P), { tone: "faint" }));
  benchSvg.push(S(cylinder(160, 38, 3, 20, 24, P, 24), { tone: "mid" }) + S(cylinder(192, 38, 3, 20, 24, P, 24), { tone: "mid" }));
  benchShapes.push(sol(A.cylinder(160, 38, 3, 20, 24, { name: "bench.post.west", owner: "bench" })));
  benchShapes.push(sol(A.cylinder(192, 38, 3, 20, 24, { name: "bench.post.east", owner: "bench" })));
  benchSvg.push(S(slabOf({ x: 155, y: 34.5, w: 42, d: 7, r: 2 }, 44, 3, P, 4), { tone: "mid" }) + S(slabOf({ x: 156, y: 32.6, w: 40, d: 1.9, r: 0.9 }, 44, 1.6, P, 3), { tone: "mid" }));
  benchShapes.push(sol(A.slab({ x: 155, y: 34.5, w: 42, d: 7, r: 2 }, 44, 3, { name: "bench.beam", owner: "bench" }, 4)));
  benchShapes.push(sol(A.slab({ x: 156, y: 32.6, w: 40, d: 1.9, r: 0.9 }, 44, 1.6, { name: "bench.rail", owner: "bench" }, 3)));
  const sleeveShapes = [];
  TOOLS.forEach((tool) => {
    benchSvg.push(S(cylinder(tool.x, 38, 2.5, 47, 6, P, 24), { tone: "mid" }));
    sleeveShapes.push(sol(A.cylinder(tool.x, 38, 2.5, 47, 6, { name: `bench.sleeve.${tool.name}`, owner: "bench" })));
  });
  put("bench.frame", [176, 38, 32], benchSvg.join(""), [...benchShapes, ...sleeveShapes], { hot: "Tool bench: the selector chooses a sleeve." });

  const rodSvg = [];
  const rodShapes = [];
  TOOLS.forEach((tool, i) => {
    const shaftR = i === 5 ? 0.9 : 1.1;
    rodSvg.push(`<g data-tool="${i}">${S(cylinder(tool.x, 38, shaftR, 30.5, 24.5, P, 18), { tone: "mid", crease: "none" })}${toolHeadSvg(i, P)}${i === 5 ? `<g id="live-fly">${spokesSvg(i, 0, P)}</g>` : ""}</g>`);
    rodShapes.push(sol(A.cylinder(tool.x, 38, shaftR, 30.5, 24.5, { name: `bench.shaft.${tool.name}`, owner: "bench" })));
    if (i === 0) rodShapes.push(sol(A.cylinder(tool.x, 38, 2.2, 27, 3.5, { name: "bench.head.Read", owner: "bench" })));
    if (i === 1) rodShapes.push(sol(A.slab({ x: tool.x - 2, y: 36, w: 4, d: 4, r: 0.8 }, 27.5, 3, { name: "bench.head.Glob", owner: "bench" }, 3)));
    if (i === 2) rodShapes.push(sol(A.cylinder(tool.x, 38, 1.8, 28, 2.5, { name: "bench.head.Grep", owner: "bench" })));
    if (i === 3) rodShapes.push(sol(A.slab({ x: tool.x - 0.9, y: 35.4, w: 1.8, d: 5.2, r: 0.4 }, 26.5, 4, { name: "bench.head.Edit", owner: "bench" }, 2)));
    if (i === 4) {
      rodShapes.push(sol(A.cylinder(tool.x, 38, 1.7, 27.5, 3, { name: "bench.head.Write", owner: "bench" })));
      rodShapes.push(sol(A.cylinder(tool.x, 38, 0.9, 26.5, 1, { name: "bench.tip.Write", owner: "bench" })));
    }
    if (i === 5) rodShapes.push(sol(A.cylinder(tool.x, 38, 2.4, 33.5, 1.4, { name: "bench.head.Bash", owner: "bench" })));
  });
  put("dyn.bench.rods", [178.5, 38, 38], rodSvg.join(""), rodShapes, { hot: "Tool rods: press one file-stack head at a time." });
  put("dyn.bench.selector", [SELECTOR_PARK, 33.5, 47.3],
    `<g id="live-selector">${S(slabOf({ x: SELECTOR_PARK - 2.75, y: 32, w: 5.5, d: 3, r: 0.7 }, 45.6, 3.4, P, 3), { tone: "hi" }) + LN(rise([SELECTOR_PARK, 33.5], 45.2, 49, P), { tone: "hi" })}</g>`,
    [sol(A.slab({ x: SELECTOR_PARK - 2.75, y: 32, w: 5.5, d: 3, r: 0.7 }, 45.6, 3.4, { name: "bench.selector", owner: "bench" }, 3))],
    { hot: "Selector: slides to the called tool." });

  const paperF = frameAlong([72, 90, 36.2], [1, 0, 0]);
  const rollerF = frameAlong([61.5, 84, 15.4], [0, 1, 0]);
  put("printer.base", [80, 90, 15.5],
    S(slabOf({ x: 60, y: 78, w: 40, d: 24, r: 2 }, 14, 3, P, 5), { tone: "mid" }) +
    S(slabOf({ x: 60, y: 84, w: 2, d: 12, r: 0.3 }, 14, 0.9, P, 2), { tone: "mid" }) +
    S(disc(0, 12, 1.4, rollerF, P, { steps: 24 }), { tone: "mid" }) +
    `<g id="live-roller">${rollerDots(0, P)}</g>`,
    [sol(A.slab({ x: 60, y: 78, w: 40, d: 24, r: 2 }, 14, 3, { name: "printer.base", owner: "printer" }, 5)),
     sol(A.slab({ x: 60, y: 84, w: 2, d: 12, r: 0.3 }, 14, 0.9, { name: "printer.lip", owner: "printer" }, 2)),
     sol(A.disc(rollerF, 0, 12, 1.4, { name: "printer.roller", owner: "printer" }))],
    { hot: "Printer base: results enter the transcript here." });
  put("printer.body", [80, 90, 24],
    S(slabOf({ x: 62, y: 80, w: 36, d: 20, r: 2 }, 17, 14, P, 5, 0.8), { tone: "mid" }) +
    S(slabOf({ x: 63, y: 81, w: 34, d: 18, r: 1.6 }, 31, 1, P, 4), { tone: "mid" }),
    [sol(A.slab({ x: 62, y: 80, w: 36, d: 20, r: 2 }, 17, 14, { name: "printer.body", owner: "printer" }, 5)),
     sol(A.slab({ x: 63, y: 81, w: 34, d: 18, r: 1.6 }, 31, 1, { name: "printer.lid", owner: "printer" }, 4))],
    { hot: "Printer: each tool_result becomes ink." });
  put("printer.roll", [78, 90, 36.2],
    S(disc(0, 12, 4.2, paperF, P, { steps: 40 }), { tone: "mid" }) +
    LN([72.4, 83.6].map((x) => { const g = frameAlong([x, 90, 36.2], [1, 0, 0]); return arcOf(g, 0, 4.8, P, { from: 0, to: Math.PI * 2 }); }).join(""), { tone: "lo" }),
    [sol(A.disc(paperF, 0, 12, 4.2, { name: "printer.roll", owner: "printer" })),
     sol(A.ring(paperF, 0, 0.8, 4.2, 4.8, { name: "printer.flange.west", owner: "printer" })),
     sol(A.ring(paperF, 11.2, 12, 4.2, 4.8, { name: "printer.flange.east", owner: "printer" }))],
    { hot: "Paper roll: blank transcript waits on top." });
  put("dyn.printer.tape", [42, 90, 14.5],
    `<g id="live-tape">${tapeSvg(still, P)}</g>`,
    [sol(A.slab({ x: 60 - tapeLength(11), y: TAPE_Y, w: tapeLength(11), d: TAPE_D, r: 0.8 }, TAPE_Z, 0.9, { name: "printer.tape", owner: "printer" }, 4))],
    { hot: "Transcript tape: one tick per message; splice marks compaction." });

  const cabFace = -79;
  const cabBack = -81;
  const cabSvg = [
    S(slabOf({ x: -46, y: -108, w: 72, d: 30, r: 2 }, 14, 6, P, 5), { tone: "mid" }),
    S(slabOf({ x: -45, y: -107, w: 70, d: 28, r: 2 }, 20, 24, P, 5, 0.8), { tone: "mid" }),
    recess(P, -36, 20, 22, 30, cabFace, cabBack),
    recess(P, -36, -2, 33, 41, cabFace, cabBack),
    faceDots(-34, cabFace + 0.08, 39, 6, 2, 2.2, P),
    faceTextSvg(sideMatrix([-35, cabFace], 26, P, "left"), "stop tool_use", { size: 2.4, tone: "mid" }),
    `<text class="iso-face-text" data-tone="hi" transform="${sideMatrix([-35, cabFace], 37, P, "left")}" font-size="2.6" text-anchor="start" id="live-win-a">msg 1</text>`,
  ].join("");
  put("cabinet.body", [-10, -93, 29], cabSvg,
    [sol(A.slab({ x: -46, y: -108, w: 72, d: 30, r: 2 }, 14, 6, { name: "cabinet.base", owner: "cabinet" }, 5)),
     sol(A.slab({ x: -45, y: -107, w: 70, d: 28, r: 2 }, 20, 24, { name: "cabinet.body", owner: "cabinet" }, 5))],
    { hot: "Model cabinet: the API call happens inside." });

  const slotLabels = ["–", "R", "G", "g", "E", "W", "B", "✓"];
  const drumSvg = [S(cylinder(-30, -93, 12, 44, 7, P, 48, 0.5), { tone: "hi" })];
  const ticks = radialTicks(-30, -93, 10.5, 24, 3, 51, [1.2, 2.2], P);
  drumSvg.push(LN(ticks.minor, { tone: "lo" }), LN(ticks.major, { tone: "mid" }));
  slotLabels.forEach((text, i) => {
    const a = (i * Math.PI) / 4;
    drumSvg.push(faceTextSvg(topMatrix([-30 + 8 * Math.sin(a), -93 - 8 * Math.cos(a)], 51.08, P, "x"), text, { size: 2, tone: i === still.drum ? "hi" : "lo", anchor: "middle" }));
  });
  drumSvg.push(`<g id="live-pointer">${pointerSvg(still, P)}</g>`);
  put("dyn.cabinet.drum", [-30, -93, 47.5], drumSvg.join(""),
    [sol(A.cylinder(-30, -93, 12, 44, 7, { name: "cabinet.drum", owner: "cabinet" }))],
    { hot: "Tool drum: the pointer chooses Read, Edit, Bash, or answer." });
  put("dyn.cabinet.dial", [16, -93, 47.5],
    S(cylinder(16, -93, 13, 44, 7, P, 48, 0.5), { tone: "hi" }) +
    LN([radialTicks(16, -93, 10.5, 28, 7, 51, [1.2, 2.4], P).minor, radialTicks(16, -93, 10.5, 28, 7, 51, [1.2, 2.4], P).major].join(""), { tone: "mid" }) +
    S(cylinder(16, -93, 1.2, 51, 0.6, P, 16), { tone: "mid" }) +
    faceTextSvg(topMatrix([30, -86], 51.08, P, "x"), "ctx %", { size: 2.6, tone: "mid" }) +
    `<g id="live-needle">${needleSvg(still, P)}</g>`,
    [sol(A.cylinder(16, -93, 13, 44, 7, { name: "cabinet.dial", owner: "cabinet" })),
     sol(A.cylinder(16, -93, 1.2, 51, 0.6, { name: "cabinet.needle.cap", owner: "cabinet" }))],
    { hot: "Context dial: the needle is the context-window gauge." });

  const deskSvg = [
    S(slabOf({ x: -88, y: 82, w: 56, d: 24, r: 2 }, 14, 2, P, 4), { tone: "mid" }),
    S(slabOf({ x: -87, y: 83, w: 54, d: 23, r: 2 }, 16, 18, P, 4, 0.6), { tone: "mid" }),
    recess(P, -80, -44, 22, 32, 106, 104),
    `<text class="iso-face-text scr-text" transform="${sideMatrix([-78, 104], 31, P, "left")}" font-size="2.7" text-anchor="start" id="live-screen">${still.screen}</text>`,
    `<g id="live-cursor">${LN(segment([-44.5, 104, 26], [-44.5, 104, 29.2], P), { tone: "hi" })}</g>`,
    S(slabOf({ x: -80, y: 104, w: 24, d: 6, r: 1 }, 34, 1.2, P, 3), { tone: "mid" }),
    DT(dotGrid(-78, 105, 6, 2, 3, 35.2, P), { size: 0.42, tone: "lo" }),
  ].join("");
  const glandF = frameAlong([-60, 82, 17.6], [0, -1, 0]);
  put("desk.body", [-60, 94, 25], deskSvg,
    [sol(A.slab({ x: -88, y: 82, w: 56, d: 24, r: 2 }, 14, 2, { name: "desk.base", owner: "desk" }, 4)),
     sol(A.slab({ x: -87, y: 83, w: 54, d: 23, r: 2 }, 16, 18, { name: "desk.body", owner: "desk" }, 4)),
     sol(A.slab({ x: -80, y: 104, w: 24, d: 6, r: 1 }, 34, 1.2, { name: "desk.keyboard", owner: "desk" }, 3)),
     sol(A.disc(glandF, -1.6, 0.4, 2, { name: "desk.gland", owner: "desk" }))],
    { hot: "Prompt desk: you type here; answers land here." });

  const clamps = [[195, 7], [202, 48], [145, 76], [-35, 76]];
  const clampSvg = [];
  const clampShapes = [];
  clamps.forEach(([x, y], i) => {
    clampSvg.push(S(slabOf({ x: x - 2.2, y: y - 1.6, w: 4.4, d: 3.2, r: 0.8 }, 14, 1, P, 2), { tone: "mid" }));
    clampShapes.push(sol(A.slab({ x: x - 2.2, y: y - 1.6, w: 4.4, d: 3.2, r: 0.8 }, 14, 1, { name: `clamp.rail.saddle.${i}`, owner: "clamp.rail" }, 2)));
    for (const dy of [-1.4, 1.4]) {
      clampSvg.push(S(cylinder(x, y + dy, 0.5, 15, 1.4, P, 12), { tone: "mid" }));
      clampShapes.push(sol(A.cylinder(x, y + dy, 0.5, 15, 1.4, { name: `clamp.rail.tab.${i}.${dy > 0 ? "s" : "n"}`, owner: "clamp.rail" })));
    }
  });
  put("clamp.rail", [80, 50, 15], clampSvg.join(""), clampShapes, { hot: "Cable saddles: permission has a dedicated lane." });

  const route = cablePoints().map(([x, y, z], i, all) => (i < 2 || i >= all.length - 2 ? [x, y, z] : [x, y, Math.max(14.65, z)]));
  route[0] = [168.5, -8, 17];
  route[route.length - 1] = [-60, 81.59, 17.6];
  R.route("cable.permission", route, 0.62, { owner: "cable.permission", touch: ["clamp.rail"], limp: true, piece: "cable" });
  const pieces = tubePieces(route, 0.62, P, { maxLength: 30, spacing: 2.2 });
  const chunkShapes = pieces.map((piece, i) => sol(A.tube(piece.points, piece.radii, { name: `cable.permission.${i}`, owner: "cable.permission" })));
  put("cable.permission", [70, 35, 16], pieces.map((piece) => tubeSvg(piece, { tone: "mid" })).join(""), chunkShapes, { hot: "Permission cable: your answer travels gate → you." });
  return R.items;
}

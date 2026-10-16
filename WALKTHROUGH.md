# WALKTHROUGH — Agent loop (Fig 6)

Anatomy-style isometric explainer of Claude Code's agent loop, rendered as one
autonomous string-plotted SVG figure with a live driver. Open `agent-loop.html`
(dark) or `agent-loop-light.html` (light) — no server, no dependencies.

## What you see

A carriage laps a closed racetrack track. Every lap is one turn of the agent
loop; the machine is ten steps that repeat forever.

| Machine part | Claude Code concept |
| --- | --- |
| Prompt desk (screen + keyboard) | You type a prompt |
| Dock clamps + context cards | Get the full assembled context (system prompt, tools, memory) clamped in |
| Model cabinet (drum + dial, windows) | One API call carries the whole conversation; drum counts calls, dial shows context % |
| Stop-reason lever inside cabinet | `stop_reason`: `tool_use` keeps working, `end_turn` answers |
| Tool bench (5 tool heads: Read, Glob, Grep, Edit, Write/Bash selector) | stop_reason picks a tool; the selector carriage goes to it |
| Permission gate (bar + handwheel, motor cable) | Gated tools drop the bar until you allow — click the wheel to grant |
| Result printer (paper + tape spool) | tool_results append; the tape spool is the growing transcript |
| Cable loop across the deck | Data invariant: every call resends everything |
| Auto-compact roller + splice | Near the context limit the transcript is summarized and re-clamped |
| Dial gauge | Context window pressure, 0–100% |

## Controls

- Space — pause/resume · ←/→ — seek beats · Home — rewind
- Click the loop-step list (0–9) to jump to a step
- Hover any part for its plain-language blurb (readout line swaps)
- Click the handwheel at the gate to grant permission

## Readout (live)

The status bar always shows `<phase> · <N messages> · ctx <M>%` — phase text is
prose only, numbers come from the live folded state, so they never contradict.
E.g. `auto-compact · summarizing transcript · 11 msgs · ctx 92%` flips mid-beat
to `... 5 msgs · ctx 34%` when the spool is cut.

## Files

- `DESIGN.md` — concept, part mapping, motion plan
- `model.mjs` — pure model: `TRACK`, `STATIONS`, `STEPS`, `BEATS` (35 beats,
  still pose at index 15 = waiting at the gate), `alongTrack()`, `posLocal()`,
  `stateAt(beat, time)` event-fold, `stillState()`; waves drive press/rod/clamp
- `scene.mjs` — geometry + live rebuild helpers: deck/track/corner discs
  (`iso-kit`), printer, cabinet (drum, dial), desk, dock, gate (posts, bar,
  handwheel), tool bench with rods, selector, tape spool, cable route with
  clamps, `recordStatic(R,P)` which registers 21 items
- `build.mjs` — builds `agent-loop.html` / `agent-loop-light.html` (width 1120,
  height 720, az 45° el 30°, base 14), injects the live driver bundle
  (model + scene + driver), then runs `A.auditOrExit(R, P, { allow })`

Build + audit:

```bash
node build.mjs                # dark, writes + audits
node build.mjs --light --audit
node build.mjs --audit        # re-audit only
```

Audit currently passes: 1 tube, 131 solids, 21 items; clearance/terminals/
support/depth/self-overlap/wobble/crowding all 0; 4 "in passing" interlock
pairs are uniform explode states, not failures.

## Motion budget (per beat, seconds)

ready 2.0 · type 2.4 · to-dock 1.6 · clamp 2.2 · to-cabinet 1.4 · API call 2.2 ·
to-bench 2.2 · tool run 2.4 · to-printer 1.8 · print 2.2 → loop-back 1.6 ·
clamp 1.4 · to-cabinet 1.4 · API call 2.2 · to-gate 1.6 · HOLD 2.6 · grant 1.3 ·
through-gate 0.9 · Edit run 2.4 · to-printer 1.8 · print 2.2 · ff 2.8 ·
end_turn 2.4 · return 2.8 · answer 2.8 · turn-2 2.6 · compact 3.2 · re-clamp 1.2
· to-cabinet 1.4 · final call 2.4 · return 2.8 · answer 2.6 · rewind 1.2+1.4+1.2

## Screenshot checks

`scripts/capture.mjs` verifies: console clean, no sideways scroll, readout
sequence matches beats at +8 s / +20 s / +45 s, still pose at ~1.2 s is the
hold (gate) state, both themes render.

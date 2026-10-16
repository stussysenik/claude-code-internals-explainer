# Agent Loop — Isometric Explainer

## Concept
A single physical machine makes Claude Code’s agentic loop legible from the user’s side:
prompt desk, context loading dock, model cabinet, permission gate, tool bench,
result printer, and a message tape. An inked carriage carries context around an
oval guideway. Every API call is a lap; gated Edit/Bash laps pause at the gate
until the user clicks the handwheel; tool results return as printed tape.

## Stations and mapping
- A desk: user prompt and chat answers.
- B loading dock: full context is clamped before every call.
- C model cabinet: drum chooses Read/Edit/Bash/end-turn; dial shows context %.
- D permission gate: gated calls wait; handwheel click resumes.
- E tool bench: selected tool presses a file stack.
- F result printer: tool results print and wind the tape.
- Canister: authorization context carried by the carriage.
- Spool: conversation history rolled on the carriage.
- Tape: printed transcript; splice marks auto-compaction.

## Beats
Thirty-five beats cover ready, typing, two gated tool laps, two answers,
fast-forwards, auto-compact/retry, unload, and reset. Beat 15 is the STILL
gate-hold snapshot used for static geometry and reduced motion.

## Motion
Forward/reverse travel, clamp press, gate drop, 90° wheel turn, tool press,
roller spin, growing/compaction tape, spool growth, drum/dial updates, screen
typing. Reduced motion snaps to the gate-hold state. Space pauses, arrows seek,
Home restarts, handwheel click grants early, and station hover updates readout.

## Model/state
`stateAt(beat, time)` interpolates travel and folds events without mutation.
Readouts expose phase, messages, context percent, and cards. All moving groups
are rebuilt from the same state used by static parts.

## Audit/geometry
Static scene is built from slabs, vertical cylinders/discs, lathe rods/rollers,
one permission tube, clamps, and text/lines. Audit solids match major visible
solids; the cable ends on mounts and saddles. No hidden supports.

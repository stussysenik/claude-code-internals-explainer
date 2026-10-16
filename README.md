# Claude Code internals — the agent loop, as a machine

One interactive isometric figure that explains how Claude Code runs a single
turn: full context clamped on every API call, `stop_reason` routing to tools or
answers, permission gating, result printing, and auto-compact. Published as a
small static site that hosts the standing artifact.

- `agent-loop.html` — the artifact: a self-contained SVG machine (332 KB, no
  dependencies, works offline). Dark theme.
- `agent-loop-light.html` — same machine, paper theme.

The carriage laps a closed racetrack — every lap is one turn. The loading dock
clamps the whole conversation before each call; the model cabinet reads the
stop reason; the tool bench runs Read/Glob/Grep/Edit/Write-Bash heads; gated
tools drop a bar at a handwheel until you allow; results print onto a growing
tape spool; the dial tracks context pressure and auto-compact cuts the spool to
a summary splice, then the lap rewinds and unloads.

## Site (publish vehicle)

```
pnpm install
pnpm dev        # http://localhost:5173 — landing + article, iframed artifact
pnpm build      # builds figure × 2 themes (audits) + vite → dist/
pnpm preview    # serve dist/
```

`pnpm build` regenerates the artifacts through `scripts/figures.mjs` (each build
also re-runs the anatomy audit), stages `agent-loop{,-light}.html` into
`public/figures/`, copies `shots/*.png` into `public/shots/` (card art + og:image),
then vite bundles the two React pages (`/` and `/loop/`).

### Deploy

`dist/` is fully static — drop it on any static host.

```
pnpm build && pnpm preview          # check locally
# Netlify:  netlify deploy --prod --dir dist
# Vercel:   vercel --prod        (build `pnpm build`, output `dist`)
# GH Pages: base: "/<repo>/" in vite.config.ts, then deploy dist/
```

Pages are plain `<meta>` SEO (title, description, og:title/description/image,
theme-color); the landing keeps a noscript link list, so crawlers and
JS-off readers still reach everything.

### Send it alone

The artifact needs nothing: open `agent-loop.html` or `agent-loop-light.html`
directly, mail it, embed it — or use the chips under the article figure.
Interactions: Space pauses · arrows seek beats · step rows jump · hover names
parts · click the handwheel to grant permission.

## Figure build + verification

```
node build.mjs                # dark, writes + audits
node build.mjs --light --audit
node /home/senik/.config/opencode/skills/anatomy/scripts/capture.mjs agent-loop.html \
     --out shots/x.png [--wait ms] [--width 390] [--times t1,t2,...]
```

Checks that must stay green: audit 0 problems on both themes (clearance,
terminals, support, depth, self-overlap, wobble, crowding), console clean, no
sideways scroll at 390 px, live readout never contradicts itself (phases are
prose; numbers come from folded live state).

## Layout

```
model.mjs / scene.mjs / build.mjs   figure source (pure model, geometry, builder)
DESIGN.md / WALKTHROUGH.md          concept map + guided tour
index.html + src/index-main.tsx     landing (grid of theme cards)
loop/index.html + src/loop-main.tsx article page (FigureFrame + prose)
src/site.tsx / site.css             shared shell
scripts/figures.mjs                 artifact build + staging
public/ → dist/figures, dist/shots  staged artifacts + captures
shots/                              final screenshots (cards, og:image, mobile proof)
```

Built with the `anatomy` skill.

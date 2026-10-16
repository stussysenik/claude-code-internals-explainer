- artifacts...

```
The long-term question, honestly
- The figure doesn't need React. It's an artifact (like a diagram you'd ship
  in a book) — self-contained 332 KB HTML, already mobile-friendly (390 px +
  reduced-motion verified), audit-stable, no life support required in 2030.
- The site around it is where 2026 DX belongs: pnpm dev, a landing, an article
  page with prose that can outlive code reviews, room for figures 7, 8, 9…
  A thin, ordinary web app that hosts the artifact.
- The dumb-but-correct move: Vite + React shell, figure embedded as a
  <FigureFrame> iframe over the finished HTML. Zero re-QA risk to the verified
  art, real project, one command (`pnpm build`). A full React component port
  of the machine is a separate, slower project — worth it only if these must
  live inside a larger React app rather than be served from one.
```

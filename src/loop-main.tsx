import { createRoot } from "react-dom/client";
import { FigureFrame, Footer } from "./site";

createRoot(document.getElementById("figure")!).render(
  <>
    <FigureFrame
      src="/figures/agent-loop.html"
      title="Agent loop figure — how Claude Code runs one turn"
      hint={
        <>
          <b>Space</b> pauses · <b>arrows</b> seek beats · click the handwheel to grant permission ·
          hover any part to name it · click a step row to jump there.
        </>
      }
    />
    <div className="chips">
      <a className="chip" href="/figures/agent-loop.html" target="_blank" rel="noreferrer">
        open the physical artifact ↗
      </a>
      <a className="chip" href="/figures/agent-loop-light.html" target="_blank" rel="noreferrer">
        paper theme ↗
      </a>
    </div>
    <Footer />
  </>,
);

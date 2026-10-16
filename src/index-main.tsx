import { createRoot } from "react-dom/client";
import { Footer, FigureGrid } from "./site";

const cards = [
  { href: "/loop/", shot: "/shots/agent-loop-dark.png", title: "How Claude Code runs one turn", badge: "interactive · dark", path: "figures/agent-loop.html" },
  { href: "/loop/?theme=light", shot: "/shots/agent-loop-light.png", title: "How Claude Code runs one turn", badge: "interactive · paper", path: "figures/agent-loop-light.html" },
];

createRoot(document.getElementById("figures")!).render(
  <>
    <FigureGrid cards={cards} />
    <Footer />
  </>,
);

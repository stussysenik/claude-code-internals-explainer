import type { ReactNode } from "react";
import "./site.css";

export function FigureFrame({ src, title, hint }: { src: string; title: string; hint: ReactNode }) {
  return (
    <figure className="figure">
      <iframe src={src} title={title} loading="lazy" />
      <figcaption>{hint}</figcaption>
    </figure>
  );
}

type Card = { href: string; shot: string; title: string; badge: string; path: string };

export function FigureGrid({ cards }: { cards: Card[] }) {
  return (
    <div className="grid">
      {cards.map((c) => (
        <a className="card" href={c.href} key={c.path}>
          <img loading="lazy" src={c.shot} alt="" />
          <div className="row">
            <h2>{c.title}</h2>
            <span className="badge">{c.badge}</span>
          </div>
          <p className="path">{c.path}</p>
        </a>
      ))}
    </div>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <span>Built with the anatomy skill</span>
      <span>·</span>
      <span>self-contained SVG figures, verified (both themes audit 0, console clean)</span>
    </footer>
  );
}

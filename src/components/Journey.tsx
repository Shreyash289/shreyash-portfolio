import { ArrowDown, ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import { profile, stops } from "../data";
import type { World } from "../river/world";

const LENGTH = 8.2; // Screens of scrolling the journey takes.
const FADE = 0.028;

/** People who ask for less motion, or whose device has no 3D, get the same words on a still page. */
function canMove() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  try {
    return !!document.createElement("canvas").getContext("webgl2");
  } catch {
    return false;
  }
}

export default function Journey() {
  const [moving, setMoving] = useState(canMove);
  const [ready, setReady] = useState(false);
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const panels = useRef<(HTMLDivElement | null)[]>([]);
  const rail = useRef<HTMLOListElement>(null);
  const shore = useRef<HTMLDivElement>(null);
  const hint = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (!moving) return;
    let world: World | null = null, gone = false;
    const place = () => {
      const el = section.current;
      if (!el) return;
      const p = Math.max(0, Math.min(1, -el.getBoundingClientRect().top / (el.offsetHeight - window.innerHeight)));
      world?.go(p);
      let here = 0;
      stops.forEach((s, i) => {
        const node = panels.current[i];
        const a = i === 0 ? 1 : Math.min(1, Math.max(0, (p - s.from) / FADE));
        const b = i === stops.length - 1 ? 1 : Math.min(1, Math.max(0, (s.to - p) / FADE));
        const o = Math.min(a, b);
        if (p >= s.from - FADE) here = i;
        if (!node) return;
        node.style.opacity = String(o);
        node.style.transform = `translateY(${(1 - a) * 36 - (1 - b) * 36}px)`;
        node.style.pointerEvents = o > 0.6 ? "auto" : "none";
      });
      rail.current?.querySelectorAll("a").forEach((l, i) => (i === here ? l.setAttribute("aria-current", "step") : l.removeAttribute("aria-current")));
      rail.current?.style.setProperty("--p", String(p));
      if (shore.current) shore.current.style.opacity = String(Math.max(0, (p - 0.965) / 0.035));
      if (hint.current) hint.current.style.opacity = p < 0.012 ? "1" : "0";
    };
    const seen = new IntersectionObserver(([e]) => world?.rest(!e.isIntersecting));
    (async () => {
      try {
        const [{ createWorld }] = await Promise.all([import("../river/world"), document.fonts.load('700 26px "Khand"')]);
        if (gone || !canvas.current || !section.current) return;
        world = createWorld(canvas.current, profile.name, () => setReady(true));
        seen.observe(section.current);
        place();
      } catch (err) {
        console.warn("The 3D scene could not start, so the still page is shown.", err);
        if (!gone) setMoving(false);
      }
    })();
    window.addEventListener("scroll", place, { passive: true });
    window.addEventListener("resize", place);
    place();
    return () => {
      gone = true;
      seen.disconnect();
      window.removeEventListener("scroll", place);
      window.removeEventListener("resize", place);
      world?.dispose();
    };
  }, [moving]);

  /** Tabbing to a link that has not come into view yet brings the boat there. */
  const bring = (p: number) => {
    const el = section.current;
    if (el) window.scrollTo({ top: el.offsetTop + p * (el.offsetHeight - window.innerHeight) });
  };

  const intro = (
    <>
      <h1 className={ready ? "sr-only" : "font-display text-6xl leading-[0.9] font-bold text-lamp sm:text-8xl"}>{profile.name}</h1>
      <p className="font-display text-3xl leading-tight font-semibold sm:text-4xl">{profile.role}</p>
      <p className="mt-3 max-w-md text-lg leading-relaxed">{profile.tagline}</p>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <a href="#projects" className="button">See my work</a>
        <a href={profile.resume} target="_blank" rel="noreferrer" className="button button-line">Resume <ArrowUpRight size={18} aria-hidden /></a>
        <a href={profile.socials.github} target="_blank" rel="noreferrer" aria-label="GitHub" className="button button-line px-3.5"><FaGithub size={20} /></a>
        <a href={profile.socials.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" className="button button-line px-3.5"><FaLinkedin size={20} /></a>
      </div>
    </>
  );
  const body = (i: number): ReactNode => {
    const s = stops[i];
    if (!s.title) return intro;
    return (
      <>
        <p className="text-lg text-lamp">{s.when}</p>
        <h2 className="mt-1 font-display text-5xl leading-[0.95] font-bold sm:text-7xl">{s.title}</h2>
        <p className="mt-2 font-display text-2xl font-medium">{s.role}</p>
        {s.lines && <ul className="mt-4 space-y-2.5 text-[1.05rem] leading-relaxed">{s.lines.map((l) => <li key={l}>{l}</li>)}</ul>}
        {s.tags && <p className="mt-4 text-lamp">{s.tags.join(", ")}</p>}
      </>
    );
  };

  if (!moving) {
    return (
      <section id="top" className="still">
        <div className="mx-auto max-w-6xl space-y-20 px-5 pt-32 pb-20 sm:px-8">
          {stops.map((s, i) => <div key={s.place} id={i ? s.id : undefined} className="max-w-2xl scroll-mt-28">{body(i)}</div>)}
        </div>
      </section>
    );
  }
  return (
    <section ref={section} id="top" className="relative" style={{ height: `${LENGTH * 100}svh` }}>
      {stops.slice(1).map((s) => <span key={s.id} id={s.id} className="absolute" style={{ top: `${((s.from + s.to) / 2) * (LENGTH - 1) * 100}svh` }} />)}
      <div className="sticky top-0 h-svh overflow-hidden bg-night text-lampwhite">
        <canvas ref={canvas} aria-hidden className={`absolute inset-0 h-full w-full transition-opacity duration-1000 ${ready ? "" : "opacity-0"}`} />
        {stops.map((s, i) => (
          <div key={s.place} ref={(n) => { panels.current[i] = n; }} className={`panel ${s.side === "right" ? "panel-right" : ""} ${i === 0 ? "panel-start" : ""}`} style={{ opacity: i ? 0 : 1 }} onFocusCapture={() => bring(i ? (s.from + s.to) / 2 : 0)}>
            <div className="panel-words">{body(i)}</div>
          </div>
        ))}
        <div ref={shore} className="shore" />
        <ol ref={rail} aria-label="Stops on the river" className="rail">
          {stops.map((s, i) => <li key={s.place} style={{ top: `${(i ? (s.from + s.to) / 2 : 0) * 100}%` }}><a href={i ? `#${s.id}` : "#top"}>{s.place}</a></li>)}
        </ol>
        <p ref={hint} className="hint" aria-hidden>Scroll to set off <ArrowDown size={18} /></p>
      </div>
    </section>
  );
}

import { motion } from "framer-motion";
import { useRef, type PointerEvent, type ReactNode } from "react";

export function Section({ id, title, subtitle, children }: { id: string; title: ReactNode; subtitle?: string; children: ReactNode }) {
  return (
    <section id={id} className="mx-auto max-w-6xl px-5 py-16 sm:px-8 md:py-24">
      <h2 className="font-display text-5xl leading-none font-bold md:text-6xl">{title}</h2>
      {subtitle && <p className="mt-3 max-w-2xl text-lg text-muted">{subtitle}</p>}
      <div className="mt-10">{children}</div>
    </section>
  );
}

export function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </motion.div>
  );
}

/** A screenshot on a thin slab that turns towards the pointer. It stands up as it scrolls into view. */
export function Slab({ src, alt, href, priority = false }: { src: string; alt: string; href?: string; priority?: boolean }) {
  const slab = useRef<HTMLDivElement>(null);
  const turn = (e: PointerEvent<HTMLElement>) => {
    const el = slab.current;
    if (!el || e.pointerType !== "mouse") return;
    const box = e.currentTarget.getBoundingClientRect(), x = (e.clientX - box.left) / box.width, y = (e.clientY - box.top) / box.height;
    el.style.setProperty("--ry", `${(x - 0.5) * 16}deg`);
    el.style.setProperty("--rx", `${(0.5 - y) * 12}deg`);
    el.style.setProperty("--sx", `${x * 100}%`);
    el.style.setProperty("--sy", `${y * 100}%`);
  };
  const rest = () => { slab.current?.style.setProperty("--ry", "0deg"); slab.current?.style.setProperty("--rx", "0deg"); };
  const picture = <div ref={slab} className="slab"><img src={src} alt={alt} loading={priority ? undefined : "lazy"} decoding="async" /></div>;
  return (
    <motion.div className="slab-room" initial={{ opacity: 0, rotateX: 34, y: 50 }} whileInView={{ opacity: 1, rotateX: 0, y: 0 }} viewport={{ once: true, margin: "-80px" }} transition={{ duration: 0.9, ease: [0.2, 0.9, 0.3, 1] }} onPointerMove={turn} onPointerLeave={rest}>
      {href ? <a href={href} target="_blank" rel="noreferrer" tabIndex={-1} aria-hidden>{picture}</a> : picture}
    </motion.div>
  );
}

import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowUpRight, MapPin } from "lucide-react";
import { useEffect, useState } from "react";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import { profile, stats } from "../data";

function useTyping(words: string[], enabled: boolean) {
  const [index, setIndex] = useState(0);
  const [length, setLength] = useState(0);
  const [deleting, setDeleting] = useState(false);
  const word = words[index];

  useEffect(() => {
    if (!enabled) return;
    const full = !deleting && length === word.length;
    const timer = setTimeout(
      () => {
        if (full) setDeleting(true);
        else if (deleting && length === 0) {
          setDeleting(false);
          setIndex((index + 1) % words.length);
        } else setLength(length + (deleting ? -1 : 1));
      },
      full ? 1800 : deleting ? 35 : 75,
    );
    return () => clearTimeout(timer);
  }, [enabled, deleting, length, index, word, words]);

  return enabled ? word.slice(0, length) : words[0];
}

export default function Hero() {
  const typed = useTyping(profile.roles, !useReducedMotion());

  return (
    <section id="top" className="mx-auto flex min-h-svh max-w-6xl flex-col justify-center px-5 pt-28 pb-12 sm:px-8">
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
        <p className="flex items-center gap-2 text-muted">
          <MapPin size={16} className="text-pink" /> {profile.location}
        </p>
        <h1 className="mt-5 font-display text-5xl leading-[1.05] font-bold tracking-tight sm:text-7xl lg:text-8xl">
          Hi, I'm <span className="text-gradient">{profile.name}</span>
        </h1>
        <p className="mt-6 h-8 font-mono text-lg text-cyan sm:text-2xl" aria-label={profile.roles.join(", ")}>
          <span aria-hidden>
            {typed}
            <span className="caret" />
          </span>
        </p>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">{profile.tagline}</p>

        <div className="mt-9 flex flex-wrap items-center gap-3">
          <a href="#projects" className="rounded-xl bg-violet-600 px-6 py-3 font-semibold text-white transition hover:-translate-y-0.5 hover:bg-violet-500">
            View my work
          </a>
          <a href={profile.resume} target="_blank" rel="noreferrer" className="glass flex items-center gap-1.5 rounded-xl px-6 py-3 font-semibold transition hover:-translate-y-0.5 hover:border-violet">
            Resume <ArrowUpRight size={18} />
          </a>
          <a href={profile.socials.github} target="_blank" rel="noreferrer" aria-label="GitHub" className="glass grid h-12 w-12 place-items-center rounded-xl transition hover:border-violet">
            <FaGithub size={20} />
          </a>
          <a href={profile.socials.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" className="glass grid h-12 w-12 place-items-center rounded-xl transition hover:border-violet">
            <FaLinkedin size={20} />
          </a>
        </div>
      </motion.div>

      <dl className="mt-16 grid grid-cols-2 gap-x-6 gap-y-8 border-t border-line pt-8 md:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="flex flex-col-reverse justify-end">
            <dt className="mt-1 text-sm text-muted">{s.label}</dt>
            <dd className="font-display text-3xl font-bold sm:text-4xl">{s.value}</dd>
          </div>
        ))}
      </dl>
      <a href="#about" aria-label="Scroll to About" className="mx-auto mt-10 text-muted transition hover:text-ink">
        <ArrowDown className="motion-safe:animate-bounce" />
      </a>
    </section>
  );
}

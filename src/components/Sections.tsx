import { ArrowUpRight } from "lucide-react";
import { FaGithub } from "react-icons/fa";
import { about, achievements, certifications, profile, projects, stats, type Project } from "../data";
import { Reveal, Section, Slab } from "./ui";

export function About() {
  return (
    <Section id="about" title="What I do">
      <div className="grid gap-12 lg:grid-cols-[1.35fr_1fr] lg:gap-20">
        <div className="space-y-5 text-lg leading-relaxed">{about.map((p) => <p key={p}>{p}</p>)}</div>
        <dl className="divide-y divide-line self-start border-y border-line">
          {stats.map((s) => (
            <div key={s.label} className="flex items-baseline justify-between gap-6 py-3.5">
              <dt className="text-muted">{s.label}</dt>
              <dd className="font-display text-4xl leading-none font-bold text-accent tabular-nums">{s.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Section>
  );
}

function Links({ p }: { p: Project }) {
  const link = "inline-flex min-h-11 items-center gap-1.5 font-semibold text-accent underline-offset-4 hover:underline";
  return (
    <p className="flex flex-wrap gap-x-6">
      {p.live && <a href={p.live} target="_blank" rel="noreferrer" aria-label={`${p.title} live site`} className={link}>Live site <ArrowUpRight size={18} aria-hidden /></a>}
      {p.github && <a href={p.github} target="_blank" rel="noreferrer" aria-label={`${p.title} source code`} className={link}><FaGithub size={18} aria-hidden /> Code</a>}
    </p>
  );
}

export function Projects() {
  const [first, ...rest] = projects;
  const pictured = rest.filter((p) => p.image), plain = rest.filter((p) => !p.image);
  return (
    <Section id="projects" title="Things I have built">
      <article className="grid items-center gap-8 lg:grid-cols-[1.45fr_1fr] lg:gap-14">
        <Slab src={first.image!} alt={first.alt!} href={first.live} priority />
        <div>
          <h3 className="font-display text-5xl leading-none font-bold">{first.title}</h3>
          <p className="mt-4 text-lg leading-relaxed">{first.description}</p>
          <p className="mt-4 text-muted">{first.tags.join(", ")}</p>
          <div className="mt-3"><Links p={first} /></div>
        </div>
      </article>
      <div className="mt-20 grid gap-x-10 gap-y-14 md:grid-cols-2">
        {pictured.map((p) => (
          <article key={p.title}>
            <Slab src={p.image!} alt={p.alt!} href={p.live ?? p.github} />
            <h3 className="mt-6 font-display text-3xl leading-none font-bold">{p.title}</h3>
            <p className="mt-2.5">{p.description}</p>
            <p className="mt-2 text-muted">{p.tags.join(", ")}</p>
            <Links p={p} />
          </article>
        ))}
      </div>
      <ul className="mt-14 divide-y divide-line border-y border-line">
        {plain.map((p) => (
          <li key={p.title} className="grid gap-x-10 gap-y-1 py-6 md:grid-cols-[1fr_1.6fr_auto] md:items-center">
            <h3 className="font-display text-2xl leading-tight font-bold">{p.title}</h3>
            <p>{p.description} <span className="text-muted">{p.tags.join(", ")}</span></p>
            <Links p={p} />
          </li>
        ))}
      </ul>
      <a href={`${profile.socials.github}?tab=repositories`} target="_blank" rel="noreferrer" className="mt-8 inline-flex min-h-11 items-center gap-2 font-semibold text-accent underline-offset-4 hover:underline">
        All my repositories on GitHub <ArrowUpRight size={18} aria-hidden />
      </a>
    </Section>
  );
}

export function Achievements() {
  return (
    <Section id="achievements" title="Achievements and certificates">
      <div className="grid gap-14 lg:grid-cols-2">
        <ul className="space-y-8">
          {achievements.map((a) => (
            <li key={a.title}>
              <h3 className="font-display text-3xl leading-tight font-bold">{a.title}</h3>
              <p className="mt-1.5 max-w-lg text-lg text-muted">{a.text}</p>
            </li>
          ))}
        </ul>
        <Reveal>
          <ul className="divide-y divide-line border-y border-line">
            {certifications.map((c) => (
              <li key={c.title} className="flex items-center justify-between gap-4 py-3.5">
                <div><p className="font-semibold">{c.title}</p><p className="text-muted">{c.org}</p></div>
                {c.badge && <span className="shrink-0 font-display text-xl font-semibold text-accent">{c.badge}</span>}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </Section>
  );
}

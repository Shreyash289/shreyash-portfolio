import { ArrowUpRight } from "lucide-react";
import { FaGithub } from "react-icons/fa";
import { about, achievements, certifications, education, experience, profile, projects, type Project } from "../data";
import { Reveal, Section, Tag } from "./ui";

export function About() {
  return (
    <Section id="about" title={<>A bit <span className="text-gradient">about me</span></>}>
      <div className="grid gap-12 lg:grid-cols-[1.3fr_1fr]">
        <Reveal className="space-y-5 text-lg leading-relaxed text-muted">
          {about.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </Reveal>
        <Reveal delay={0.1}>
          <h3 className="font-display text-xl font-semibold">Education</h3>
          <ul className="mt-4 divide-y divide-line border-y border-line">
            {education.map((e) => (
              <li key={e.degree} className="py-4">
                <div className="flex justify-between gap-4 font-semibold">
                  {e.degree}
                  <span className="shrink-0 text-cyan">{e.score}</span>
                </div>
                <p className="mt-1 text-sm text-muted">{e.school}</p>
                <p className="text-sm text-muted">{e.period}</p>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </Section>
  );
}

export function Experience() {
  return (
    <Section id="experience" title={<>Where I've <span className="text-gradient">worked</span></>}>
      <ol className="relative space-y-12 border-l-2 border-line pl-7 md:pl-10">
        {experience.map((job) => (
          <li key={job.company} className="relative">
            <span className="absolute top-2 -left-[37px] h-4 w-4 rounded-full bg-gradient-to-br from-violet to-cyan ring-4 ring-bg md:-left-[49px]" />
            <Reveal>
              <p className="text-sm text-muted">
                {job.period} · {job.mode}
              </p>
              <h3 className="mt-1 font-display text-2xl font-semibold">
                {job.role} <span className="text-cyan">@ {job.company}</span>
              </h3>
              <ul className="mt-4 max-w-3xl list-disc space-y-2 pl-5 leading-relaxed text-muted marker:text-violet">
                {job.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
              <div className="mt-4 flex flex-wrap gap-2">
                {job.tags.map((t) => (
                  <Tag key={t}>{t}</Tag>
                ))}
              </div>
            </Reveal>
          </li>
        ))}
      </ol>
    </Section>
  );
}

function ProjectCard({ p }: { p: Project }) {
  const link = "flex items-center gap-1.5 font-semibold transition hover:text-cyan";
  return (
    <article className="glass glow-border flex h-full flex-col rounded-3xl transition-transform duration-300 hover:-translate-y-1">
      <div className={`relative grid place-items-center overflow-hidden rounded-t-3xl bg-gradient-to-br ${p.gradient} ${p.featured ? "h-44" : "h-28"}`}>
        <span className="text-6xl drop-shadow-lg" aria-hidden>
          {p.emoji}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-display text-2xl font-semibold">{p.title}</h3>
        <p className="mt-3 flex-1 leading-relaxed text-muted">{p.description}</p>
        <div className="mt-5 flex flex-wrap gap-2">
          {p.tags.map((t) => (
            <Tag key={t}>{t}</Tag>
          ))}
        </div>
        <div className="mt-6 flex gap-6">
          {p.live && (
            <a href={p.live} target="_blank" rel="noreferrer" aria-label={`${p.title} live site`} className={link}>
              Live site <ArrowUpRight size={18} />
            </a>
          )}
          {p.github && (
            <a href={p.github} target="_blank" rel="noreferrer" aria-label={`${p.title} source code`} className={link}>
              <FaGithub size={18} /> Code
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

export function Projects() {
  const ordered = [...projects.filter((p) => p.featured), ...projects.filter((p) => !p.featured)];
  return (
    <Section id="projects" title={<>Things I've <span className="text-gradient">built</span></>} subtitle="Healthcare, social impact, news automation and applied AI.">
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {ordered.map((p, i) => (
          <Reveal key={p.title} delay={(i % 3) * 0.08} className="h-full">
            <ProjectCard p={p} />
          </Reveal>
        ))}
      </div>
      <a href={`${profile.socials.github}?tab=repositories`} target="_blank" rel="noreferrer" className="mt-10 inline-flex items-center gap-2 font-semibold text-cyan hover:underline">
        See all my repositories <ArrowUpRight size={18} />
      </a>
    </Section>
  );
}

export function Achievements() {
  return (
    <Section id="achievements" title={<>Achievements & <span className="text-gradient">certifications</span></>}>
      <div className="grid gap-12 lg:grid-cols-2">
        <Reveal>
          <ul className="space-y-8">
            {achievements.map((a) => (
              <li key={a.title} className="flex gap-5">
                <span className="text-4xl" aria-hidden>
                  {a.icon}
                </span>
                <div>
                  <h3 className="font-display text-xl font-semibold">{a.title}</h3>
                  <p className="mt-1 leading-relaxed text-muted">{a.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={0.1}>
          <ul className="glass divide-y divide-line rounded-3xl px-6">
            {certifications.map((c) => (
              <li key={c.title} className="flex items-center justify-between gap-4 py-4">
                <div>
                  <p className="font-semibold">{c.title}</p>
                  <p className="text-sm text-muted">{c.org}</p>
                </div>
                {c.badge && <span className="shrink-0 rounded-full bg-violet-600 px-3 py-1 text-xs font-semibold text-white">{c.badge}</span>}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </Section>
  );
}

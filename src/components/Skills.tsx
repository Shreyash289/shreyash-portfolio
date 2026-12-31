import type { CSSProperties } from "react";
import type { IconType } from "react-icons";
import { FaJava } from "react-icons/fa";
import {
  SiC, SiCplusplus, SiCss, SiDocker, SiExpress, SiFlask, SiGit, SiGithub, SiHtml5, SiHuggingface, SiJavascript,
  SiJupyter, SiLangchain, SiLinux, SiMongodb, SiMysql, SiNextdotjs, SiNodedotjs, SiPostgresql, SiPython, SiReact,
  SiSupabase, SiSwift, SiTailwindcss, SiTypescript, SiVercel, SiVite,
} from "react-icons/si";
import { TbApi, TbBrain, TbDatabaseSearch, TbSql } from "react-icons/tb";
import { skills, type SkillCategory } from "../data";
import { Section } from "./ui";

// Icon and brand colour. No colour means "use the text colour" so black logos stay visible in dark mode.
const icons: Record<string, [IconType, string?]> = {
  java: [FaJava, "#f89820"],
  python: [SiPython, "#4b8bbe"],
  cpp: [SiCplusplus, "#3b82c4"],
  c: [SiC, "#7a8fd6"],
  js: [SiJavascript, "#e5c100"],
  ts: [SiTypescript, "#3178c6"],
  sql: [TbSql, "#ff9d5c"],
  swift: [SiSwift, "#f05138"],
  react: [SiReact, "#22b8dc"],
  next: [SiNextdotjs],
  tailwind: [SiTailwindcss, "#06b6d4"],
  vite: [SiVite, "#8b5cf6"],
  html: [SiHtml5, "#e34f26"],
  css: [SiCss, "#8b5cf6"],
  node: [SiNodedotjs, "#5fa04e"],
  express: [SiExpress],
  flask: [SiFlask, "#3babc3"],
  api: [TbApi, "#ff9d5c"],
  brain: [TbBrain, "#ff9d5c"],
  rag: [TbDatabaseSearch, "#f0b429"],
  langchain: [SiLangchain, "#2f9e8f"],
  hf: [SiHuggingface, "#f5b800"],
  jupyter: [SiJupyter, "#f37626"],
  mongo: [SiMongodb, "#47a248"],
  postgres: [SiPostgresql, "#5b8ec9"],
  mysql: [SiMysql, "#4c93b8"],
  supabase: [SiSupabase, "#3ecf8e"],
  git: [SiGit, "#f05032"],
  github: [SiGithub],
  linux: [SiLinux, "#e0a800"],
  docker: [SiDocker, "#2496ed"],
  vercel: [SiVercel],
};

const groups: SkillCategory[] = ["AI / ML", "Backend", "Frontend", "Languages", "Databases", "Tools"];

export default function Skills() {
  return (
    <Section id="skills" title="What I work with">
      <dl className="divide-y divide-line border-y border-line">
        {groups.map((g) => (
          <div key={g} className="grid gap-x-10 gap-y-3 py-5 md:grid-cols-[11rem_1fr] md:items-center">
            <dt className="font-display text-2xl leading-none font-bold">{g}</dt>
            <dd>
              <ul className="flex flex-wrap gap-x-7 gap-y-3">
                {skills.filter((s) => s.cat === g).map((s) => {
                  const [Icon, color] = icons[s.icon];
                  return <li key={s.name} className="skill" style={{ "--c": color ?? "var(--ink)" } as CSSProperties}><Icon size={26} aria-hidden /> {s.name}</li>;
                })}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}

import { motion } from "framer-motion";
import { useState } from "react";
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
  sql: [TbSql, "#f472b6"],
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
  api: [TbApi, "#f472b6"],
  brain: [TbBrain, "#f472b6"],
  rag: [TbDatabaseSearch, "#8b5cf6"],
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

const filters: ("All" | SkillCategory)[] = ["All", "Languages", "Frontend", "Backend", "AI / ML", "Databases", "Tools"];

export default function Skills() {
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const shown = skills.filter((s) => filter === "All" || s.cat === filter);

  return (
    <Section id="skills" title={<>My <span className="text-gradient">toolkit</span></>} subtitle="What I build with. Pick a category to narrow it down.">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter skills">
        {filters.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            aria-pressed={filter === f}
            className={`cursor-pointer rounded-full border px-4 py-2 text-sm font-medium transition ${
              filter === f ? "border-violet-600 bg-violet-600 text-white" : "border-line bg-surface text-muted hover:text-ink"
            }`}
          >
            {f}
          </button>
        ))}
      </div>
      <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {shown.map((s) => {
          const [Icon, color] = icons[s.icon];
          return (
            <motion.li
              layout
              key={s.name}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.25 }}
              className="glass flex flex-col items-center gap-3 rounded-2xl px-3 py-6 text-sm font-medium transition-colors hover:border-violet"
            >
              <Icon size={32} color={color} aria-hidden />
              {s.name}
            </motion.li>
          );
        })}
      </ul>
    </Section>
  );
}

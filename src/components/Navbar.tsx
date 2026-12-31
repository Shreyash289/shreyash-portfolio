import { motion } from "framer-motion";
import { Menu, Moon, Sun, X } from "lucide-react";
import { useEffect, useState } from "react";
import { profile } from "../data";

const links = [
  { href: "#experience", label: "Experience" },
  { href: "#about", label: "About" },
  { href: "#projects", label: "Projects" },
  { href: "#skills", label: "Skills" },
  { href: "#achievements", label: "Achievements" },
  { href: "#contact", label: "Contact" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("");
  const [light, setLight] = useState(() => document.documentElement.classList.contains("light"));

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive("#" + e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    document.querySelectorAll("main section[id]").forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  const toggleTheme = () => {
    const next = !light;
    setLight(next);
    document.documentElement.classList.toggle("light", next);
    try {
      localStorage.setItem("theme", next ? "light" : "dark");
    } catch {
      /* storage can be blocked; the toggle still works for this visit */
    }
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className="px-3 pt-3">
        <nav
          aria-label="Main"
          className={`mx-auto flex max-w-6xl items-center justify-between rounded-lg border px-4 py-2.5 transition-colors duration-300 ${
            scrolled || open ? "border-line bg-bg/95" : "border-transparent text-lampwhite"
          }`}
        >
          <a href="#top" className="flex items-center gap-2 font-display text-2xl leading-none font-bold whitespace-nowrap">
            {profile.name}
          </a>

          <ul className="hidden items-center gap-1 lg:flex">
            {links.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  aria-current={active === l.href ? "true" : undefined}
                  className={`relative isolate rounded-md px-3 py-2 transition-colors ${active === l.href ? "text-accent" : "opacity-85 hover:opacity-100"}`}
                >
                  {active === l.href && <motion.span layoutId="nav-line" className="absolute inset-x-3 bottom-1 -z-10 h-0.5 bg-accent" />}
                  {l.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            <button
              onClick={toggleTheme}
              aria-label={light ? "Switch to dark theme" : "Switch to light theme"}
              className="grid h-11 w-11 cursor-pointer place-items-center rounded-md transition hover:text-lamp"
            >
              {light ? <Moon size={18} /> : <Sun size={18} />}
            </button>
            <a
              href={profile.resume}
              target="_blank"
              rel="noreferrer"
              className="button hidden min-h-0 px-4 py-2 sm:inline-flex"
            >
              Resume
            </a>
            <button
              onClick={() => setOpen(!open)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              className="grid h-11 w-11 cursor-pointer place-items-center rounded-md lg:hidden"
            >
              {open ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </nav>

        {open && (
          <ul className="mx-auto mt-2 max-w-6xl rounded-lg border border-line bg-bg p-2 lg:hidden">
            {[...links, { href: profile.resume, label: "Resume" }].map((l) => (
              <li key={l.href}>
                <a href={l.href} onClick={() => setOpen(false)} className="block rounded-md px-4 py-3 hover:bg-surface">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </header>
  );
}

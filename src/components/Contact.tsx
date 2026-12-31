import { Mail, MapPin, Send } from "lucide-react";
import type { FormEvent } from "react";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import { profile } from "../data";
import { Reveal, Section } from "./ui";

const field = "mt-2 w-full rounded-md border border-muted/60 bg-bg px-4 py-3 text-base transition focus:border-accent";

export default function Contact() {
  // No server needed: this opens the visitor's own email app with the message filled in.
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const subject = encodeURIComponent(`Portfolio message from ${data.get("name")}`);
    const body = encodeURIComponent(String(data.get("message")));
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
  };

  const contacts = [
    { icon: <Mail size={20} />, label: profile.email, href: `mailto:${profile.email}` },
    { icon: <FaLinkedin size={20} />, label: "LinkedIn", href: profile.socials.linkedin },
    { icon: <FaGithub size={20} />, label: "GitHub", href: profile.socials.github },
  ];

  return (
    <Section id="contact" title="Write to me" subtitle="Have an internship, a project or an idea in mind? Send me a message.">
      <div className="grid gap-12 lg:grid-cols-2">
        <Reveal>
          <ul className="space-y-5">
            {contacts.map((c) => (
              <li key={c.href}>
                <a href={c.href} className="flex items-center gap-4 break-all text-lg transition hover:text-accent">
                  <span className="text-accent">{c.icon}</span> {c.label}
                </a>
              </li>
            ))}
            <li className="flex items-center gap-4">
              <MapPin size={20} className="text-accent" /> {profile.location}
            </li>
          </ul>
        </Reveal>
        <Reveal delay={0.1}>
          <form onSubmit={submit} className="space-y-5">
            <label className="block font-semibold">
              Your name
              <input name="name" required autoComplete="name" className={field} />
            </label>
            <label className="block font-semibold">
              Message
              <textarea name="message" required rows={5} className={field} />
            </label>
            <button className="button cursor-pointer">
              Write email <Send size={18} />
            </button>
            <p className="text-muted">Opens your email app with the message ready to send.</p>
          </form>
        </Reveal>
      </div>
    </Section>
  );
}

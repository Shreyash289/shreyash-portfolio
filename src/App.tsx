import Contact from "./components/Contact";
import Journey from "./components/Journey";
import Navbar from "./components/Navbar";
import { About, Achievements, Projects } from "./components/Sections";
import Skills from "./components/Skills";
import { profile } from "./data";

export default function App() {
  return (
    <>
      <Navbar />
      <main>
        <Journey />
        <About />
        <Projects />
        <Skills />
        <Achievements />
        <Contact />
      </main>
      <footer className="border-t border-line px-5 py-8 text-center text-muted">
        © {new Date().getFullYear()} {profile.name}
      </footer>
    </>
  );
}

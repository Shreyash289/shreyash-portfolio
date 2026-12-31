// ✏️ All the text on the site lives here. Edit this file to update your portfolio.

export const profile = {
  name: "Shreyash Mishra",
  firstName: "Shreyash",
  role: "AI / ML engineer and full-stack developer",
  tagline:
    "CS undergrad at SRM IST building LLM-powered systems, scalable backends and products that solve real problems, from the database to the pixels.",
  location: "Chennai, India",
  email: "shreyashmishra289@gmail.com",
  resume: "/Shreyash_Mishra_Resume.pdf",
  socials: {
    github: "https://github.com/Shreyash289",
    linkedin: "https://linkedin.com/in/shreyash-mishra-795432325",
  },
};

export const stats = [
  { value: "9.76", label: "CGPA / 10" },
  { value: "3", label: "Internships" },
  { value: "35%", label: "API response time cut" },
  { value: "3rd", label: "SRM ACM Symposium Hackathon" },
];

export const about = [
  "I'm a Computer Science undergraduate at SRM Institute of Science and Technology, Chennai (graduating 2028), with a solid base in data structures, algorithms, object-oriented design and complexity analysis.",
  "Right now I'm an AI / ML intern at NHPC Limited, building LLM and VLM systems and retrieval-augmented generation pipelines over company data. I have also built REST APIs and workflow automation in Python and JavaScript across two other internships.",
  "Outside work I chair the IEEE IT Society at SRMIST, which I set up from the ground up, and I take part in hackathons.",
];

export type Experience = {
  role: string;
  company: string;
  period: string;
  mode: string;
  points: string[];
  tags: string[];
};

export const experience: Experience[] = [
  {
    role: "AI / ML Intern",
    company: "NHPC Limited",
    period: "Dec 2026 – Jan 2027",
    mode: "Internship",
    points: [
      "Build LLM- and VLM-based systems for internal use cases, including RAG pipelines that index and query company data.",
      "Design data pipelines for ingestion, cleaning, chunking and embedding; tune retrieval for accuracy and latency.",
      "Test model outputs, debug pipeline failures and document design decisions.",
    ],
    tags: ["LLMs", "VLMs", "RAG", "Embeddings"],
  },
  {
    role: "AI Automation Intern",
    company: "Rashmi Group",
    period: "Jun 2026 – Jul 2026",
    mode: "On-site · Pathankot",
    points: ["Built automation for production-line workflows using Python, LangGraph, Node.js and React."],
    tags: ["LangGraph", "Python", "Node.js", "React"],
  },
  {
    role: "Software Developer Intern",
    company: "Skill First Labs",
    period: "Oct 2025 – Nov 2025",
    mode: "Remote",
    points: [
      "Built backend services and REST APIs (Python, Flask, MongoDB) to collect and analyse industry skill data for corporate clients.",
      "Optimised database queries and indexing, cutting API response time by 35%.",
      "Developed and tested full-stack features; took part in code reviews.",
    ],
    tags: ["Flask", "MongoDB", "REST APIs"],
  },
];

export type SkillCategory = "Languages" | "Frontend" | "Backend" | "AI / ML" | "Databases" | "Tools";

export const skills: { name: string; icon: string; cat: SkillCategory }[] = [
  { name: "Java", icon: "java", cat: "Languages" },
  { name: "Python", icon: "python", cat: "Languages" },
  { name: "C++", icon: "cpp", cat: "Languages" },
  { name: "C", icon: "c", cat: "Languages" },
  { name: "JavaScript", icon: "js", cat: "Languages" },
  { name: "TypeScript", icon: "ts", cat: "Languages" },
  { name: "SQL", icon: "sql", cat: "Languages" },
  { name: "Swift", icon: "swift", cat: "Languages" },
  { name: "React", icon: "react", cat: "Frontend" },
  { name: "Next.js", icon: "next", cat: "Frontend" },
  { name: "Tailwind CSS", icon: "tailwind", cat: "Frontend" },
  { name: "Vite", icon: "vite", cat: "Frontend" },
  { name: "HTML", icon: "html", cat: "Frontend" },
  { name: "CSS", icon: "css", cat: "Frontend" },
  { name: "Node.js", icon: "node", cat: "Backend" },
  { name: "Express", icon: "express", cat: "Backend" },
  { name: "Flask", icon: "flask", cat: "Backend" },
  { name: "REST APIs", icon: "api", cat: "Backend" },
  { name: "LLMs / VLMs", icon: "brain", cat: "AI / ML" },
  { name: "RAG", icon: "rag", cat: "AI / ML" },
  { name: "LangGraph", icon: "langchain", cat: "AI / ML" },
  { name: "Hugging Face", icon: "hf", cat: "AI / ML" },
  { name: "Jupyter", icon: "jupyter", cat: "AI / ML" },
  { name: "MongoDB", icon: "mongo", cat: "Databases" },
  { name: "PostgreSQL", icon: "postgres", cat: "Databases" },
  { name: "MySQL", icon: "mysql", cat: "Databases" },
  { name: "Supabase", icon: "supabase", cat: "Databases" },
  { name: "Git", icon: "git", cat: "Tools" },
  { name: "GitHub", icon: "github", cat: "Tools" },
  { name: "Linux", icon: "linux", cat: "Tools" },
  { name: "Docker", icon: "docker", cat: "Tools" },
  { name: "Vercel", icon: "vercel", cat: "Tools" },
];

export type Project = {
  title: string;
  description: string;
  tags: string[];
  /** A real screenshot in public/projects, with a description for people who cannot see it. */
  image?: string;
  alt?: string;
  github?: string;
  live?: string;
};

/** The first one is shown large. */
export const projects: Project[] = [
  {
    title: "HealthNet",
    description:
      "Tap where it hurts on a 3D body, or describe it in English, Hindi or Hinglish. HealthNet suggests which type of doctor to see, finds one nearby and opens directions. It works for India and the US, puts emergency numbers first, and checks Indian doctors against the national medical register. On 212 symptom descriptions kept aside for testing, its written rules suggested a sensible doctor first 82% of the time.",
    tags: ["Next.js", "TypeScript", "Three.js", "Gemini API"],
    image: "/projects/healthnet.webp",
    alt: "HealthNet home page: a 3D clay figure beside the question Where does it hurt?",
    github: "https://github.com/Shreyash289/HealthNet",
    live: "https://health-net-pink.vercel.app/",
  },
  {
    title: "CAREVIA",
    description: "Digital survivor repository that connects survivors of acid attacks and fires with NGOs and companies that are hiring.",
    tags: ["Web platform", "Vercel"],
    image: "/projects/carevia.webp",
    alt: "CAREVIA sign-in page with the line Where careers begin again",
    live: "https://carevia-pi-mocha.vercel.app/",
  },
  {
    title: "PULSE-R24",
    description: "Automated news generator and mailer. Filters news by date, state and field, builds PDF reports and emails them to recipients on demand.",
    tags: ["Python", "REST APIs", "SMTP", "PDF"],
    image: "/projects/pulse.webp",
    alt: "PULSE-R24 page of latest briefs with a featured cyclone report",
    live: "https://pluse-r24-scim.vercel.app/#/",
  },
  {
    title: "FedAgriXAI",
    description: "Crop disease detection that trains across simulated farms without leaf images leaving the farm, and shows a Grad-CAM heatmap explaining each diagnosis.",
    tags: ["Python", "Federated learning", "Grad-CAM", "Streamlit"],
    image: "/projects/fedagrixai.webp",
    alt: "Pairs of diseased leaves and the heatmaps that show what the model looked at",
    github: "https://github.com/Shreyash289/FedAgriXAI",
  },
  {
    title: "EvoDoc",
    description: "Hospital management app with role-based portals for nurses, receptionists and doctors: patient intake, appointments and clinical records.",
    tags: ["JavaScript", "Role-based access"],
    image: "/projects/evodoc.webp",
    alt: "EvoDoc sign-in page for hospital staff",
    github: "https://github.com/Shreyash289/EvoDoc",
    live: "https://evo-doc-two.vercel.app",
  },
  {
    title: "Hostel Maintenance Tracker",
    description: "Complaint tracker for hostel room maintenance, containerised with Docker for a Linux course project.",
    tags: ["MERN", "Docker", "Linux"],
    github: "https://github.com/Shreyash289/Hostel-Maintenance-Tracker",
  },
];

export const achievements = [
  { title: "3rd Place, SRM ACM Symposium Hackathon", text: "Plus L&T CreaTech 2026, Guidewire DEVTrails 2026, IBM Datathon 2026 and Samsung Metaverse Ideathon." },
  { title: "Chairman, IEEE IT Society, SRMIST", text: "Set up the society from the ground up; lead its core team and events." },
  { title: "Project for Rashtriya Raksha University", text: "Delivered a project for an institution under the Ministry of Home Affairs." },
];

export const certifications = [
  { title: "Programming in Java", org: "NPTEL · IIT Kharagpur", badge: "Elite · 91%" },
  { title: "Object-Oriented Programming", org: "NPTEL · IIT Roorkee", badge: "Elite" },
  { title: "Algorithms", org: "NPTEL · IIT Madras" },
  { title: "Database Management Systems", org: "NPTEL · IIT Kharagpur" },
  { title: "Python for Data Science, AI & Development", org: "IBM · Coursera" },
  { title: "Introduction to Web Development", org: "IBM · Coursera" },
];

export const education = [
  { school: "SRM Institute of Science and Technology, Chennai", degree: "B.Tech, Computer Science & Engineering", period: "2024 – 2028", score: "CGPA 9.76" },
  { school: "Sunbeam School Lahartara, Varanasi", degree: "Class XII", period: "2023 – 2024", score: "85.2%" },
  { school: "Sunbeam School Lahartara, Varanasi", degree: "Class X", period: "2021 – 2022", score: "91.4%" },
];

/**
 * The boat journey at the top of the page. `from` and `to` say when each stop's words are on screen (0 to 1);
 * the places themselves are built in src/river/places.ts.
 */
export type Stop = { id: string; place: string; from: number; to: number; side?: "left" | "right"; title?: string; role?: string; when?: string; lines?: string[]; tags?: string[] };
const job = (company: string) => experience.find((e) => e.company === company)!;
const work = (company: string) => ({ title: company, role: job(company).role, when: `${job(company).period}, ${job(company).mode.replace(" · ", " in ").replace("Internship", "internship").replace("Remote", "remote").replace("On-site", "on-site")}`, lines: job(company).points, tags: job(company).tags });

export const stops: Stop[] = [
  { id: "top", place: "Start", from: 0, to: 0.085 },
  {
    id: "varanasi", place: "Varanasi", from: 0.15, to: 0.31, side: "right", title: "Varanasi", role: "Where I finished school", when: "2021 to 2024",
    lines: ["Sunbeam School Lahartara: 91.4% in Class X, 85.2% in Class XII."],
  },
  { id: "experience", place: "Skill First Labs", from: 0.36, to: 0.475, side: "right", ...work("Skill First Labs") },
  { id: "rashmi", place: "Rashmi Group", from: 0.53, to: 0.66, side: "left", ...work("Rashmi Group") },
  { id: "nhpc", place: "NHPC", from: 0.71, to: 0.84, side: "right", ...work("NHPC Limited") },
  {
    id: "chennai", place: "Chennai", from: 0.91, to: 1, side: "right", title: "Chennai", role: "B.Tech in Computer Science, SRM Institute of Science and Technology", when: "2024 to 2028",
    lines: ["CGPA 9.76 out of 10.", "I chair the IEEE IT Society at SRMIST, which I set up from the ground up."],
  },
];

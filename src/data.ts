// ✏️ All the text on the site lives here. Edit this file to update your portfolio.

export const profile = {
  name: "Shreyash Mishra",
  firstName: "Shreyash",
  roles: [
    "AI / ML Engineer",
    "Full-Stack Developer",
    "RAG & LLM Builder",
    "Backend Engineer",
  ],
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
  emoji: string;
  description: string;
  tags: string[];
  github?: string;
  live?: string;
  featured?: boolean;
  gradient: string;
};

export const projects: Project[] = [
  {
    title: "HealthNet",
    emoji: "🚑",
    description:
      "AI healthcare provider verification. Cross-checks the NPI registry API, provider websites and phone data, then gives each provider a confidence score.",
    tags: ["Next.js", "Node.js", "Tailwind", "Vercel"],
    github: "https://github.com/Shreyash289/HealthNet",
    live: "https://health-net-pink.vercel.app/",
    featured: true,
    gradient: "from-rose-500 via-fuchsia-500 to-violet-600",
  },
  {
    title: "CAREVIA",
    emoji: "💜",
    description:
      "Digital survivor repository that connects survivors of acid attacks and fires with NGOs and companies that are hiring.",
    tags: ["Web Platform", "Social Impact", "Vercel"],
    live: "https://carevia-pi-mocha.vercel.app/",
    featured: true,
    gradient: "from-violet-500 via-purple-500 to-indigo-600",
  },
  {
    title: "PULSE-R24",
    emoji: "📰",
    description:
      "Automated news generator and mailer. Filters news by date, state and field, builds PDF reports and emails them to recipients on demand.",
    tags: ["Python", "REST APIs", "SMTP", "PDF"],
    live: "https://pluse-r24-scim.vercel.app/#/",
    featured: true,
    gradient: "from-cyan-400 via-sky-500 to-blue-600",
  },
  {
    title: "EvoDoc",
    emoji: "🩺",
    description:
      "Hospital management desktop app with role-based portals for nurses, receptionists and doctors: patient intake, appointments and clinical records.",
    tags: ["JavaScript", "Role-based Auth"],
    github: "https://github.com/Shreyash289/EvoDoc",
    gradient: "from-emerald-400 via-teal-500 to-cyan-600",
  },
  {
    title: "FedAgriXAI",
    emoji: "🌾",
    description: "Crop disease detection that trains across simulated farms without leaf images leaving the farm, and shows a Grad-CAM heatmap explaining each diagnosis.",
    tags: ["Python", "Federated Learning", "Grad-CAM", "Streamlit"],
    github: "https://github.com/Shreyash289/FedAgriXAI",
    gradient: "from-lime-400 via-green-500 to-emerald-600",
  },
  {
    title: "Hostel Maintenance Tracker",
    emoji: "🏠",
    description: "Complaint tracker for hostel room maintenance, containerised with Docker for a Linux course project.",
    tags: ["MERN", "Docker", "Linux"],
    github: "https://github.com/Shreyash289/Hostel-Maintenance-Tracker",
    gradient: "from-sky-400 via-indigo-500 to-violet-600",
  },
];

export const achievements = [
  { icon: "🏆", title: "3rd Place, SRM ACM Symposium Hackathon", text: "Plus L&T CreaTech 2026, Guidewire DEVTrails 2026, IBM Datathon 2026 and Samsung Metaverse Ideathon." },
  { icon: "🏛️", title: "Chairman, IEEE IT Society, SRMIST", text: "Set up the society from the ground up; lead its core team and events." },
  { icon: "🛡️", title: "Project for Rashtriya Raksha University", text: "Delivered a project for an institution under the Ministry of Home Affairs." },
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

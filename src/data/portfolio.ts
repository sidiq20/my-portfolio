export type Project = {
  slug: string;
  title: string;
  category: string;
  year: string;
  tagline: string;
  description: string;
  highlights: string[];
  tech: string[];
  github: string;
  accent: "red" | "gold" | "steel";
};

export const personal = {
  firstName: "SIDIQ",
  lastName: "OLASODE",
  role: "Full Stack Developer, AI Enthusiast & Web3 Developer",
  email: "sidiqolasode@gmail.com",
  github: "https://github.com/sidiq20",
  githubHandle: "sidiq20",
  twitter: "https://x.com/tobiscrazy",
  linkedin: "https://www.linkedin.com/in/olasode-sidiq-290a382a6/",
  whatsapp: "https://wa.me/2348028861210",
  status: "Open to work",
  edition: "Vol. 02 — 2026",
};

export const projects: Project[] = [
  {
    slug: "tungsten",
    title: "Tungsten",
    category: "E-learning platform",
    year: "2026",
    tagline: "An e-learning platform for students and educators.",
    description:
      "A comprehensive e-learning platform designed to provide seamless and interactive learning experiences for students and educators.",
    highlights: [
      "Students and educators share one interactive learning space",
      "NestJS and FastAPI services behind a Next.js front end",
      "PostgreSQL + Redis data layer exposed through GraphQL",
    ],
    tech: ["TypeScript", "NestJS", "FastAPI", "Next.js", "Tailwind CSS", "PostgreSQL", "Redis", "GraphQL"],
    github: "",
    accent: "gold",
  },
  {
    slug: "trofida",
    title: "Trofida",
    category: "Proof of Discipline",
    year: "2026",
    tagline: "A Solana-based habit and goal tracker.",
    description:
      "A Solana / Axum based app for tracking your daily habits and goals.",
    highlights: [
      "Daily habit and goal tracking built for consistency",
      "Solana program layer written in Rust",
      "Axum backend and a Next.js client",
    ],
    tech: ["TypeScript", "Solana / Rust", "Axum", "Next.js", "Tailwind CSS", "PostgreSQL", "GraphQL"],
    github: "",
    accent: "gold",
  },
  {
    slug: "sevenedge",
    title: "SevenEdge",
    category: "Organisation website",
    year: "2026",
    tagline: "A modern, scalable website for an organisation.",
    description:
      "A scalable website for an organisation with a clean and modern interface.",
    highlights: [
      "Scalable marketing site with a clean, modern interface",
      "Clean Architecture on the backend",
      "Next.js + FastAPI + PostgreSQL stack",
    ],
    tech: ["TypeScript", "Next.js", "Clean Architecture", "FastAPI", "PostgreSQL"],
    github: "",
    accent: "steel",
  },
  {
    slug: "stay-eko",
    title: "Stay Eko",
    category: "House hosting platform",
    year: "2024",
    tagline: "A property platform across mobile, web and backend.",
    description:
      "A comprehensive property management ecosystem consisting of mobile applications, a robust backend, and a modern web frontend.",
    highlights: [
      "Property management ecosystem across mobile and web",
      "React Native apps for hosts and guests",
      "FastAPI backend powered by MongoDB and Redis",
    ],
    tech: ["TypeScript", "FastAPI", "React Native", "MongoDB", "Redis"],
    github: "",
    accent: "red",
  },
  {
    slug: "zikr-on-sol",
    title: "Zikr on Sol",
    category: "Web3 & Blockchain",
    year: "2024",
    tagline: "A high-frequency dApp on Solana.",
    description:
      "High-frequency decentralized application built on the Solana blockchain, featuring optimized smart contract interactions.",
    highlights: [
      "High-frequency dApp running on Solana",
      "Optimized smart-contract interactions",
      "Rust / Anchor on-chain, TypeScript end to end",
    ],
    tech: ["TypeScript", "Solana / Rust", "Anchor"],
    github: "",
    accent: "gold",
  },
  {
    slug: "whisper-exam",
    title: "Whisper Exam",
    category: "Education Technology",
    year: "2025",
    tagline: "AI-powered exam proctoring with encrypted data.",
    description:
      "An AI-powered examination platform featuring automated proctoring and secure, encrypted data handling.",
    highlights: [
      "Automated proctoring powered by TensorFlow",
      "Encrypted, secure handling of exam data",
      "Flask API behind a Next.js interface",
    ],
    tech: ["Python", "Flask", "TypeScript", "TensorFlow", "Next.js"],
    github: "",
    accent: "steel",
  },
  {
    slug: "wazzzbagsss",
    title: "Wazzzbagsss",
    category: "Wardrobe AI",
    year: "2026",
    tagline: "A hand-drawn wardrobe planner and outfit studio.",
    description:
      "WARDROBE AI is a hand-drawn fashion sketchbook wardrobe planner: organise your closet, generate rule-based outfits, chat with a mock stylist, track laundry and plan daily outfit drops.",
    highlights: [
      "Digital closet with search, filters and laundry tracking",
      "Rule-based outfit generation from your own clothes",
      "Mock stylist chat and daily outfit drops",
    ],
    tech: ["TypeScript", "Next.js", "Tailwind CSS", "Vercel"],
    github: "",
    accent: "gold",
  },
];

export const stack = [
  "React",
  "Next.js",
  "TypeScript",
  "React Native",
  "Tailwind CSS",
  "NestJS",
  "FastAPI",
  "Flask",
  "PostgreSQL",
  "MongoDB",
  "Redis",
  "Firebase",
  "GraphQL",
  "Python",
  "TensorFlow",
  "Rust",
  "Solana",
  "Axum",
  "Anchor",
  "Docker",
  "Git",
  "Ubuntu",
  "Selenium",
  "Postman",
  "Clean Architecture",
  "Encryption",
];

export const about = {
  statement:
    "I design and build digital products at the intersection of code and craft.",
  body: "Full-stack developer working across modern web, AI and the Solana ecosystem — building fast interfaces and dependable backends.",
};

export const chapters = [
  {
    no: "01",
    title: "Full-Stack",
    body: "Next.js and TypeScript interfaces on NestJS, FastAPI, PostgreSQL and Redis.",
    tech: ["Next.js", "TypeScript", "NestJS", "FastAPI", "PostgreSQL"],
  },
  {
    no: "02",
    title: "AI & ML",
    body: "Practical machine learning in production — TensorFlow proctoring, Python services and Flask APIs.",
    tech: ["Python", "TensorFlow", "Flask", "Next.js"],
  },
  {
    no: "03",
    title: "Web3",
    body: "Rust and Anchor programs on Solana, from on-chain logic to high-frequency dApps.",
    tech: ["Rust", "Solana", "Anchor", "Axum", "TypeScript"],
  },
];

export const stats = [
  { value: "07", label: "Selected projects" },
  { value: "03", label: "Disciplines" },
  { value: "26", label: "Tools in the stack" },
];

import { about, chapters, personal, projects, stack, type Project } from "@/data/portfolio";

/**
 * Ask the Archive — a tiny retrieval engine that runs fully client-side over
 * the portfolio data. No API keys, no network, instant answers.
 */

const STOPWORDS = new Set([
  "the", "a", "an", "and", "or", "of", "to", "in", "on", "for", "with", "is", "are", "was",
  "were", "be", "been", "do", "does", "did", "have", "has", "had", "what", "which", "who",
  "whom", "whose", "where", "when", "why", "how", "can", "could", "would", "should", "will",
  "you", "your", "yours", "me", "my", "i", "we", "our", "about", "tell", "show", "give",
  "please", "any", "some", "this", "that", "these", "those", "it", "its", "at", "by", "from",
  "as", "into", "over", "than", "then", "so", "just", "also", "more", "most", "much", "very",
]);

function tokenize(input: string): string[] {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s-]/g, " ")
    .split(/\s+/)
    .map((t) => t.replace(/^[.-]+|[.-]+$/g, ""))
    .filter((t) => t.length >= 2 && !STOPWORDS.has(t));
}

function normalizeTech(t: string): string {
  return t.toLowerCase().replace(/\s*\/\s*/g, " / ").trim();
}

function projectMatchesTech(project: Project, query: string): boolean {
  const q = query.toLowerCase();
  return project.tech.some((tech) => {
    const norm = normalizeTech(tech);
    const parts = norm.split(/\s*\/\s*/);
    return parts.some((part) => part.length >= 2 && q.includes(part)) || q.includes(norm);
  });
}

function projectBlock(p: Project): string {
  return [
    `${p.title} — ${p.category} (${p.year})`,
    "",
    p.description,
    "",
    "Highlights:",
    ...p.highlights.map((h) => `• ${h}`),
    "",
    `Stack: ${p.tech.join(", ")}`,
    "",
    `Walkthroughs are private-friendly: email ${personal.email} with "${p.title}" in the subject.`,
  ].join("\n");
}

function techList(): string {
  return stack.join(" · ");
}

function aboutAnswer(): string {
  return [
    `${personal.firstName.charAt(0)}${personal.firstName.slice(1).toLowerCase()} ${personal.lastName.charAt(0)}${personal.lastName.slice(1).toLowerCase()} — ${personal.role}.`,
    "",
    about.statement,
    "",
    about.body,
    "",
    `Currently: ${personal.status}. Best way in is ${personal.email}.`,
  ].join("\n");
}

function availabilityAnswer(): string {
  return [
    `${personal.status} — and quick to reply.`,
    "",
    `• Email: ${personal.email}`,
    `• WhatsApp: ${personal.whatsapp.replace("https://wa.me/", "+")}`,
    `• GitHub: github.com/${personal.githubHandle}`,
    `• X: ${personal.twitter.replace("https://x.com/", "@")}`,
    `• LinkedIn: ${personal.linkedin.replace("https://www.", "")}`,
    "",
    "Send a line about what you're building and a rough timeline — a walkthrough of relevant work is one reply away.",
  ].join("\n");
}

function projectsListAnswer(): string {
  return [
    `Seven selected projects, 2023 → 2026:`,
    "",
    ...projects.map((p, i) => `${String(i + 1).padStart(2, "0")}. ${p.title} — ${p.category} (${p.year}). ${p.tagline}`),
    "",
    "Name any one of them and I'll open its file (try “Tell me about Trofida”).",
  ].join("\n");
}

function skillsAnswer(tokens: string[], raw: string): string | null {
  const skillWords = ["stack", "skill", "skills", "tech", "technology", "technologies", "tools", "language", "languages", "framework", "frameworks", "use", "know", "expert", "strongest", "belt", "comfortable"];
  const asksSkills = tokens.some((t) => skillWords.includes(t));
  const matchedByTech = projects.filter((p) => projectMatchesTech(p, raw));
  if (!asksSkills && matchedByTech.length === 0) return null;

  if (matchedByTech.length > 0) {
    const lines = matchedByTech.map(
      (p) => `• ${p.title} (${p.year}) — ${p.tech.join(", ")}`
    );
    return [
      `Spotted ${matchedByTech.length === 1 ? "one project" : `${matchedByTech.length} projects`} using that:`,
      "",
      ...lines,
      "",
      `The full belt: ${techList()}`,
      "",
      "Want details on one of them? Just say the name.",
    ].join("\n");
  }

  return [
    `${stack.length} tools, grouped into three disciplines:`,
    "",
    ...chapters.map((c) => `• ${c.title} — ${c.tech.join(", ")}`),
    "",
    `Full belt: ${techList()}`,
    "",
    "Ask about any one tool and I'll point to where it shipped.",
  ].join("\n");
}

function scoreProject(p: Project, tokens: string[], raw: string): number {
  let score = 0;
  const title = p.title.toLowerCase();
  if (raw.toLowerCase().includes(title)) score += 14;
  tokens.forEach((t) => {
    if (t.length < 3) return;
    if (title.includes(t)) score += 6;
    if (p.slug.includes(t)) score += 5;
    if (p.category.toLowerCase().includes(t)) score += 2;
    if (p.tagline.toLowerCase().includes(t)) score += 1.5;
    if (p.description.toLowerCase().includes(t)) score += 1;
    if (p.highlights.some((h) => h.toLowerCase().includes(t))) score += 0.8;
    if (p.tech.some((tech) => tech.toLowerCase().includes(t))) score += 2.2;
    if (p.year.includes(t)) score += 1;
  });
  return score;
}

function bestProject(tokens: string[], raw: string): { p: Project | null; score: number; second: number } {
  const scored = projects
    .map((p) => ({ p, score: scoreProject(p, tokens, raw) }))
    .sort((a, b) => b.score - a.score);
  return {
    p: scored[0]?.score > 0 ? scored[0].p : null,
    score: scored[0]?.score ?? 0,
    second: scored[1]?.score ?? 0,
  };
}

export function askArchive(input: string): string {
  const raw = input.trim();
  if (!raw) return "Ask me anything about Sidiq's work, stack, or availability.";

  const lower = raw.toLowerCase();
  const tokens = tokenize(raw);

  // small talk
  if (/^(hi|hello|hey|yo|sup|howdy|hola|hiya)\b/.test(lower)) {
    return [
      "Howdy — welcome to the archive. ★",
      "",
      "I'm a small local guide to Sidiq's work. I can open any of the seven projects, list the stack, or tell you how to get in touch.",
      "",
      "Try: “Tell me about Trofida” · “What's your AI experience?” · “Are you open to work?”",
    ].join("\n");
  }
  if (/^(thanks|thank you|thx|cheers|nice|cool|awesome|great|sick|dope|amazing)\b/.test(lower)) {
    return "Anytime. If you like what you see, the fastest move is an email — " + personal.email + " ★";
  }
  if (/\b(who are you|about (you|sidiq)|background|your story|introduce|bio)\b/.test(lower) || tokens.includes("sidiq") || tokens.includes("olasode")) {
    if (tokens.length <= 3 || /\b(who|about|background|story|bio|introduce)\b/.test(lower)) {
      return aboutAnswer();
    }
  }

  // hiring / availability
  if (/\b(hire|hiring|available|availability|open to work|open to|job|role|freelance|contract|commission|contact|email|reach|whatsapp|linkedin|call|chat|connect|start a project|work together)\b/.test(lower)) {
    return availabilityAnswer();
  }

  // the site itself (meta)
  if (/\b(site|website|portfolio|theme|design|american|americana|3d|blender|three|animation|interactive|built this|this site|this page|redesign)\b/.test(lower) && !/\b(projects?|work)\b/.test(lower)) {
    return [
      "This edition is called “Americana Signal” — a space-age roadside poster for Sidiq's work.",
      "",
      "• Every project in Selected Work has its own 2D SVG exhibit — one looping illustration per project, drawn straight from the palette and animated with Framer Motion. No WebGL, no 3D runtime.",
      "• A football runs the page: it hops letter by letter across each heading as you scroll, and the hero lets you kick it between the posts.",
      "• The palette is cream paper, ink, flag red, midnight navy and gold — with a serif/condensed/mono type clash (Instrument Serif × Anton × Space Mono).",
      "",
      "Ask “Tell me about Tungsten” or “What's the stack?” to dig into the actual work.",
    ].join("\n");
  }

  // AI focus
  if (/\b(ai|artificial intelligence|machine learning|ml|tensorflow|model|models|proctoring|deep learning|python)\b/.test(lower) && !projects.some((p) => lower.includes(p.title.toLowerCase()))) {
    const aiProjects = projects.filter((p) => /tensorflow|flask|python/i.test(p.tech.join(" ")));
    if (aiProjects.length) {
      return [
        "AI is the second discipline in the signal — practical intelligence inside products, not demos.",
        "",
        ...aiProjects.map(
          (p) => `• ${p.title} (${p.year}) — ${p.description}\n  Stack: ${p.tech.join(", ")}`
        ),
        "",
        `Also in the toolkit: ${stack.filter((s) => /python|tensorflow|flask/i.test(s)).join(", ")}.`,
        "",
        "Want the full file on Whisper Exam? Just ask.",
      ].join("\n");
    }
  }

  // Web3 focus
  if (/\b(web3|blockchain|solana|sol|anchor|on-chain|onchain|crypto|smart contract|defi|dapp)\b/.test(lower)) {
    const web3Projects = projects.filter((p) => /solana|anchor|rust/i.test(p.tech.join(" ")));
    if (web3Projects.length) {
      return [
        "Web3 is the third discipline — Rust and the Solana ecosystem, shipped.",
        "",
        ...web3Projects.map((p) => `• ${p.title} (${p.year}) — ${p.description}\n  Stack: ${p.tech.join(", ")}`),
        "",
        "Ask about Trofida or Zikr on Sol for the full breakdown.",
      ].join("\n");
    }
  }

  // list projects
  if (/\b(projects?|work|portfolio|shipped|built|build|apps?|products?|case studies|portfolio pieces|what have you)\b/.test(lower)) {
    const best = bestProject(tokens, raw);
    if (best.p && best.score >= 12) return projectBlock(best.p);
    return projectsListAnswer();
  }

  // specific project?
  const best = bestProject(tokens, raw);
  if (best.p && best.score >= 4 && (best.score - best.second >= 1.5 || best.score >= 9)) {
    return projectBlock(best.p);
  }

  // skills / tech
  const skills = skillsAnswer(tokens, raw);
  if (skills) return skills;

  // strengths / why hire
  if (/\b(why|strongest|strength|strengths|best at|good at|different|unique|hire)\b/.test(lower)) {
    return [
      "The short pitch: range without losing depth.",
      "",
      "• Full-stack: Next.js + TypeScript interfaces on NestJS / FastAPI backends with PostgreSQL, Redis and GraphQL.",
      "• AI: TensorFlow-powered proctoring and encrypted exam workflows already in production shape (Whisper Exam).",
      "• Web3: Rust / Anchor programs and a high-frequency Solana dApp (Trofida, Zikr on Sol).",
      "",
      "Seven selected products from 2023 to 2026 — education, housing, healthcare, Web3 and AI. Ask about any of them by name.",
    ].join("\n");
  }

  // education / personal facts not in the archive
  if (/\b(education|degree|university|school|college|study|studied|graduated|gpa|certif)\b/.test(lower)) {
    return [
      "That detail isn't in the archive yet — I only answer from what's on file here.",
      "",
      `For anything personal or specific, email Sidiq directly: ${personal.email}.`,
      "In the meantime I can walk you through seven shipped projects, the stack, or availability.",
    ].join("\n");
  }

  // weakest fallback: if one project got any partial hit, open it
  if (best.p && best.score >= 3) {
    return projectBlock(best.p);
  }

  return [
    "I don't have a confident answer for that in the archive — I'm a small local guide, not a general chatbot.",
    "",
    "Things I can open:",
    "• Any project by name — Tungsten, Trofida, SevenEdge, Stay Eko, Zikr on Sol, Whisper Exam, LASUTH EMR",
    "• The stack, the AI work, the Web3 work",
    "• Availability and contact details",
    "",
    `For everything else: ${personal.email}`,
  ].join("\n");
}

export const archiveSuggestions = [
  "What's your stack?",
  "Tell me about Trofida",
  "Are you open to work?",
];

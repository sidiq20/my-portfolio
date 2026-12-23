"use client";

import { useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  SiDocker,
  SiFastapi,
  SiFirebase,
  SiFlask,
  SiGit,
  SiGraphql,
  SiMongodb,
  SiNestjs,
  SiNextdotjs,
  SiPostgresql,
  SiPostman,
  SiPython,
  SiReact,
  SiRedis,
  SiRust,
  SiSelenium,
  SiSolana,
  SiTailwindcss,
  SiTensorflow,
  SiTypescript,
  SiUbuntu,
} from "react-icons/si";
import { Anchor, Layers, ShieldCheck, Waypoints } from "lucide-react";

const ease = [0.22, 1, 0.36, 1] as const;

type GroupId = "fullstack" | "ai" | "web3" | "tooling";

const groups: { id: GroupId; label: string }[] = [
  { id: "fullstack", label: "Full-Stack" },
  { id: "ai", label: "AI & ML" },
  { id: "web3", label: "Web3" },
  { id: "tooling", label: "Tooling" },
];

type Tool = { name: string; group: GroupId; icon: ReactNode };

const tools: Tool[] = [
  // Full-Stack
  { name: "React", group: "fullstack", icon: <SiReact size={21} /> },
  { name: "Next.js", group: "fullstack", icon: <SiNextdotjs size={21} /> },
  { name: "TypeScript", group: "fullstack", icon: <SiTypescript size={21} /> },
  { name: "React Native", group: "fullstack", icon: <SiReact size={21} /> },
  { name: "Tailwind CSS", group: "fullstack", icon: <SiTailwindcss size={21} /> },
  { name: "NestJS", group: "fullstack", icon: <SiNestjs size={21} /> },
  { name: "FastAPI", group: "fullstack", icon: <SiFastapi size={21} /> },
  { name: "Flask", group: "fullstack", icon: <SiFlask size={21} /> },
  { name: "PostgreSQL", group: "fullstack", icon: <SiPostgresql size={21} /> },
  { name: "MongoDB", group: "fullstack", icon: <SiMongodb size={21} /> },
  { name: "Redis", group: "fullstack", icon: <SiRedis size={21} /> },
  { name: "Firebase", group: "fullstack", icon: <SiFirebase size={21} /> },
  { name: "GraphQL", group: "fullstack", icon: <SiGraphql size={21} /> },
  // AI & ML
  { name: "Python", group: "ai", icon: <SiPython size={21} /> },
  { name: "TensorFlow", group: "ai", icon: <SiTensorflow size={21} /> },
  // Web3
  { name: "Rust", group: "web3", icon: <SiRust size={21} /> },
  { name: "Solana", group: "web3", icon: <SiSolana size={21} /> },
  {
    name: "Axum",
    group: "web3",
    icon: <Waypoints size={21} strokeWidth={1.75} />,
  },
  { name: "Anchor", group: "web3", icon: <Anchor size={21} strokeWidth={1.75} /> },
  // Tooling & practices
  { name: "Docker", group: "tooling", icon: <SiDocker size={21} /> },
  { name: "Git", group: "tooling", icon: <SiGit size={21} /> },
  { name: "Ubuntu", group: "tooling", icon: <SiUbuntu size={21} /> },
  { name: "Selenium", group: "tooling", icon: <SiSelenium size={21} /> },
  { name: "Postman", group: "tooling", icon: <SiPostman size={21} /> },
  {
    name: "Clean Architecture",
    group: "tooling",
    icon: <Layers size={21} strokeWidth={1.75} />,
  },
  {
    name: "Encryption",
    group: "tooling",
    icon: <ShieldCheck size={21} strokeWidth={1.75} />,
  },
];

export function Stack() {
  const [filter, setFilter] = useState<"all" | GroupId>("all");
  const visible = filter === "all" ? tools : tools.filter((t) => t.group === filter);

  const tabs: { id: "all" | GroupId; label: string; count: number }[] = [
    { id: "all", label: "All", count: tools.length },
    ...groups.map((g) => ({
      id: g.id,
      label: g.label,
      count: tools.filter((t) => t.group === g.id).length,
    })),
  ];

  return (
    <section id="stack" data-nav="dark" className="surface-red relative overflow-hidden py-24 md:py-32">
      <div className="shell relative">
        <div className="flex items-center justify-between border-b border-cream/30 pb-4">
          <span className="label text-cream/75">03 — Stack</span>
          <span className="label text-cream/55">{tools.length} tools</span>
        </div>

        <div className="mt-10 flex flex-col gap-6 md:mt-14 lg:flex-row lg:items-end lg:justify-between">
          <motion.h2
            data-hop
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-70px" }}
            transition={{ duration: 0.75, ease }}
          >
            <span className="display block text-[clamp(3.2rem,8.6vw,8rem)] text-cream">
              The toolkit.
            </span>
          </motion.h2>
          <p className="max-w-[36ch] pb-1.5 font-mono text-[11px] leading-[1.95] text-cream/80">
            Every tool I use to ship — from{" "}
            <span className="serif text-[1.35em] italic leading-none text-cream">interface</span> to{" "}
            <span className="serif text-[1.35em] italic leading-none text-cream">on-chain</span>.
          </p>
        </div>

        {/* filter tabs */}
        <div className="mt-10 flex flex-wrap items-center gap-2">
          {tabs.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                aria-pressed={active}
                data-cursor="hover"
                className={`inline-flex items-center gap-2 border px-4 py-2 font-mono text-[9px] font-bold uppercase tracking-[0.2em] transition-colors duration-200 ${
                  active
                    ? "border-cream bg-cream text-ink"
                    : "border-cream/35 text-cream/80 hover:border-cream/80 hover:text-cream"
                }`}
              >
                {tab.label}
                <span className={active ? "opacity-50" : "opacity-45"}>{tab.count}</span>
              </button>
            );
          })}
        </div>

        {/* tool grid */}
        <motion.ul
          layout
          className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6"
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {visible.map((tool) => (
              <motion.li
                layout
                key={tool.name}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.25, ease }}
                data-cursor="hover"
                className="flex items-center gap-3 border border-cream/25 bg-flag-red-deep/25 px-3.5 py-3.5 transition-colors duration-200 hover:border-cream hover:bg-cream hover:text-ink"
              >
                <span className="grid h-7 w-7 shrink-0 place-items-center">{tool.icon}</span>
                <span className="font-mono text-[9.5px] font-bold uppercase leading-[1.4] tracking-[0.12em]">
                  {tool.name}
                </span>
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      </div>
    </section>
  );
}

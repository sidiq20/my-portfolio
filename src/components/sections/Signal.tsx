"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { chapters, stats } from "@/data/portfolio";

const ease = [0.22, 1, 0.36, 1] as const;

const emClass = "serif text-[1.25em] italic leading-none";

const chapterBodies: ReactNode[] = [
  <>
    Next.js and TypeScript interfaces on <span className={emClass}>NestJS</span>, FastAPI,
    PostgreSQL and Redis.
  </>,
  <>
    Practical machine learning in production — <span className={emClass}>TensorFlow</span>{" "}
    proctoring, Python services and Flask APIs.
  </>,
  <>
    Rust and Anchor programs on <span className={emClass}>Solana</span>, from on-chain logic to
    high-frequency dApps.
  </>,
];

const cardStyles = [
  "bg-cream text-ink border-ink",
  "bg-flag-red text-cream border-ink",
  "bg-navy text-cream border-ink",
];

export function Signal() {
  return (
    <section id="about" data-nav="light" className="relative overflow-hidden bg-paper py-24 md:py-32">
      <div className="shell relative">
        <div className="flex items-center justify-between border-b border-ink/15 pb-4">
          <span className="label text-ink/55">01 — About</span>
        </div>

        {/* statement */}
        <motion.h2
          data-hop
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.75, ease }}
          className="mt-10 max-w-5xl"
        >
          <span className="display block text-[clamp(2.7rem,7.8vw,7.2rem)] text-ink">
            I design &amp; build
          </span>
          <span className="serif block text-[clamp(3rem,8.4vw,7.8rem)] italic leading-[0.95] tracking-[-0.01em] text-flag-red">
            digital products.
          </span>
        </motion.h2>

        <div className="mt-12 grid grid-cols-1 gap-10 border-t-2 border-ink pt-8 md:mt-14 lg:grid-cols-12">
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.65, delay: 0.08, ease }}
            className="max-w-[56ch] font-mono text-[12.5px] leading-[2] text-ink/80 lg:col-span-7"
          >
            Full-stack developer working across{" "}
            <span className="serif text-[1.35em] italic leading-none text-ink">modern web</span>,{" "}
            <span className="serif text-[1.35em] italic leading-none text-flag-red">AI</span> and
            the{" "}
            <span className="serif text-[1.35em] italic leading-none text-flag-red">Solana</span>{" "}
            ecosystem — building{" "}
            <span className="display text-[1.05em] tracking-[0.03em] text-ink">
              fast interfaces
            </span>{" "}
            and dependable backends.
          </motion.p>

          <div className="grid grid-cols-3 gap-6 lg:col-span-5">
            {stats.map((s, i) => (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.55, delay: 0.12 + i * 0.07, ease }}
                className="border-t border-ink/25 pt-3"
              >
                <span className="display block text-[clamp(2.4rem,4.8vw,4rem)] leading-[0.9] text-ink">
                  {s.value}
                </span>
                <span className="mt-2 block font-mono text-[8.5px] uppercase leading-relaxed tracking-[0.18em] text-ink/50">
                  {s.label}
                </span>
              </motion.div>
            ))}
          </div>
        </div>

        {/* flag rule */}
        <div className="mt-16 flex h-3 items-stretch border-2 border-ink md:mt-20" aria-hidden="true">
          <div className="w-14 shrink-0 bg-navy md:w-24" />
          <div className="stripes-flag-band flex-1" />
        </div>

        {/* three disciplines */}
        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3 md:gap-6">
          {chapters.map((ch, i) => (
            <motion.article
              key={ch.no}
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.6, delay: i * 0.08, ease }}
              className={`flex flex-col border-2 p-6 transition-transform duration-300 hover:-translate-y-1 md:p-7 ${cardStyles[i]}`}
            >
              <span className="font-mono text-[9px] uppercase tracking-[0.24em] opacity-55">
                {ch.no}
              </span>
              <h3 className="display mt-8 text-[clamp(2.1rem,3.4vw,2.8rem)] leading-[0.95]">
                {ch.title}
              </h3>
              <p className="mt-3 flex-1 font-mono text-[11.5px] leading-[2.05] opacity-85">
                {chapterBodies[i]}
              </p>
              <p className="mt-6 border-t border-current/20 pt-4 font-mono text-[9px] uppercase leading-relaxed tracking-[0.14em] opacity-60">
                {ch.tech.join(" · ")}
              </p>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}

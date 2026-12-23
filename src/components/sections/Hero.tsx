"use client";

import { motion } from "framer-motion";
import { HeroBouncer } from "@/components/HeroBouncer";
import { HeroKick } from "@/components/HeroKick";
import { HeroTitle } from "@/components/HeroTitle";
import { projects } from "@/data/portfolio";

const ease = [0.22, 1, 0.36, 1] as const;

function MarqueeBand() {
  const half = [...projects, ...projects, ...projects, ...projects];
  return (
    <div className="surface-red relative overflow-hidden border-y-2 border-ink py-3.5 md:py-4">
      <div className="marquee-track" style={{ ["--marquee-duration" as string]: "44s" }}>
        {[0, 1].map((dup) => (
          <div key={dup} className="flex shrink-0 items-center" aria-hidden={dup === 1}>
            {half.map((project, i) => (
              <span key={`${dup}-${project.slug}-${i}`} className="flex shrink-0 items-center">
                <span className="display px-5 text-[15px] tracking-[0.04em] text-cream md:px-7 md:text-[19px]">
                  {project.title}
                </span>
                <span className="h-1.5 w-1.5 rounded-full bg-cream/70" aria-hidden="true" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function Hero() {
  return (
    <section id="hero" data-nav="light" className="relative overflow-hidden bg-paper text-ink">
      {/* faint halftone print texture in the corners */}
      <div
        className="halftone pointer-events-none absolute -left-16 top-24 h-72 w-72 opacity-[0.14]"
        aria-hidden="true"
      />
      <div
        className="halftone pointer-events-none absolute -right-20 bottom-24 h-96 w-96 opacity-[0.1]"
        aria-hidden="true"
      />

      <div className="relative">
        {/* endlessly bouncing football behind the hero content */}
        <HeroBouncer />

        <div className="shell relative z-10 pt-24 md:pt-28">
          <div className="grid grid-cols-1 gap-6 pb-14 pt-4 md:pt-8 lg:min-h-[calc(100svh-8rem)] lg:grid-cols-12 lg:items-center lg:gap-8 lg:pb-16">
            {/* type block */}
            <div className="lg:col-span-7">
              <motion.div
                initial={{ opacity: 0, y: 26 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.05, ease }}
              >
                <HeroTitle />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.34, ease }}
                className="mt-6 border-t-2 border-ink pt-5 md:mt-10 md:pt-6"
              >
                <div className="flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
                  <p className="max-w-[42ch] font-mono text-[11.5px] leading-[2] text-ink/80">
                    Full-stack developer working across{" "}
                    <span className="serif text-[1.35em] italic leading-none text-ink">modern web</span>,
                    <span className="serif text-[1.35em] italic leading-none text-flag-red"> AI</span> and
                    the{" "}
                    <span className="serif text-[1.35em] italic leading-none text-flag-red">Solana</span>{" "}
                    ecosystem — building{" "}
                    <span className="display text-[1.05em] tracking-[0.03em] text-ink">
                      fast interfaces
                    </span>{" "}
                    and dependable backends.
                  </p>

                  <div className="flex shrink-0 flex-wrap gap-2.5">
                    <a href="#work" className="btn btn-red" data-cursor="hover">
                      See the work <span className="arrow-slide">↓</span>
                    </a>
                    <a href="#ask" className="btn btn-line" data-cursor="hover">
                      Ask the archive <span className="arrow-slide">→</span>
                    </a>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* place-kick field card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.24, ease }}
              className="lg:col-span-5"
            >
              <HeroKick />
            </motion.div>
          </div>
        </div>
      </div>

      <MarqueeBand />
    </section>
  );
}

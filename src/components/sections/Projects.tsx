"use client";

import { useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ProjectExhibit } from "@/components/ProjectExhibit";
import { personal, projects } from "@/data/portfolio";

const ease = [0.22, 1, 0.36, 1] as const;

type Accent = "red" | "gold" | "steel";

/**
 * Framed 2D exhibit: starfield plate + orbit rings + the project's animated
 * SVG scene. Used once in the sticky desktop viewer and once inside every
 * expanded row on small screens, so the artwork always sits with its work.
 */
function ExhibitStage({
  slug,
  accent,
  label,
  children,
}: {
  slug: string;
  accent: Accent;
  label: string;
  children?: ReactNode;
}) {
  return (
    <div className="overflow-hidden border border-cream/20 bg-[#081120]">
      <div className="relative aspect-square overflow-hidden">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="starfield absolute inset-0 opacity-50" />
          <div className="absolute inset-0 grid place-items-center">
            <div className="relative h-[78%] w-[78%]">
              <div className="absolute inset-0 rounded-full border border-cream/12" />
              <div className="absolute inset-[10%] rounded-full border border-dashed border-cream/15" />
              <div className="absolute inset-[20%] rounded-full bg-[radial-gradient(circle,rgba(217,164,65,0.16)_0%,transparent_68%)] blur-xl" />
            </div>
          </div>
        </div>

        <ProjectExhibit slug={slug} accent={accent} label={label} />
      </div>

      {children}
    </div>
  );
}

export function Projects() {
  const [selected, setSelected] = useState(0);
  const project = projects[selected];

  const mailto = `mailto:${personal.email}?subject=${encodeURIComponent(
    `Walkthrough request — ${project.title}`
  )}&body=${encodeURIComponent(
    `Hi Sidiq,\n\nI'd love a walkthrough of ${project.title}. Are you free for a quick call?\n\n`
  )}`;

  return (
    <section id="work" data-nav="dark" className="surface-dark relative overflow-hidden py-24 md:py-32">
      <div className="shell relative">
        {/* header */}
        <div className="flex items-center justify-between border-b border-cream/15 pb-4">
          <span className="label text-cream/55">02 — Work</span>
          <span className="label hidden text-cream/35 lg:inline">Pick a project to switch the exhibit</span>
        </div>

        <motion.h2
          data-hop
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-70px" }}
          transition={{ duration: 0.75, ease }}
          className="mt-10"
        >
          <span className="display block text-[clamp(3rem,8vw,7rem)] text-cream">Selected</span>
          <span className="serif block text-[clamp(3rem,8vw,7rem)] italic leading-[0.95] text-gold">
            work.
          </span>
        </motion.h2>

        <div className="mt-12 grid grid-cols-1 gap-10 lg:mt-16 lg:grid-cols-12 lg:gap-12">
          {/* exhibit viewer — desktop only; small screens show it per row */}
          <div className="hidden lg:col-span-5 lg:block">
            <div className="lg:sticky lg:top-24">
              <ExhibitStage
                slug={project.slug}
                accent={project.accent}
                label={`${project.title} — animated 2D exhibit`}
              >
                <div className="flex items-center justify-between border-t border-cream/12 px-4 py-3">
                  <span className="font-mono text-[9px] uppercase tracking-[0.22em] text-cream/45">
                    {String(selected + 1).padStart(2, "0")} / {String(projects.length).padStart(2, "0")}
                  </span>
                  <span className="font-mono text-[9px] uppercase tracking-[0.22em] text-cream/45">
                    {project.year}
                  </span>
                </div>
              </ExhibitStage>

              <div className="mt-6">
                <h3 className="display text-[clamp(2rem,3.6vw,2.9rem)] text-cream">{project.title}</h3>
                <p className="serif mt-1 text-[18px] italic text-cream/65">{project.tagline}</p>
              </div>
            </div>
          </div>

          {/* exhibit list */}
          <div className="lg:col-span-7">
            <div className="border-b border-cream/15">
              {projects.map((p, i) => {
                const active = i === selected;
                const panelId = `exhibit-panel-${p.slug}`;
                return (
                  <div key={p.slug} className="border-t border-cream/15 first:border-t-0">
                    <button
                      type="button"
                      className="exhibit-row group"
                      data-active={active}
                      aria-expanded={active}
                      aria-controls={panelId}
                      onClick={() => setSelected(i)}
                      data-cursor="hover"
                    >
                      <span className="flex items-baseline gap-4 md:gap-6">
                        <span className="w-6 shrink-0 font-mono text-[10px] font-bold tracking-[0.2em] text-cream/40">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span className="exhibit-title display min-w-0 flex-1 text-[clamp(1.9rem,4.2vw,3.3rem)] leading-[0.95]">
                          {p.title}
                        </span>
                        <span className="hidden font-mono text-[9px] uppercase tracking-[0.2em] text-cream/40 md:inline">
                          {p.category}
                        </span>
                        <span className="shrink-0 font-mono text-[10px] tracking-[0.16em] text-cream/50">
                          {p.year}
                        </span>
                        <span
                          className={`grid h-7 w-7 shrink-0 place-items-center border border-cream/25 font-mono text-[13px] leading-none transition-transform duration-500 ${
                            active ? "rotate-45 border-gold bg-gold text-ink" : "text-cream/70"
                          }`}
                          aria-hidden="true"
                        >
                          +
                        </span>
                      </span>
                    </button>

                    <AnimatePresence initial={false}>
                      {active && (
                        <motion.div
                          id={panelId}
                          key={panelId}
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.4, ease }}
                          className="overflow-hidden"
                        >
                          <div className="pb-7">
                            {/* small screens: keep the exhibit right beside its work */}
                            <div className="mb-6 lg:hidden">
                              <ExhibitStage
                                slug={p.slug}
                                accent={p.accent}
                                label={`${p.title} — animated 2D exhibit`}
                              />
                            </div>

                            <div className="md:pl-[3.25rem]">
                              <p className="max-w-[58ch] font-mono text-[12px] leading-[1.95] text-cream/70">
                                {p.description}
                              </p>

                              <p className="mt-4 font-mono text-[9px] uppercase leading-relaxed tracking-[0.16em] text-cream/40">
                                {p.tech.join(" · ")}
                              </p>

                              <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
                                <a
                                  href={mailto}
                                  className="link-sweep inline-flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-gold"
                                  data-cursor="hover"
                                >
                                  Request a walkthrough <span className="arrow-slide">→</span>
                                </a>
                                {p.github && p.github !== "#" && (
                                  <a
                                    href={p.github}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="link-sweep font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-cream/70"
                                    data-cursor="hover"
                                  >
                                    View code ↗
                                  </a>
                                )}
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

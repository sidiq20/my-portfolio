"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { FootballBall } from "@/components/FootballBall";
import { personal } from "@/data/portfolio";

const ease = [0.22, 1, 0.36, 1] as const;

const socials = [
  { name: "GitHub", href: personal.github },
  { name: "X", href: personal.twitter },
  { name: "LinkedIn", href: personal.linkedin },
  { name: "WhatsApp", href: personal.whatsapp },
];

export function Contact() {
  const [copied, setCopied] = useState(false);
  const year = new Date().getFullYear();

  useEffect(() => {
    if (!copied) return;
    const t = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(t);
  }, [copied]);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(personal.email);
      setCopied(true);
    } catch {
      window.location.href = `mailto:${personal.email}`;
    }
  };

  return (
    <section id="contact" data-nav="light" className="relative overflow-hidden bg-paper pt-24 md:pt-32">
      <div className="shell relative">
        <div className="flex items-center justify-between border-b border-ink/15 pb-4">
          <span className="label text-ink/55">05 — Contact</span>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-12 md:mt-14 lg:grid-cols-12 lg:gap-8">
          {/* headline */}
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-70px" }}
            transition={{ duration: 0.75, ease }}
            className="lg:col-span-7"
          >
            <h2 data-hop>
              <span className="display block text-[clamp(3.4rem,10.5vw,9.6rem)] text-ink">
                Let&apos;s build
              </span>
              <span className="serif block text-[clamp(3.6rem,11vw,10rem)] italic leading-[0.92] text-flag-red">
                something
              </span>
              <span className="display block text-[clamp(3.4rem,10.5vw,9.6rem)] text-ink">
                great.
              </span>
            </h2>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href={`mailto:${personal.email}?subject=${encodeURIComponent("Let's build something great")}`}
                className="btn btn-red"
                data-cursor="hover"
              >
                Email me <span className="arrow-slide">→</span>
              </a>
              <a
                href={personal.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-line"
                data-cursor="hover"
              >
                WhatsApp
              </a>
            </div>
          </motion.div>

          {/* email + socials */}
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.7, delay: 0.1, ease }}
            className="flex flex-col justify-end gap-9 lg:col-span-5"
          >
            <div>
              <span className="label text-ink/50">Email</span>
              <a
                href={`mailto:${personal.email}`}
                className="mt-2 block break-all font-mono text-[clamp(1.05rem,2vw,1.4rem)] font-bold tracking-[-0.02em] text-ink underline decoration-ink/25 decoration-2 underline-offset-[6px] transition-colors hover:text-flag-red hover:decoration-flag-red"
                data-cursor="hover"
              >
                {personal.email}
              </a>
              <div className="mt-4 flex items-center gap-4">
                <button
                  type="button"
                  onClick={copyEmail}
                  className="border-2 border-ink px-4 py-2 font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-ink transition-colors duration-300 hover:bg-ink hover:text-cream"
                  data-cursor="hover"
                >
                  {copied ? "Copied" : "Copy email"}
                </button>
                <span aria-live="polite" className="font-mono text-[9px] uppercase tracking-[0.18em] text-ink/45">
                  {copied ? "On your clipboard" : personal.status}
                </span>
              </div>
            </div>

            <ul className="flex flex-wrap gap-x-7 gap-y-3 border-t border-ink/15 pt-6">
              {socials.map((s) => (
                <li key={s.name}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-sweep inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-ink/75 transition-colors hover:text-ink"
                    data-cursor="hover"
                  >
                    {s.name} <span className="arrow-slide">↗</span>
                  </a>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>

        {/* footer */}
        <footer className="mt-20 pb-12 md:mt-28 md:pb-14">
          <div className="stripes-flag-band h-3 border-2 border-ink" aria-hidden="true" />
          <div className="flex flex-col items-start justify-between gap-4 py-6 md:flex-row md:items-center">
            <div className="flex items-center gap-3">
              <span className="grid h-9 w-9 place-items-center border border-ink bg-paper text-ink">
                <FootballBall className="h-auto w-7" />
              </span>
              <span data-hop className="display text-[17px] text-ink">
                Sidiq Olasode
              </span>
            </div>

            <div className="flex items-center gap-6 font-mono text-[9px] uppercase tracking-[0.2em] text-ink/45">
              <span>© {year}</span>
              <a
                href="/about"
                className="font-bold text-ink transition-colors hover:text-flag-red"
                data-cursor="hover"
              >
                About (text)
              </a>
              <a
                href="#hero"
                className="inline-flex items-center gap-1.5 font-bold text-ink transition-colors hover:text-flag-red"
                data-cursor="hover"
              >
                Back to top <span className="arrow-slide -rotate-90">↑</span>
              </a>
            </div>
          </div>
        </footer>
      </div>
    </section>
  );
}

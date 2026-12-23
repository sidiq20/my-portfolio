"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { FootballBall } from "@/components/FootballBall";
import { personal } from "@/data/portfolio";

const navLinks = [
  { no: "01", name: "About", href: "#about" },
  { no: "02", name: "Work", href: "#work" },
  { no: "03", name: "Stack", href: "#stack" },
  { no: "04", name: "Ask", href: "#ask" },
  { no: "05", name: "Contact", href: "#contact" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [onLight, setOnLight] = useState(false);

  useEffect(() => {
    let raf = 0;
    const measure = () => {
      raf = 0;
      setScrolled(window.scrollY > 40);
      const sections = document.querySelectorAll<HTMLElement>("[data-nav]");
      let light = false;
      sections.forEach((sec) => {
        const r = sec.getBoundingClientRect();
        if (r.top <= 70 && r.bottom > 70) {
          light = sec.dataset.nav === "light";
        }
      });
      setOnLight(light);
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <motion.header
        initial={{ y: -24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
        className="fixed inset-x-0 top-0 z-[60] transition-colors duration-300"
        style={{ color: onLight ? "var(--ink)" : "var(--cream)" }}
      >
        <nav
          className={`shell flex items-center justify-between transition-[padding] duration-500 md:py-6 ${
            scrolled ? "py-4 md:py-4" : "py-5 md:py-6"
          }`}
          aria-label="Primary"
        >
          <a
            href="#hero"
            className="group flex items-center gap-3"
            data-cursor="hover"
            aria-label="Sidiq Olasode — back to top"
          >
            <span className="nav-logo grid h-9 w-9 place-items-center">
              <FootballBall className="h-auto w-7 transition-transform duration-500 group-hover:-rotate-12 group-hover:scale-110" />
            </span>
            <span className="display text-[18px] tracking-[0.02em]">Sidiq Olasode</span>
          </a>

          <div className="hidden items-center gap-8 lg:flex">
            {navLinks.map((link) => (
              <a key={link.href} href={link.href} className="nav-link" data-cursor="hover">
                <span className="mr-1.5 opacity-50">{link.no}</span>
                {link.name}
              </a>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            data-cursor="hover"
            className="nav-btn px-4 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.24em] lg:hidden"
          >
            {open ? "Close" : "Menu"}
          </button>
        </nav>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.5, ease: [0.76, 0, 0.24, 1] }}
            className="surface-dark fixed inset-0 z-[70] flex flex-col lg:hidden"
          >
            <div className="shell relative flex items-center justify-between py-5">
              <span className="label text-cream/60">Menu</span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="nav-btn px-4 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.24em] text-cream"
              >
                Close
              </button>
            </div>

            <div className="shell relative flex flex-1 flex-col justify-center gap-1 pb-12">
              {navLinks.map((link, i) => (
                <motion.a
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.06 + i * 0.05, duration: 0.35 }}
                  className="group flex items-center justify-between border-b border-cream/15 py-3"
                >
                  <span className="display text-[clamp(2.5rem,11vw,4.2rem)] text-cream transition-colors group-hover:text-gold">
                    {link.name}
                  </span>
                  <span className="font-mono text-cream/40 transition-transform duration-300 group-hover:translate-x-1">
                    ↗
                  </span>
                </motion.a>
              ))}

              <motion.a
                href={`mailto:${personal.email}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.35 }}
                className="mt-8 font-mono text-[11px] tracking-[0.12em] text-cream/70 underline-offset-4 hover:underline"
              >
                {personal.email}
              </motion.a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

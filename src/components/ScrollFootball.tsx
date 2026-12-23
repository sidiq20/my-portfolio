"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { motion, useAnimationControls, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { FootballBall } from "@/components/FootballBall";

const BALL_W = 56;

/**
 * Fixed bottom yard-line that doubles as the page scroll progress bar.
 * Scroll: the football rolls from kick-off to full-time.
 * Click / tap the rail: jump to that point in the page.
 * Click / tap the ball (or Enter/Space): kick it.
 */
export function ScrollFootball() {
  const reduce = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll();
  const spring = useSpring(scrollYProgress, { stiffness: 170, damping: 30, mass: 0.4 });
  const progress = reduce ? scrollYProgress : spring;

  const trackRef = useRef<HTMLDivElement>(null);
  const [travel, setTravel] = useState(0);
  const [trackW, setTrackW] = useState(0);
  const controls = useAnimationControls();

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const measure = () => {
      setTrackW(el.clientWidth);
      setTravel(Math.max(el.clientWidth - BALL_W, 0));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  const x = useTransform(progress, [0, 1], [0, travel]);
  const fillW = useTransform(progress, [0, 1], [0, trackW]);
  const roll = useTransform(progress, [0, 1], reduce ? [0, 0] : [0, 1080]);

  const kick = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (reduce) return;
    controls.start({
      y: [0, -34, 0],
      rotate: [0, 360],
      transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
    });
  };

  const seek = (e: MouseEvent<HTMLDivElement>) => {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const p = Math.min(
      Math.max((e.clientX - rect.left - BALL_W / 2) / Math.max(rect.width - BALL_W, 1), 0),
      1
    );
    const max = document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo({ top: max * p, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-[55] cursor-pointer border-t-2 border-ink bg-paper text-ink print:hidden"
      onClick={seek}
      aria-label="Match progress — click to jump to a section"
      data-cursor="hover"
    >
      <div className="relative mx-auto flex h-10 max-w-[1400px] items-center md:h-12">
        <span className="pointer-events-none absolute left-4 hidden font-mono text-[8px] font-bold uppercase tracking-[0.2em] text-ink/50 sm:block md:left-8">
          Kick-off
        </span>
        <span className="pointer-events-none absolute left-1/2 hidden -translate-x-1/2 font-mono text-[8px] font-bold uppercase tracking-[0.2em] text-ink/35 md:block">
          Half-time
        </span>
        <span className="pointer-events-none absolute right-4 hidden font-mono text-[8px] font-bold uppercase tracking-[0.2em] text-ink/50 sm:block md:right-8">
          Full-time
        </span>

        {/* measured track area */}
        <div
          ref={trackRef}
          className="absolute inset-y-0 left-4 right-4 sm:left-24 sm:right-24 md:left-28 md:right-28"
        >
          {/* dashed yard line */}
          <div className="absolute inset-x-0 top-1/2 border-t border-dashed border-ink/35" />

          {/* yard ticks */}
          {Array.from({ length: 11 }).map((_, i) => (
            <span
              key={i}
              className="pointer-events-none absolute top-1/2 h-2.5 w-px -translate-y-1/2 bg-ink/30"
              style={{ left: `${i * 10}%` }}
              aria-hidden="true"
            />
          ))}

          {/* progress fill */}
          <motion.div
            className="pointer-events-none absolute left-0 top-1/2 h-[3px] -translate-y-1/2 bg-flag-red"
            style={{ width: fillW }}
            aria-hidden="true"
          />

          {/* football */}
          <motion.div className="absolute left-0 top-1/2 z-10" style={{ x }}>
            <div className="-translate-y-1/2">
              <motion.button
                type="button"
                onClick={kick}
                animate={controls}
                aria-label="Kick the football"
                data-cursor="hover"
                className="block w-14 cursor-pointer rounded-full outline-none focus-visible:ring-2 focus-visible:ring-flag-red focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
              >
                <motion.span
                  className="block origin-center drop-shadow-[0_3px_0_rgba(0,0,0,0.22)]"
                  style={{ rotate: roll }}
                >
                  <FootballBall className="h-auto w-full" />
                </motion.span>
              </motion.button>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useRef } from "react";
import { FootballBall } from "@/components/FootballBall";

const LINE_ONE = "Sidiq".split("");
const LINE_TWO = "Olasode".split("");

/**
 * Hero name with a small football that hops from letter to letter as the
 * user scrolls down through the hero, and back again on scroll up.
 */
export function HeroTitle() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const ballRef = useRef<HTMLDivElement>(null);
  const letterRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const ball = ballRef.current;
    if (!wrap || !ball) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const letters = letterRefs.current.filter(Boolean) as HTMLSpanElement[];

    let points: { x: number; y: number }[] = [];
    let maxHop = 260;
    let raf = 0;
    let ticking = false;
    let lastIndex = -1;

    const update = () => {
      if (!points.length) return;
      const bw = ball.offsetWidth;
      const bh = ball.offsetHeight;
      const p = reduce ? 0 : Math.min(Math.max(window.scrollY / maxHop, 0), 1);
      const segs = points.length - 1;
      const scaled = p * segs;
      const i = Math.min(Math.floor(scaled), segs - 1);
      const t = scaled - i;
      const a = points[i];
      const b = points[i + 1];

      const x = a.x + (b.x - a.x) * t;
      const span = Math.hypot(b.x - a.x, b.y - a.y);
      const arc = Math.min(150, Math.max(26, span * 0.38));
      const baseY = a.y + (b.y - a.y) * t;
      const y = baseY - Math.sin(Math.PI * t) * arc;

      ball.style.transform = `translate3d(${(x - bw / 2).toFixed(1)}px, ${(y - bh / 2).toFixed(1)}px, 0) rotate(${(p * 900).toFixed(1)}deg)`;

      if (i !== lastIndex) {
        if (lastIndex !== -1 && !reduce) {
          for (const idx of [i, i + 1]) {
            const el = letters[idx];
            if (el && typeof el.animate === "function") {
              el.animate(
                [
                  { transform: "translateY(0)" },
                  { transform: "translateY(-6px)" },
                  { transform: "translateY(0)" },
                ],
                { duration: 190, easing: "ease-out" }
              );
            }
          }
        }
        lastIndex = i;
      }

      ball.style.opacity = "1";
    };

    const measure = () => {
      const wr = wrap.getBoundingClientRect();
      const bh = ball.offsetHeight;
      points = letters.map((el) => {
        const r = el.getBoundingClientRect();
        return {
          x: r.left - wr.left + r.width / 2,
          y: r.top - wr.top - 5 - bh / 2,
        };
      });
      maxHop = Math.max(wrap.offsetHeight * 0.95, 100);
      update();
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      raf = requestAnimationFrame(() => {
        ticking = false;
        update();
      });
    };

    const onResize = () => {
      cancelAnimationFrame(raf);
      ticking = false;
      measure();
    };

    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => measure());
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  const setLetterRef = (index: number) => (el: HTMLSpanElement | null) => {
    letterRefs.current[index] = el;
  };

  return (
    <div ref={wrapRef} className="relative">
      <h1 className="display select-none text-[clamp(4.7rem,13.5vw,12.5rem)] leading-[0.82] tracking-[-0.005em] text-ink">
        <span className="sr-only">Sidiq Olasode</span>
        <span aria-hidden="true" className="block whitespace-nowrap">
          {LINE_ONE.map((ch, i) => (
            <span key={`a-${i}`} ref={setLetterRef(i)} className="inline-block">
              {ch}
            </span>
          ))}
        </span>
        <span
          aria-hidden="true"
          className="mt-1 inline-block whitespace-nowrap bg-flag-red px-3 pb-1 pt-0.5 text-cream md:px-5"
        >
          {LINE_TWO.map((ch, i) => (
            <span key={`b-${i}`} ref={setLetterRef(LINE_ONE.length + i)} className="inline-block">
              {ch}
            </span>
          ))}
        </span>
      </h1>

      <div
        ref={ballRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 z-20 w-9 opacity-0 md:w-12"
      >
        <FootballBall className="h-auto w-full drop-shadow-[0_3px_0_rgba(0,0,0,0.22)]" />
      </div>
    </div>
  );
}

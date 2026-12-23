"use client";

import { useEffect, useRef } from "react";
import { FootballBall } from "@/components/FootballBall";

const LINE_ONE = "Sidiq".split("");
const LINE_TWO = "Olasode".split("");

type Point = { x: number; y: number; el: Element | null; key: number };

/**
 * Hero name with a small rugby ball that hops letter by letter across the
 * text as the user scrolls. Every `[data-hop]` text element on the page is
 * turned into a sequence of letter waypoints, each pinned to a scroll
 * position, so the ball walks through the hero name, the section headings
 * and finally the footer name.
 */
export function HeroTitle() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const ballRef = useRef<HTMLDivElement>(null);
  const ballInnerRef = useRef<HTMLDivElement>(null);
  const letterRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const ball = ballRef.current;
    const ballInner = ballInnerRef.current;
    if (!wrap || !ball) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const heroLetters = letterRefs.current.filter(Boolean) as HTMLSpanElement[];
    let squashAnim: Animation | null = null;

    type Group = { el: HTMLElement | null; points: { x: number; y: number }[] };
    let points: Point[] = [];
    let maxScroll = 1;
    let raf = 0;
    let ticking = false;
    let lastKey = -1;

    const collectGroups = (): Group[] => {
      const sx = window.scrollX;
      const sy = window.scrollY;
      const groups: Group[] = [];
      const targets = Array.from(document.querySelectorAll<HTMLElement>("[data-hop]"));

      for (const el of targets) {
        const range = document.createRange();
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        const pts: { x: number; y: number }[] = [];
        let node = walker.nextNode() as Text | null;
        while (node) {
          const text = node.textContent ?? "";
          for (let i = 0; i < text.length; i++) {
            if (/\s/.test(text[i])) continue;
            range.setStart(node, i);
            range.setEnd(node, i + 1);
            const r = range.getBoundingClientRect();
            if (!r.width && !r.height) continue;
            pts.push({
              x: r.left + sx + r.width / 2,
              y: r.top + sy + r.height / 2,
            });
          }
          node = walker.nextNode() as Text | null;
        }
        if (pts.length) groups.push({ el, points: pts });
      }

      // Fallback to the hero letters if nothing is marked in the DOM yet.
      if (!groups.length && heroLetters.length) {
        const pts = heroLetters.map((el) => {
          const r = el.getBoundingClientRect();
          return { x: r.left + sx + r.width / 2, y: r.top + sy + r.height / 2 };
        });
        groups.push({ el: null, points: pts });
      }
      return groups;
    };

    const buildPoints = () => {
      const groups = collectGroups();
      const vh = window.innerHeight;
      const doc = document.documentElement;
      maxScroll = Math.max(doc.scrollHeight - vh, 1);

      const out: Point[] = [];
      let cursor = 0;

      groups.forEach((g, gi) => {
        const n = g.points.length;
        const midY = g.points.reduce((sum, p) => sum + p.y, 0) / n;
        const anchor = midY - vh * 0.5;
        // The hero name is the slowest hop: give it up to ~55px of scroll per
        // letter, capped so the letters are still on screen while it crosses
        // them. Headings keep a full ~400px range centred where they sit.
        const span = gi === 0 ? Math.min(n * 55, 650) : Math.max(vh * 0.4, 280);
        const start = gi === 0 ? 0 : Math.max(cursor, anchor - span / 2);
        const end = Math.max(start + span, anchor + span / 2);

        for (let j = 0; j < n; j++) {
          const k = n > 1 ? j / (n - 1) : 0;
          out.push({
            x: g.points[j].x,
            y: g.points[j].y,
            el: g.el,
            key: start + (end - start) * k,
          });
        }
        cursor = end;
      });

      // Guarantee monotonic keys even if groups were extremely close.
      for (let i = 1; i < out.length; i++) {
        if (out[i].key < out[i - 1].key) out[i].key = out[i - 1].key;
      }

      // The last heading sits near the footer, so its computed range can run
      // past the maximum scroll. Scale every key down proportionally instead
      // of clamping individual groups (which would squash the footer's range).
      const lastKey = out.length ? out[out.length - 1].key : 0;
      if (lastKey > maxScroll && lastKey > 0) {
        const factor = maxScroll / lastKey;
        for (const p of out) p.key *= factor;
      }
      points = out;
    };

    const squash = () => {
      if (!ballInner || reduce || typeof ballInner.animate !== "function") return;
      squashAnim?.cancel();
      squashAnim = ballInner.animate(
        [
          { transform: "scale(1, 1)", offset: 0 },
          { transform: "scale(1.22, 0.78)", offset: 0.28 },
          { transform: "scale(0.94, 1.08)", offset: 0.6 },
          { transform: "scale(1.04, 0.97)", offset: 0.82 },
          { transform: "scale(1, 1)", offset: 1 },
        ],
        { duration: 320, easing: "ease-out" }
      );
    };

    const wiggle = (el: Element | null) => {
      if (!el || reduce || typeof (el as HTMLElement).animate !== "function") return;
      (el as HTMLElement).animate(
        [
          { transform: "translateY(0)" },
          { transform: "translateY(-5px)" },
          { transform: "translateY(0)" },
        ],
        { duration: 180, easing: "ease-out" }
      );
    };

    const update = () => {
      if (!points.length) return;
      const bw = ball.offsetWidth;
      const bh = ball.offsetHeight;
      const sy = window.scrollY;
      const target = reduce ? points[0].key : sy;

      const segs = points.length - 1;
      let i = 0;
      if (segs > 0) {
        let lo = 0;
        let hi = segs;
        while (lo < hi) {
          const mid = (lo + hi + 1) >> 1;
          if (points[mid].key <= target) lo = mid;
          else hi = mid - 1;
        }
        i = Math.min(lo, segs - 1);
      }
      const a = points[i];
      const b = points[Math.min(i + 1, points.length - 1)];
      const spanK = b.key - a.key;
      const t = spanK > 0 ? Math.min(Math.max((target - a.key) / spanK, 0), 1) : 0;

      const x = a.x + (b.x - a.x) * t;
      const span = Math.hypot(b.x - a.x, b.y - a.y);
      const arc = Math.min(110, Math.max(18, span * 0.32));
      const docY = a.y + (b.y - a.y) * t - Math.sin(Math.PI * t) * arc;

      // Points are in document coordinates; the ball is fixed to the viewport.
      const viewX = x - window.scrollX;
      const viewY = docY - sy;

      ball.style.transform = `translate3d(${(viewX - bw / 2).toFixed(1)}px, ${(
        viewY - bh / 2
      ).toFixed(1)}px, 0) rotate(${(sy * 0.35).toFixed(1)}deg)`;

      if (i !== lastKey) {
        if (lastKey !== -1 && !reduce) {
          squash();
          wiggle(a.el);
          if (b.el !== a.el) wiggle(b.el);
        }
        lastKey = i;
      }

      ball.style.opacity = "1";
    };

    const measure = () => {
      buildPoints();
      lastKey = -1;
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
      squashAnim?.cancel();
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  const setLetterRef = (index: number) => (el: HTMLSpanElement | null) => {
    letterRefs.current[index] = el;
  };

  return (
    <>
      <div ref={wrapRef} className="relative">
        <h1 className="display select-none text-[clamp(4.7rem,13.5vw,12.5rem)] leading-[0.82] tracking-[-0.005em] text-ink">
          <span className="sr-only">Sidiq Olasode</span>
          <span aria-hidden="true" data-hop className="block">
            <span className="block whitespace-nowrap">
              {LINE_ONE.map((ch, i) => (
                <span key={`a-${i}`} ref={setLetterRef(i)} className="inline-block">
                  {ch}
                </span>
              ))}
            </span>
            <span className="mt-1 inline-block whitespace-nowrap bg-flag-red px-3 pb-1 pt-0.5 text-cream md:px-5">
              {LINE_TWO.map((ch, i) => (
                <span key={`b-${i}`} ref={setLetterRef(LINE_ONE.length + i)} className="inline-block">
                  {ch}
                </span>
              ))}
            </span>
          </span>
        </h1>
      </div>

      <div
        ref={ballRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[45] w-9 opacity-0 md:w-12"
      >
        <div ref={ballInnerRef} className="origin-center will-change-transform">
          <FootballBall className="h-auto w-full drop-shadow-[0_3px_0_rgba(0,0,0,0.22)]" />
        </div>
      </div>
    </>
  );
}

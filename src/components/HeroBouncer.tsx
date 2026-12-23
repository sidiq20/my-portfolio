"use client";

import { useEffect, useRef } from "react";
import { FootballBall } from "@/components/FootballBall";

/**
 * Decorative football that bounces endlessly around the hero boundaries.
 * Sits behind the hero content and pauses when the hero is off-screen.
 */
export function HeroBouncer() {
  const areaRef = useRef<HTMLDivElement>(null);
  const ballRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const area = areaRef.current;
    const ball = ballRef.current;
    if (!area || !ball) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let w = 0;
    let h = 0;
    let bw = 0;
    let bh = 0;
    let x = 0;
    let y = 0;
    let vx = 74;
    let vy = 90;
    let visible = true;
    let last = performance.now();
    let placed = false;

    const topPad = () => (window.innerWidth < 768 ? 78 : 98);
    const sidePad = () => (window.innerWidth < 768 ? 12 : 22);
    const bottomPad = 16;

    const clamp = () => {
      const maxX = Math.max(w - bw - sidePad(), sidePad());
      const maxY = Math.max(h - bh - bottomPad, topPad());
      if (!placed) {
        placed = true;
        x = sidePad();
        y = topPad();
      }
      x = Math.min(Math.max(x, sidePad()), maxX);
      y = Math.min(Math.max(y, topPad()), maxY);
    };

    const measure = () => {
      w = area.clientWidth;
      h = area.clientHeight;
      bw = ball.offsetWidth;
      bh = ball.offsetHeight;
      clamp();
    };

    measure();
    if (reduce) {
      ball.style.opacity = "0";
      return;
    }

    const paint = (angle: number) => {
      ball.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${angle.toFixed(1)}deg)`;
    };

    paint(0);
    ball.style.opacity = "1";

    const ro = new ResizeObserver(measure);
    ro.observe(area);
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        last = performance.now();
      },
      { threshold: 0 }
    );
    io.observe(area);

    let angle = 0;

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!visible || document.hidden) return;

      x += vx * dt;
      y += vy * dt;

      const minX = sidePad();
      const maxX = Math.max(w - bw - sidePad(), minX);
      const minY = topPad();
      const maxY = Math.max(h - bh - bottomPad, minY);

      if (x <= minX) {
        x = minX;
        vx = Math.abs(vx);
      } else if (x >= maxX) {
        x = maxX;
        vx = -Math.abs(vx);
      }
      if (y <= minY) {
        y = minY;
        vy = Math.abs(vy);
      } else if (y >= maxY) {
        y = maxY;
        vy = -Math.abs(vy);
      }

      angle += (vx >= 0 ? 1 : -1) * 84 * dt;
      paint(angle);
    };

    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  return (
    <div ref={areaRef} data-hero-bouncer className="pointer-events-none absolute inset-0 z-30" aria-hidden="true">
      <div ref={ballRef} className="absolute left-0 top-0 w-8 opacity-0 md:w-9">
        <FootballBall className="h-auto w-full drop-shadow-[0_4px_0_rgba(0,0,0,0.22)]" />
      </div>
    </div>
  );
}

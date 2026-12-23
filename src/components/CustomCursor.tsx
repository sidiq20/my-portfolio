"use client";

import { useEffect, useRef } from "react";

type Mode = "default" | "hover" | "drag";

export function CustomCursor() {
  const rootRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(any-pointer: fine)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!fine.matches || reduced.matches) return;

    const root = rootRef.current;
    const ring = ringRef.current;
    const dot = dotRef.current;
    const label = labelRef.current;
    if (!root || !ring || !dot || !label) return;

    document.documentElement.classList.add("fine-pointer");

    const target = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const ringPos = { ...target };
    const dotPos = { ...target };
    let raf = 0;
    let started = false;

    const setMode = (mode: Mode, text = "") => {
      if (root.dataset.mode !== mode) root.dataset.mode = mode;
      if (label.textContent !== text) label.textContent = text;
    };

    const onMove = (e: PointerEvent) => {
      target.x = e.clientX;
      target.y = e.clientY;

      if (!started) {
        started = true;
        ringPos.x = dotPos.x = target.x;
        ringPos.y = dotPos.y = target.y;
        root.style.opacity = "1";
      }

      const source = e.target as Element | null;
      const section = source?.closest?.("[data-nav]") as HTMLElement | null;
      const theme = section?.dataset.nav === "light" ? "light" : "dark";
      if (root.dataset.theme !== theme) root.dataset.theme = theme;

      const el = source?.closest?.(
        "a, button, [role='button'], [data-cursor], input, textarea"
      ) as HTMLElement | null;

      if (!el) {
        setMode("default");
        return;
      }
      if (el.tagName === "INPUT" || el.tagName === "TEXTAREA") {
        setMode("default");
        return;
      }
      const attr = el.getAttribute("data-cursor");
      if (attr === "drag") {
        setMode("drag", el.getAttribute("data-cursor-label") ?? "Drag");
      } else if (attr === "text") {
        setMode("default");
      } else {
        setMode("hover");
      }
    };

    const onDown = () => {
      root.dataset.down = "true";
    };

    const onUp = () => {
      root.dataset.down = "false";
    };

    const onLeave = () => {
      if (started) root.style.opacity = "0";
    };

    const onEnter = () => {
      if (started) root.style.opacity = "1";
    };

    const tick = () => {
      raf = requestAnimationFrame(tick);
      dotPos.x += (target.x - dotPos.x) * 0.6;
      dotPos.y += (target.y - dotPos.y) * 0.6;
      ringPos.x += (target.x - ringPos.x) * 0.18;
      ringPos.y += (target.y - ringPos.y) * 0.18;

      const dotT = `translate3d(${dotPos.x.toFixed(2)}px, ${dotPos.y.toFixed(2)}px, 0)`;
      const ringT = `translate3d(${ringPos.x.toFixed(2)}px, ${ringPos.y.toFixed(2)}px, 0)`;
      dot.style.transform = dotT;
      ring.style.transform = ringT;
      label.style.transform = `${ringT} translate(-50%, -50%)`;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointercancel", onUp, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    document.documentElement.addEventListener("pointerenter", onEnter);
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      document.documentElement.removeEventListener("pointerenter", onEnter);
      document.documentElement.classList.remove("fine-pointer");
    };
  }, []);

  return (
    <div
      ref={rootRef}
      className="cursor-root"
      data-mode="default"
      data-theme="dark"
      data-down="false"
      aria-hidden="true"
      style={{ opacity: 0 }}
    >
      <div ref={ringRef} className="cursor-ring" />
      <div ref={dotRef} className="cursor-dot" />
      <div ref={labelRef} className="cursor-label" />
    </div>
  );
}

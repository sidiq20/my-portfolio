"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";
import { AnimatePresence, motion, useAnimationControls, useReducedMotion } from "framer-motion";
import { FootballBall } from "@/components/FootballBall";

const POST_L = 42;
const POST_R = 58;
const CROSSBAR_Y = 44;

type Result = "goal" | "miss" | null;

function Star({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
      <path d="M12 1.6l3.1 6.9 7.3.8-5.5 5 1.6 7.3L12 17.9 5.5 21.6 7.1 14.3 1.6 9.3l7.3-.8L12 1.6z" />
    </svg>
  );
}

/**
 * Hero place-kick game: tap / click the goal mouth between the posts (above
 * the crossbar) to kick the football through. Misses fly wide. Keyboard
 * Enter / Space kicks at the centre of the goal mouth.
 */
export function HeroKick() {
  const reduce = useReducedMotion() ?? false;
  const sceneRef = useRef<HTMLDivElement>(null);
  const ballRef = useRef<HTMLDivElement>(null);
  const controls = useAnimationControls();
  const aliveRef = useRef(true);
  const resetTimer = useRef<number | null>(null);

  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result>(null);
  const [aim, setAim] = useState<{ x: number; y: number; inZone: boolean } | null>(null);

  useEffect(() => {
    aliveRef.current = true;
    return () => {
      aliveRef.current = false;
      if (resetTimer.current) window.clearTimeout(resetTimer.current);
    };
  }, []);

  const fire = async (clientX: number, clientY: number) => {
    if (busy) return;
    const scene = sceneRef.current;
    const ball = ballRef.current;
    if (!scene || !ball) return;

    const rect = scene.getBoundingClientRect();
    const px = ((clientX - rect.left) / rect.width) * 100;
    const py = ((clientY - rect.top) / rect.height) * 100;
    const goal = px > POST_L && px < POST_R && py >= 0 && py < CROSSBAR_Y;

    setAim(null);
    setResult(null);
    setBusy(true);

    if (reduce) {
      setResult(goal ? "goal" : "miss");
      resetTimer.current = window.setTimeout(() => {
        if (!aliveRef.current) return;
        setBusy(false);
        setResult(null);
      }, 1300);
      return;
    }

    const br = ball.getBoundingClientRect();
    const startX = br.left + br.width / 2;
    const startY = br.top + br.height / 2;
    const dx = clientX - startX;
    const dy = clientY - startY;

    try {
      await controls.start({
        x: dx,
        y: dy,
        rotate: 640,
        scale: 0.52,
        transition: { duration: 0.55, ease: [0.22, 0.9, 0.36, 1] },
      });
      if (!aliveRef.current) return;

      setResult(goal ? "goal" : "miss");
      await controls.start(
        goal
          ? {
              y: dy - 54,
              opacity: 0,
              transition: { duration: 0.32, ease: "easeIn" },
            }
          : {
              y: dy + 74,
              x: dx + (dx > 0 ? 18 : -18),
              rotate: 840,
              opacity: 0,
              transition: { duration: 0.42, ease: "easeIn" },
            }
      );
      if (!aliveRef.current) return;

      await new Promise<void>((resolve) => {
        resetTimer.current = window.setTimeout(resolve, 750);
      });
      if (!aliveRef.current) return;

      controls.set({ x: 0, y: 0, rotate: 0, scale: 1, opacity: 1 });
      setBusy(false);
      setResult(null);
    } catch {
      // Animation interrupted on unmount.
    }
  };

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (busy || reduce || e.pointerType !== "mouse") return;
    const rect = sceneRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setAim({ x, y, inZone: x > POST_L && x < POST_R && y >= 0 && y < CROSSBAR_Y });
  };

  const onClick = (e: MouseEvent<HTMLDivElement>) => {
    fire(e.clientX, e.clientY);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    const rect = sceneRef.current?.getBoundingClientRect();
    if (!rect) return;
    fire(rect.left + rect.width * 0.5, rect.top + rect.height * 0.28);
  };

  return (
    <div className="relative overflow-hidden border-2 border-ink bg-navy text-cream">
      {/* yard lines */}
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 400 340"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {[40, 90, 140, 190, 210, 260, 310, 360].map((x) => (
          <line
            key={x}
            x1={x}
            y1="0"
            x2={x}
            y2="340"
            stroke="currentColor"
            strokeOpacity={x === 190 || x === 210 ? 0.18 : 0.09}
            strokeWidth="1.5"
          />
        ))}
        <line x1="0" y1="170" x2="400" y2="170" stroke="currentColor" strokeOpacity="0.09" strokeWidth="1.5" />
      </svg>

      {/* watermark star */}
      <svg
        viewBox="0 0 100 100"
        className="absolute left-1/2 top-1/2 h-[74%] w-[74%] -translate-x-1/2 -translate-y-1/2 text-cream/[0.07]"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
        aria-hidden="true"
      >
        <path d="M50 6l11.8 26.4 28.6 2.6-21.6 19 6.4 28.1L50 67.3 24.8 82.1 31.2 54 9.6 35l28.6-2.6z" />
      </svg>

      <div
        ref={sceneRef}
        role="button"
        tabIndex={0}
        aria-label="Kick the football through the rugby posts"
        data-cursor="hover"
        onClick={onClick}
        onPointerMove={onMove}
        onPointerLeave={() => setAim(null)}
        onKeyDown={onKeyDown}
        className="relative flex aspect-[7/5] cursor-pointer flex-col items-center overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-inset sm:aspect-[16/10] lg:aspect-[5/4.4]"
      >
        {/* rugby posts */}
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <span className="absolute left-[42%] top-[13%] h-[45%] w-[3px] -translate-x-1/2 bg-cream shadow-[2px_2px_0_rgba(0,0,0,0.28)] md:w-[4px]" />
          <span className="absolute left-[58%] top-[13%] h-[45%] w-[3px] -translate-x-1/2 bg-cream shadow-[2px_2px_0_rgba(0,0,0,0.28)] md:w-[4px]" />
          <span className="absolute left-[42%] top-[44%] h-[3px] w-[16%] bg-cream shadow-[2px_2px_0_rgba(0,0,0,0.28)] md:h-[4px]" />
        </div>

        {/* aim line */}
        {aim && !busy && (
          <svg
            className="pointer-events-none absolute inset-0 z-10 h-full w-full"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <line
              x1="50"
              y1="79"
              x2={aim.x}
              y2={aim.y}
              stroke={aim.inZone ? "#d9a441" : "rgba(245,238,220,0.4)"}
              strokeWidth="1.2"
              strokeDasharray="2 3"
              vectorEffect="non-scaling-stroke"
            />
            <circle
              cx={aim.x}
              cy={aim.y}
              r="2"
              fill="none"
              stroke={aim.inZone ? "#d9a441" : "rgba(245,238,220,0.55)"}
              strokeWidth="1.2"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        )}

        {/* kicking tee */}
        <span
          className="pointer-events-none absolute left-1/2 top-[84%] h-3 w-5 -translate-x-1/2 bg-cream/85 [clip-path:polygon(50%_0,100%_100%,0_100%)]"
          aria-hidden="true"
        />

        {/* ball on the tee */}
        <div
          ref={ballRef}
          className="pointer-events-none absolute left-1/2 top-[79%] z-20 -translate-x-1/2 -translate-y-1/2"
        >
          <motion.div
            animate={controls}
            className="w-[64px] origin-center drop-shadow-[0_8px_0_rgba(0,0,0,0.3)] sm:w-[76px]"
          >
            <FootballBall className="h-auto w-full -rotate-[8deg]" />
          </motion.div>
        </div>

        {/* result stamp */}
        <AnimatePresence>
          {result && (
            <motion.span
              key={result}
              initial={{ opacity: 0, scale: 1.5, rotate: -10 }}
              animate={{ opacity: 1, scale: 1, rotate: -6 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              className={`display pointer-events-none absolute left-1/2 top-[67%] z-30 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap text-[clamp(2.1rem,5vw,3.3rem)] uppercase leading-none tracking-[0.04em] ${
                result === "goal" ? "text-gold" : "text-cream/75"
              }`}
            >
              {result === "goal" ? "Goal!" : "Missed"}
            </motion.span>
          )}
        </AnimatePresence>

        <span className="sr-only" aria-live="polite">
          {result === "goal" ? "Goal" : result === "miss" ? "Missed" : ""}
        </span>
      </div>

      {/* corner labels */}
      <span className="pointer-events-none absolute left-4 top-4 z-30 flex items-center gap-2 font-mono text-[8.5px] font-bold uppercase tracking-[0.24em] text-cream/65 md:left-5 md:top-5">
        <span className="h-1.5 w-1.5 rounded-full bg-flag-red" aria-hidden="true" />
        Penalty kick
      </span>
      <span
        className="pointer-events-none absolute right-4 top-4 z-30 grid h-6 w-6 place-items-center bg-flag-red text-cream md:right-5 md:top-5"
        aria-hidden="true"
      >
        <Star className="h-3 w-3" />
      </span>
      <span className="pointer-events-none absolute bottom-4 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap font-mono text-[8px] font-bold uppercase tracking-[0.22em] text-cream/55 md:bottom-5">
        {result === "goal"
          ? "Through the posts"
          : result === "miss"
            ? "Wide — try again"
            : busy
              ? "Kicking…"
              : "Tap the goal mouth to kick"}
      </span>
    </div>
  );
}

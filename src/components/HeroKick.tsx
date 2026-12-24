"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { AnimatePresence, motion, useAnimationControls, useReducedMotion } from "framer-motion";
import { FootballBall } from "@/components/FootballBall";

const POST_L = 42;
const POST_R = 58;
const AIM_MIN = 6;
const AIM_MAX = 94;
const SWEEP_HALF = 1.8; // seconds for one leg of the radar sweep
const POWER_RATE = 55; // power % per second while held
const MIN_POWER = 45;
const MAX_POWER = 92;

type Phase = "ready" | "charging" | "kicking";
type Result = "goal" | "short" | "over" | "wide" | null;

function Star({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
      <path d="M12 1.6l3.1 6.9 7.3.8-5.5 5 1.6 7.3L12 17.9 5.5 21.6 7.1 14.3 1.6 9.3l7.3-.8L12 1.6z" />
    </svg>
  );
}

/**
 * Hero place-kick game: a radar sweeps right → left → right across the field
 * and a FIFA-style power bar charges while you hold. Release with the radar
 * between the posts and the power inside the marked band to score. Keyboard:
 * hold Space / Enter, release to shoot.
 */
export function HeroKick() {
  const reduce = useReducedMotion() ?? false;
  const sceneRef = useRef<HTMLDivElement>(null);
  const radarRef = useRef<HTMLDivElement>(null);
  const radarHotRef = useRef<HTMLSpanElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const ballRef = useRef<HTMLDivElement>(null);
  const ballScaleRef = useRef<HTMLDivElement>(null);
  const controls = useAnimationControls();

  const phaseRef = useRef<Phase>("ready");
  const powerRef = useRef(0);
  const radarPctRef = useRef(50);
  const chargeStartRef = useRef(0);
  const aliveRef = useRef(true);
  const resetTimer = useRef<number | null>(null);
  const chargeCleanupRef = useRef<(() => void) | null>(null);

  const [phase, setPhase] = useState<Phase>("ready");
  const [result, setResult] = useState<Result>(null);

  const setPhaseBoth = (p: Phase) => {
    phaseRef.current = p;
    setPhase(p);
  };

  const clearChargeListeners = () => {
    chargeCleanupRef.current?.();
    chargeCleanupRef.current = null;
  };

  useEffect(() => {
    aliveRef.current = true;
    return () => {
      aliveRef.current = false;
      clearChargeListeners();
      if (resetTimer.current) window.clearTimeout(resetTimer.current);
    };
  }, []);

  // Radar sweep + power meter share one loop.
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;

    let raf = 0;
    let width = scene.clientWidth;
    let visible = true;
    let lastIn = false;

    const ro = new ResizeObserver(() => {
      width = scene.clientWidth;
    });
    ro.observe(scene);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    }, { threshold: 0 });
    io.observe(scene);

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (!aliveRef.current) return;

      if (reduce) {
        radarPctRef.current = 50;
        if (radarRef.current) {
          radarRef.current.style.transform = `translate3d(${(width * 0.5).toFixed(1)}px,0,0)`;
        }
      } else {
        const u = ((now / 1000 / SWEEP_HALF) % 2);
        const p = u < 1 ? u : 2 - u;
        const eased = 0.5 - 0.5 * Math.cos(Math.PI * p);
        const pct = AIM_MIN + (AIM_MAX - AIM_MIN) * eased;
        radarPctRef.current = pct;

        if (visible) {
          if (radarRef.current) {
            radarRef.current.style.transform = `translate3d(${((pct / 100) * width).toFixed(1)}px,0,0)`;
          }
          const inZone = pct > POST_L && pct < POST_R;
          if (inZone !== lastIn && radarHotRef.current) {
            radarHotRef.current.style.opacity = inZone ? "1" : "0";
            lastIn = inZone;
          }
        }
      }

      if (phaseRef.current === "charging") {
        const p = Math.min(100, ((now - chargeStartRef.current) / 1000) * POWER_RATE);
        powerRef.current = p;
        if (fillRef.current) fillRef.current.style.width = `${p.toFixed(1)}%`;
        if (ballScaleRef.current) {
          ballScaleRef.current.style.transform = `scale(${(1 + p / 450).toFixed(3)}) rotate(-8deg)`;
        }
      }
    };

    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [reduce]);

  const cancelCharge = () => {
    if (phaseRef.current !== "charging") return;
    powerRef.current = 0;
    if (fillRef.current) fillRef.current.style.width = "0%";
    if (ballScaleRef.current) ballScaleRef.current.style.transform = "scale(1) rotate(-8deg)";
    setPhaseBoth("ready");
  };

  const release = async () => {
    if (phaseRef.current !== "charging") return;

    const power = powerRef.current;
    const aim = radarPctRef.current;
    const scene = sceneRef.current;
    const ball = ballRef.current;

    powerRef.current = 0;
    if (fillRef.current) fillRef.current.style.width = "0%";
    if (ballScaleRef.current) ballScaleRef.current.style.transform = "scale(1) rotate(-8deg)";
    setPhaseBoth("kicking");

    if (!scene || !ball) {
      setPhaseBoth("ready");
      return;
    }

    const aimOk = aim > POST_L && aim < POST_R;
    const outcome: Result =
      power < MIN_POWER ? "short" : power > MAX_POWER ? "over" : !aimOk ? "wide" : "goal";
    const targetYPct =
      outcome === "goal" ? 26 : outcome === "short" ? 66 : outcome === "over" ? 3 : 20;

    if (reduce) {
      setResult(outcome);
      resetTimer.current = window.setTimeout(() => {
        if (!aliveRef.current) return;
        setResult(null);
        setPhaseBoth("ready");
      }, 1400);
      return;
    }

    const rect = scene.getBoundingClientRect();
    const br = ball.getBoundingClientRect();
    const dx = rect.left + (aim / 100) * rect.width - (br.left + br.width / 2);
    const dy = rect.top + (targetYPct / 100) * rect.height - (br.top + br.height / 2);

    try {
      await controls.start({
        x: dx,
        y: dy,
        rotate: 640,
        scale: 0.52,
        transition: { duration: 0.6, ease: [0.22, 0.9, 0.36, 1] },
      });
      if (!aliveRef.current) return;

      setResult(outcome);
      await controls.start(
        outcome === "goal"
          ? { y: dy - 54, opacity: 0, transition: { duration: 0.32, ease: "easeIn" } }
          : outcome === "short"
            ? { y: dy + 34, rotate: 780, opacity: 0, transition: { duration: 0.5, ease: "easeIn" } }
            : outcome === "over"
              ? { y: dy - 46, opacity: 0, transition: { duration: 0.36, ease: "easeIn" } }
              : {
                  y: dy + 28,
                  x: dx + (dx > 0 ? 26 : -26),
                  rotate: 840,
                  opacity: 0,
                  transition: { duration: 0.46, ease: "easeIn" },
                }
      );
      if (!aliveRef.current) return;

      await new Promise<void>((resolve) => {
        resetTimer.current = window.setTimeout(resolve, 800);
      });
      if (!aliveRef.current) return;

      controls.set({ x: 0, y: 0, rotate: 0, scale: 1, opacity: 1 });
      setResult(null);
      setPhaseBoth("ready");
    } catch {
      // Animation interrupted on unmount.
    }
  };

  const startCharge = () => {
    if (phaseRef.current !== "ready") return;
    powerRef.current = 0;
    chargeStartRef.current = performance.now();
    setPhaseBoth("charging");

    const up = () => {
      clearChargeListeners();
      void release();
    };
    const cancel = () => {
      clearChargeListeners();
      cancelCharge();
    };
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", cancel);
    chargeCleanupRef.current = () => {
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", cancel);
    };
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    startCharge();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    if (e.repeat) return;
    startCharge();
  };

  const onKeyUp = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    clearChargeListeners();
    void release();
  };

  const instruction =
    phase === "charging"
      ? "Release to kick"
      : phase === "kicking" && !result
        ? "Kicking…"
        : result === "goal"
          ? "Through the posts"
          : result === "short"
            ? "Short — hold longer"
            : result === "over"
              ? "Over — ease off"
              : result === "wide"
                ? "Wide — watch the radar"
                : "Hold to charge · release between the posts";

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
        aria-label="Hold to charge, release to kick the football through the rugby posts"
        data-cursor="hover"
        onPointerDown={onPointerDown}
        onKeyDown={onKeyDown}
        onKeyUp={onKeyUp}
        className="relative flex aspect-[7/5] cursor-pointer flex-col items-center overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-inset sm:aspect-[16/10] lg:aspect-[5/4.4]"
      >
        {/* rugby posts */}
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <span className="absolute left-[42%] top-[13%] h-[45%] w-[3px] -translate-x-1/2 bg-cream shadow-[2px_2px_0_rgba(0,0,0,0.28)] md:w-[4px]" />
          <span className="absolute left-[58%] top-[13%] h-[45%] w-[3px] -translate-x-1/2 bg-cream shadow-[2px_2px_0_rgba(0,0,0,0.28)] md:w-[4px]" />
          <span className="absolute left-[42%] top-[44%] h-[3px] w-[16%] bg-cream shadow-[2px_2px_0_rgba(0,0,0,0.28)] md:h-[4px]" />
        </div>

        {/* sweeping radar — the aim you have to time */}
        <div
          ref={radarRef}
          data-radar
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-0"
          aria-hidden="true"
        >
          <span className="absolute inset-y-[10%] left-0 w-px -translate-x-1/2 bg-[repeating-linear-gradient(to_bottom,rgba(245,238,220,0.5)_0_5px,transparent_5px_11px)]" />
          <span
            ref={radarHotRef}
            className="absolute inset-y-[10%] left-0 w-px -translate-x-1/2 bg-gold opacity-0 transition-opacity duration-200"
          />
          <span className="absolute left-0 top-[10%] h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rotate-45 border border-cream/70 bg-navy" />
          <span className="absolute bottom-[16%] left-0 h-2.5 w-2.5 -translate-x-1/2 translate-y-1/2 rotate-45 border border-cream/70 bg-navy" />
        </div>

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
            <div ref={ballScaleRef} className="origin-center" style={{ transform: "scale(1) rotate(-8deg)" }}>
              <FootballBall className="h-auto w-full" />
            </div>
          </motion.div>
        </div>

        {/* FIFA-style power meter */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-2.5 border-t border-cream/15 bg-ink/60"
          aria-hidden="true"
        >
          <div
            ref={fillRef}
            data-power-fill
            className="h-full w-0 bg-[linear-gradient(90deg,#f5eedc_0%,#d9a441_55%,#c5271c_100%)]"
          />
          <div className="absolute inset-0 flex">
            {Array.from({ length: 10 }).map((_, i) => (
              <span key={i} className="h-full flex-1 border-r border-ink/70 last:border-r-0" />
            ))}
          </div>
          <div className="absolute inset-y-0 left-[45%] w-[47%] border-x border-dashed border-cream/55 bg-cream/10" />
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
              {result === "goal" ? "Goal!" : result === "short" ? "Short!" : result === "over" ? "Over!" : "Wide!"}
            </motion.span>
          )}
        </AnimatePresence>

        <span className="sr-only" aria-live="polite">
          {result === "goal"
            ? "Goal"
            : result === "short"
              ? "Shot short"
              : result === "over"
                ? "Shot over the bar"
                : result === "wide"
                  ? "Shot wide"
                  : ""}
        </span>

        <span
          data-kick-hint
          className="pointer-events-none absolute bottom-4 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap font-mono text-[8px] font-bold uppercase tracking-[0.22em] text-cream/55 md:bottom-5"
        >
          {instruction}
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
    </div>
  );
}

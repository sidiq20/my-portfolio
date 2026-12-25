"use client";

import { motion, useReducedMotion } from "framer-motion";

type Accent = "red" | "gold" | "steel";

const ACCENTS: Record<Accent, { main: string; soft: string }> = {
  gold: { main: "#d9a441", soft: "rgba(217,164,65,0.22)" },
  red: { main: "#e05246", soft: "rgba(224,82,70,0.22)" },
  steel: { main: "#9fb6cc", soft: "rgba(159,182,204,0.22)" },
};

const CREAM = "#f5eedc";
const INK = "#081120";

function lines(x: number, y: number, widths: number[], color: string, reduce: boolean) {
  return widths.map((w, i) => (
    <motion.rect
      key={i}
      x={x}
      y={y + i * 16}
      width={w}
      height={7}
      fill={color}
      initial={{ opacity: reduce ? 0.4 : 0.15 }}
      animate={reduce ? undefined : { opacity: [0.15, 0.75, 0.15] }}
      transition={{ duration: 2.4, repeat: Infinity, delay: i * 0.22, ease: "easeInOut" }}
    />
  ));
}

function Tungsten({ main, soft, reduce }: SceneProps) {
  return (
    <>
      {/* orbiting study symbols */}
      <motion.g
        animate={reduce ? undefined : { rotate: 360 }}
        transition={{ duration: 26, repeat: Infinity, ease: "linear" }}
        style={{ originX: "200px", originY: "190px" }}
      >
        <circle cx="200" cy="70" r="7" fill={main} />
        <rect x="318" y="182" width="13" height="13" fill={CREAM} opacity="0.8" />
        <path d="M 82 200 l 8 14 h -16 z" fill={CREAM} opacity="0.8" />
      </motion.g>

      {/* open book */}
      <motion.g
        animate={reduce ? undefined : { y: [0, -8, 0] }}
        transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
      >
        <path d="M 70 270 L 200 300 L 330 270 L 330 160 L 200 190 L 70 160 Z" fill={soft} stroke={CREAM} strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M 200 190 L 200 300" stroke={CREAM} strokeWidth="2.5" />
        {lines(96, 185, [70, 56, 64], CREAM, reduce)}
        {lines(228, 185, [74, 58, 68], CREAM, reduce)}

        {/* flipping page */}
        <motion.path
          d="M 200 190 L 274 172 L 274 262 L 200 280 Z"
          fill={CREAM}
          style={{ originX: "200px", originY: "230px" }}
          animate={reduce ? undefined : { scaleX: [1, 0.05, 1], opacity: [0.85, 0.4, 0.85] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
        />
      </motion.g>
    </>
  );
}

function Trofida({ main, soft, reduce }: SceneProps) {
  return (
    <>
      {/* progress ring */}
      <circle cx="200" cy="185" r="96" fill="none" stroke={soft} strokeWidth="16" />
      <motion.circle
        cx="200"
        cy="185"
        r="96"
        fill="none"
        stroke={main}
        strokeWidth="16"
        strokeLinecap="round"
        transform="rotate(-90 200 185)"
        initial={{ pathLength: reduce ? 0.78 : 0 }}
        animate={reduce ? undefined : { pathLength: [0.08, 0.92, 0.92] }}
        transition={{ duration: 3.2, times: [0, 0.72, 1], repeat: Infinity, ease: "easeInOut", repeatDelay: 0.4 }}
      />
      {/* check mark */}
      <motion.path
        d="M 160 186 l 28 28 l 56 -62"
        fill="none"
        stroke={CREAM}
        strokeWidth="12"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: reduce ? 1 : 0 }}
        animate={reduce ? undefined : { pathLength: [0, 1, 1] }}
        transition={{ duration: 1.2, times: [0, 0.6, 1], repeat: Infinity, repeatDelay: 2.4, ease: "easeOut" }}
      />
      {/* weekly streak dots */}
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <motion.circle
          key={i}
          cx={110 + i * 30}
          cy="325"
          r="7"
          fill={i < 5 ? main : CREAM}
          initial={{ opacity: i < 5 ? 1 : 0.25, scale: 1 }}
          animate={reduce ? undefined : { opacity: [0.25, 1, 0.25], scale: [0.85, 1.15, 0.85] }}
          transition={{ duration: 2, repeat: Infinity, delay: i * 0.16, ease: "easeInOut" }}
        />
      ))}
    </>
  );
}

function SevenEdge({ main, soft, reduce }: SceneProps) {
  return (
    <>
      {/* browser frame */}
      <motion.g
        animate={reduce ? undefined : { y: [0, -6, 0] }}
        transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
      >
        <rect x="62" y="92" width="276" height="196" fill={soft} stroke={CREAM} strokeWidth="2.5" />
        <line x1="62" y1="126" x2="338" y2="126" stroke={CREAM} strokeWidth="2.5" />
        {[0, 1, 2].map((i) => (
          <circle key={i} cx={82 + i * 18} cy="109" r="4.5" fill={i === 0 ? main : CREAM} opacity={i === 0 ? 1 : 0.6} />
        ))}
        {/* hero block */}
        <rect x="84" y="150" width="104" height="72" fill={main} />
        {lines(206, 154, [104, 88, 96, 62], CREAM, reduce)}
        {/* cards row */}
        {[0, 1, 2].map((i) => (
          <motion.rect
            key={i}
            x={84 + i * 82}
            y="240"
            width="66"
            height="30"
            fill="none"
            stroke={CREAM}
            strokeWidth="2"
            initial={{ opacity: 0.35 }}
            animate={reduce ? undefined : { opacity: [0.35, 1, 0.35] }}
            transition={{ duration: 2.6, repeat: Infinity, delay: i * 0.3, ease: "easeInOut" }}
          />
        ))}
      </motion.g>
      {/* orbiting node */}
      <motion.circle
        cx="200"
        cy="190"
        r="160"
        fill="none"
        stroke={CREAM}
        strokeOpacity="0.16"
        strokeDasharray="3 8"
        animate={reduce ? undefined : { rotate: 360 }}
        transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
        style={{ originX: "200px", originY: "190px" }}
      />
    </>
  );
}

function StayEko({ main, soft, reduce }: SceneProps) {
  return (
    <>
      {/* pulsing location rings */}
      {[0, 1].map((i) => (
        <motion.circle
          key={i}
          cx="200"
          cy="118"
          r="18"
          fill="none"
          stroke={main}
          strokeWidth="2.5"
          initial={{ scale: 1, opacity: 0.7 }}
          animate={reduce ? undefined : { scale: [1, 2.6], opacity: [0.7, 0] }}
          transition={{ duration: 2.4, repeat: Infinity, delay: i * 1.2, ease: "easeOut" }}
          style={{ originX: "200px", originY: "118px" }}
        />
      ))}
      {/* map pin */}
      <motion.path
        d="M 200 76 c -17 0 -30 13 -30 30 c 0 22 30 46 30 46 s 30 -24 30 -46 c 0 -17 -13 -30 -30 -30 z"
        fill={main}
        animate={reduce ? undefined : { y: [0, -8, 0] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
      />
      <circle cx="200" cy="106" r="10" fill={INK} />

      {/* house */}
      <motion.g
        animate={reduce ? undefined : { y: [0, 4, 0] }}
        transition={{ duration: 3.8, repeat: Infinity, ease: "easeInOut" }}
      >
        <path d="M 118 226 L 200 158 L 282 226 L 282 316 L 118 316 Z" fill={soft} stroke={CREAM} strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M 100 236 L 200 152 L 300 236" fill="none" stroke={CREAM} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="184" y="268" width="32" height="48" fill={main} />
        {[0, 1].map((i) => (
          <motion.rect
            key={i}
            x={136 + i * 108}
            y="244"
            width="26"
            height="26"
            fill={CREAM}
            animate={reduce ? undefined : { opacity: [0.35, 1, 0.35] }}
            transition={{ duration: 2.8, repeat: Infinity, delay: i * 0.9, ease: "easeInOut" }}
          />
        ))}
      </motion.g>
    </>
  );
}

function ZikrOnSol({ main, soft, reduce }: SceneProps) {
  return (
    <>
      {/* tilted orbits with travelling dots */}
      {[
        { rotate: -24, rx: 150, ry: 62, dur: 5 },
        { rotate: 22, rx: 132, ry: 52, dur: 6.4 },
        { rotate: 70, rx: 112, ry: 44, dur: 7.8 },
      ].map((o, i) => (
        <g key={i} transform={`rotate(${o.rotate} 200 190)`}>
          <ellipse cx="200" cy="190" rx={o.rx} ry={o.ry} fill="none" stroke={CREAM} strokeOpacity="0.24" strokeWidth="1.6" strokeDasharray="4 6" />
          <motion.g
            animate={reduce ? undefined : { rotate: 360 }}
            transition={{ duration: o.dur, repeat: Infinity, ease: "linear" }}
            style={{ originX: "200px", originY: "190px" }}
          >
            <circle cx={200 + o.rx} cy="190" r={i === 0 ? 7 : 5} fill={i === 0 ? main : CREAM} />
          </motion.g>
        </g>
      ))}

      {/* centre diamond */}
      <motion.g
        animate={reduce ? undefined : { scale: [1, 1.08, 1] }}
        transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
        style={{ originX: "200px", originY: "190px" }}
      >
        <circle cx="200" cy="190" r="54" fill={soft} stroke={CREAM} strokeWidth="2" />
        {/* solana-style bars */}
        <path d="M 174 174 h 48 l -10 10 h -48 z" fill={main} />
        <path d="M 178 186 h 48 l -10 10 h -48 z" fill={CREAM} />
        <path d="M 174 198 h 48 l -10 10 h -48 z" fill={main} />
      </motion.g>

      {/* fast transaction ticks */}
      {[0, 1, 2].map((i) => (
        <motion.rect
          key={i}
          x={70 + i * 34}
          y="340"
          width="22"
          height="6"
          fill={i === 1 ? main : CREAM}
          animate={reduce ? undefined : { opacity: [0.15, 1, 0.15] }}
          transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.18, ease: "easeInOut" }}
        />
      ))}
    </>
  );
}

function WhisperExam({ main, soft, reduce }: SceneProps) {
  return (
    <>
      {/* radar rings */}
      {[0, 1, 2].map((i) => (
        <motion.circle
          key={i}
          cx="200"
          cy="180"
          r="70"
          fill="none"
          stroke={CREAM}
          strokeOpacity="0.2"
          strokeWidth="1.5"
          initial={{ scale: 0.5, opacity: 0.6 }}
          animate={reduce ? undefined : { scale: [0.5, 1.9], opacity: [0.55, 0] }}
          transition={{ duration: 3, repeat: Infinity, delay: i, ease: "easeOut" }}
          style={{ originX: "200px", originY: "180px" }}
        />
      ))}

      {/* scanning eye */}
      <path d="M 92 180 C 130 118 270 118 308 180 C 270 242 130 242 92 180 Z" fill={soft} stroke={CREAM} strokeWidth="2.5" strokeLinejoin="round" />
      <motion.circle
        cx="200"
        cy="180"
        r="34"
        fill={INK}
        stroke={main}
        strokeWidth="3"
        animate={reduce ? undefined : { x: [-10, 10, -10] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.circle
        cx="200"
        cy="180"
        r="13"
        fill={CREAM}
        animate={reduce ? undefined : { x: [-12, 8, -12] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* scanning bar */}
      <motion.rect
        x="100"
        y="104"
        width="4"
        height="152"
        fill={main}
        initial={{ x: 100 }}
        animate={reduce ? undefined : { x: [96, 296, 96] }}
        transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* lock */}
      <motion.g
        animate={reduce ? undefined : { y: [0, -5, 0] }}
        transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
      >
        <rect x="178" y="300" width="44" height="34" rx="4" fill={main} />
        <path d="M 188 300 v -10 a 12 12 0 0 1 24 0 v 10" fill="none" stroke={CREAM} strokeWidth="5" />
        <circle cx="200" cy="316" r="5" fill={INK} />
      </motion.g>
    </>
  );
}

function Wazzzbagsss({ main, soft, reduce }: SceneProps) {
  return (
    <>
      {/* sketchbook page */}
      <motion.rect
        x="60"
        y="70"
        width="280"
        height="260"
        rx="6"
        fill={soft}
        stroke={CREAM}
        strokeWidth="2.5"
        animate={reduce ? undefined : { rotate: [-1, 1, -1] }}
        transition={{ duration: 4.6, repeat: Infinity, ease: "easeInOut" }}
        style={{ originX: "200px", originY: "200px" }}
      />

      {/* hanger rail */}
      <line x1="90" y1="110" x2="310" y2="110" stroke={CREAM} strokeWidth="2.5" strokeLinecap="round" />

      {/* hanging garments */}
      {[0, 1, 2, 3].map((i) => {
        const x = 110 + i * 58;
        const hue = i % 2 === 0 ? main : CREAM;
        return (
          <motion.g
            key={i}
            animate={reduce ? undefined : { y: [0, -6, 0] }}
            transition={{ duration: 2.4 + i * 0.3, repeat: Infinity, ease: "easeInOut", delay: i * 0.2 }}
          >
            <path d={`M ${x} 110 l 12 18 h -24 z`} fill={CREAM} opacity="0.85" />
            <motion.path
              d={`M ${x - 16} 128 L ${x} 120 L ${x + 16} 128 L ${x + 14} 196 L ${x - 14} 196 Z`}
              fill={hue}
              stroke={CREAM}
              strokeWidth="2"
              initial={{ opacity: 0.7 }}
              animate={reduce ? undefined : { opacity: [0.55, 0.95, 0.55] }}
              transition={{ duration: 2.6, repeat: Infinity, delay: i * 0.25, ease: "easeInOut" }}
            />
          </motion.g>
        );
      })}

      {/* outfit sparkle */}
      <motion.circle
        cx="200"
        cy="285"
        r="6"
        fill={main}
        animate={reduce ? undefined : { scale: [1, 1.8, 1], opacity: [0.6, 1, 0.6] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
        style={{ originX: "200px", originY: "285px" }}
      />
    </>
  );
}

type SceneProps = { main: string; soft: string; reduce: boolean };

const SCENES: Record<string, (props: SceneProps) => React.ReactElement> = {
  tungsten: Tungsten,
  trofida: Trofida,
  sevenedge: SevenEdge,
  "stay-eko": StayEko,
  "zikr-on-sol": ZikrOnSol,
  "whisper-exam": WhisperExam,
  "wazzzbagsss": Wazzzbagsss,
};

/**
 * 2D animated exhibit artwork for the Selected Work viewer, one looping
 * illustration per project in the site palette.
 */
export function ProjectExhibit({ slug, accent, label }: { slug: string; accent: Accent; label: string }) {
  const reduce = useReducedMotion() ?? false;
  const palette = ACCENTS[accent] ?? ACCENTS.gold;
  const Scene = SCENES[slug] ?? Tungsten;

  return (
    <div className="absolute inset-0 z-10 grid place-items-center" role="img" aria-label={label}>
      <svg viewBox="0 0 400 400" className="h-[88%] w-[88%]" aria-hidden="true">
        <Scene main={palette.main} soft={palette.soft} reduce={reduce} />
      </svg>
    </div>
  );
}

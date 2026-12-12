import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useAnimationControls } from "framer-motion";
import { curiousQuestions } from "./data";

/**
 * Biscuit — a small plum cat with a question-mark tail.
 * Its eyes follow the pointer, it blinks, and clicking it makes it hop and
 * say something. Lines only use facts already on the site.
 */

const lines = [
  "meow. I mean — hi! I'm Biscuit.",
  ...curiousQuestions.map((q) => `a question Labiba keeps asking: ${q}`),
  "before Queen's, Labiba studied Software Engineering at IUT. I mostly napped.",
  "her team won the FOREWARN Disaster Hackathon in 2023. I supervised from a sunny window.",
  "she's based in Kingston, Ontario. it gets cold. I stay inside.",
  "am I an AI agent? I'd rather not say.",
  "psst — try typing “one more question” anywhere on this page.",
  "see the little phrase at the top left? click it five times for a surprise.",
  "my tail is a question mark. it's a lifestyle.",
  "she builds things in React and Python. I knock them off tables.",
];

const PUPIL_RANGE = 4;

export default function Mascot() {
  const svgRef = useRef<SVGSVGElement>(null);
  const [pupil, setPupil] = useState({ x: 0, y: 0 });
  const [blink, setBlink] = useState(false);
  const [lineIndex, setLineIndex] = useState(0);
  const [clicks, setClicks] = useState(0);
  const hop = useAnimationControls();

  // Eyes follow the pointer
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const svg = svgRef.current;
      if (!svg) return;
      const r = svg.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height * 0.45;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, dist / 220) * PUPIL_RANGE;
      setPupil({ x: (dx / dist) * k, y: (dy / dist) * k });
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  // Blink every few seconds
  useEffect(() => {
    let timer: number;
    const schedule = () => {
      timer = window.setTimeout(() => {
        setBlink(true);
        window.setTimeout(() => setBlink(false), 140);
        schedule();
      }, 2600 + Math.random() * 2600);
    };
    schedule();
    return () => window.clearTimeout(timer);
  }, []);

  const speak = () => {
    setClicks((c) => c + 1);
    setLineIndex((i) => {
      if (lines.length < 2) return i;
      let next = i;
      while (next === i) next = Math.floor(Math.random() * lines.length);
      return next;
    });
    hop.start({
      y: [0, -18, 0, -6, 0],
      rotate: [0, -4, 3, 0],
      transition: { duration: 0.6, ease: "easeOut" },
    });
  };

  const eyeScale = blink ? 0.1 : 1;

  return (
    <div className="relative mx-auto flex w-full max-w-sm flex-col items-center">
      {/* Speech bubble */}
      <div className="relative mb-2 min-h-[96px] w-full" aria-live="polite">
        <AnimatePresence mode="wait">
          <motion.div
            key={lineIndex}
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.25 }}
            className="relative rounded-2xl border border-line bg-paper px-5 py-4 text-center text-sm leading-6 text-ink shadow-[0_10px_30px_-18px_rgba(46,24,50,0.45)] sm:text-base"
          >
            {lines[lineIndex]}
            <span
              className="absolute -bottom-[7px] left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-b border-r border-line bg-paper"
              aria-hidden="true"
            />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* The cat */}
      <motion.button
        type="button"
        onClick={speak}
        animate={hop}
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        aria-label="Biscuit the cat. Click to hear something new."
        className="group relative rounded-full focus-visible:outline-offset-4"
      >
        <svg
          ref={svgRef}
          viewBox="0 0 224 200"
          className="h-52 w-56 overflow-visible sm:h-64 sm:w-72"
          aria-hidden="true"
        >
          {/* shadow */}
          <ellipse cx="104" cy="192" rx="60" ry="6" className="fill-plum/15" />

          {/* question-mark tail */}
          <motion.g
            style={{ originX: "152px", originY: "176px" }}
            animate={{ rotate: [0, 8, 0, -4, 0] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
          >
            <path
              d="M152 176 C 186 174, 200 150, 198 126 C 196 100, 168 94, 162 112 C 159 121, 165 128, 173 126"
              fill="none"
              strokeWidth="13"
              strokeLinecap="round"
              className="stroke-plum"
            />
            <circle cx="206" cy="182" r="7" className="fill-gold" />
          </motion.g>

          {/* body (breathing) */}
          <motion.g
            style={{ originX: "104px", originY: "190px" }}
            animate={{ scaleY: [1, 1.025, 1] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          >
            <ellipse cx="104" cy="152" rx="56" ry="40" className="fill-plum" />
            <ellipse cx="104" cy="160" rx="30" ry="24" className="fill-paper/25" />
            {/* paws */}
            <ellipse cx="82" cy="188" rx="13" ry="8" className="fill-plum" />
            <ellipse cx="126" cy="188" rx="13" ry="8" className="fill-plum" />
            <path d="M78 189 v-4 M86 189 v-4 M122 189 v-4 M130 189 v-4" strokeWidth="1.6" strokeLinecap="round" className="stroke-paper/50" />
          </motion.g>

          {/* head */}
          <g>
            {/* ears */}
            <motion.g
              animate={clicks ? { rotate: [0, -10, 0] } : {}}
              key={`ears-${clicks}`}
              style={{ originX: "104px", originY: "80px" }}
              transition={{ duration: 0.4 }}
            >
              <path d="M58 70 L 62 18 L 98 46 Z" strokeLinejoin="round" strokeWidth="6" className="fill-plum stroke-plum" />
              <path d="M150 70 L 146 18 L 110 46 Z" strokeLinejoin="round" strokeWidth="6" className="fill-plum stroke-plum" />
              <path d="M66 58 L 68 32 L 88 48 Z" className="fill-berry/50" />
              <path d="M142 58 L 140 32 L 120 48 Z" className="fill-berry/50" />
            </motion.g>

            <ellipse cx="104" cy="84" rx="54" ry="48" className="fill-plum" />

            {/* eyes */}
            <g>
              {[82, 126].map((x) => (
                <g key={x} transform={`translate(${x} 82)`}>
                  <motion.g animate={{ scaleY: eyeScale }} transition={{ duration: 0.08 }}>
                    <ellipse rx="12" ry="13" fill="#fffcf8" />
                    <circle cx={pupil.x} cy={pupil.y} r="7" fill="#201c22" />
                    <circle cx={pupil.x + 2.5} cy={pupil.y - 3} r="2.2" fill="#fffcf8" />
                  </motion.g>
                </g>
              ))}
            </g>

            {/* cheeks */}
            <ellipse cx="66" cy="104" rx="9" ry="6" className="fill-berry/45" />
            <ellipse cx="142" cy="104" rx="9" ry="6" className="fill-berry/45" />

            {/* nose + mouth */}
            <path d="M99 99 h10 l-5 6 z" className="fill-gold" />
            <path
              d="M104 105 q -5 7 -11 3 M104 105 q 5 7 11 3"
              fill="none"
              strokeWidth="2.4"
              strokeLinecap="round"
              className="stroke-plum-deep/70"
            />

            {/* whiskers */}
            <path
              d="M48 96 l-22 -4 M48 104 l-22 2 M160 96 l22 -4 M160 104 l22 2"
              strokeWidth="2"
              strokeLinecap="round"
              className="stroke-plum/60"
            />

            {/* collar + tag */}
            <path d="M68 126 q 36 16 72 0" fill="none" strokeWidth="7" strokeLinecap="round" className="stroke-gold" />
            <circle cx="104" cy="136" r="9" className="fill-gold" />
            <text x="104" y="140.5" textAnchor="middle" fontSize="12" fontWeight="700" className="fill-plum-deep" style={{ fontFamily: "var(--font-serif)" }}>
              ?
            </text>
          </g>
        </svg>
      </motion.button>

      <p className="mt-2 font-hand text-xl text-berry">
        {clicks === 0 ? "go on, poke the cat" : clicks < 8 ? "again?" : "okay… one more question"}
      </p>
    </div>
  );
}

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

/* =====================================================
   EASTER EGG
   Type "one more question" anywhere on the page
   (or click the navbar logo 5 times on a phone) and
   a burst of question marks appears.
===================================================== */

const SECRET = "one more question";
export const EASTER_EGG_EVENT = "one-more-question";

const colors = ["var(--color-plum)", "var(--color-berry)", "var(--color-gold)", "var(--color-teal)"];

type Particle = { id: number; x: number; y: number; rotate: number; size: number; color: string; delay: number };

function makeParticles(): Particle[] {
  return Array.from({ length: 36 }, (_, i) => {
    const angle = Math.random() * Math.PI * 2;
    const distance = 160 + Math.random() * 320;
    return {
      id: i,
      x: Math.cos(angle) * distance,
      y: Math.sin(angle) * distance - 80,
      rotate: (Math.random() - 0.5) * 120,
      size: 18 + Math.random() * 30,
      color: colors[i % colors.length],
      delay: Math.random() * 0.15,
    };
  });
}

export default function EasterEgg() {
  const [burst, setBurst] = useState<{ key: number; particles: Particle[] } | null>(null);

  useEffect(() => {
    let buffer = "";

    const fire = () => {
      setBurst({ key: Date.now(), particles: makeParticles() });
    };

    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (target.isContentEditable || ["INPUT", "TEXTAREA"].includes(target.tagName))) return;
      if (event.key.length !== 1) return;
      buffer = (buffer + event.key.toLowerCase()).slice(-SECRET.length);
      if (buffer === SECRET) {
        buffer = "";
        fire();
      }
    };

    window.addEventListener("keydown", onKey);
    window.addEventListener(EASTER_EGG_EVENT, fire);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(EASTER_EGG_EVENT, fire);
    };
  }, []);

  useEffect(() => {
    if (!burst) return;
    const timer = setTimeout(() => setBurst(null), 4200);
    return () => clearTimeout(timer);
  }, [burst]);

  return (
    <AnimatePresence>
      {burst && (
        <motion.div
          key={burst.key}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          className="pointer-events-none fixed inset-0 z-[70] flex items-center justify-center"
          aria-live="polite"
        >
          {burst.particles.map((p) => (
            <motion.span
              key={p.id}
              initial={{ x: 0, y: 0, opacity: 0, scale: 0.3, rotate: 0 }}
              animate={{ x: p.x, y: p.y, opacity: [0, 1, 1, 0], scale: 1, rotate: p.rotate }}
              transition={{ duration: 2.4, delay: p.delay, ease: "easeOut" }}
              className="absolute font-serif italic"
              style={{ fontSize: p.size, color: p.color }}
              aria-hidden="true"
            >
              ?
            </motion.span>
          ))}

          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.2, type: "spring", stiffness: 220 }}
            className="relative mx-6 max-w-sm rounded-2xl border border-line bg-paper px-6 py-5 text-center shadow-[0_30px_60px_-25px_rgba(46,24,50,0.6)]"
          >
            <p className="font-hand text-3xl leading-tight text-berry">you found it!</p>
            <p className="mt-1 text-sm text-ink">
              There's always <span className="font-semibold text-plum">one more question</span>.
              Thanks for being curious.
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

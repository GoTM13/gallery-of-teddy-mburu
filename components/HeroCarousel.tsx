"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Print } from "@/lib/prints";

// depth profile for the rolling track: scale + fade per step from centre
const DEPTH = [
  { scale: 1, opacity: 1 },
  { scale: 0.7, opacity: 0.25 },
  { scale: 0.56, opacity: 0.12 },
  { scale: 0.45, opacity: 0.05 },
];
const RINGS_DESKTOP = 3, RINGS_MOBILE = 2; // pieces visible each side of the centre

export default function HeroCarousel({ prints }: { prints: Print[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = prints.length;

  // up to 7 pieces visible on desktop (empty middle + 3 each side), 5 on mobile
  const [rings, setRings] = useState(RINGS_DESKTOP);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const apply = () => setRings(mq.matches ? RINGS_DESKTOP : RINGS_MOBILE);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    if (paused || n < 2) return;
    const t = setInterval(() => setI((v) => v + 1), 2000);
    return () => clearInterval(t);
  }, [paused, n]);

  if (!n) return null;
  const idx = ((i % n) + n) % n;
  const p = prints[idx];

  return (
    <div
      className="relative rounded-3xl overflow-hidden bg-sand border border-ink/10 shadow-sm"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="relative h-[360px] md:h-[480px] overflow-hidden">
        {/* rolling track — more pieces visible in the background, fading with depth.
            Every print appears in A3 dimensions (29.7 × 42 ratio). */}
        {prints.map((q, k) => {
          let d = ((k - i) % n + n) % n;
          if (d > n / 2) d -= n;
          const abs = Math.abs(d);
          const active = d === 0;
          if (abs > rings) return null;
          const depth = DEPTH[abs] ?? DEPTH[DEPTH.length - 1];
          return (
            <motion.button
              key={q.id}
              onClick={() => !active && setI(i + d)}
              initial={false}
              animate={{
                x: `${d * 80}%`,
                scale: depth.scale,
                opacity: depth.opacity,
              }}
              transition={{ duration: 0.7, ease: [0.32, 0.72, 0, 1] }}
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-[64%] md:h-[66%] cursor-pointer"
              style={{ aspectRatio: "1.414 / 1", zIndex: active ? 10 : 10 - abs }}
              aria-label={q.title}
              aria-pressed={active}
            >
              <img
                src={q.image}
                alt={q.title}
                className="w-full h-full"
                style={{ objectFit: "contain" }}
              />
            </motion.button>
          );
        })}

        {/* the print's name — overlaid on the piece currently being viewed */}
        <div className="absolute left-5 md:left-8 bottom-5 md:bottom-7 z-30 pointer-events-none">
          <AnimatePresence mode="wait">
            <motion.span
              key={p.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="inline-block text-2xl md:text-4xl font-semibold tracking-tight text-cream [text-shadow:0_2px_24px_rgba(0,0,0,0.65)]"
            >
              {p.title}
            </motion.span>
          </AnimatePresence>
        </div>

        {/* view current piece */}
        <Link
          href={`/print/${p.id}`}
          className="absolute right-6 bottom-6 px-5 py-2.5 rounded-full text-sm font-medium bg-clay text-white hover:bg-[#a34e30] transition-colors z-30"
        >
          View this piece →
        </Link>

        {/* arrows */}
        {n > 1 && (
          <>
            <button
              onClick={() => setI(i - 1)}
              aria-label="Previous piece"
              className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-cream/85 text-ink hover:bg-cream shadow flex items-center justify-center text-lg transition-colors z-30"
            >
              ‹
            </button>
            <button
              onClick={() => setI(i + 1)}
              aria-label="Next piece"
              className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-cream/85 text-ink hover:bg-cream shadow flex items-center justify-center text-lg transition-colors z-30"
            >
              ›
            </button>
          </>
        )}

        {/* position counter */}
        {n > 1 && (
          <span className="absolute top-4 right-5 text-[11px] text-ink/50 z-30">
            {idx + 1} of {n}
          </span>
        )}
      </div>
    </div>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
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

export default function HeroCarousel({ prints }: { prints: Print[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [mobile, setMobile] = useState(false);
  const touchX = useRef<number | null>(null);
  const n = prints.length;

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const apply = () => setMobile(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    if (paused || n < 2) return;
    const t = setInterval(() => setI((v) => v + 1), mobile ? 3500 : 2000);
    return () => clearInterval(t);
  }, [paused, n, mobile]);

  if (!n) return null;
  const idx = ((i % n) + n) % n;
  const p = prints[idx];
  const rings = mobile ? 0 : 3; // phones: one image only

  return (
    <div
      className="relative select-none"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => {
        touchX.current = e.touches[0].clientX;
        setPaused(true);
      }}
      onTouchEnd={(e) => {
        if (touchX.current !== null && n > 1) {
          const dx = e.changedTouches[0].clientX - touchX.current;
          if (Math.abs(dx) > 40) setI((v) => v + (dx < 0 ? 1 : -1));
        }
        touchX.current = null;
        setPaused(false);
      }}
    >
      {/* rolling stage — sized by WIDTH (A3 ratio), so images resize with the
          screen and never crop. Cards centre with inset-0/m-auto so the
          animation transform can never dislodge the centring. */}
      <div
        className="relative w-full overflow-hidden"
        style={{ aspectRatio: "1.414 / 1", maxHeight: "min(64vh, 560px)", margin: "0 auto" }}
      >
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
              className="absolute inset-0 m-auto cursor-pointer"
              style={{
                width: mobile ? "88%" : "64%",
                aspectRatio: "1.414 / 1",
                zIndex: active ? 10 : 10 - abs,
              }}
              aria-label={q.title}
              aria-pressed={active}
            >
              <img
                src={q.image}
                alt={q.title}
                draggable={false}
                className="w-full h-full rounded-xl"
                style={{ objectFit: "contain" }}
              />
            </motion.button>
          );
        })}

        {/* arrows — desktop only (mobile uses swipe) */}
        {n > 1 && (
          <>
            <button
              onClick={() => setI(i - 1)}
              aria-label="Previous piece"
              className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-cream/85 text-ink hover:bg-cream shadow items-center justify-center text-lg transition-colors hidden md:flex"
            >
              ‹
            </button>
            <button
              onClick={() => setI(i + 1)}
              aria-label="Next piece"
              className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-cream/85 text-ink hover:bg-cream shadow items-center justify-center text-lg transition-colors hidden md:flex"
            >
              ›
            </button>
          </>
        )}

        {/* position counter */}
        {n > 1 && (
          <span className="absolute top-3 right-4 text-[11px] text-ink/50 z-20">
            {idx + 1} of {n}
          </span>
        )}
      </div>

      {/* the print's name — overlaid on the current piece */}
      <div className="absolute left-5 md:left-8 bottom-5 md:bottom-7 z-30 pointer-events-none">
        <AnimatePresence mode="wait">
          <motion.span
            key={p.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="inline-block text-xl md:text-3xl font-semibold tracking-tight text-ink/90 [text-shadow:0_1px_16px_rgba(247,241,227,0.55)]"
          >
            {p.title}
          </motion.span>
        </AnimatePresence>
      </div>

      {/* view current piece */}
      <Link
        href={`/print/${p.id}`}
        className="absolute right-5 md:right-8 bottom-4 md:bottom-5 px-4 py-2 md:px-5 md:py-2.5 rounded-full text-xs md:text-sm font-medium bg-clay text-white hover:bg-[#a34e30] transition-colors z-30"
      >
        View this piece →
      </Link>
    </div>
  );
}

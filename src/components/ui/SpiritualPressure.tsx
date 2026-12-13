"use client";

import React, { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

// Tall, razor-sharp tapered vertical Reiatsu lances shooting straight upward (00:11-00:13)
const REIATSU_LANCES = [
  { left: "4%", w: 4, h: 240, dur: "1.9s", delay: "0.0s", opacity: 0.78, bright: true },
  { left: "9%", w: 2, h: 165, dur: "2.5s", delay: "0.9s", opacity: 0.55, bright: false },
  { left: "16%", w: 5, h: 310, dur: "2.1s", delay: "0.4s", opacity: 0.82, bright: true },
  { left: "23%", w: 2.5, h: 190, dur: "2.8s", delay: "1.5s", opacity: 0.45, bright: false },
  { left: "31%", w: 3, h: 220, dur: "2.4s", delay: "0.7s", opacity: 0.38, bright: false },
  { left: "41%", w: 2, h: 150, dur: "2.9s", delay: "1.9s", opacity: 0.32, bright: false },
  { left: "53%", w: 2.5, h: 180, dur: "2.6s", delay: "1.1s", opacity: 0.34, bright: false },
  { left: "64%", w: 3, h: 210, dur: "2.3s", delay: "0.3s", opacity: 0.42, bright: false },
  { left: "73%", w: 4.5, h: 280, dur: "2.0s", delay: "1.2s", opacity: 0.72, bright: true },
  { left: "81%", w: 2.5, h: 175, dur: "2.7s", delay: "0.6s", opacity: 0.52, bright: false },
  { left: "87%", w: 5, h: 320, dur: "1.85s", delay: "1.6s", opacity: 0.85, bright: true },
  { left: "93%", w: 3, h: 210, dur: "2.2s", delay: "0.2s", opacity: 0.68, bright: true },
  { left: "97%", w: 2, h: 155, dur: "2.6s", delay: "1.0s", opacity: 0.48, bright: false },
] as const;

// Pinpoint glowing violet-white & faint pale-gold Reiatsu sparks rising upward (00:11-00:13)
const REIATSU_SPARKS = [
  { left: "7%", bottom: "6%", size: 3, dur: "2.8s", delay: "0.2s", dx: "8px", gold: false },
  { left: "13%", bottom: "14%", size: 2.5, dur: "3.4s", delay: "1.1s", dx: "-6px", gold: true },
  { left: "19%", bottom: "4%", size: 3.5, dur: "2.6s", delay: "0.5s", dx: "10px", gold: false },
  { left: "27%", bottom: "10%", size: 2, dur: "3.9s", delay: "1.8s", dx: "-8px", gold: false },
  { left: "36%", bottom: "8%", size: 2.5, dur: "3.5s", delay: "0.9s", dx: "6px", gold: true },
  { left: "46%", bottom: "5%", size: 2, dur: "4.1s", delay: "2.2s", dx: "-5px", gold: false },
  { left: "57%", bottom: "12%", size: 2.5, dur: "3.6s", delay: "1.4s", dx: "7px", gold: false },
  { left: "68%", bottom: "7%", size: 3, dur: "2.9s", delay: "0.4s", dx: "-9px", gold: true },
  { left: "76%", bottom: "15%", size: 2.5, dur: "3.2s", delay: "1.7s", dx: "8px", gold: false },
  { left: "84%", bottom: "5%", size: 3.5, dur: "2.5s", delay: "0.8s", dx: "-7px", gold: false },
  { left: "90%", bottom: "11%", size: 3, dur: "2.7s", delay: "1.5s", dx: "5px", gold: true },
  { left: "95%", bottom: "8%", size: 2.5, dur: "3.1s", delay: "0.1s", dx: "-6px", gold: false },
] as const;

// Rising Aizen Violet Reiatsu flame curtains concentrated along the left/right flanks
const FLAME_COLUMNS = [
  { left: "-2%", width: "16%", height: "54vh", dur: "3.4s", delay: "0s", opacity: 0.2 },
  { left: "9%", width: "14%", height: "38vh", dur: "4.1s", delay: "0.6s", opacity: 0.14 },
  { left: "20%", width: "13%", height: "24vh", dur: "4.6s", delay: "1.2s", opacity: 0.08 },
  { left: "66%", width: "14%", height: "26vh", dur: "4.4s", delay: "0.9s", opacity: 0.09 },
  { left: "77%", width: "14%", height: "42vh", dur: "3.8s", delay: "0.3s", opacity: 0.15 },
  { left: "87%", width: "16%", height: "56vh", dur: "3.3s", delay: "0.8s", opacity: 0.21 },
] as const;

const REIATSU_DURATION_MS = 3000;
const FADE_OUT_MS = 700;

interface SpiritualPressureProps {
  active: boolean;
}

/**
 * Aizen Spiritual Pressure (Reiatsu 00:11-00:13) — 3-Second Post-Intro Surge:
 * - Triggered when the 00:07-00:11 name reveal finishes (`active={true}`)
 * - Fires a split-second Bleach negative-ink Impact Frame (00:12)
 * - Runs rising tapered vertical Reiatsu lances, sparks, flank flames, and
 *   stepped corner silhouettes for 3 seconds, then fades out cleanly
 */
export default function SpiritualPressure({ active }: SpiritualPressureProps) {
  const prefersReducedMotion = useReducedMotion();
  const [stage, setStage] = useState<"idle" | "playing" | "fading" | "done">(
    "idle"
  );

  useEffect(() => {
    if (!active || prefersReducedMotion) return;

    setStage("playing");

    let doneTimer: number | null = null;
    const fadeTimer = window.setTimeout(() => {
      setStage("fading");
      doneTimer = window.setTimeout(() => {
        setStage("done");
      }, FADE_OUT_MS);
    }, REIATSU_DURATION_MS);

    return () => {
      window.clearTimeout(fadeTimer);
      if (doneTimer !== null) window.clearTimeout(doneTimer);
    };
  }, [active, prefersReducedMotion]);

  if (prefersReducedMotion || stage === "idle" || stage === "done") {
    return null;
  }

  const isFading = stage === "fading";

  return (
    <>
      {/* 1. Split-Second Bleach Negative-Ink Impact Frame (fires immediately on reveal) */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 1, 1, 0] }}
        transition={{
          duration: 0.22,
          times: [0, 0.18, 0.55, 1],
          ease: "linear",
        }}
        style={{
          backdropFilter: "invert(1) contrast(1.45) grayscale(0.85)",
          WebkitBackdropFilter: "invert(1) contrast(1.45) grayscale(0.85)",
        }}
        className="pointer-events-none fixed inset-0 z-[9996]"
      />

      {/* 2. 3-Second Rising Spiritual Pressure Field */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={{ opacity: isFading ? 0 : 1 }}
        transition={{
          duration: isFading ? FADE_OUT_MS / 1000 : 0.24,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        {/* Ground-level Aizen Violet Reiatsu glow */}
        <div
          className="absolute inset-x-0 bottom-0 h-[38vh]"
          style={{
            background:
              "linear-gradient(0deg, rgba(91, 33, 182, 0.15) 0%, rgba(124, 58, 237, 0.06) 46%, rgba(91, 33, 182, 0) 100%)",
          }}
        />

        {/* Rising Violet Flame Plumes along the Flanks */}
        {FLAME_COLUMNS.map((col, idx) => (
          <div
            key={`flame-${idx}`}
            className="reiatsu-flame absolute bottom-0 will-change-transform"
            style={
              {
                left: col.left,
                width: col.width,
                height: col.height,
                background: `linear-gradient(0deg, rgba(91, 33, 182, ${col.opacity}) 0%, rgba(147, 51, 234, ${col.opacity * 0.65}) 45%, rgba(168, 85, 247, 0) 100%)`,
                filter: "blur(20px)",
                "--flame-dur": col.dur,
                "--flame-delay": col.delay,
              } as React.CSSProperties
            }
          />
        ))}

        {/* Razor-Sharp Tapered Vertical Reiatsu Lances Shooting Upward */}
        {REIATSU_LANCES.map((lance, idx) => (
          <span
            key={`lance-${idx}`}
            className="reiatsu-lance absolute top-0 will-change-transform"
            style={
              {
                left: lance.left,
                width: lance.w,
                height: lance.h,
                clipPath: "polygon(50% 0%, 100% 42%, 50% 100%, 0% 42%)",
                background: lance.bright
                  ? "linear-gradient(180deg, rgba(255,255,255,0) 0%, #FFFFFF 28%, #C084FC 62%, #5B21B6 88%, rgba(91,33,182,0) 100%)"
                  : "linear-gradient(180deg, rgba(168,85,247,0) 0%, #A855F7 35%, #5B21B6 78%, rgba(91,33,182,0) 100%)",
                boxShadow: lance.bright
                  ? "0 0 14px rgba(168, 85, 247, 0.85), 0 0 6px rgba(255, 255, 255, 0.75)"
                  : "0 0 8px rgba(91, 33, 182, 0.55)",
                "--lance-dur": lance.dur,
                "--lance-delay": lance.delay,
                "--lance-opacity": lance.opacity,
              } as React.CSSProperties
            }
          />
        ))}

        {/* Pinpoint Rising Violet & Pale-Gold Reiatsu Sparks */}
        {REIATSU_SPARKS.map((spark, idx) => (
          <span
            key={`spark-${idx}`}
            className="reiatsu-spark absolute rounded-full will-change-transform"
            style={
              {
                left: spark.left,
                bottom: spark.bottom,
                width: spark.size,
                height: spark.size,
                backgroundColor: spark.gold ? "#FDE68A" : "#C4B5FD",
                boxShadow: spark.gold
                  ? "0 0 8px rgba(251, 191, 36, 0.8), 0 0 3px #FFFFFF"
                  : "0 0 8px rgba(139, 92, 246, 0.9), 0 0 3px #FFFFFF",
                "--spark-dur": spark.dur,
                "--spark-delay": spark.delay,
                "--spark-dx": spark.dx,
              } as React.CSSProperties
            }
          />
        ))}

        {/* Subtle Stepped Corner Silhouette Accents with Vertical Needles */}
        <svg
          viewBox="0 0 1440 900"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full opacity-[0.14]"
        >
          <path
            d="M 0 900 L 0 740 L 58 740 L 58 790 L 122 790 L 122 835 L 185 835 L 185 868 L 245 868 L 245 900 Z"
            fill="#0A0A0A"
          />
          <line x1="28" y1="670" x2="28" y2="740" stroke="#5B21B6" strokeWidth="1.2" />
          <line x1="90" y1="735" x2="90" y2="790" stroke="#5B21B6" strokeWidth="1" />
          <path
            d="M 1440 900 L 1440 725 L 1382 725 L 1382 778 L 1316 778 L 1316 828 L 1254 828 L 1254 865 L 1192 865 L 1192 900 Z"
            fill="#0A0A0A"
          />
          <line x1="1410" y1="650" x2="1410" y2="725" stroke="#5B21B6" strokeWidth="1.2" />
          <line x1="1348" y1="720" x2="1348" y2="778" stroke="#5B21B6" strokeWidth="1" />
        </svg>
      </motion.div>
    </>
  );
}

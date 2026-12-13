"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTransitionContext } from "../../context/TransitionContext";

/**
 * Refined Kyōka Suigetsu Shatter — GPU-composited architectural glass fracture.
 * Zero html2canvas lag: an obsidian veil fractures along crisp hairline seams
 * from an asymmetric focal point, then breaks apart with restrained, weighted
 * motion to unveil the incoming page.
 */

interface ShardConfig {
  clipPath: string;
  x: number;
  y: number;
  rotate: number;
  delay: number;
  shade: string;
}

const SHARDS: ShardConfig[] = [
  {
    clipPath: "polygon(0% 0%, 34% 0%, 56% 44%, 0% 24%)",
    x: -38,
    y: 52,
    rotate: -4.5,
    delay: 0.0,
    shade: "#0A0A0A",
  },
  {
    clipPath: "polygon(34% 0%, 78% 0%, 56% 44%)",
    x: -6,
    y: 38,
    rotate: 3.2,
    delay: 0.02,
    shade: "#111113",
  },
  {
    clipPath: "polygon(78% 0%, 100% 0%, 100% 32%, 56% 44%)",
    x: 42,
    y: 48,
    rotate: 5.0,
    delay: 0.01,
    shade: "#0C0C0E",
  },
  {
    clipPath: "polygon(100% 32%, 100% 76%, 56% 44%)",
    x: 54,
    y: 84,
    rotate: 3.8,
    delay: 0.03,
    shade: "#131316",
  },
  {
    clipPath: "polygon(100% 76%, 100% 100%, 64% 100%, 56% 44%)",
    x: 32,
    y: 120,
    rotate: 5.5,
    delay: 0.02,
    shade: "#0A0A0A",
  },
  {
    clipPath: "polygon(64% 100%, 18% 100%, 56% 44%)",
    x: -14,
    y: 136,
    rotate: -3.2,
    delay: 0.04,
    shade: "#101012",
  },
  {
    clipPath: "polygon(18% 100%, 0% 100%, 0% 66%, 56% 44%)",
    x: -44,
    y: 114,
    rotate: -5.5,
    delay: 0.01,
    shade: "#0D0D10",
  },
  {
    clipPath: "polygon(0% 66%, 0% 24%, 56% 44%)",
    x: -52,
    y: 78,
    rotate: -4.2,
    delay: 0.03,
    shade: "#121215",
  },
];

const FRACTURE_LINES = [
  { x2: "0%", y2: "24%" },
  { x2: "34%", y2: "0%" },
  { x2: "78%", y2: "0%" },
  { x2: "100%", y2: "32%" },
  { x2: "100%", y2: "76%" },
  { x2: "64%", y2: "100%" },
  { x2: "18%", y2: "100%" },
  { x2: "0%", y2: "66%" },
];

export default function KyokaTransition() {
  const { phase } = useTransitionContext();

  return (
    <AnimatePresence>
      {phase !== "idle" && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden"
        >
          {/* Geometric obsidian shards — seamless veil during fracture, then separate cleanly */}
          {SHARDS.map((shard, index) => (
            <motion.div
              key={`kyoka-shard-${index}`}
              initial={{ opacity: 0, x: 0, y: 0, rotate: 0, scale: 1 }}
              animate={
                phase === "fracturing"
                  ? { opacity: 1, x: 0, y: 0, rotate: 0, scale: 1 }
                  : {
                      opacity: 0,
                      x: shard.x,
                      y: shard.y,
                      rotate: shard.rotate,
                      scale: 0.96,
                    }
              }
              transition={
                phase === "fracturing"
                  ? { duration: 0.16, ease: [0.22, 1, 0.36, 1] }
                  : {
                      duration: 0.44,
                      delay: shard.delay,
                      ease: [0.22, 1, 0.36, 1],
                    }
              }
              className="absolute inset-0 will-change-transform"
              style={{
                clipPath: shard.clipPath,
                backgroundColor: shard.shade,
              }}
            />
          ))}

          {/* Razor-thin fracture seams — draw instantaneously from focal point, fade as shards part */}
          <motion.svg
            className="absolute inset-0 h-full w-full"
            preserveAspectRatio="none"
            initial={{ opacity: 1 }}
            animate={{ opacity: phase === "fracturing" ? 1 : 0 }}
            transition={{
              duration: phase === "fracturing" ? 0.12 : 0.18,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            {/* Subtle Aizen Violet seam edge */}
            <g stroke="#5B21B6" strokeWidth="2" strokeOpacity="0.65">
              {FRACTURE_LINES.map((line, i) => (
                <motion.line
                  key={`violet-${i}`}
                  x1="56%"
                  y1="44%"
                  x2={line.x2}
                  y2={line.y2}
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{
                    duration: 0.2,
                    delay: 0.05 + i * 0.008,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                />
              ))}
            </g>

            {/* Crisp white hairline specular crack */}
            <g stroke="#FAFAFA" strokeWidth="0.9" strokeOpacity="0.9">
              {FRACTURE_LINES.map((line, i) => (
                <motion.line
                  key={`white-${i}`}
                  x1="56%"
                  y1="44%"
                  x2={line.x2}
                  y2={line.y2}
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{
                    duration: 0.19,
                    delay: 0.05 + i * 0.008,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                />
              ))}
            </g>
          </motion.svg>
        </div>
      )}
    </AnimatePresence>
  );
}

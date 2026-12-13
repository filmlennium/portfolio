"use client";

import React from "react";
import { useTransitionContext } from "../../context/TransitionContext";

/**
 * Zanpakutō Sword-Slash Transition — TYBW Editorial.
 *
 * Triggered on the first navbar navigation after landing on `/` for the first time:
 * - Phase 1 (`fracturing`): Obsidian target veil snaps in as a razor-sharp diagonal
 *   katana slash rips from top-right (100%, 15%) to bottom-left (0%, 85%), bisecting
 *   the centered geometric target reticle and editorial hairlines dead through (50%, 50%).
 * - Phase 2 (`shattering` — upon landing on the target route): After a brief iaijutsu
 *   stillness beat, the target cleanly slips along the diagonal cut seam (anime zantetsu
 *   shear) and splits in two, parting cleanly to reveal the newly landed page underneath.
 *
 * 100% GPU-composited CSS @keyframes (transform, opacity, stroke-dashoffset), zero
 * offscreen blur filters, zero layout shift.
 */

const VB_W = 1600;
const VB_H = 900;

// Exact diagonal cut line passing dead-center through (800, 450):
// Top-right (1600, 135) -> Bottom-left (0, 765)
const CUT_PATH = "M 1640 119.25 L -40 780.75";

interface SparkData {
  id: string;
  w: number;
  h: number;
  points: string;
  style: React.CSSProperties;
}

const SLASH_SPARKS: readonly SparkData[] = [
  { id: "sp-0", x: 84, y: 26, w: 58, h: 9, dx: 240, dy: -155, rz: -26, del: 0.0 },
  { id: "sp-1", x: 74, y: 33, w: 46, h: 8, dx: -210, dy: -170, rz: -14, del: 0.012 },
  { id: "sp-2", x: 65, y: 40, w: 66, h: 10, dx: 270, dy: 145, rz: -34, del: 0.008 },
  { id: "sp-3", x: 56, y: 46, w: 72, h: 11, dx: -260, dy: 160, rz: -18, del: 0.004 },
  { id: "sp-4", x: 50, y: 50, w: 82, h: 12, dx: 310, dy: -120, rz: -22, del: 0.0 },
  { id: "sp-5", x: 48, y: 51, w: 76, h: 11, dx: -305, dy: 125, rz: -24, del: 0.006 },
  { id: "sp-6", x: 41, y: 56, w: 60, h: 9, dx: 215, dy: 185, rz: -31, del: 0.014 },
  { id: "sp-7", x: 32, y: 63, w: 52, h: 8, dx: -245, dy: -135, rz: -16, del: 0.01 },
  { id: "sp-8", x: 22, y: 70, w: 64, h: 9, dx: 230, dy: 165, rz: -28, del: 0.016 },
  { id: "sp-9", x: 14, y: 75, w: 48, h: 8, dx: -200, dy: 150, rz: -20, del: 0.018 },
].map((s) => ({
  id: s.id,
  w: s.w,
  h: s.h,
  points: `0,${s.h / 2} ${s.w * 0.62},0 ${s.w},${s.h / 2} ${s.w * 0.38},${s.h}`,
  style: {
    left: `${s.x}%`,
    top: `${s.y}%`,
    width: s.w,
    height: s.h,
    "--dx": `${s.dx}px`,
    "--dy": `${s.dy}px`,
    "--rz": `${s.rz}deg`,
    "--del": `${s.del}s`,
  } as React.CSSProperties,
}));

/**
 * Shared target canvas rendered identically inside both clipped halves.
 * Because the diagonal cut passes straight through (800, 450), the central
 * reticle, architectural hairlines, and `斬` mark visibly sever cleanly in two
 * as the halves slip and separate upon landing.
 */
const SeverableTargetSurface = React.memo(function SeverableTargetSurface() {
  return (
    <div
      className="absolute inset-0"
      style={{
        background:
          "radial-gradient(circle at 50% 50%, #16092B 0%, #090512 52%, #030206 100%)",
      }}
    >
      {/* Editorial framing geometry + centered target seal bisected by the cut */}
      <svg
        viewBox={`0 0 ${VB_W} ${VB_H}`}
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
      >
        {/* Subtle Kubo architectural hairlines */}
        <g stroke="#EDE9FE" strokeOpacity="0.16" strokeWidth="1" vectorEffect="non-scaling-stroke">
          <line x1="800" y1="0" x2="800" y2="900" />
          <line x1="0" y1="450" x2="1600" y2="450" />
          <line x1="120" y1="90" x2="120" y2="810" strokeOpacity="0.1" />
          <line x1="1480" y1="90" x2="1480" y2="810" strokeOpacity="0.1" />
        </g>

        {/* Glowing severed edge baked into each half along the exact cut seam */}
        <path
          d={CUT_PATH}
          fill="none"
          stroke="#7C3AED"
          strokeOpacity="0.58"
          strokeWidth="16"
          vectorEffect="non-scaling-stroke"
          className="slash-edge-glow"
        />
        <path
          d={CUT_PATH}
          fill="none"
          stroke="#E9D5FF"
          strokeOpacity="0.92"
          strokeWidth="4.5"
          vectorEffect="non-scaling-stroke"
          className="slash-edge-glow"
        />
        <path
          d={CUT_PATH}
          fill="none"
          stroke="#FFFFFF"
          strokeOpacity="1"
          strokeWidth="1.6"
          vectorEffect="non-scaling-stroke"
          className="slash-edge-glow"
        />
      </svg>

      {/* Aspect-preserved central geometric reticle & 斬 emblem — cleanly cut in two */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div className="relative flex h-44 w-44 items-center justify-center sm:h-56 sm:w-56">
          <svg
            viewBox="0 0 220 220"
            className="h-full w-full overflow-visible"
            aria-hidden="true"
          >
            {/* Outer rotated diamond */}
            <polygon
              points="110,12 208,110 110,208 12,110"
              fill="none"
              stroke="#C4B5FD"
              strokeOpacity="0.48"
              strokeWidth="1.25"
            />
            {/* Inner square frame */}
            <rect
              x="44"
              y="44"
              width="132"
              height="132"
              fill="none"
              stroke="#7C3AED"
              strokeOpacity="0.55"
              strokeWidth="1"
            />
            {/* Corner ticks */}
            <g stroke="#EDE9FE" strokeOpacity="0.72" strokeWidth="1.5">
              <line x1="110" y1="0" x2="110" y2="20" />
              <line x1="110" y1="200" x2="110" y2="220" />
              <line x1="0" y1="110" x2="20" y2="110" />
              <line x1="200" y1="110" x2="220" y2="110" />
            </g>
          </svg>
          <span
            className="font-jp absolute text-4xl font-medium tracking-widest text-[#FAFAFA]/90 select-none sm:text-5xl"
            style={{
              textShadow:
                "0 0 18px rgba(168, 85, 247, 0.72), 0 0 6px rgba(255, 255, 255, 0.45)",
            }}
          >
            斬
          </span>
        </div>
      </div>
    </div>
  );
});

export default function SwordSlashTransition() {
  const { phase, effect } = useTransitionContext();

  if (phase === "idle" || effect !== "slash") return null;

  const isSevering = phase === "shattering";

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-[9999] overflow-hidden ${
        isSevering ? "slash-severing" : ""
      }`}
    >
      {/* Upper-left severed half */}
      <div
        className="slash-half slash-half-top absolute inset-0"
        style={{
          clipPath: "polygon(0% 0%, 100% 0%, 100% 15%, 0% 85%)",
        }}
      >
        <SeverableTargetSurface />
      </div>

      {/* Lower-right severed half */}
      <div
        className="slash-half slash-half-bottom absolute inset-0"
        style={{
          clipPath: "polygon(100% 15%, 100% 100%, 0% 100%, 0% 85%)",
        }}
      >
        <SeverableTargetSurface />
      </div>

      {/* High-speed Zanpakutō blade arc sweeping from top-right to bottom-left */}
      <svg
        viewBox={`0 0 ${VB_W} ${VB_H}`}
        preserveAspectRatio="none"
        className="slash-blade-layer absolute inset-0 h-full w-full"
      >
        <defs>
          <linearGradient id="slash-blade-grad" x1="100%" y1="15%" x2="0%" y2="85%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="35%" stopColor="#E9D5FF" />
            <stop offset="72%" stopColor="#A855F7" />
            <stop offset="100%" stopColor="#5B21B6" />
          </linearGradient>
        </defs>

        {/* Tier 1: Deep Aizen Violet bloom */}
        <path
          d={CUT_PATH}
          fill="none"
          stroke="#5B21B6"
          strokeOpacity="0.42"
          strokeWidth="54"
          strokeLinecap="butt"
          pathLength={1}
          vectorEffect="non-scaling-stroke"
          className="slash-stroke"
        />
        {/* Tier 2: Electric violet halo */}
        <path
          d={CUT_PATH}
          fill="none"
          stroke="#9333EA"
          strokeOpacity="0.82"
          strokeWidth="22"
          strokeLinecap="butt"
          pathLength={1}
          vectorEffect="non-scaling-stroke"
          className="slash-stroke"
        />
        {/* Tier 3: Luminous lavender blade body */}
        <path
          d={CUT_PATH}
          fill="none"
          stroke="url(#slash-blade-grad)"
          strokeOpacity="0.96"
          strokeWidth="8.5"
          strokeLinecap="butt"
          pathLength={1}
          vectorEffect="non-scaling-stroke"
          className="slash-stroke"
        />
        {/* Tier 4: Blinding pure-white razor core */}
        <path
          d={CUT_PATH}
          fill="none"
          stroke="#FFFFFF"
          strokeOpacity="1"
          strokeWidth="3"
          strokeLinecap="butt"
          pathLength={1}
          vectorEffect="non-scaling-stroke"
          className="slash-stroke"
        />
      </svg>

      {/* Sever impact flash upon landing */}
      <div
        className="slash-impact-flash absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 50%, rgba(255,255,255,0.92) 0%, rgba(233,213,255,0.62) 24%, rgba(124,58,237,0.28) 54%, rgba(7,4,13,0) 82%)",
        }}
      />

      {/* Razor blade sparks scattering from the cut seam */}
      {SLASH_SPARKS.map((sp) => (
        <svg
          key={sp.id}
          viewBox={`0 0 ${sp.w} ${sp.h}`}
          className="slash-spark absolute overflow-visible"
          style={sp.style}
        >
          <polygon
            points={sp.points}
            fill="none"
            stroke="#9333EA"
            strokeOpacity="0.7"
            strokeWidth="3.5"
          />
          <polygon
            points={sp.points}
            fill="#F5F3FF"
            stroke="#FFFFFF"
            strokeWidth="1"
          />
        </svg>
      ))}
    </div>
  );
}

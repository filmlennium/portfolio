"use client";

import React, { useCallback, useEffect, useState } from "react";

// Unified fine-stepped jagged pixel-ink silhouette along the bottom (1440x900),
// traced from the 0:06 frame: towering jagged left mass, low open center-left trough,
// sharp mid-right flame cluster, and towering far-right mass — zero uniform bars.
const BOTTOM_SILHOUETTE_PATH = [
  "M -20 2000",
  "L -20 430",
  "L 18 430 L 18 408 L 36 408 L 36 426 L 62 426 L 62 396 L 84 396 L 84 418",
  "L 116 418 L 116 382 L 138 382 L 138 404 L 166 404 L 166 374 L 194 374 L 194 412",
  "L 228 412 L 228 390 L 254 390 L 254 436 L 274 436 L 274 525",
  "L 296 525 L 296 588 L 318 588 L 318 564 L 336 564 L 336 606 L 358 606 L 358 582",
  "L 382 582 L 382 642 L 408 642 L 408 712 L 434 712 L 434 795",
  "L 476 795 L 476 838 L 535 838 L 535 862 L 610 862 L 610 842",
  "L 652 842 L 652 812 L 680 812 L 680 832 L 704 832 L 704 776 L 726 776 L 726 798",
  "L 748 798 L 748 742 L 768 742 L 768 766 L 792 766 L 792 728 L 818 728 L 818 758",
  "L 842 758 L 842 736 L 866 736 L 866 778 L 896 778 L 896 754 L 922 754 L 922 794",
  "L 962 794 L 962 824 L 1015 824 L 1015 776 L 1042 776 L 1042 642",
  "L 1066 642 L 1066 564 L 1094 564 L 1094 590 L 1122 590 L 1122 548 L 1158 548 L 1158 574",
  "L 1192 574 L 1192 536 L 1224 536 L 1224 584 L 1258 584 L 1258 552 L 1296 552 L 1296 516",
  "L 1336 516 L 1336 544 L 1378 544 L 1378 492 L 1418 492 L 1418 524 L 1460 524",
  "L 1460 2000 Z",
].join(" ");

// Unified fine-stepped jagged pixel-ink silhouette along the top (1440x900),
// balancing the bottom silhouette with upper-left mass, subtle jagged upper-center
// arch, and dramatic upper-right dripping stalactites (extends to y=-1100 so no
// horizontal top seam ever enters the viewport during convergence).
const TOP_SILHOUETTE_PATH = [
  "M -20 -1100",
  "L -20 315",
  "L 22 315 L 22 276 L 46 276 L 46 298 L 74 298 L 74 242 L 104 242 L 104 268",
  "L 136 268 L 136 218 L 168 218 L 168 246 L 198 246 L 198 188 L 234 188 L 234 212",
  "L 268 212 L 268 156 L 308 156 L 308 124 L 352 124 L 352 96",
  "L 408 96 L 408 78 L 462 78 L 462 114 L 494 114 L 494 148 L 522 148 L 522 128",
  "L 548 128 L 548 168 L 578 168 L 578 138 L 606 138 L 606 174 L 636 174 L 636 132",
  "L 668 132 L 668 102 L 716 102 L 716 74 L 786 74 L 786 92 L 848 92 L 848 68",
  "L 924 68 L 924 98 L 982 98 L 982 146 L 1024 146 L 1024 278",
  "L 1046 278 L 1046 364 L 1066 364 L 1066 332 L 1084 332 L 1084 396 L 1102 396 L 1102 368",
  "L 1118 368 L 1118 434 L 1134 434 L 1134 378 L 1156 378 L 1156 342 L 1178 342 L 1178 386",
  "L 1196 386 L 1196 196 L 1226 196 L 1226 352 L 1246 352 L 1246 428 L 1264 428 L 1264 390",
  "L 1284 390 L 1284 474 L 1304 474 L 1304 422 L 1328 422 L 1328 500 L 1350 500 L 1350 452",
  "L 1378 452 L 1378 518 L 1404 518 L 1404 472 L 1430 472 L 1430 404 L 1460 404",
  "L 1460 -1100 Z",
].join(" ");

// Needle-thin vertical ink tendrils protruding from the jagged crests (0:06 detail)
const BOTTOM_NEEDLES = [
  { x: 72, y: 318, w: 3, h: 86 },
  { x: 178, y: 294, w: 2.5, h: 88 },
  { x: 242, y: 332, w: 2, h: 66 },
  { x: 348, y: 504, w: 2.5, h: 68 },
  { x: 756, y: 662, w: 2.5, h: 88 },
  { x: 804, y: 652, w: 2, h: 84 },
  { x: 852, y: 682, w: 2, h: 62 },
  { x: 1138, y: 472, w: 3, h: 84 },
  { x: 1208, y: 458, w: 2.5, h: 86 },
  { x: 1314, y: 438, w: 3, h: 84 },
  { x: 1394, y: 416, w: 2.5, h: 84 },
] as const;

const TOP_NEEDLES = [
  { x: 58, y: 294, w: 2.5, h: 68 },
  { x: 150, y: 242, w: 2, h: 62 },
  { x: 248, y: 208, w: 2, h: 52 },
  { x: 560, y: 164, w: 2.5, h: 64 },
  { x: 618, y: 170, w: 2, h: 58 },
  { x: 1054, y: 360, w: 2.5, h: 74 },
  { x: 1124, y: 430, w: 3, h: 86 },
  { x: 1168, y: 382, w: 2, h: 64 },
  { x: 1254, y: 424, w: 2.5, h: 72 },
  { x: 1292, y: 470, w: 3, h: 88 },
  { x: 1336, y: 496, w: 2.5, h: 76 },
  { x: 1388, y: 514, w: 2.5, h: 68 },
] as const;

const TOP_SPECKS = [
  { x: 114, y: 288, w: 10, h: 22 },
  { x: 506, y: 184, w: 8, h: 18 },
  { x: 644, y: 178, w: 10, h: 14 },
  { x: 1206, y: 312, w: 10, h: 32 },
  { x: 1212, y: 392, w: 7, h: 24 },
] as const;

// Detached dark ink specks/rectangles hovering near the jagged silhouettes
const INK_SPECKS = [
  { x: 146, y: 338, w: 12, h: 24 },
  { x: 284, y: 474, w: 8, h: 32 },
  { x: 396, y: 562, w: 14, h: 10 },
  { x: 722, y: 718, w: 10, h: 18 },
  { x: 878, y: 702, w: 8, h: 22 },
  { x: 1094, y: 456, w: 10, h: 28 },
  { x: 1206, y: 368, w: 10, h: 36 },
  { x: 1212, y: 442, w: 7, h: 24 },
  { x: 1362, y: 548, w: 12, h: 22 },
] as const;

type IntroPhase = "active" | "revealing" | "done";

// Persist across client-side navigations so it plays on landing/refresh of `/`
let hasPlayedLandingIntro = false;

interface StandAtTheTopIntroProps {
  onComplete?: () => void;
}

/**
 * "I Will Stand at the Top" (私が天に立つ) Home Landing Intro — BLEACH: Soul Resonance (0:06–0:07):
 * - Tapered blazing violet-white diagonal sword-beam ribbon
 * - Unified organic jagged obsidian pixel-ink silhouettes (bottom masses + upper-right
 *   dripping stalactite clusters with open upper-center negative space), wrapped in a
 *   continuous soft purple reiatsu glow and accented with vertical ink needles & specks
 * - Converges to engulf the screen in darkness, then splits vertically to reveal the hero
 */
export default function StandAtTheTopIntro({
  onComplete,
}: StandAtTheTopIntroProps) {
  const [phase, setPhase] = useState<IntroPhase>(() =>
    hasPlayedLandingIntro ? "done" : "active"
  );

  const beginReveal = useCallback(() => {
    setPhase((prev) => (prev === "active" ? "revealing" : prev));
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion || hasPlayedLandingIntro) {
      hasPlayedLandingIntro = true;
      setPhase("done");
      return;
    }

    // Hold briefly after the ink masses surge to engulf the screen, then split open
    const revealTimer = window.setTimeout(() => {
      setPhase("revealing");
    }, 1640);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === " " || e.key === "Enter") {
        setPhase((prev) => (prev === "active" ? "revealing" : prev));
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.clearTimeout(revealTimer);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useEffect(() => {
    if (phase !== "revealing") return;
    hasPlayedLandingIntro = true;
    onComplete?.();

    const doneTimer = window.setTimeout(() => {
      setPhase("done");
    }, 640);

    return () => {
      window.clearTimeout(doneTimer);
    };
  }, [phase, onComplete]);

  if (phase === "done") return null;

  const isRevealing = phase === "revealing";

  return (
    <div
      role="presentation"
      onClick={beginReveal}
      className={`fixed inset-0 z-[9997] overflow-hidden select-none ${
        isRevealing ? "intro-revealing pointer-events-none" : "pointer-events-auto"
      }`}
    >
      {/* 1–5. Active-phase visual layers: hidden cleanly once the solid black lock dissolves onto home */}
      {!isRevealing && (
        <>
          {/* 1. Deep Royal-Violet Atmospheric Void Backdrop */}
          <div
            aria-hidden="true"
            style={{
              background:
                "radial-gradient(ellipse 72% 58% at 60% 48%, #3B0764 0%, #17062E 46%, #05020A 100%)",
            }}
            className="absolute inset-0 z-0"
          />

          {/* 2. Tapered Blazing Diagonal Energy Beam — stays in original position while expanding up & down */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
          >
            {/* Feathered violet aura — upper half expands upward */}
            <svg
              viewBox="0 0 1440 900"
              preserveAspectRatio="none"
              className="intro-beam-aura-up absolute inset-0 h-full w-full"
            >
              <defs>
                <filter
                  id="beam-outer-blur-up"
                  x="-10%"
                  y="-10%"
                  width="120%"
                  height="120%"
                  colorInterpolationFilters="sRGB"
                >
                  <feGaussianBlur stdDeviation="15" />
                </filter>
                <linearGradient id="beam-violet-grad-up" x1="0%" y1="100%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#5B21B6" stopOpacity="0.65" />
                  <stop offset="40%" stopColor="#9333EA" stopOpacity="0.92" />
                  <stop offset="80%" stopColor="#C084FC" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#F5D0FE" stopOpacity="0.98" />
                </linearGradient>
              </defs>
              <g filter="url(#beam-outer-blur-up)">
                <path
                  d="M -60 870 Q 725 650 1500 -60 L 1500 250 Q 840 830 -60 956 Z"
                  fill="#7C3AED"
                  fillOpacity="0.38"
                />
                <path
                  d="M -60 894 Q 750 696 1500 4 L 1500 186 Q 815 786 -60 932 Z"
                  fill="url(#beam-violet-grad-up)"
                  fillOpacity="0.56"
                />
              </g>
            </svg>

            {/* Feathered violet aura — lower half expands downward */}
            <svg
              viewBox="0 0 1440 900"
              preserveAspectRatio="none"
              className="intro-beam-aura-down absolute inset-0 h-full w-full"
            >
              <defs>
                <filter
                  id="beam-outer-blur-down"
                  x="-10%"
                  y="-10%"
                  width="120%"
                  height="120%"
                  colorInterpolationFilters="sRGB"
                >
                  <feGaussianBlur stdDeviation="15" />
                </filter>
                <linearGradient id="beam-violet-grad-down" x1="0%" y1="100%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#5B21B6" stopOpacity="0.65" />
                  <stop offset="40%" stopColor="#9333EA" stopOpacity="0.92" />
                  <stop offset="80%" stopColor="#C084FC" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#F5D0FE" stopOpacity="0.98" />
                </linearGradient>
              </defs>
              <g filter="url(#beam-outer-blur-down)">
                <path
                  d="M -60 870 Q 725 650 1500 -60 L 1500 250 Q 840 830 -60 956 Z"
                  fill="#7C3AED"
                  fillOpacity="0.38"
                />
                <path
                  d="M -60 894 Q 750 696 1500 4 L 1500 186 Q 815 786 -60 932 Z"
                  fill="url(#beam-violet-grad-down)"
                  fillOpacity="0.56"
                />
              </g>
            </svg>

            {/* Razor-sharp white core — fixed centerline + symmetric up/down expansion */}
            <svg
              viewBox="0 0 1440 900"
              preserveAspectRatio="none"
              className="intro-beam-core-up absolute inset-0 h-full w-full"
            >
              <defs>
                <linearGradient id="beam-core-grad-up" x1="0%" y1="100%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#E9D5FF" />
                  <stop offset="40%" stopColor="#FFFFFF" />
                  <stop offset="100%" stopColor="#FFFFFF" />
                </linearGradient>
              </defs>
              <path
                d="M -60 906 Q 765 724 1500 50 L 1500 138 Q 795 756 -60 918 Z"
                fill="url(#beam-core-grad-up)"
              />
            </svg>

            <svg
              viewBox="0 0 1440 900"
              preserveAspectRatio="none"
              className="intro-beam-core-down absolute inset-0 h-full w-full"
            >
              <defs>
                <linearGradient id="beam-core-grad-down" x1="0%" y1="100%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#E9D5FF" />
                  <stop offset="40%" stopColor="#FFFFFF" />
                  <stop offset="100%" stopColor="#FFFFFF" />
                </linearGradient>
              </defs>
              <path
                d="M -60 906 Q 765 724 1500 50 L 1500 138 Q 795 756 -60 918 Z"
                fill="url(#beam-core-grad-down)"
              />
            </svg>

            <svg
              viewBox="0 0 1440 900"
              preserveAspectRatio="none"
              className="absolute inset-0 h-full w-full"
            >
              <defs>
                <linearGradient id="beam-core-grad" x1="0%" y1="100%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#E9D5FF" />
                  <stop offset="40%" stopColor="#FFFFFF" />
                  <stop offset="100%" stopColor="#FFFFFF" />
                </linearGradient>
              </defs>
              <path
                d="M -60 906 Q 765 724 1500 50 L 1500 138 Q 795 756 -60 918 Z"
                fill="url(#beam-core-grad)"
              />
            </svg>
          </div>

          {/* 4. TOP Unified Jagged Obsidian Ink Silhouette — GPU-composited translate3d, layered vector aura */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1440 900"
            preserveAspectRatio="none"
            className="intro-jaw-top pointer-events-none absolute inset-0 z-30 h-full w-full overflow-visible"
          >
            {/* Outer soft violet reiatsu rim (zero offscreen blur pass) */}
            <path
              d={TOP_SILHOUETTE_PATH}
              fill="none"
              stroke="#7C3AED"
              strokeOpacity="0.34"
              strokeWidth="26"
              strokeLinejoin="miter"
            />
            <path
              d={TOP_SILHOUETTE_PATH}
              fill="none"
              stroke="#A855F7"
              strokeOpacity="0.72"
              strokeWidth="8"
              strokeLinejoin="miter"
            />
            <g fill="#040208">
              <path d={TOP_SILHOUETTE_PATH} />
              {TOP_NEEDLES.map((n, i) => (
                <rect
                  key={`tn-${i}`}
                  x={n.x}
                  y={n.y}
                  width={n.w}
                  height={n.h}
                  stroke="#7C3AED"
                  strokeOpacity="0.5"
                  strokeWidth="1.5"
                  paintOrder="stroke"
                />
              ))}
              {TOP_SPECKS.map((s, i) => (
                <rect
                  key={`ts-${i}`}
                  x={s.x}
                  y={s.y}
                  width={s.w}
                  height={s.h}
                  stroke="#7C3AED"
                  strokeOpacity="0.5"
                  strokeWidth="1.5"
                  paintOrder="stroke"
                />
              ))}
            </g>
          </svg>

          {/* 5. BOTTOM Unified Jagged Obsidian Ink Mass — GPU-composited translate3d, layered vector aura */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1440 900"
            preserveAspectRatio="none"
            className="intro-jaw-bottom pointer-events-none absolute inset-0 z-30 h-full w-full overflow-visible"
          >
            <path
              d={BOTTOM_SILHOUETTE_PATH}
              fill="none"
              stroke="#7C3AED"
              strokeOpacity="0.34"
              strokeWidth="26"
              strokeLinejoin="miter"
            />
            <path
              d={BOTTOM_SILHOUETTE_PATH}
              fill="none"
              stroke="#A855F7"
              strokeOpacity="0.72"
              strokeWidth="8"
              strokeLinejoin="miter"
            />
            <g fill="#040208">
              <path d={BOTTOM_SILHOUETTE_PATH} />
              {BOTTOM_NEEDLES.map((n, i) => (
                <rect
                  key={`bn-${i}`}
                  x={n.x}
                  y={n.y}
                  width={n.w}
                  height={n.h}
                  stroke="#7C3AED"
                  strokeOpacity="0.5"
                  strokeWidth="1.5"
                  paintOrder="stroke"
                />
              ))}
              {INK_SPECKS.map((s, i) => (
                <rect
                  key={`sp-${i}`}
                  x={s.x}
                  y={s.y}
                  width={s.w}
                  height={s.h}
                  stroke="#7C3AED"
                  strokeOpacity="0.5"
                  strokeWidth="1.5"
                  paintOrder="stroke"
                />
              ))}
            </g>
          </svg>
        </>
      )}

      {/* 6. Climax Pitch-Black Lock — locks solid black as jaws meet, then dissolves smoothly onto home */}
      <div
        aria-hidden="true"
        className="intro-lock pointer-events-none absolute inset-0 z-[35] bg-[#040208]"
      />

      {/* 7. Center Quote Stamp — 私が天に立つ */}
      <div className="intro-quote pointer-events-none absolute inset-x-0 top-[44%] z-40 flex flex-col items-center justify-center px-6 text-center">
        <p
          className="font-jp text-2xl font-medium tracking-[0.42em] text-[#FAFAFA] sm:text-3xl md:text-4xl"
          style={{
            textShadow:
              "0 0 24px rgba(124, 58, 237, 0.9), 0 0 8px rgba(245, 243, 255, 0.65)",
          }}
        >
          私が天に立つ
        </p>
        <span className="mt-3 font-mono text-[10px] tracking-[0.35em] text-[#EDE9FE]/85 uppercase sm:text-xs">
          I Will Stand at the Top
        </span>
      </div>
    </div>
  );
}

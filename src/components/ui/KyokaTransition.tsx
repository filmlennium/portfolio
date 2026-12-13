"use client";

import React from "react";
import { useTransitionContext } from "../../context/TransitionContext";

/**
 * Kyōka Suigetsu Shatter — BLEACH: Soul Resonance (0:44), GPU-compositor optimized.
 *
 * Performance architecture (60/120fps even during Next.js route hydration):
 * - 100% CSS @keyframes animating only `transform` and `opacity` (and
 *   `stroke-dashoffset` during fracture) — zero Framer Motion JS RAF loops.
 * - Zero CSS `filter: drop-shadow(...)` offscreen blur passes; neon violet-white
 *   bloom is achieved via layered translucent vector strokes at 0 blur cost.
 * - All 28 shards and 8 elongated slivers are pre-mounted with static, memoized
 *   SVG geometry so zero DOM nodes are created and zero SVGs are re-rasterized
 *   when flipping `.kyoka-shattering`.
 */

type Point = readonly [number, number];

const VB_W = 1600;
const VB_H = 900;

// Off-center right/lower impact epicenter matching the 0:44 reference frame
const PTS = {
  C: [925, 505],
  A: [740, 325],
  B: [980, 345],
  D: [1190, 415],
  F: [1145, 585],
  G: [895, 695],
  H: [715, 635],
  J: [505, 390],
  K: [595, 165],
  M: [1055, 190],
  N: [1355, 255],
  P: [1445, 640],
  Q: [485, 680],
  S: [205, 485],
  U: [255, 230],
  TL: [0, 0],
  T1: [210, 0],
  T2: [525, 0],
  T3: [895, 0],
  T4: [1105, 0],
  T5: [1390, 0],
  TR: [1600, 0],
  R1: [1600, 130],
  R2: [1600, 455],
  R3: [1600, 695],
  BR: [1600, 900],
  B1: [1245, 900],
  B2: [945, 900],
  B3: [615, 900],
  B4: [325, 900],
  BL: [0, 900],
  L1: [0, 715],
  L2: [0, 425],
  L3: [0, 115],
} as const satisfies Record<string, Point>;

type PtKey = keyof typeof PTS;

interface ShardData {
  id: string;
  leftPct: number;
  topPct: number;
  widthPct: number;
  heightPct: number;
  localPoints: string;
  vbWidth: number;
  vbHeight: number;
  gradAngle: number;
  midHex: string;
  deepHex: string;
  sheenOpacity: number;
  rimOpacity: number;
  cssVars: React.CSSProperties;
}

function buildShard(
  id: string,
  tier: "core" | "mid" | "outer",
  keys: readonly PtKey[],
  index: number
): ShardData {
  const pts = keys.map((k) => PTS[k]);
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let sumX = 0;
  let sumY = 0;

  for (const [x, y] of pts) {
    if (x < minX) minX = x;
    if (y < minY) minY = y;
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
    sumX += x;
    sumY += y;
  }

  const cx = sumX / pts.length;
  const cy = sumY / pts.length;
  const vbWidth = Math.max(1, maxX - minX);
  const vbHeight = Math.max(1, maxY - minY);

  const localPoints = pts
    .map(([x, y]) => `${(x - minX).toFixed(1)},${(y - minY).toFixed(1)}`)
    .join(" ");

  const vx = cx - PTS.C[0];
  const vy = cy - PTS.C[1];
  const dist = Math.hypot(vx, vy) || 1;
  const ux = vx / dist;
  const uy = vy / dist;

  const s1 =
    Math.sin((index + 1) * 19.193 + (tier === "core" ? 3 : tier === "mid" ? 7 : 13)) *
    43758.5453;
  const j1 = (s1 - Math.floor(s1)) * 2 - 1;
  const s2 = Math.sin((index + 5) * 41.731 + 11.3) * 28461.123;
  const j2 = (s2 - Math.floor(s2)) * 2 - 1;

  const speed =
    tier === "core"
      ? 265 + Math.abs(j1) * 130
      : tier === "mid"
        ? 215 + Math.abs(j1) * 100
        : 170 + Math.abs(j1) * 85;

  const dx = Math.round(ux * speed + j2 * 30);
  const dy = Math.round(uy * speed + (tier === "outer" ? 36 : 14) + j1 * 24);

  const scaleEnd = Number(
    (tier === "core"
      ? 1.38 + Math.abs(j2) * 0.28
      : tier === "mid"
        ? 1.14 + Math.abs(j1) * 0.18
        : 0.94 + Math.abs(j1) * 0.14
    ).toFixed(2)
  );

  const rotateX = Math.round((-uy * 62 + j1 * 28) * (tier === "core" ? 1.2 : 0.88));
  const rotateY = Math.round((ux * 68 + j2 * 30) * (tier === "core" ? 1.2 : 0.88));
  const rotateZ = Math.round((ux * 24 + j1 * 20) * (tier === "core" ? 1.25 : 0.9));

  const delay =
    tier === "core"
      ? (index % 3) * 0.01
      : tier === "mid"
        ? 0.016 + (index % 4) * 0.011
        : 0.032 + (index % 5) * 0.011;

  const duration = tier === "core" ? 0.52 : tier === "mid" ? 0.56 : 0.58;

  const midTones = ["#4C1D95", "#3B0764", "#5B21B6", "#3E1470", "#521E9E", "#431582"];
  const deepTones = ["#240B47", "#1D093A", "#2B0E54", "#1F0A3E", "#280D4F", "#1B0836"];

  return {
    id,
    leftPct: (minX / VB_W) * 100,
    topPct: (minY / VB_H) * 100,
    widthPct: (vbWidth / VB_W) * 100,
    heightPct: (vbHeight / VB_H) * 100,
    localPoints,
    vbWidth,
    vbHeight,
    gradAngle: (index * 47 + (tier === "core" ? 25 : 130)) % 360,
    midHex: midTones[index % midTones.length],
    deepHex: deepTones[(index * 2 + 1) % deepTones.length],
    sheenOpacity: tier === "core" ? 0.28 : tier === "mid" ? 0.21 : 0.14,
    rimOpacity: tier === "core" ? 0.84 : tier === "mid" ? 0.7 : 0.56,
    cssVars: {
      left: `${(minX / VB_W) * 100}%`,
      top: `${(minY / VB_H) * 100}%`,
      width: `${(vbWidth / VB_W) * 100}%`,
      height: `${(vbHeight / VB_H) * 100}%`,
      "--dx": `${dx}px`,
      "--dy": `${dy}px`,
      "--sc": scaleEnd,
      "--rx": `${rotateX}deg`,
      "--ry": `${rotateY}deg`,
      "--rz": `${rotateZ}deg`,
      "--dur": `${duration}s`,
      "--del": `${delay.toFixed(3)}s`,
    } as React.CSSProperties,
  };
}

// 28 strictly convex, seamlessly tiled asymmetric glass polygons (exact area = 1600 * 900)
const SHARD_DEFS: readonly {
  tier: "core" | "mid" | "outer";
  keys: readonly PtKey[];
}[] = [
  { tier: "core", keys: ["C", "A", "B"] },
  { tier: "core", keys: ["C", "B", "D"] },
  { tier: "core", keys: ["C", "D", "F"] },
  { tier: "core", keys: ["C", "F", "G"] },
  { tier: "core", keys: ["C", "G", "H"] },
  { tier: "core", keys: ["C", "H", "J", "A"] },
  { tier: "mid", keys: ["A", "J", "U", "K"] },
  { tier: "mid", keys: ["A", "K", "T3", "B"] },
  { tier: "mid", keys: ["B", "M", "N", "D"] },
  { tier: "mid", keys: ["D", "R2", "P", "F"] },
  { tier: "mid", keys: ["F", "P", "B1"] },
  { tier: "mid", keys: ["F", "B1", "B2", "G"] },
  { tier: "mid", keys: ["G", "B2", "B3", "H"] },
  { tier: "mid", keys: ["H", "Q", "J"] },
  { tier: "mid", keys: ["J", "Q", "S"] },
  { tier: "outer", keys: ["B", "T3", "T4", "M"] },
  { tier: "outer", keys: ["M", "T4", "T5", "N"] },
  { tier: "outer", keys: ["N", "T5", "TR", "R1"] },
  { tier: "outer", keys: ["D", "N", "R1", "R2"] },
  { tier: "outer", keys: ["R2", "R3", "P"] },
  { tier: "outer", keys: ["P", "R3", "BR", "B1"] },
  { tier: "outer", keys: ["H", "B3", "B4", "Q"] },
  { tier: "outer", keys: ["Q", "B4", "BL", "L1", "S"] },
  { tier: "outer", keys: ["S", "L1", "L2"] },
  { tier: "outer", keys: ["J", "S", "L2", "L3", "U"] },
  { tier: "outer", keys: ["U", "L3", "TL", "T1"] },
  { tier: "outer", keys: ["U", "T1", "T2", "K"] },
  { tier: "outer", keys: ["K", "T2", "T3"] },
];

const SHARDS: readonly ShardData[] = SHARD_DEFS.map((def, i) =>
  buildShard(`kyoka-${i}`, def.tier, def.keys, i)
);

function pathFromKeys(keys: readonly PtKey[]): string {
  return `M ${keys.map((k) => `${PTS[k][0]} ${PTS[k][1]}`).join(" L ")}`;
}

function pathFromPoints(pts: readonly Point[]): string {
  return `M ${pts.map(([x, y]) => `${x} ${y}`).join(" L ")}`;
}

const PRIMARY_FISSURES: readonly string[] = [
  pathFromKeys(["C", "B", "M", "T4"]),
  pathFromKeys(["M", "N", "R1"]),
  pathFromKeys(["C", "A", "K", "T2"]),
  pathFromKeys(["C", "J", "U", "L3"]),
  pathFromKeys(["J", "Q", "B4"]),
  pathFromKeys(["C", "D", "R2"]),
  pathFromKeys(["C", "F", "P", "R3"]),
  pathFromKeys(["C", "G", "B2"]),
  pathFromKeys(["C", "H", "B3"]),
];

const SECONDARY_CRACKS: readonly string[] = [
  pathFromKeys(["K", "U", "T1"]),
  pathFromKeys(["K", "T3", "B"]),
  pathFromKeys(["M", "T5", "N"]),
  pathFromKeys(["D", "N"]),
  pathFromKeys(["A", "B"]),
  pathFromKeys(["D", "F", "B1"]),
  pathFromKeys(["P", "B1"]),
  pathFromKeys(["P", "R2"]),
  pathFromKeys(["H", "J", "S", "L2"]),
  pathFromKeys(["S", "Q"]),
  pathFromKeys(["S", "L1"]),
  pathFromKeys(["G", "H"]),
  pathFromKeys(["F", "G"]),
];

const HAIRLINE_VEINS: readonly string[] = [
  pathFromPoints([[595, 165], [440, 260], [255, 230]]),
  pathFromPoints([[505, 390], [360, 315], [140, 355]]),
  pathFromPoints([[740, 325], [820, 175], [895, 0]]),
  pathFromPoints([[980, 345], [1165, 295], [1355, 255]]),
  pathFromPoints([[1190, 415], [1365, 515], [1600, 565]]),
  pathFromPoints([[925, 505], [1045, 650], [1110, 900]]),
  pathFromPoints([[715, 635], [610, 540], [505, 390]]),
  pathFromPoints([[485, 680], [290, 615], [205, 485]]),
  pathFromPoints([[1055, 190], [1225, 95], [1390, 0]]),
  pathFromPoints([[205, 485], [95, 610], [0, 715]]),
];

// Single restrained impact glint at the epicenter (no noisy outer flare orbs)
const EPICENTER_GLINT_STYLE: React.CSSProperties = {
  left: `${(925 / VB_W) * 100}%`,
  top: `${(505 / VB_H) * 100}%`,
  width: 164,
  height: 164,
  marginLeft: -82,
  marginTop: -82,
  background:
    "radial-gradient(circle, rgba(245,243,255,0.72) 0%, rgba(192,132,252,0.42) 24%, rgba(109,40,217,0.22) 52%, rgba(91,33,182,0) 76%)",
  "--hdel": "0.02s",
} as React.CSSProperties;

interface SliverData {
  id: string;
  w: number;
  h: number;
  points: string;
  style: React.CSSProperties;
}

const CRYSTAL_SLIVERS: readonly SliverData[] = [
  { id: "sl-0", x: 57, y: 54, w: 68, h: 16, dx: -440, dy: -210, rz: -145, ry: 160, del: 0.0, points: "0,9 58,0 68,6 18,16" },
  { id: "sl-1", x: 59, y: 55, w: 78, h: 18, dx: 460, dy: -190, rz: 130, ry: -150, del: 0.008, points: "0,5 78,0 62,18 14,12" },
  { id: "sl-2", x: 60, y: 58, w: 86, h: 14, dx: 520, dy: 145, rz: 175, ry: 135, del: 0.012, points: "0,7 86,2 70,14 22,11" },
  { id: "sl-3", x: 55, y: 57, w: 62, h: 15, dx: -470, dy: 165, rz: -165, ry: -145, del: 0.01, points: "0,12 52,0 62,8 12,15" },
  { id: "sl-4", x: 58, y: 52, w: 54, h: 12, dx: 110, dy: -380, rz: 95, ry: 175, del: 0.016, points: "0,6 54,0 44,12" },
  { id: "sl-5", x: 56, y: 60, w: 64, h: 14, dx: -145, dy: 370, rz: -115, ry: 155, del: 0.014, points: "0,2 64,8 50,14 8,10" },
  { id: "sl-6", x: 61, y: 61, w: 72, h: 16, dx: 365, dy: 305, rz: 185, ry: -155, del: 0.006, points: "0,10 72,0 60,16 14,12" },
  { id: "sl-7", x: 52, y: 50, w: 58, h: 13, dx: -340, dy: -300, rz: -150, ry: 165, del: 0.012, points: "0,4 58,0 46,13 10,9" },
].map((s) => ({
  id: s.id,
  w: s.w,
  h: s.h,
  points: s.points,
  style: {
    left: `${s.x}%`,
    top: `${s.y}%`,
    width: s.w,
    height: s.h,
    "--dx": `${s.dx}px`,
    "--dy": `${s.dy}px`,
    "--rz": `${s.rz}deg`,
    "--ry": `${s.ry}deg`,
    "--del": `${s.del}s`,
  } as React.CSSProperties,
}));

// Static memoized shard layers — rasterized once on mount, zero re-paint on phase flip
const StaticShardLayers = React.memo(function StaticShardLayers() {
  return (
    <div
      className="absolute inset-0"
      style={{ transformStyle: "preserve-3d" }}
    >
      {SHARDS.map((shard) => (
        <div key={shard.id} className="kyoka-shard absolute" style={shard.cssVars}>
          <svg
            viewBox={`0 0 ${shard.vbWidth} ${shard.vbHeight}`}
            preserveAspectRatio="none"
            className="h-full w-full overflow-visible"
          >
            <defs>
              <linearGradient
                id={`grad-${shard.id}`}
                gradientTransform={`rotate(${shard.gradAngle} 0.5 0.5)`}
              >
                <stop
                  offset="0%"
                  stopColor="#DDD6FE"
                  stopOpacity={shard.sheenOpacity}
                />
                <stop offset="24%" stopColor="#7C3AED" stopOpacity="0.42" />
                <stop offset="60%" stopColor={shard.midHex} stopOpacity="0.88" />
                <stop offset="100%" stopColor={shard.deepHex} stopOpacity="0.94" />
              </linearGradient>
            </defs>

            <polygon
              points={shard.localPoints}
              fill={`url(#grad-${shard.id})`}
            />

            {/* Rich amethyst bevel edge */}
            <polygon
              points={shard.localPoints}
              fill="none"
              stroke="#7C3AED"
              strokeOpacity={shard.rimOpacity * 0.78}
              strokeWidth="3.5"
              vectorEffect="non-scaling-stroke"
              strokeLinejoin="miter"
            />

            {/* Crisp lavender-white specular rim */}
            <polygon
              points={shard.localPoints}
              fill="none"
              stroke="#E9D5FF"
              strokeOpacity={shard.rimOpacity * 0.85}
              strokeWidth="1.15"
              vectorEffect="non-scaling-stroke"
              strokeLinejoin="miter"
            />
          </svg>
        </div>
      ))}
    </div>
  );
});

// Static memoized fracture SVG — pure CSS stroke-dashoffset, zero drop-shadow blur
const StaticFractureNetwork = React.memo(function StaticFractureNetwork() {
  return (
    <svg
      viewBox={`0 0 ${VB_W} ${VB_H}`}
      preserveAspectRatio="none"
      className="kyoka-crack-layer absolute inset-0 h-full w-full"
    >
      {/* Tier 1A: Rich royal-violet fissure aura */}
      <g
        fill="none"
        stroke="#6D28D9"
        strokeOpacity="0.42"
        strokeLinecap="square"
        strokeLinejoin="miter"
      >
        {PRIMARY_FISSURES.map((d, i) => (
          <path
            key={`p-aura-${i}`}
            d={d}
            pathLength={1}
            strokeWidth="14"
            vectorEffect="non-scaling-stroke"
            className="kyoka-crack-path"
            style={
              {
                "--cdur": "0.18s",
                "--cdel": `${(0.01 + i * 0.007).toFixed(3)}s`,
              } as React.CSSProperties
            }
          />
        ))}
      </g>

      {/* Tier 1B: Crisp amethyst edge */}
      <g
        fill="none"
        stroke="#A855F7"
        strokeOpacity="0.82"
        strokeLinecap="square"
        strokeLinejoin="miter"
      >
        {PRIMARY_FISSURES.map((d, i) => (
          <path
            key={`p-mid-${i}`}
            d={d}
            pathLength={1}
            strokeWidth="4.8"
            vectorEffect="non-scaling-stroke"
            className="kyoka-crack-path"
            style={
              {
                "--cdur": "0.17s",
                "--cdel": `${(0.01 + i * 0.007).toFixed(3)}s`,
              } as React.CSSProperties
            }
          />
        ))}
      </g>

      {/* Tier 1C: Crisp white-lavender fissure core */}
      <g
        fill="none"
        stroke="#F5F3FF"
        strokeOpacity="0.92"
        strokeLinecap="square"
        strokeLinejoin="miter"
      >
        {PRIMARY_FISSURES.map((d, i) => (
          <path
            key={`p-core-${i}`}
            d={d}
            pathLength={1}
            strokeWidth="1.7"
            vectorEffect="non-scaling-stroke"
            className="kyoka-crack-path"
            style={
              {
                "--cdur": "0.16s",
                "--cdel": `${(0.01 + i * 0.007).toFixed(3)}s`,
              } as React.CSSProperties
            }
          />
        ))}
      </g>

      {/* Tier 2: Branching secondary shard seams */}
      <g
        fill="none"
        stroke="#7C3AED"
        strokeOpacity="0.65"
        strokeLinecap="square"
        strokeLinejoin="miter"
      >
        {SECONDARY_CRACKS.map((d, i) => (
          <path
            key={`s-glow-${i}`}
            d={d}
            pathLength={1}
            strokeWidth="3.8"
            vectorEffect="non-scaling-stroke"
            className="kyoka-crack-path"
            style={
              {
                "--cdur": "0.15s",
                "--cdel": `${(0.065 + i * 0.005).toFixed(3)}s`,
              } as React.CSSProperties
            }
          />
        ))}
      </g>
      <g
        fill="none"
        stroke="#EDE9FE"
        strokeOpacity="0.8"
        strokeLinecap="square"
        strokeLinejoin="miter"
      >
        {SECONDARY_CRACKS.map((d, i) => (
          <path
            key={`s-core-${i}`}
            d={d}
            pathLength={1}
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
            className="kyoka-crack-path"
            style={
              {
                "--cdur": "0.14s",
                "--cdel": `${(0.065 + i * 0.005).toFixed(3)}s`,
              } as React.CSSProperties
            }
          />
        ))}
      </g>

      {/* Tier 3: Delicate hairline internal glass veins */}
      <g
        fill="none"
        stroke="#DDD6FE"
        strokeOpacity="0.58"
        strokeLinecap="square"
        strokeLinejoin="miter"
      >
        {HAIRLINE_VEINS.map((d, i) => (
          <path
            key={`h-vein-${i}`}
            d={d}
            pathLength={1}
            strokeWidth="0.75"
            vectorEffect="non-scaling-stroke"
            className="kyoka-crack-path"
            style={
              {
                "--cdur": "0.15s",
                "--cdel": `${(0.1 + i * 0.005).toFixed(3)}s`,
              } as React.CSSProperties
            }
          />
        ))}
      </g>
    </svg>
  );
});

export default function KyokaTransition() {
  const { phase, effect } = useTransitionContext();

  if (phase === "idle" || effect !== "kyoka") return null;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-[9999] overflow-hidden ${
        phase === "shattering" ? "kyoka-shattering" : ""
      }`}
      style={{ perspective: "1100px" }}
    >
      {/* Deep royal-purple fracture veil */}
      <div
        className="kyoka-veil absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 57.8% 56.1%, rgba(109, 40, 217, 0.42) 0%, rgba(46, 16, 101, 0.9) 46%, #1A0836 100%)",
        }}
      />

      {/* 28 pre-rasterized 3D-exploding royal-amethyst glass shards */}
      <StaticShardLayers />

      {/* 3-tier sharp asymmetric fracture cracks */}
      <StaticFractureNetwork />

      {/* Single subtle impact glint at epicenter */}
      <div className="kyoka-hotspot absolute" style={EPICENTER_GLINT_STYLE} />

      {/* Soft amethyst rupture pulse */}
      <div
        className="kyoka-flash absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 57.8% 56.1%, rgba(233,213,255,0.52) 0%, rgba(124,58,237,0.28) 36%, rgba(26,8,54,0) 70%)",
        }}
      />

      {/* Pre-mounted elongated razor crystal slivers */}
      {CRYSTAL_SLIVERS.map((sl) => (
        <svg
          key={sl.id}
          viewBox={`0 0 ${sl.w} ${sl.h}`}
          className="kyoka-sliver absolute overflow-visible"
          style={sl.style}
        >
          <polygon
            points={sl.points}
            fill="none"
            stroke="#7C3AED"
            strokeOpacity="0.6"
            strokeWidth="2.8"
          />
          <polygon
            points={sl.points}
            fill="rgba(59, 7, 100, 0.88)"
            stroke="#DDD6FE"
            strokeOpacity="0.88"
            strokeWidth="1.1"
          />
        </svg>
      ))}
    </div>
  );
}

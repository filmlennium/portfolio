"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
} from "framer-motion";

interface EnergyShard {
  id: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  size: number;
  rotate: number;
  isCore: boolean;
}

interface CoffinPulse {
  id: number;
  x: number;
  y: number;
}

type Axis = "x" | "y" | "z";
type LayerIndex = -1 | 0 | 1;

interface ActiveMove {
  id: number;
  axis: Axis;
  layer: LayerIndex;
  angle: number;
}

interface CubieDef {
  id: string;
  x: LayerIndex;
  y: LayerIndex;
  z: LayerIndex;
}

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], [data-cursor="interactive"]';
const TEXT_INPUT_SELECTOR = 'input, textarea, select, [contenteditable="true"]';

// 3x3x3 Rubik's Kurohitsugi geometry
const CUBIE_SIZE = 5.6;
const CUBIE_HALF = CUBIE_SIZE / 2;
const CUBIE_STEP = 6.8; // Leaves a crisp 1.2px luminous seam between cubies
const STAGE_SIZE = 22;

const RUBIK_MOVES: ReadonlyArray<{
  axis: Axis;
  layer: LayerIndex;
  angle: number;
}> = [
  { axis: "y", layer: -1, angle: 90 }, // Top layer
  { axis: "x", layer: 1, angle: 90 }, // Right layer
  { axis: "z", layer: 1, angle: -90 }, // Front layer
  { axis: "y", layer: 1, angle: -90 }, // Bottom layer
  { axis: "x", layer: -1, angle: -90 }, // Left layer
  { axis: "z", layer: -1, angle: 90 }, // Back layer
];

const MOVE_DURATION_MS = 130;
const MOVE_PAUSE_MS = 15;

// 26 outer cubies of the 3x3x3 cube (skipping the invisible (0,0,0) center)
const CUBIES: CubieDef[] = (() => {
  const list: CubieDef[] = [];
  const coords: LayerIndex[] = [-1, 0, 1];
  for (const x of coords) {
    for (const y of coords) {
      for (const z of coords) {
        if (x === 0 && y === 0 && z === 0) continue;
        list.push({ id: `${x},${y},${z}`, x, y, z });
      }
    }
  }
  return list;
})();

const CUBIE_FACES = [
  {
    id: "front",
    transform: `rotateY(0deg) translateZ(${CUBIE_HALF}px)`,
    isOuter: (c: CubieDef) => c.z === 1,
  },
  {
    id: "back",
    transform: `rotateY(180deg) translateZ(${CUBIE_HALF}px)`,
    isOuter: (c: CubieDef) => c.z === -1,
  },
  {
    id: "right",
    transform: `rotateY(90deg) translateZ(${CUBIE_HALF}px)`,
    isOuter: (c: CubieDef) => c.x === 1,
  },
  {
    id: "left",
    transform: `rotateY(-90deg) translateZ(${CUBIE_HALF}px)`,
    isOuter: (c: CubieDef) => c.x === -1,
  },
  {
    id: "top",
    transform: `rotateX(90deg) translateZ(${CUBIE_HALF}px)`,
    isOuter: (c: CubieDef) => c.y === -1,
  },
  {
    id: "bottom",
    transform: `rotateX(-90deg) translateZ(${CUBIE_HALF}px)`,
    isOuter: (c: CubieDef) => c.y === 1,
  },
] as const;

const Cubie = React.memo(function Cubie({
  cubie,
  isHovering,
}: {
  cubie: CubieDef;
  isHovering: boolean;
}) {
  return (
    <div
      style={{
        position: "absolute",
        left: -CUBIE_HALF,
        top: -CUBIE_HALF,
        width: CUBIE_SIZE,
        height: CUBIE_SIZE,
        transformStyle: "preserve-3d",
        transform: `translate3d(${cubie.x * CUBIE_STEP}px, ${cubie.y * CUBIE_STEP}px, ${cubie.z * CUBIE_STEP}px)`,
      }}
    >
      {CUBIE_FACES.map((face) => {
        const outer = face.isOuter(cubie);
        return (
          <span
            key={face.id}
            style={{
              position: "absolute",
              inset: 0,
              transform: face.transform,
              backfaceVisibility: "hidden",
              background: outer
                ? "linear-gradient(145deg, #1A1030 0%, #090612 72%, #05030A 100%)"
                : "linear-gradient(135deg, #F5F3FF 0%, #A855F7 52%, #5B21B6 100%)",
              border: outer
                ? isHovering
                  ? "0.85px solid #DDD6FE"
                  : "0.75px solid rgba(168, 85, 247, 0.9)"
                : "none",
            }}
          />
        );
      })}
    </div>
  );
});

/**
 * Kurohitsugi (Hadō #90) 3x3x3 Rubik's Cube Cursor:
 * - True 3x3x3 obsidian cubie assembly with glowing Aizen Violet seams
 * - Hovering over clickable elements twists one 9-cubie layer at a time by 90°,
 *   revealing the luminous violet Reiatsu cut faces inside
 * - Hides the native browser cursor while active (restoring text I-beam in inputs)
 * - Auto-disabled on touch devices and prefers-reduced-motion
 */
export default function EditorialCursor() {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const [isTextInput, setIsTextInput] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  const [activeMove, setActiveMove] = useState<ActiveMove | null>(null);
  const [shards, setShards] = useState<EnergyShard[]>([]);
  const [pulses, setPulses] = useState<CoffinPulse[]>([]);

  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);

  const lastSpawnRef = useRef(0);
  const lastPosRef = useRef({ x: 0, y: 0 });
  const idCounterRef = useRef(0);
  const moveIndexRef = useRef(0);
  const moveIdRef = useRef(0);
  const visibleRef = useRef(false);
  const hoveringRef = useRef(false);
  const textInputRef = useRef(false);
  const timeoutsRef = useRef<Set<number>>(new Set());

  useEffect(() => {
    if (typeof window === "undefined") return;

    const isFinePointer = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    ).matches;
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (!isFinePointer || prefersReducedMotion) return;

    setEnabled(true);
    document.documentElement.classList.add("kurohitsugi-cursor-active");

    const scheduleTimeout = (fn: () => void, ms: number) => {
      const timerId = window.setTimeout(() => {
        timeoutsRef.current.delete(timerId);
        fn();
      }, ms);
      timeoutsRef.current.add(timerId);
    };

    const handleMouseMove = (e: MouseEvent) => {
      const { clientX: x, clientY: y } = e;
      rawX.set(x);
      rawY.set(y);

      if (!visibleRef.current) {
        visibleRef.current = true;
        setVisible(true);
      }

      const target = e.target as HTMLElement | null;
      const nextTextInput = Boolean(target?.closest(TEXT_INPUT_SELECTOR));
      const nextHovering =
        !nextTextInput && Boolean(target?.closest(INTERACTIVE_SELECTOR));

      if (nextTextInput !== textInputRef.current) {
        textInputRef.current = nextTextInput;
        setIsTextInput(nextTextInput);
      }
      if (nextHovering !== hoveringRef.current) {
        hoveringRef.current = nextHovering;
        setIsHovering(nextHovering);
      }

      // Spawn sparse Kurohitsugi micro-cube energy shards on movement
      const now = performance.now();
      const dist = Math.hypot(
        x - lastPosRef.current.x,
        y - lastPosRef.current.y
      );

      if (now - lastSpawnRef.current > 44 && dist > 15) {
        lastSpawnRef.current = now;
        lastPosRef.current = { x, y };

        const id = ++idCounterRef.current;
        const shard: EnergyShard = {
          id,
          x: x + (Math.random() - 0.5) * 12,
          y: y + (Math.random() - 0.5) * 12,
          dx: (Math.random() - 0.5) * 18,
          dy: -(12 + Math.random() * 18),
          size: Math.random() > 0.45 ? 3.5 : 5,
          rotate: Math.floor(Math.random() * 90),
          isCore: Math.random() < 0.45,
        };

        setShards((prev) => [...prev.slice(-10), shard]);
        scheduleTimeout(() => {
          setShards((prev) => prev.filter((item) => item.id !== id));
        }, 480);
      }
    };

    const handleMouseDown = (e: MouseEvent) => {
      setIsPressed(true);
      const id = ++idCounterRef.current;
      setPulses((prev) => [
        ...prev.slice(-2),
        { id, x: e.clientX, y: e.clientY },
      ]);
      scheduleTimeout(() => {
        setPulses((prev) => prev.filter((item) => item.id !== id));
      }, 460);
    };

    const handleMouseUp = () => setIsPressed(false);

    const handleMouseLeave = () => {
      visibleRef.current = false;
      setVisible(false);
      setIsPressed(false);
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("mousedown", handleMouseDown, { passive: true });
    window.addEventListener("mouseup", handleMouseUp, { passive: true });
    document.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      document.documentElement.classList.remove("kurohitsugi-cursor-active");
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("mouseup", handleMouseUp);
      document.removeEventListener("mouseleave", handleMouseLeave);
      timeoutsRef.current.forEach((timerId) => window.clearTimeout(timerId));
      timeoutsRef.current.clear();
    };
  }, [rawX, rawY]);

  // Sequential single-layer Rubik's cube twists while hovering clickable elements
  useEffect(() => {
    if (!enabled) return;

    if (!isHovering) {
      // Allow any in-flight 90° turn to finish cleanly before clearing
      const settleTimer = window.setTimeout(() => {
        setActiveMove(null);
      }, MOVE_DURATION_MS);
      return () => window.clearTimeout(settleTimer);
    }

    const triggerNextMove = () => {
      const spec = RUBIK_MOVES[moveIndexRef.current % RUBIK_MOVES.length];
      moveIndexRef.current += 1;
      setActiveMove({
        id: ++moveIdRef.current,
        axis: spec.axis,
        layer: spec.layer,
        angle: spec.angle,
      });
    };

    // Start the first layer twist immediately on hover
    triggerNextMove();
    const intervalId = window.setInterval(
      triggerNextMove,
      MOVE_DURATION_MS + MOVE_PAUSE_MS
    );

    return () => window.clearInterval(intervalId);
  }, [enabled, isHovering]);

  // Partition cubies into the currently twisting 9-cubie layer vs the remaining static cubies
  const { staticCubies, rotatingCubies } = useMemo(() => {
    if (!activeMove) {
      return { staticCubies: CUBIES, rotatingCubies: [] as CubieDef[] };
    }
    const rotating: CubieDef[] = [];
    const stat: CubieDef[] = [];
    for (const cubie of CUBIES) {
      if (cubie[activeMove.axis] === activeMove.layer) {
        rotating.push(cubie);
      } else {
        stat.push(cubie);
      }
    }
    return { staticCubies: stat, rotatingCubies: rotating };
  }, [activeMove]);

  if (!enabled) return null;

  const cursorOpacity = !visible ? 0 : isTextInput ? 0.28 : 1;
  const cursorScale = isTextInput
    ? 0.62
    : isPressed
      ? 0.78
      : isHovering
        ? 1.26
        : 1;

  const pivotAnimate = activeMove
    ? activeMove.axis === "x"
      ? { rotateX: activeMove.angle }
      : activeMove.axis === "y"
        ? { rotateY: activeMove.angle }
        : { rotateZ: activeMove.angle }
    : undefined;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9998] overflow-hidden"
    >
      {/* 1. Kurohitsugi Energy & Obsidian Micro-Cube Trail */}
      <AnimatePresence>
        {shards.map((p) => (
          <motion.span
            key={p.id}
            initial={{ opacity: 0.85, x: 0, y: 0, scale: 0.85, rotate: p.rotate }}
            animate={{
              opacity: 0,
              x: p.dx,
              y: p.dy,
              scale: 0.25,
              rotate: p.rotate + 45,
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.46, ease: [0.22, 1, 0.36, 1] }}
            style={{
              left: p.x,
              top: p.y,
              width: p.size,
              height: p.size,
              backgroundColor: p.isCore ? "#C4B5FD" : "#0B0714",
              border: p.isCore
                ? "1px solid #F5F3FF"
                : "1px solid rgba(139, 92, 246, 0.85)",
              boxShadow: p.isCore
                ? "0 0 8px rgba(168, 85, 247, 0.9), 0 0 3px #FFFFFF"
                : "0 0 6px rgba(91, 33, 182, 0.65)",
            }}
            className="fixed -translate-x-1/2 -translate-y-1/2 will-change-transform"
          />
        ))}
      </AnimatePresence>

      {/* 2. Floating 3x3x3 Rubik's Kurohitsugi Cube (1:1 instant pointer tracking) */}
      <motion.div
        style={{ x: rawX, y: rawY }}
        animate={{ opacity: cursorOpacity }}
        transition={{ duration: 0.16 }}
        className="fixed top-0 left-0 -translate-x-1/2 -translate-y-1/2 will-change-transform"
      >
        {/* 3D Perspective Stage */}
        <motion.div
          animate={{ scale: cursorScale }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          style={{
            width: STAGE_SIZE,
            height: STAGE_SIZE,
            perspective: 240,
          }}
          className="relative"
        >
          {/* Whole-cube gentle ambient tumble (pauses on hover so only one Rubik's layer twists at a time) */}
          <div
            className="kurohitsugi-cube-spin relative h-full w-full"
            style={{
              animationPlayState: isHovering ? "paused" : "running",
            }}
          >
            {/* Luminous Inner Reiatsu Core */}
            <span
              className="absolute inset-0 m-auto rounded-full"
              style={{
                width: isHovering ? 12 : 9,
                height: isHovering ? 12 : 9,
                background:
                  "radial-gradient(circle, #FFFFFF 0%, #DDD6FE 42%, #7C3AED 78%, transparent 100%)",
                boxShadow: isHovering
                  ? "0 0 14px 3px rgba(196, 181, 253, 0.95), 0 0 22px rgba(91, 33, 182, 0.85)"
                  : "0 0 9px 1px rgba(167, 139, 250, 0.75)",
              }}
            />

            {/* Static cubies (all 26 at rest, or the 17 stationary cubies during a layer twist) */}
            <div
              style={{
                position: "absolute",
                left: "50%",
                top: "50%",
                width: 0,
                height: 0,
                transformStyle: "preserve-3d",
              }}
            >
              {staticCubies.map((cubie) => (
                <Cubie key={cubie.id} cubie={cubie} isHovering={isHovering} />
              ))}
            </div>

            {/* Single-layer Rubik's pivot (9 cubies rotating 90° around the cube center) */}
            {activeMove && (
              <motion.div
                key={activeMove.id}
                initial={{ rotateX: 0, rotateY: 0, rotateZ: 0 }}
                animate={pivotAnimate}
                transition={{
                  duration: MOVE_DURATION_MS / 1000,
                  ease: [0.25, 0.1, 0.25, 1],
                }}
                style={{
                  position: "absolute",
                  left: "50%",
                  top: "50%",
                  width: 0,
                  height: 0,
                  transformStyle: "preserve-3d",
                }}
              >
                {rotatingCubies.map((cubie) => (
                  <Cubie key={cubie.id} cubie={cubie} isHovering={isHovering} />
                ))}
              </motion.div>
            )}
          </div>
        </motion.div>
      </motion.div>

      {/* 3. Kurohitsugi Black Coffin Click Pulse */}
      <AnimatePresence>
        {pulses.map((pulse) => (
          <div
            key={pulse.id}
            style={{ left: pulse.x, top: pulse.y }}
            className="fixed -translate-x-1/2 -translate-y-1/2"
          >
            {/* Outer obsidian coffin seal expanding & dissolving */}
            <motion.div
              initial={{ opacity: 0.9, scale: 0.35 }}
              animate={{ opacity: 0, scale: 1.85 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
              style={{
                boxShadow: "0 0 14px rgba(124, 58, 237, 0.55)",
              }}
              className="h-10 w-10 border border-accent bg-ink/10 will-change-transform"
            />
            {/* Inner rotated Aizen Violet gravity seal */}
            <motion.div
              initial={{ opacity: 0.95, scale: 0.25, rotate: 45 }}
              animate={{ opacity: 0, scale: 1.45, rotate: 90 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0 m-auto h-6 w-6 border border-[#C4B5FD] will-change-transform"
            />
            {/* Brief white-violet core flash */}
            <motion.div
              initial={{ opacity: 0.9, scale: 0.2 }}
              animate={{ opacity: 0, scale: 1.6 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.28, ease: "easeOut" }}
              style={{
                background:
                  "radial-gradient(circle, rgba(245, 243, 255, 0.9) 0%, rgba(168, 85, 247, 0.5) 45%, transparent 75%)",
              }}
              className="absolute inset-0 m-auto h-8 w-8 rounded-full will-change-transform"
            />
          </div>
        ))}
      </AnimatePresence>
    </div>
  );
}

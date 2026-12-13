"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
} from "framer-motion";

interface SlateParticle {
  id: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  w: number;
  h: number;
  isViolet: boolean;
}

interface CoffinPulse {
  id: number;
  x: number;
  y: number;
}

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], input, textarea, select, [data-cursor="interactive"]';

/**
 * Kurohitsugi (Hadō #90) Editorial Cursor:
 * - Architectural 4-corner sealing bracket reticle that locks onto interactive elements
 * - Sparse vertical obsidian & Aizen Violet slate micro-shards trailing movement
 * - Crisp miniature Black Coffin implosion + lance pulse on click
 * - Auto-disabled on touch devices and prefers-reduced-motion
 */
export default function EditorialCursor() {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  const [slates, setSlates] = useState<SlateParticle[]>([]);
  const [pulses, setPulses] = useState<CoffinPulse[]>([]);

  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);

  const springX = useSpring(rawX, { stiffness: 360, damping: 30, mass: 0.35 });
  const springY = useSpring(rawY, { stiffness: 360, damping: 30, mass: 0.35 });

  const lastSpawnRef = useRef(0);
  const lastPosRef = useRef({ x: 0, y: 0 });
  const idCounterRef = useRef(0);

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

    const handleMouseMove = (e: MouseEvent) => {
      const { clientX: x, clientY: y } = e;
      rawX.set(x);
      rawY.set(y);
      setVisible(true);

      const target = e.target as HTMLElement | null;
      setIsHovering(Boolean(target?.closest(INTERACTIVE_SELECTOR)));

      // Spawn sparse Kurohitsugi obsidian slate micro-shards on meaningful motion
      const now = performance.now();
      const dist = Math.hypot(
        x - lastPosRef.current.x,
        y - lastPosRef.current.y
      );

      if (now - lastSpawnRef.current > 42 && dist > 14) {
        lastSpawnRef.current = now;
        lastPosRef.current = { x, y };

        const id = ++idCounterRef.current;
        const particle: SlateParticle = {
          id,
          x: x + (Math.random() - 0.5) * 10,
          y: y + (Math.random() - 0.5) * 10,
          dx: (Math.random() - 0.5) * 14,
          dy: -(12 + Math.random() * 16), // Subtle upward gravity surge
          w: Math.random() > 0.5 ? 2.5 : 3.5,
          h: 5 + Math.random() * 5,
          isViolet: Math.random() < 0.32,
        };

        setSlates((prev) => [...prev.slice(-11), particle]);
        setTimeout(() => {
          setSlates((prev) => prev.filter((item) => item.id !== id));
        }, 480);
      }
    };

    const handleMouseDown = (e: MouseEvent) => {
      setIsPressed(true);
      const id = ++idCounterRef.current;
      setPulses((prev) => [...prev.slice(-2), { id, x: e.clientX, y: e.clientY }]);
      setTimeout(() => {
        setPulses((prev) => prev.filter((item) => item.id !== id));
      }, 420);
    };

    const handleMouseUp = () => setIsPressed(false);

    const handleMouseLeave = () => {
      setVisible(false);
      setIsPressed(false);
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("mousedown", handleMouseDown, { passive: true });
    window.addEventListener("mouseup", handleMouseUp, { passive: true });
    document.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("mouseup", handleMouseUp);
      document.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, [rawX, rawY]);

  if (!enabled) return null;

  const bracketColor = isHovering ? "border-accent" : "border-ink/45";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9998] overflow-hidden"
    >
      {/* 1. Kurohitsugi Obsidian Slate Trail */}
      <AnimatePresence>
        {slates.map((p) => (
          <motion.span
            key={p.id}
            initial={{ opacity: 0.78, x: 0, y: 0, scaleY: 0.6 }}
            animate={{ opacity: 0, x: p.dx, y: p.dy, scaleY: 1.15 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.44, ease: [0.22, 1, 0.36, 1] }}
            style={{
              left: p.x,
              top: p.y,
              width: p.w,
              height: p.h,
              backgroundColor: p.isViolet ? "#5B21B6" : "#0A0A0A",
              boxShadow: p.isViolet
                ? "0 0 6px rgba(91, 33, 182, 0.45)"
                : "none",
            }}
            className="fixed -translate-x-1/2 -translate-y-1/2 will-change-transform"
          />
        ))}
      </AnimatePresence>

      {/* 2. Kurohitsugi 4-Corner Sealing Reticle */}
      <motion.div
        style={{ x: springX, y: springY }}
        animate={{ opacity: visible ? 1 : 0 }}
        transition={{ duration: 0.16 }}
        className="fixed top-0 left-0 -translate-x-1/2 -translate-y-1/2 will-change-transform"
      >
        <motion.div
          animate={{
            width: isHovering ? 34 : 22,
            height: isHovering ? 34 : 22,
            scale: isPressed ? 0.76 : 1,
            backgroundColor: isHovering
              ? "rgba(91, 33, 182, 0.06)"
              : "rgba(10, 10, 10, 0)",
          }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="relative"
        >
          {/* Four sharp architectural coffin corners */}
          <span
            className={`absolute top-0 left-0 h-2 w-2 border-t-[1.5px] border-l-[1.5px] transition-colors duration-200 ${bracketColor}`}
          />
          <span
            className={`absolute top-0 right-0 h-2 w-2 border-t-[1.5px] border-r-[1.5px] transition-colors duration-200 ${bracketColor}`}
          />
          <span
            className={`absolute bottom-0 left-0 h-2 w-2 border-b-[1.5px] border-l-[1.5px] transition-colors duration-200 ${bracketColor}`}
          />
          <span
            className={`absolute right-0 bottom-0 h-2 w-2 border-r-[1.5px] border-b-[1.5px] transition-colors duration-200 ${bracketColor}`}
          />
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
            {/* Outer obsidian coffin box expanding & dissolving */}
            <motion.div
              initial={{ opacity: 0.85, scale: 0.45 }}
              animate={{ opacity: 0, scale: 1.55 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
              className="h-9 w-9 border border-ink bg-ink/10 will-change-transform"
            />
            {/* Inner Aizen Violet gravity seal */}
            <motion.div
              initial={{ opacity: 0.9, scale: 0.3, rotate: 45 }}
              animate={{ opacity: 0, scale: 1.25, rotate: 45 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0 m-auto h-6 w-6 border border-accent will-change-transform"
            />
          </div>
        ))}
      </AnimatePresence>
    </div>
  );
}

"use client";

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useRef,
  useEffect,
  ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";

export type TransitionPhase = "idle" | "fracturing" | "shattering";

interface TransitionContextType {
  phase: TransitionPhase;
  isTransitioning: boolean;
  navigateTo: (href: string) => void;
}

const TransitionContext = createContext<TransitionContextType | undefined>(
  undefined
);

const FRACTURE_MS = 260;
const SETTLE_MS = 70;
const SHATTER_MS = 480;
const SAFETY_FALLBACK_MS = 800;
const SHATTER_CHANCE = 0.3;

export function TransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [phase, setPhase] = useState<TransitionPhase>("idle");

  const phaseRef = useRef<TransitionPhase>("idle");
  const justShatteredRef = useRef(false);
  const initialPathnameRef = useRef(pathname);
  const targetPathRef = useRef<string | null>(null);
  const navTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const outTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const safetyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearAllTimers = useCallback(() => {
    if (navTimerRef.current) clearTimeout(navTimerRef.current);
    if (outTimerRef.current) clearTimeout(outTimerRef.current);
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    if (safetyTimerRef.current) clearTimeout(safetyTimerRef.current);
    navTimerRef.current = null;
    outTimerRef.current = null;
    idleTimerRef.current = null;
    safetyTimerRef.current = null;
  }, []);

  const beginShatter = useCallback(() => {
    if (phaseRef.current !== "fracturing") return;
    if (safetyTimerRef.current) {
      clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }

    outTimerRef.current = setTimeout(() => {
      phaseRef.current = "shattering";
      setPhase("shattering");

      idleTimerRef.current = setTimeout(() => {
        phaseRef.current = "idle";
        targetPathRef.current = null;
        setPhase("idle");
      }, SHATTER_MS);
    }, SETTLE_MS);
  }, []);

  const navigateTo = useCallback(
    (href: string) => {
      if (!href || href === pathname) return;

      // Respect reduced motion preference
      if (
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        router.push(href);
        return;
      }

      if (phaseRef.current !== "idle") return;

      // 100% shatter when navigating to or from the landing page; ~30% with 1-click cooldown between inner pages
      const normalizedHref = href.split("?")[0].split("#")[0];
      const touchesLanding = pathname === "/" || normalizedHref === "/";
      const shouldShatter =
        touchesLanding ||
        (!justShatteredRef.current && Math.random() < SHATTER_CHANCE);

      if (!shouldShatter) {
        justShatteredRef.current = false;
        router.push(href);
        window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
        return;
      }

      justShatteredRef.current = true;
      clearAllTimers();
      targetPathRef.current = href;
      phaseRef.current = "fracturing";
      setPhase("fracturing");

      // Navigate once the fractured veil is fully opaque
      navTimerRef.current = setTimeout(() => {
        router.push(href);
        window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
      }, FRACTURE_MS);

      // Guarantee unlock even if route resolution is slow
      safetyTimerRef.current = setTimeout(() => {
        beginShatter();
      }, SAFETY_FALLBACK_MS);
    },
    [pathname, router, clearAllTimers, beginShatter]
  );

  // Trigger shatter reveal on initial load / refresh of the home page (Strict Mode safe)
  useEffect(() => {
    if (initialPathnameRef.current !== "/") return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    phaseRef.current = "fracturing";
    setPhase("fracturing");

    let t2: ReturnType<typeof setTimeout> | null = null;
    const t1 = setTimeout(() => {
      phaseRef.current = "shattering";
      setPhase("shattering");

      t2 = setTimeout(() => {
        phaseRef.current = "idle";
        setPhase("idle");
      }, SHATTER_MS);
    }, 220);

    return () => {
      clearTimeout(t1);
      if (t2) clearTimeout(t2);
    };
  }, []);

  // Trigger shatter as soon as the new pathname mounts
  useEffect(() => {
    if (phaseRef.current === "fracturing" && targetPathRef.current) {
      const normalizedTarget = targetPathRef.current.split("?")[0].split("#")[0];
      if (pathname === normalizedTarget) {
        beginShatter();
      }
    }
  }, [pathname, beginShatter]);

  useEffect(() => {
    return () => clearAllTimers();
  }, [clearAllTimers]);

  return (
    <TransitionContext.Provider
      value={{
        phase,
        isTransitioning: phase !== "idle",
        navigateTo,
      }}
    >
      {children}
    </TransitionContext.Provider>
  );
}

export function useTransitionContext() {
  const context = useContext(TransitionContext);
  if (context === undefined) {
    throw new Error(
      "useTransitionContext must be used within a TransitionProvider"
    );
  }
  return context;
}

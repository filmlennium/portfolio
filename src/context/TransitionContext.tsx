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
export type TransitionEffect = "kyoka" | "slash";
export type NavigationSource = "default" | "navbar";

export interface NavigateOptions {
  source?: NavigationSource;
}

interface TransitionContextType {
  phase: TransitionPhase;
  effect: TransitionEffect;
  isTransitioning: boolean;
  navigateTo: (href: string, options?: NavigateOptions) => void;
}

const TransitionContext = createContext<TransitionContextType | undefined>(
  undefined
);

const KYOKA_FRACTURE_MS = 290;
const KYOKA_SETTLE_MS = 85;
const KYOKA_SHATTER_MS = 620;

const SLASH_STRIKE_MS = 310;
const SLASH_SETTLE_MS = 90;
const SLASH_SPLIT_MS = 680;

const SAFETY_FALLBACK_MS = 950;
const SHATTER_CHANCE = 0.3;

export function TransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [phase, setPhase] = useState<TransitionPhase>("idle");
  const [effect, setEffect] = useState<TransitionEffect>("kyoka");

  const phaseRef = useRef<TransitionPhase>("idle");
  const effectRef = useRef<TransitionEffect>("kyoka");
  const hasLandedHomeRef = useRef(pathname === "/");
  const hasUsedFirstNavSlashRef = useRef(false);
  const justShatteredRef = useRef(false);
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

    const activeEffect = effectRef.current;
    const settleMs =
      activeEffect === "slash" ? SLASH_SETTLE_MS : KYOKA_SETTLE_MS;
    const exitMs =
      activeEffect === "slash" ? SLASH_SPLIT_MS : KYOKA_SHATTER_MS;

    outTimerRef.current = setTimeout(() => {
      phaseRef.current = "shattering";
      setPhase("shattering");

      idleTimerRef.current = setTimeout(() => {
        phaseRef.current = "idle";
        targetPathRef.current = null;
        setPhase("idle");
      }, exitMs);
    }, settleMs);
  }, []);

  const navigateTo = useCallback(
    (href: string, options?: NavigateOptions) => {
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

      const normalizedHref = href.split("?")[0].split("#")[0];
      if (normalizedHref === pathname) return;

      // After landing on `/` for the first time, the first navbar click triggers
      // the Zanpakutō sword-slash transition that cuts the target in two upon landing.
      const isNavbarClick = options?.source === "navbar";
      const shouldSlash =
        isNavbarClick &&
        hasLandedHomeRef.current &&
        !hasUsedFirstNavSlashRef.current;

      if (shouldSlash) {
        hasUsedFirstNavSlashRef.current = true;
        justShatteredRef.current = true;
        clearAllTimers();
        targetPathRef.current = href;
        effectRef.current = "slash";
        setEffect("slash");
        phaseRef.current = "fracturing";
        setPhase("fracturing");

        navTimerRef.current = setTimeout(() => {
          router.push(href);
          window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
        }, SLASH_STRIKE_MS);

        safetyTimerRef.current = setTimeout(() => {
          beginShatter();
        }, SAFETY_FALLBACK_MS);
        return;
      }

      // 100% shatter when navigating to or from the landing page; ~30% with 1-click cooldown between inner pages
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
      effectRef.current = "kyoka";
      setEffect("kyoka");
      phaseRef.current = "fracturing";
      setPhase("fracturing");

      // Navigate once the fractured veil is fully opaque
      navTimerRef.current = setTimeout(() => {
        router.push(href);
        window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
      }, KYOKA_FRACTURE_MS);

      // Guarantee unlock even if route resolution is slow
      safetyTimerRef.current = setTimeout(() => {
        beginShatter();
      }, SAFETY_FALLBACK_MS);
    },
    [pathname, router, clearAllTimers, beginShatter]
  );

  // Track when the user has landed on `/` for the first time
  useEffect(() => {
    if (pathname === "/" && !hasLandedHomeRef.current) {
      hasLandedHomeRef.current = true;
    }
  }, [pathname]);

  // Initial load / refresh of `/` is handled by StandAtTheTopIntro;
  // first navbar navigation after landing on `/` uses SwordSlashTransition,
  // and subsequent route navigations continue using Kyōka Suigetsu shatter.

  // Trigger shatter/split as soon as the new pathname mounts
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
        effect,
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

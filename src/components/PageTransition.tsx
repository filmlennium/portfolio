"use client";

import { motion, useReducedMotion } from "framer-motion";
import { usePathname } from "next/navigation";
import { ReactNode, useRef } from "react";

interface PageTransitionProps {
  children: ReactNode;
}

export default function PageTransition({ children }: PageTransitionProps) {
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();
  const initialPathnameRef = useRef(pathname);

  // On initial load of `/`, StandAtTheTopIntro renders a full-viewport `fixed`
  // overlay inside the page. Applying `opacity: 0` or `transform: translateY(...)`
  // on an ancestor traps `position: fixed` inside `<main>` (shifted down by the
  // navbar) and flashes the page before snapping. Skip the wrapper animation on
  // the initial `/` mount only.
  const skipInitialAnimation =
    prefersReducedMotion ||
    (pathname === "/" && initialPathnameRef.current === "/");

  if (skipInitialAnimation) {
    return <div key={pathname}>{children}</div>;
  }

  return (
    <motion.div
      key={pathname}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.42,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      {children}
    </motion.div>
  );
}

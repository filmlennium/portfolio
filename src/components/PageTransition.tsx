// src/components/PageTransition.tsx
"use client";

import { motion, AnimatePresence } from "framer-motion";
import { usePathname } from "next/navigation";
import { ReactNode } from "react";
import { useTransitionContext } from "../context/TransitionContext";

interface PageTransitionProps {
  children: ReactNode;
}

export default function PageTransition({ children }: PageTransitionProps) {
  const pathname = usePathname();
  const { isTransitioning } = useTransitionContext();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={pathname}
        initial={isTransitioning ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={
          isTransitioning
            ? { opacity: 1, y: 0, transition: { duration: 0 } }
            : { opacity: 0, y: -20 }
        }
        transition={{
          duration: isTransitioning ? 0 : 0.4,
          ease: [0.22, 1, 0.36, 1],
        }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

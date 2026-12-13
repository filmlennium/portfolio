"use client";

import React, { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";

const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

interface RevealTextProps {
  children: ReactNode;
  delay?: number;
  className?: string;
}

/**
 * Masked upward text reveal — crisp editorial entrance.
 */
export function RevealText({
  children,
  delay = 0,
  className = "",
}: RevealTextProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div className={`overflow-hidden ${className}`}>
      <motion.div
        initial={{ y: "100%", opacity: 0.01 }}
        animate={{ y: "0%", opacity: 1 }}
        transition={{ duration: 0.62, delay, ease: EDITORIAL_EASE }}
      >
        {children}
      </motion.div>
    </div>
  );
}

interface HairlineRuleProps {
  delay?: number;
  className?: string;
}

/**
 * Self-drawing 1px architectural divider.
 */
export function HairlineRule({
  delay = 0,
  className = "",
}: HairlineRuleProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      aria-hidden="true"
      initial={prefersReducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.7, delay, ease: EDITORIAL_EASE }}
      className={`h-px w-full origin-left bg-rule ${className}`}
    />
  );
}

interface FadeInProps {
  children: ReactNode;
  delay?: number;
  className?: string;
}

/**
 * Subtle upward settle for sections and grid items.
 */
export function FadeIn({
  children,
  delay = 0,
  className = "",
}: FadeInProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.48, delay, ease: EDITORIAL_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

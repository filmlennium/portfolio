// src/app/page.tsx
"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import TransitionLink from "../components/ui/TransitionLink";
import { RevealText, HairlineRule } from "../components/ui/EditorialMotion";
import { projectsData } from "../data/projects";
import { experiencesData } from "../data/experiences";
import { achievementsData } from "../data/achievements";
import { eventsData } from "../data/events";

const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

const DIRECTORY = [
  { label: "About", href: "/about", meta: "Profile & Skills" },
  {
    label: "Experience",
    href: "/experience",
    meta: `${experiencesData.length} Roles`,
  },
  {
    label: "Projects",
    href: "/projects",
    meta: `${projectsData.length} Works`,
  },
  {
    label: "Achievements",
    href: "/achievements",
    meta: `${achievementsData.length} Honors`,
  },
  {
    label: "Events",
    href: "/events",
    meta: `${eventsData.length} Activities`,
  },
];

export default function Home() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="relative flex min-h-[calc(100vh-4rem)] flex-col justify-between overflow-hidden bg-paper">
      {/* Architectural diagonal slash line — subtle Kubo cover geometry */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
        preserveAspectRatio="none"
        viewBox="0 0 1440 900"
      >
        <motion.line
          x1="1080"
          y1="0"
          x2="460"
          y2="900"
          stroke="#E4E4E7"
          strokeWidth="1"
          initial={prefersReducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.05, delay: 0.12, ease: EDITORIAL_EASE }}
        />
        <motion.line
          x1="1096"
          y1="0"
          x2="476"
          y2="900"
          stroke="#5B21B6"
          strokeWidth="1"
          strokeOpacity="0.22"
          initial={prefersReducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.15, delay: 0.22, ease: EDITORIAL_EASE }}
        />
      </svg>

      {/* Main Volume-Cover Composition */}
      <section className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-5 py-14 md:px-10 md:py-20">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[1fr_auto]">
          {/* Primary Typographic Column */}
          <div className="max-w-3xl">
            <RevealText delay={0.04}>
              <h1 className="font-display text-5xl font-bold leading-[0.98] tracking-[-0.03em] text-ink sm:text-6xl md:text-7xl lg:text-[5.25rem]">
                Waranthorn
                <br />
                Chansawang
              </h1>
            </RevealText>

            <motion.p
              initial={
                prefersReducedMotion ? false : { opacity: 0, y: 12 }
              }
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.2, ease: EDITORIAL_EASE }}
              className="mt-7 max-w-xl text-base leading-relaxed text-ink-secondary md:text-lg"
            >
              Computer Engineer from Chulalongkorn University focused on
              business analysis—translating technical depth into clear,
              measurable business outcomes.
            </motion.p>

            {/* Primary Actions */}
            <motion.div
              initial={
                prefersReducedMotion ? false : { opacity: 0, y: 12 }
              }
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.3, ease: EDITORIAL_EASE }}
              className="mt-9 flex flex-wrap items-center gap-4"
            >
              <TransitionLink
                href="/projects"
                className="group inline-flex items-center gap-3 border border-ink bg-ink px-6 py-3.5 text-xs font-semibold tracking-[0.1em] text-paper uppercase transition-colors duration-200 hover:border-accent hover:bg-accent"
              >
                <span>Selected Projects</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </TransitionLink>

              <a
                href="/Waranthorn-Chansawang-resume.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2.5 border border-ink bg-paper px-6 py-3.5 text-xs font-semibold tracking-[0.1em] text-ink uppercase transition-colors duration-200 hover:bg-ink hover:text-paper"
              >
                <span>Resume</span>
                <ArrowUpRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </a>
            </motion.div>

            {/* Mobile Japanese Motto Anchor */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="mt-10 flex items-center gap-3 lg:hidden"
            >
              <span className="h-2.5 w-2.5 bg-accent" aria-hidden="true" />
              <span className="font-jp text-lg font-medium tracking-[0.3em] text-ink">
                妥協は死
              </span>
              <span className="h-px flex-1 bg-rule" aria-hidden="true" />
            </motion.div>
          </div>

          {/* Desktop Vertical Japanese Motto Seal (Bleach Volume Cover Spine) */}
          <motion.aside
            initial={
              prefersReducedMotion ? false : { opacity: 0, y: -16 }
            }
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.25, ease: EDITORIAL_EASE }}
            aria-label="Personal motto: Compromise is death"
            className="hidden flex-col items-center gap-5 lg:flex"
          >
            <span className="h-10 w-px bg-ink/25" aria-hidden="true" />
            <p className="writing-vertical font-jp text-3xl font-medium tracking-[0.35em] text-ink select-none">
              妥協は死
            </p>
            <span
              className="h-3 w-3 border border-accent bg-accent"
              aria-hidden="true"
            />
            <span className="h-16 w-px bg-rule" aria-hidden="true" />
          </motion.aside>
        </div>
      </section>

      {/* Bottom Hairline Directory Strip */}
      <section className="relative z-10 mx-auto w-full max-w-6xl px-5 pb-12 md:px-10 md:pb-16">
        <HairlineRule delay={0.32} />
        <div className="grid grid-cols-2 divide-y divide-rule sm:grid-cols-5 sm:divide-x sm:divide-y-0">
          {DIRECTORY.map((item, idx) => (
            <motion.div
              key={item.href}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.45,
                delay: 0.36 + idx * 0.04,
                ease: EDITORIAL_EASE,
              }}
            >
              <TransitionLink
                href={item.href}
                className="group flex h-full flex-col justify-between px-3 py-5 transition-colors duration-200 hover:bg-paper-subtle sm:px-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-sm font-semibold tracking-tight text-ink transition-colors group-hover:text-accent">
                    {item.label}
                  </span>
                  <ArrowRight
                    className="h-3.5 w-3.5 text-ink-muted transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-accent"
                    aria-hidden="true"
                  />
                </div>
                <span className="mt-2 font-mono text-xs tabular-nums text-ink-muted">
                  {item.meta}
                </span>
              </TransitionLink>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}

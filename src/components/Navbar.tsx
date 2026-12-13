// src/components/Navbar.tsx
"use client";

import React, { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, X } from "lucide-react";
import TransitionLink from "./ui/TransitionLink";

interface NavItem {
  label: string;
  path: string;
  isExternal?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { label: "About", path: "/about" },
  { label: "Experience", path: "/experience" },
  { label: "Achievements", path: "/achievements" },
  { label: "Projects", path: "/projects" },
  { label: "Events", path: "/events" },
  { label: "Contact", path: "/contact" },
];

// Ultra-thin vertical Reiatsu wisps pinned strictly to the outer left & right edges
const NAV_REIATSU_LANCES = [
  { side: "left" as const, offset: 3, w: 1.5, h: 18, dur: "1.8s", delay: "0.0s", opacity: 0.55 },
  { side: "left" as const, offset: 7, w: 1, h: 14, dur: "2.15s", delay: "0.65s", opacity: 0.35 },
  { side: "right" as const, offset: 3, w: 1.5, h: 18, dur: "1.9s", delay: "0.3s", opacity: 0.55 },
  { side: "right" as const, offset: 7, w: 1, h: 14, dur: "2.25s", delay: "0.95s", opacity: 0.35 },
] as const;

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [hoveredPath, setHoveredPath] = useState<string | null>(null);
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();

  const activePath = NAV_ITEMS.some((item) => item.path === pathname)
    ? pathname
    : null;
  const indicatorPath = hoveredPath ?? activePath;

  const indicatorTransition = prefersReducedMotion
    ? { duration: 0 }
    : {
        type: "spring" as const,
        stiffness: 460,
        damping: 35,
        mass: 0.7,
      };

  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMenuOpen]);

  // Close mobile menu and clear hover state on route change
  useEffect(() => {
    setIsMenuOpen(false);
    setHoveredPath(null);
  }, [pathname]);

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-40 h-16 border-b border-rule bg-paper/90 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between px-5 md:px-10">
          {/* Brand Chess Mark & Wordmark */}
          <TransitionLink
            href="/"
            transitionSource="navbar"
            className="group inline-flex items-center gap-2.5 focus-visible:outline-accent"
          >
            <img
              src="/favicon.ico"
              alt="Waranthorn logo"
              width={32}
              height={32}
              className="h-8 w-8 object-contain transition-transform duration-300 group-hover:scale-105"
            />
            <span className="font-display text-sm font-bold tracking-[0.14em] text-ink uppercase">
              Waranthorn
            </span>
          </TransitionLink>

          {/* Desktop Navigation */}
          <div className="hidden items-center md:flex">
            <LayoutGroup id="navbar-desktop">
              <div
                className="flex items-center gap-0.5"
                onMouseLeave={() => setHoveredPath(null)}
                onBlur={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget)) {
                    setHoveredPath(null);
                  }
                }}
              >
                {NAV_ITEMS.map((item) => {
                  const isActive = pathname === item.path;
                  const isHovered = hoveredPath === item.path;
                  const isIndicatorHere = indicatorPath === item.path;
                  const isDimmed = hoveredPath !== null && !isHovered;

                  return (
                    <TransitionLink
                      key={item.path}
                      href={item.path}
                      transitionSource="navbar"
                      onMouseEnter={() => setHoveredPath(item.path)}
                      onFocus={() => setHoveredPath(item.path)}
                      className={`relative px-3.5 py-2 text-sm font-medium transition-colors duration-200 ${
                        isHovered || (isActive && hoveredPath === null)
                          ? "text-ink"
                          : isActive && isDimmed
                            ? "text-ink/70"
                            : isDimmed
                              ? "text-ink-muted/45"
                              : "text-ink-muted hover:text-ink"
                      }`}
                    >
                      <AnimatePresence>
                        {isHovered && (
                          <motion.span
                            layoutId="nav-hover-highlight"
                            aria-hidden="true"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{
                              layout: indicatorTransition,
                              opacity: { duration: prefersReducedMotion ? 0 : 0.16 },
                            }}
                            className="pointer-events-none absolute inset-0 overflow-hidden border border-accent/25"
                          >
                            {/* Edge-only rising Reiatsu wisps flanking the text */}
                            {!prefersReducedMotion &&
                              NAV_REIATSU_LANCES.map((lance, idx) => (
                                <span
                                  key={`nav-lance-${idx}`}
                                  className="nav-reiatsu-lance absolute bottom-0 will-change-transform"
                                  style={
                                    {
                                      [lance.side]: `${lance.offset}px`,
                                      width: lance.w,
                                      height: lance.h,
                                      clipPath:
                                        "polygon(50% 0%, 100% 42%, 50% 100%, 0% 42%)",
                                      background:
                                        "linear-gradient(180deg, rgba(168,85,247,0) 0%, #7C3AED 45%, #5B21B6 85%, rgba(91,33,182,0) 100%)",
                                      "--nav-lance-dur": lance.dur,
                                      "--nav-lance-delay": lance.delay,
                                      "--nav-lance-opacity": lance.opacity,
                                    } as React.CSSProperties
                                  }
                                />
                              ))}
                          </motion.span>
                        )}
                      </AnimatePresence>

                      <span className="relative z-10">{item.label}</span>

                      <AnimatePresence>
                        {isIndicatorHere && (
                          <motion.span
                            layoutId="nav-active-underline"
                            aria-hidden="true"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{
                              layout: indicatorTransition,
                              opacity: { duration: prefersReducedMotion ? 0 : 0.16 },
                            }}
                            className="pointer-events-none absolute right-3.5 bottom-0.5 left-3.5 z-10 h-[2px] bg-accent"
                          />
                        )}
                      </AnimatePresence>
                    </TransitionLink>
                  );
                })}
              </div>
            </LayoutGroup>

            <a
              href="/Waranthorn-Chansawang-resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="group ml-4 inline-flex items-center gap-1.5 border border-ink bg-ink px-4 py-1.5 text-xs font-semibold tracking-[0.08em] text-paper uppercase transition-colors duration-200 hover:border-accent hover:bg-accent"
            >
              <span>Resume</span>
              <ArrowUpRight
                className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </a>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setIsMenuOpen((prev) => !prev)}
            className="relative z-50 flex h-10 w-10 items-center justify-center md:hidden"
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMenuOpen}
          >
            <div className="flex w-5 flex-col gap-1.5">
              <span
                className={`block h-[1.5px] w-full bg-ink transition-transform duration-300 ${
                  isMenuOpen ? "translate-y-[3.5px] rotate-45" : ""
                }`}
              />
              <span
                className={`block h-[1.5px] w-full bg-ink transition-transform duration-300 ${
                  isMenuOpen ? "-translate-y-[3.5px] -rotate-45" : ""
                }`}
              />
            </div>
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setIsMenuOpen(false)}
              className="fixed inset-0 z-40 bg-ink/40 backdrop-blur-[2px] md:hidden"
            />

            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-y-0 right-0 z-50 flex w-full max-w-xs flex-col justify-between border-l border-rule bg-paper px-6 pb-8 md:hidden"
            >
              <div>
                <div className="flex h-16 items-center justify-between border-b border-rule">
                  <span className="font-display text-xs font-bold tracking-[0.14em] text-ink uppercase">
                    Menu
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsMenuOpen(false)}
                    aria-label="Close navigation menu"
                    className="inline-flex h-9 w-9 items-center justify-center border border-rule bg-surface text-ink transition-colors hover:border-ink hover:bg-ink hover:text-paper"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="mt-4 flex flex-col">
                {NAV_ITEMS.map((item, idx) => {
                  const isActive = pathname === item.path;
                  return (
                    <motion.div
                      key={item.path}
                      initial={{ opacity: 0, x: 16 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        delay: 0.04 * idx,
                        duration: 0.28,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                    >
                      <TransitionLink
                        href={item.path}
                        transitionSource="navbar"
                        onClick={() => setIsMenuOpen(false)}
                        className={`flex items-center justify-between border-b border-rule py-4 font-display text-lg font-semibold tracking-tight transition-colors ${
                          isActive ? "text-accent" : "text-ink hover:text-accent"
                        }`}
                      >
                        <span>{item.label}</span>
                        {isActive && (
                          <span className="h-1.5 w-1.5 bg-accent" />
                        )}
                      </TransitionLink>
                    </motion.div>
                  );
                })}

                <a
                  href="/Waranthorn-Chansawang-resume.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setIsMenuOpen(false)}
                  className="mt-6 inline-flex items-center justify-center gap-2 border border-ink bg-ink px-5 py-3 text-xs font-semibold tracking-[0.1em] text-paper uppercase transition-colors hover:border-accent hover:bg-accent"
                >
                  <span>View Resume</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-rule pt-4 text-xs text-ink-muted">
                <span className="font-jp tracking-widest text-ink">妥協は死</span>
                <span>Bangkok, TH</span>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

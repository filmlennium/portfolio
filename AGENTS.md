# AGENTS.md

Project conventions and unwritten constraints for Waranthorn Chansawang's portfolio (Next.js App Router, Tailwind CSS v3, Framer Motion).

## Design System — TYBW Editorial

- **Visual world:** Stark *Bleach* (TYBW) editorial minimalism tailored for engineering and business-analyst recruiters—gallery paper (`--paper`), sumi ink (`--ink`), `1px` hairline dividers (`--rule`), sharp corners (`rounded-none`), and a single **Aizen Violet** accent (`--accent`, `#5B21B6`).
- **Color tokens & Tailwind v3:** Tokens in `src/app/globals.css` are stored as RGB channel triplets so Tailwind opacity modifiers (`bg-ink/85`, `bg-paper/90`, `border-rule/70`) resolve properly. Keep `tailwind.config.js` and `tailwind.config.ts` in sync whenever adding or renaming tokens.
- **Typography:** Loaded via `next/font/google` in `src/app/layout.tsx`: `Archivo` (`font-display`), `Plus Jakarta Sans` (`font-sans`), `JetBrains Mono` (`font-mono` with `tabular-nums` for dates, periods, and counts), and `Shippori Mincho` (`font-jp` for `妥協は死`).
- **Brand mark:** Use the original faceted chess icon at `public/favicon.ico` for both the navbar logo and browser tab favicon.
- **Layout discipline:** Let page headings carry their own weight without eyebrow/kicker labels above them, declare card elevation once via crisp `1px` borders, and use subtle monochrome-to-color hover reveals on project/event/achievement imagery.

## Motion & Signature Effects

- **Internal navigation:** Use `src/components/ui/TransitionLink.tsx` for internal links so route changes go through `TransitionContext`. External URLs, `mailto:`, `tel:`, and `.pdf` links bypass the transition automatically.
- **Kyōka Suigetsu shatter** (`src/context/TransitionContext.tsx`, `src/components/ui/KyokaTransition.tsx`): GPU-composited obsidian fracture veil and 8 deterministic polygon shards (zero `html2canvas` capture). Plays 100% on initial load/refresh of `/`, 100% when navigating to or from `/`, and ~30% with a 1-click cooldown between inner routes. Keep initial-load timers React 19 Strict Mode safe.
- **Kurohitsugi cursor** (`src/components/ui/EditorialCursor.tsx`): 4-corner sealing reticle, sparse vertical obsidian/violet slate trail, and Black Coffin click pulse. Must remain auto-disabled on touch devices (`(hover: hover) and (pointer: fine)`) and when `prefers-reduced-motion: reduce` is set.
- **Shared primitives:** Reuse `RevealText`, `HairlineRule`, and `FadeIn` from `src/components/ui/EditorialMotion.tsx` and animate modals with Framer Motion `AnimatePresence`.
- **Archived component:** `src/components/ui/CinematicIntro.tsx` (Three.js Kurohitsugi monolith) is intentionally kept dormant; leave it untouched unless asked.

## Content & Gotchas

- **Data source of truth:** Portfolio entries live in `src/data/` (`projects.ts`, `experiences.ts`, `achievements.ts`, `events.ts`). Add or edit entries there rather than hardcoding items in page components; the home directory strip derives its counts from these files.
- **Hydration safety:** Keep `suppressHydrationWarning` on `<html>` and `<body>` in `src/app/layout.tsx` to absorb browser-extension attributes (e.g., `one-sec-browser-extension-id`).
- **Verification:** Run `npx tsc --noEmit` after edits; `npm run build` fetches `next/font/google` assets and requires network access. Confirm zero horizontal overflow on both desktop (`1440px`) and mobile (`390px`) after layout changes.

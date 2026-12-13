// src/components/Footer.tsx
"use client";

import { ArrowUpRight } from "lucide-react";
import TransitionLink from "./ui/TransitionLink";

const SOCIAL_LINKS = [
  {
    name: "GitHub",
    url: "https://github.com/5hyfilm",
  },
  {
    name: "LinkedIn",
    url: "https://www.linkedin.com/in/waranthornchansawang/",
  },
  {
    name: "Email",
    url: "mailto:waranthorn_c@outlook.com",
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-rule bg-paper">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 md:flex-row md:items-center md:justify-between md:px-10">
        <div className="flex items-center gap-4">
          <span className="font-display text-sm font-bold tracking-[0.1em] text-ink uppercase">
            Waranthorn Chansawang
          </span>
          <span aria-hidden="true" className="h-3.5 w-px bg-rule" />
          <span className="font-jp text-xs tracking-widest text-ink-muted">
            妥協は死
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
          {SOCIAL_LINKS.map((link) => (
            <a
              key={link.name}
              href={link.url}
              target={link.url.startsWith("mailto:") ? undefined : "_blank"}
              rel={
                link.url.startsWith("mailto:")
                  ? undefined
                  : "noopener noreferrer"
              }
              className="editorial-link gap-1 text-ink-secondary transition-colors hover:text-ink"
            >
              <span>{link.name}</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
            </a>
          ))}
          <TransitionLink
            href="/contact"
            className="editorial-link text-ink-secondary transition-colors hover:text-accent"
          >
            Contact
          </TransitionLink>
        </div>
      </div>
    </footer>
  );
}

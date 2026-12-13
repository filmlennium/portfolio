// src/app/contact/page.tsx
"use client";

import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import {
  RevealText,
  HairlineRule,
  FadeIn,
} from "../../components/ui/EditorialMotion";

const CONTACT_DETAILS = [
  {
    label: "Email",
    value: "waranthorn_c@outlook.com",
    href: "mailto:waranthorn_c@outlook.com",
    icon: Mail,
  },
  {
    label: "Phone",
    value: "+66 830796796",
    href: "tel:+66830796796",
    icon: Phone,
  },
  {
    label: "Location",
    value: "Bangkok, Thailand",
    href: null,
    icon: MapPin,
  },
];

const SOCIALS = [
  {
    name: "LinkedIn",
    handle: "in/waranthornchansawang",
    url: "https://www.linkedin.com/in/waranthornchansawang/",
  },
  {
    name: "GitHub",
    handle: "github.com/5hyfilm",
    url: "https://github.com/5hyfilm",
  },
];

export default function Contact() {
  return (
    <div className="min-h-screen bg-paper px-5 py-12 md:px-10 md:py-16">
      <div className="mx-auto max-w-6xl">
        <header className="pb-10 md:pb-12">
          <RevealText>
            <h1 className="font-display text-4xl font-bold tracking-[-0.03em] text-ink md:text-6xl">
              Contact
            </h1>
          </RevealText>
          <div aria-hidden="true" className="mt-4 h-[2px] w-12 bg-accent" />
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-ink-secondary md:text-base">
            Open to Business Analyst and engineering-adjacent roles. Reach out
            directly via email, phone, or LinkedIn.
          </p>
        </header>

        <HairlineRule />

        <div className="grid grid-cols-1 gap-12 py-12 md:grid-cols-12 md:py-16">
          {/* Direct Channels */}
          <div className="divide-y divide-rule md:col-span-7">
            {CONTACT_DETAILS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <FadeIn
                  key={item.label}
                  delay={idx * 0.06}
                  className="flex flex-col justify-between gap-2 py-6 first:pt-0 sm:flex-row sm:items-center"
                >
                  <div className="flex items-center gap-3 text-ink-muted">
                    <Icon className="h-4 w-4 text-accent" aria-hidden="true" />
                    <span className="font-mono text-xs uppercase tracking-wider">
                      {item.label}
                    </span>
                  </div>
                  {item.href ? (
                    <a
                      href={item.href}
                      className="editorial-link font-display text-base font-semibold text-ink hover:text-accent md:text-lg"
                    >
                      {item.value}
                    </a>
                  ) : (
                    <span className="font-display text-base font-semibold text-ink md:text-lg">
                      {item.value}
                    </span>
                  )}
                </FadeIn>
              );
            })}
          </div>

          {/* Profiles & Resume */}
          <FadeIn
            delay={0.18}
            className="flex flex-col justify-between border border-rule bg-surface p-6 md:col-span-5 md:p-8"
          >
            <div>
              <h2 className="font-display text-sm font-bold tracking-[0.08em] text-ink uppercase">
                Profiles
              </h2>
              <div className="mt-4 divide-y divide-rule">
                {SOCIALS.map((social) => (
                  <a
                    key={social.name}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between py-4 transition-colors"
                  >
                    <div>
                      <div className="font-display text-base font-semibold text-ink transition-colors group-hover:text-accent">
                        {social.name}
                      </div>
                      <div className="font-mono text-xs text-ink-muted">
                        {social.handle}
                      </div>
                    </div>
                    <ArrowUpRight
                      className="h-4 w-4 text-ink-muted transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent"
                      aria-hidden="true"
                    />
                  </a>
                ))}
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-rule">
              <a
                href="/Waranthorn-Chansawang-resume.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 border border-ink bg-ink px-5 py-3.5 text-xs font-semibold tracking-[0.1em] text-paper uppercase transition-colors duration-200 hover:border-accent hover:bg-accent"
              >
                <span>Download Resume</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </FadeIn>
        </div>
      </div>
    </div>
  );
}

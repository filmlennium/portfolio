// src/app/about/page.tsx
"use client";

import { ArrowUpRight } from "lucide-react";
import {
  RevealText,
  HairlineRule,
  FadeIn,
} from "../../components/ui/EditorialMotion";

const SKILLS = [
  {
    group: "Frontend",
    items: ["HTML", "CSS", "JavaScript", "React", "Next.js", "Tailwind CSS"],
  },
  {
    group: "Backend",
    items: ["Node.js", "Python", "SQL", "MongoDB"],
  },
  {
    group: "AI & Agentic Tools",
    items: [
      "Codex",
      "Claude Code",
      "Antigravity",
      "n8n",
      "PyTorch",
      "TensorFlow",
    ],
  },
  {
    group: "Tools & Platforms",
    items: [
      "Git",
      "VS Code",
      "Microsoft Azure",
      "Figma",
      "Mermaid",
      "Microsoft Office 365",
    ],
  },
];

const EDUCATION = [
  {
    degree: "Bachelor of Engineering in Computer Engineering",
    school: "Chulalongkorn University",
    year: "2021 — 2025",
    description:
      "Core computer science fundamentals and software engineering with a full scholarship from JSTP.",
  },
  {
    degree: "Senior High School",
    school: "Princess Chulabhorn Science High School Pathum Thani",
    year: "2018 — 2021",
    description: "Full scholarship recipient.",
  },
  {
    degree: "Junior High School",
    school: "Samsenwittayalai School",
    year: "2015 — 2018",
    description: "Enrichment Science Classroom (ESC).",
  },
];

export default function About() {
  return (
    <div className="min-h-screen bg-paper px-5 py-12 md:px-10 md:py-16">
      <div className="mx-auto max-w-6xl">
        {/* Editorial Page Header */}
        <header className="pb-10 md:pb-14">
          <RevealText>
            <h1 className="font-display text-4xl font-bold tracking-[-0.03em] text-ink md:text-6xl">
              About
            </h1>
          </RevealText>
          <div aria-hidden="true" className="mt-4 h-[2px] w-12 bg-accent" />

          <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-12">
            <div className="space-y-4 md:col-span-8">
              <p className="text-lg leading-relaxed text-ink md:text-xl">
                A dynamic computer engineer with a passion for solving business
                challenges—aiming to bridge technical depth and real-world
                impact.
              </p>
              <p className="max-w-2xl text-sm leading-relaxed text-ink-secondary md:text-base">
                Looking for a business analyst role to leverage technical
                ability and innovative problem-solving skills to drive business
                success and deliver impactful results.
              </p>
            </div>

            <div className="flex flex-col justify-end md:col-span-4 md:items-end">
              <a
                href="/Waranthorn-Chansawang-resume.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border border-ink bg-ink px-5 py-3 text-xs font-semibold tracking-[0.1em] text-paper uppercase transition-colors duration-200 hover:border-accent hover:bg-accent"
              >
                <span>Download Resume</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </header>

        <HairlineRule />

        {/* Education Section */}
        <section className="py-12 md:py-16">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
            <div className="md:col-span-3">
              <h2 className="font-display text-xl font-bold tracking-tight text-ink">
                Education
              </h2>
            </div>

            <div className="divide-y divide-rule md:col-span-9">
              {EDUCATION.map((edu, index) => (
                <FadeIn
                  key={edu.school}
                  delay={index * 0.06}
                  className="grid grid-cols-1 gap-2 py-6 first:pt-0 last:pb-0 sm:grid-cols-12 sm:gap-6"
                >
                  <div className="font-mono text-xs font-medium tabular-nums text-accent sm:col-span-3 sm:pt-1">
                    {edu.year}
                  </div>
                  <div className="sm:col-span-9">
                    <h3 className="font-display text-base font-semibold tracking-tight text-ink md:text-lg">
                      {edu.degree}
                    </h3>
                    <p className="mt-1 text-sm font-medium text-ink-secondary">
                      {edu.school}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                      {edu.description}
                    </p>
                  </div>
                </FadeIn>
              ))}
            </div>
          </div>
        </section>

        <HairlineRule />

        {/* Skills Section */}
        <section className="py-12 md:py-16">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
            <div className="md:col-span-3">
              <h2 className="font-display text-xl font-bold tracking-tight text-ink">
                Skills
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                Combining technical expertise and structured problem-solving.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 md:col-span-9">
              {SKILLS.map((category, idx) => (
                <FadeIn
                  key={category.group}
                  delay={idx * 0.05}
                  className="border border-rule bg-surface p-6"
                >
                  <h3 className="font-display text-sm font-bold tracking-[0.06em] text-ink uppercase">
                    {category.group}
                  </h3>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {category.items.map((skill) => (
                      <span
                        key={skill}
                        className="border border-rule bg-paper px-2.5 py-1 font-mono text-xs text-ink-secondary transition-colors duration-200 hover:border-ink hover:text-ink"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </FadeIn>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

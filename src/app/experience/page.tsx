// src/app/experience/page.tsx
"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { experiencesData } from "../../data/experiences";
import { sortExperiences } from "../../utils/experienceHelpers";
import {
  RevealText,
  HairlineRule,
  FadeIn,
} from "../../components/ui/EditorialMotion";

export default function Experience() {
  const [expandedItems, setExpandedItems] = useState<Set<number>>(new Set());

  const toggleExpand = (id: number) => {
    setExpandedItems((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const processedExperiences = useMemo(() => {
    return sortExperiences(experiencesData, "id", "desc");
  }, []);

  return (
    <div className="min-h-screen bg-paper px-5 py-12 md:px-10 md:py-16">
      <div className="mx-auto max-w-6xl">
        {/* Editorial Page Header */}
        <header className="pb-10 md:pb-12">
          <RevealText>
            <h1 className="font-display text-4xl font-bold tracking-[-0.03em] text-ink md:text-6xl">
              Experience
            </h1>
          </RevealText>
          <div aria-hidden="true" className="mt-4 h-[2px] w-12 bg-accent" />
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink-secondary md:text-base">
            A chronological record of roles, engineering work, and measurable
            impact.
          </p>
        </header>

        <HairlineRule />

        {/* Editorial Timeline Rows */}
        <div className="divide-y divide-rule">
          {processedExperiences.map((exp, idx) => {
            const isExpanded = expandedItems.has(exp.id);

            return (
              <FadeIn
                key={exp.id}
                delay={Math.min(idx * 0.05, 0.25)}
                className="py-8 md:py-10"
              >
                <article className="grid grid-cols-1 gap-6 md:grid-cols-12 md:gap-8">
                  {/* Left Column: Period, Type, Logo */}
                  <div className="flex items-start justify-between gap-4 md:col-span-4 md:flex-col md:justify-start">
                    <div className="flex items-start gap-4">
                      {exp.image ? (
                        <div className="relative h-12 w-12 shrink-0 overflow-hidden border border-rule bg-surface md:h-14 md:w-14">
                          <Image
                            src={exp.image}
                            alt={`${exp.company} logo`}
                            fill
                            sizes="56px"
                            className="object-contain p-1.5"
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                            }}
                          />
                        </div>
                      ) : (
                        <div className="h-12 w-12 shrink-0 border border-rule bg-paper-subtle md:h-14 md:w-14" />
                      )}

                      <div>
                        <div className="font-mono text-xs font-medium tabular-nums text-accent">
                          {exp.period}
                        </div>
                        <div className="mt-1.5 inline-flex items-center border border-rule bg-surface px-2 py-0.5 font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                          {exp.type}
                        </div>
                      </div>
                    </div>

                    {/* Mobile Toggle */}
                    <button
                      type="button"
                      onClick={() => toggleExpand(exp.id)}
                      aria-expanded={isExpanded}
                      className="inline-flex items-center gap-1.5 border border-rule bg-surface px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-ink md:hidden"
                    >
                      <span>{isExpanded ? "Hide" : "Details"}</span>
                      <ChevronDown
                        className={`h-3.5 w-3.5 transition-transform duration-200 ${
                          isExpanded ? "rotate-180" : ""
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </div>

                  {/* Right Column: Role, Company, Bullets, Tech */}
                  <div className="md:col-span-8">
                    <h2 className="font-display text-xl font-bold tracking-tight text-ink md:text-2xl">
                      {exp.title}
                    </h2>

                    <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-ink-secondary">
                      {exp.companyWebsite ? (
                        <a
                          href={exp.companyWebsite}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="editorial-link gap-1 font-medium text-ink hover:text-accent"
                        >
                          <span>{exp.company}</span>
                          <ArrowUpRight
                            className="h-3.5 w-3.5 text-ink-muted"
                            aria-hidden="true"
                          />
                        </a>
                      ) : (
                        <span className="font-medium text-ink">
                          {exp.company}
                        </span>
                      )}
                      <span aria-hidden="true" className="text-rule">
                        /
                      </span>
                      <span className="text-ink-muted">{exp.location}</span>
                    </div>

                    {/* Desktop Always Visible; Mobile Animated Expand */}
                    <div className="mt-5 hidden space-y-5 md:block">
                      <ul className="space-y-2.5 text-sm leading-relaxed text-ink-secondary">
                        {exp.description.map((item, i) => (
                          <li key={i} className="flex gap-3">
                            <span
                              aria-hidden="true"
                              className="mt-2.5 h-px w-3 shrink-0 bg-accent"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>

                      {exp.technologies.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {exp.technologies.map((tech) => (
                            <span
                              key={tech}
                              className="border border-rule bg-surface px-2.5 py-1 font-mono text-xs text-ink-secondary"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      )}

                      {exp.certificateLink && (
                        <div>
                          <a
                            href={exp.certificateLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 border border-ink bg-surface px-4 py-2 text-xs font-semibold tracking-[0.08em] text-ink uppercase transition-colors duration-200 hover:border-accent hover:bg-accent hover:text-paper"
                          >
                            <span>View Certificate</span>
                            <ArrowUpRight
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                          </a>
                        </div>
                      )}
                    </div>

                    {/* Mobile Expandable Details */}
                    <AnimatePresence initial={false}>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{
                            duration: 0.28,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className="overflow-hidden md:hidden"
                        >
                          <div className="mt-5 space-y-4">
                            <ul className="space-y-2 text-sm leading-relaxed text-ink-secondary">
                              {exp.description.map((item, i) => (
                                <li key={i} className="flex gap-3">
                                  <span
                                    aria-hidden="true"
                                    className="mt-2.5 h-px w-3 shrink-0 bg-accent"
                                  />
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>

                            {exp.technologies.length > 0 && (
                              <div className="flex flex-wrap gap-1.5">
                                {exp.technologies.map((tech) => (
                                  <span
                                    key={tech}
                                    className="border border-rule bg-surface px-2.5 py-1 font-mono text-xs text-ink-secondary"
                                  >
                                    {tech}
                                  </span>
                                ))}
                              </div>
                            )}

                            {exp.certificateLink && (
                              <div>
                                <a
                                  href={exp.certificateLink}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-2 border border-ink bg-surface px-4 py-2 text-xs font-semibold tracking-[0.08em] text-ink uppercase transition-colors hover:border-accent hover:bg-accent hover:text-paper"
                                >
                                  <span>View Certificate</span>
                                  <ArrowUpRight
                                    className="h-3.5 w-3.5"
                                    aria-hidden="true"
                                  />
                                </a>
                              </div>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </article>
              </FadeIn>
            );
          })}
        </div>
      </div>
    </div>
  );
}

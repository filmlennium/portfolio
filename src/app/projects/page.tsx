// src/app/projects/page.tsx
"use client";

import { useState, useMemo, useEffect } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, X } from "lucide-react";
import { projectsData } from "../../data/projects";
import { Project } from "../../types/projects";
import { ZoomInIcon } from "../../components/ui/Icons";
import ImageViewerModal from "../../components/ui/ImageViewerModal";
import {
  RevealText,
  HairlineRule,
  FadeIn,
} from "../../components/ui/EditorialMotion";

const getImagePath = (imagePath: string): string => {
  if (!imagePath) return "";
  if (imagePath.startsWith("http") || imagePath.startsWith("/")) {
    return imagePath;
  }
  return `/${imagePath}`;
};

function ProjectModal({
  project,
  onClose,
}: {
  project: Project;
  onClose: () => void;
}) {
  const [isZoomOpen, setIsZoomOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isZoomOpen) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, isZoomOpen]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6"
    >
      <button
        type="button"
        aria-label="Close modal"
        onClick={onClose}
        className="absolute inset-0 bg-ink/60 backdrop-blur-[3px]"
      />

      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 12, scale: 0.985 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-modal-title"
        className="relative w-full max-w-3xl border border-ink bg-surface shadow-[0_24px_60px_rgba(10,10,10,0.22)]"
      >
        <div className="max-h-[88vh] overflow-y-auto p-6 md:p-8">
          {/* Header */}
          <div className="flex items-start justify-between gap-4 border-b border-rule pb-5">
            <h2
              id="project-modal-title"
              className="font-display text-2xl font-bold tracking-tight text-ink md:text-3xl"
            >
              {project.title}
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center border border-rule bg-paper text-ink transition-colors hover:border-ink hover:bg-ink hover:text-paper"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Image Preview */}
          <div
            onClick={() => setIsZoomOpen(true)}
            className="group relative my-6 h-64 w-full cursor-zoom-in overflow-hidden border border-rule bg-paper md:h-80"
          >
            <Image
              src={getImagePath(project.image)}
              alt={project.title}
              fill
              sizes="(max-width: 768px) 100vw, 768px"
              className="object-contain p-3 transition-transform duration-300 group-hover:scale-[1.02]"
            />

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsZoomOpen(true);
              }}
              className="absolute top-3 right-3 z-10 inline-flex items-center gap-1.5 border border-white/20 bg-ink/85 px-3 py-1.5 text-xs font-medium text-paper transition-colors hover:bg-accent"
            >
              <ZoomInIcon className="h-3.5 w-3.5" />
              <span>Zoom</span>
            </button>
          </div>

          {/* Description */}
          <p className="text-sm leading-relaxed text-ink-secondary md:text-base">
            {project.description}
          </p>

          {/* Technologies */}
          <div className="mt-6">
            <h3 className="font-display text-xs font-bold tracking-[0.12em] text-ink uppercase">
              Technologies
            </h3>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {project.technologies.map((tech) => (
                <span
                  key={tech}
                  className="border border-rule bg-paper px-2.5 py-1 font-mono text-xs text-ink-secondary"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          {/* Links */}
          {(project.demoLink !== "-" || project.githubLink) && (
            <div className="mt-8 flex flex-wrap gap-3 border-t border-rule pt-6">
              {project.demoLink !== "-" && (
                <a
                  href={project.demoLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 border border-ink bg-ink px-5 py-2.5 text-xs font-semibold tracking-[0.08em] text-paper uppercase transition-colors hover:border-accent hover:bg-accent"
                >
                  <span>View Demo</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
              {project.githubLink && (
                <a
                  href={project.githubLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 border border-ink bg-surface px-5 py-2.5 text-xs font-semibold tracking-[0.08em] text-ink uppercase transition-colors hover:bg-ink hover:text-paper"
                >
                  <span>View Code</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          )}
        </div>
      </motion.div>

      <ImageViewerModal
        isOpen={isZoomOpen}
        onClose={() => setIsZoomOpen(false)}
        images={project.image}
        title={project.title}
      />
    </motion.div>
  );
}

export default function Projects() {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const sortedProjects = useMemo(() => {
    return [...projectsData].sort((a, b) => b.id - a.id);
  }, []);

  return (
    <div className="min-h-screen bg-paper px-5 py-12 md:px-10 md:py-16">
      <div className="mx-auto max-w-6xl">
        {/* Editorial Page Header */}
        <header className="pb-10 md:pb-12">
          <RevealText>
            <h1 className="font-display text-4xl font-bold tracking-[-0.03em] text-ink md:text-6xl">
              Projects
            </h1>
          </RevealText>
          <div aria-hidden="true" className="mt-4 h-[2px] w-12 bg-accent" />
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink-secondary md:text-base">
            Selected work across software engineering, data, and product
            problem-solving.
          </p>
        </header>

        <HairlineRule />

        {/* Editorial Grid */}
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {sortedProjects.map((project, idx) => (
            <FadeIn key={project.id} delay={Math.min(idx * 0.04, 0.24)}>
              <article
                onClick={() => setSelectedProject(project)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedProject(project);
                  }
                }}
                className="group flex h-full cursor-pointer flex-col border border-rule bg-surface transition-colors duration-200 hover:border-ink focus-visible:border-accent"
              >
                {/* Image Frame — Monochrome-to-Color Reveal */}
                <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-rule bg-paper">
                  <Image
                    src={getImagePath(project.image)}
                    alt={project.title}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover grayscale-[20%] transition-all duration-500 ease-out group-hover:scale-[1.03] group-hover:grayscale-0"
                  />
                </div>

                {/* Card Body */}
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <h2 className="font-display text-lg font-bold tracking-tight text-ink transition-colors group-hover:text-accent">
                        {project.title}
                      </h2>
                      <ArrowUpRight
                        className="mt-1 h-4 w-4 shrink-0 text-ink-muted transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent"
                        aria-hidden="true"
                      />
                    </div>
                    <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-ink-secondary">
                      {project.description}
                    </p>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-1.5 pt-4 border-t border-rule/70">
                    {project.technologies.slice(0, 3).map((tech) => (
                      <span
                        key={tech}
                        className="border border-rule bg-paper px-2 py-0.5 font-mono text-[11px] text-ink-muted"
                      >
                        {tech}
                      </span>
                    ))}
                    {project.technologies.length > 3 && (
                      <span className="font-mono text-[11px] tabular-nums text-ink-muted">
                        +{project.technologies.length - 3}
                      </span>
                    )}
                  </div>
                </div>
              </article>
            </FadeIn>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {selectedProject && (
          <ProjectModal
            project={selectedProject}
            onClose={() => setSelectedProject(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

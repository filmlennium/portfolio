// src/app/achievements/page.tsx
"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, ChevronLeft, ChevronRight, X } from "lucide-react";
import {
  Achievement,
  AchievementCategory,
  AchievementModalProps,
} from "../../types/achievements";
import {
  achievementsData,
  ACHIEVEMENT_CATEGORIES,
} from "../../data/achievements";
import { processAchievements } from "../../utils/achievementHelpers";
import {
  BookIcon,
  CertificateIcon,
  StarIcon,
  TrophyIcon,
  ZoomInIcon,
} from "../../components/ui/Icons";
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

const getCategoryIconNode = (category: AchievementCategory) => {
  const cls = "h-3.5 w-3.5";
  switch (category) {
    case "award":
      return <TrophyIcon className={cls} />;
    case "certification":
      return <CertificateIcon className={cls} />;
    case "recognition":
      return <StarIcon className={cls} />;
    case "publication":
      return <BookIcon className={cls} />;
  }
};

function AchievementModal({ achievement, onClose }: AchievementModalProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isZoomOpen, setIsZoomOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isZoomOpen) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, isZoomOpen]);

  const nextImage = () => {
    if (achievement.images) {
      setCurrentImageIndex((prev) =>
        prev === achievement.images!.length - 1 ? 0 : prev + 1
      );
    }
  };

  const prevImage = () => {
    if (achievement.images) {
      setCurrentImageIndex((prev) =>
        prev === 0 ? achievement.images!.length - 1 : prev - 1
      );
    }
  };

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
        aria-labelledby="achievement-modal-title"
        className="relative w-full max-w-3xl border border-ink bg-surface shadow-[0_24px_60px_rgba(10,10,10,0.22)]"
      >
        <div className="max-h-[88vh] overflow-y-auto p-6 md:p-8">
          {/* Header */}
          <div className="flex items-start justify-between gap-4 border-b border-rule pb-5">
            <div className="flex min-w-0 items-start gap-4">
              {achievement.thumbnailImage && (
                <div className="relative h-14 w-14 shrink-0 overflow-hidden border border-rule bg-paper md:h-16 md:w-16">
                  <Image
                    src={getImagePath(achievement.thumbnailImage)}
                    alt={`${achievement.title} thumbnail`}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </div>
              )}
              <div className="min-w-0">
                <h2
                  id="achievement-modal-title"
                  className="font-display text-xl font-bold leading-snug tracking-tight text-ink md:text-2xl"
                >
                  {achievement.title}
                </h2>
                <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-ink-muted">
                  <span className="inline-flex items-center gap-1 border border-rule bg-paper px-2 py-0.5 font-mono uppercase tracking-wider text-ink">
                    <span aria-hidden="true">
                      {getCategoryIconNode(achievement.category)}
                    </span>
                    {achievement.category}
                  </span>
                  <span className="font-medium text-ink-secondary">
                    {achievement.organization}
                  </span>
                  <span aria-hidden="true">/</span>
                  <span className="font-mono tabular-nums">
                    {achievement.date}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center border border-rule bg-paper text-ink transition-colors hover:border-ink hover:bg-ink hover:text-paper"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Image Gallery */}
          {achievement.images && achievement.images.length > 0 && (
            <div className="relative my-6">
              <div
                onClick={() => setIsZoomOpen(true)}
                className="group relative h-64 w-full cursor-zoom-in overflow-hidden border border-rule bg-paper md:h-80"
              >
                <Image
                  src={getImagePath(achievement.images[currentImageIndex])}
                  alt={`${achievement.title} - Image ${currentImageIndex + 1}`}
                  fill
                  sizes="(max-width: 768px) 100vw, 768px"
                  className="object-contain p-3 transition-transform duration-300 group-hover:scale-[1.02]"
                  priority={currentImageIndex === 0}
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

                {achievement.images.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        prevImage();
                      }}
                      aria-label="Previous image"
                      className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center border border-rule bg-surface/95 text-ink transition-colors hover:border-ink hover:bg-ink hover:text-paper"
                    >
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        nextImage();
                      }}
                      aria-label="Next image"
                      className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center border border-rule bg-surface/95 text-ink transition-colors hover:border-ink hover:bg-ink hover:text-paper"
                    >
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <div className="absolute right-3 bottom-3 border border-white/15 bg-ink/85 px-2.5 py-0.5 font-mono text-xs tabular-nums text-paper">
                      {currentImageIndex + 1} / {achievement.images.length}
                    </div>
                  </>
                )}
              </div>

              {achievement.images.length > 1 && (
                <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                  {achievement.images.map((image, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => setCurrentImageIndex(index)}
                      className={`relative h-14 w-14 flex-shrink-0 overflow-hidden border bg-paper transition-all ${
                        currentImageIndex === index
                          ? "border-accent opacity-100"
                          : "border-rule opacity-60 hover:opacity-100"
                      }`}
                    >
                      <Image
                        src={getImagePath(image)}
                        alt={`Thumbnail ${index + 1}`}
                        fill
                        sizes="56px"
                        className="object-contain p-1"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Award Highlight */}
          {achievement.award && (
            <div className="mt-6 flex items-start gap-3.5 border border-accent/30 bg-accent-soft/45 p-4">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center bg-accent text-paper">
                <TrophyIcon className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <div className="font-mono text-[11px] font-medium uppercase tracking-wider text-accent">
                  Award & Recognition
                </div>
                <p className="mt-1 font-display text-sm font-bold text-ink md:text-base">
                  {achievement.award}
                </p>
              </div>
            </div>
          )}

          {/* Description */}
          <div className="mt-6">
            <p className="text-sm leading-relaxed text-ink-secondary md:text-base">
              {achievement.description}
            </p>
          </div>

          {achievement.validUntil && (
            <div className="mt-4 font-mono text-xs text-ink-muted">
              Valid until: {achievement.validUntil}
            </div>
          )}

          {achievement.link && (
            <div className="mt-8 flex justify-end border-t border-rule pt-6">
              <a
                href={achievement.link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border border-ink bg-ink px-5 py-2.5 text-xs font-semibold tracking-[0.08em] text-paper uppercase transition-colors hover:border-accent hover:bg-accent"
              >
                <span>View Certificate</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          )}
        </div>
      </motion.div>

      {achievement.images && (
        <ImageViewerModal
          isOpen={isZoomOpen}
          onClose={() => setIsZoomOpen(false)}
          images={achievement.images}
          initialIndex={currentImageIndex}
          title={achievement.title}
          onIndexChange={(idx) => setCurrentImageIndex(idx)}
        />
      )}
    </motion.div>
  );
}

export default function Achievements() {
  const [selectedCategories, setSelectedCategories] = useState<
    AchievementCategory[]
  >([]);
  const [selectedAchievement, setSelectedAchievement] =
    useState<Achievement | null>(null);

  const toggleCategory = (category: AchievementCategory) => {
    setSelectedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((cat) => cat !== category)
        : [...prev, category]
    );
  };

  const filteredAchievements = processAchievements(
    achievementsData,
    "",
    selectedCategories,
    "date"
  );

  return (
    <div className="min-h-screen bg-paper px-5 py-12 md:px-10 md:py-16">
      <div className="mx-auto max-w-6xl">
        {/* Editorial Page Header */}
        <header className="pb-8 md:pb-10">
          <RevealText>
            <h1 className="font-display text-4xl font-bold tracking-[-0.03em] text-ink md:text-6xl">
              Achievements
            </h1>
          </RevealText>
          <div aria-hidden="true" className="mt-4 h-[2px] w-12 bg-accent" />
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink-secondary md:text-base">
            Awards, certifications, and professional recognitions.
          </p>

          {/* Flat Filter Bar */}
          <div className="mt-8 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategories([])}
              className={`border px-3.5 py-1.5 font-mono text-xs uppercase tracking-wider transition-colors ${
                selectedCategories.length === 0
                  ? "border-accent bg-accent text-paper"
                  : "border-rule bg-surface text-ink-secondary hover:border-ink hover:text-ink"
              }`}
            >
              All ({achievementsData.length})
            </button>

            {ACHIEVEMENT_CATEGORIES.map((category) => {
              const active = selectedCategories.includes(category);
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => toggleCategory(category)}
                  className={`inline-flex items-center gap-1.5 border px-3.5 py-1.5 font-mono text-xs uppercase tracking-wider transition-colors ${
                    active
                      ? "border-accent bg-accent text-paper"
                      : "border-rule bg-surface text-ink-secondary hover:border-ink hover:text-ink"
                  }`}
                >
                  <span aria-hidden="true">
                    {getCategoryIconNode(category)}
                  </span>
                  <span>{category}</span>
                </button>
              );
            })}
          </div>
        </header>

        <HairlineRule />

        {/* Achievements Grid */}
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filteredAchievements.length > 0 ? (
            filteredAchievements.map((achievement, idx) => (
              <FadeIn
                key={achievement.id}
                delay={Math.min(idx * 0.03, 0.24)}
              >
                <article
                  onClick={() => setSelectedAchievement(achievement)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedAchievement(achievement);
                    }
                  }}
                  className="group flex h-full cursor-pointer flex-col justify-between border border-rule bg-surface p-6 transition-colors duration-200 hover:border-ink focus-visible:border-accent"
                >
                  <div>
                    <div className="flex items-start gap-4">
                      {achievement.thumbnailImage && (
                        <div className="relative h-14 w-14 shrink-0 overflow-hidden border border-rule bg-paper">
                          <Image
                            src={getImagePath(achievement.thumbnailImage)}
                            alt={achievement.title}
                            fill
                            sizes="56px"
                            className="object-cover grayscale-[20%] transition-all duration-300 group-hover:scale-105 group-hover:grayscale-0"
                          />
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <h2 className="font-display text-base font-bold leading-snug tracking-tight text-ink transition-colors group-hover:text-accent line-clamp-2">
                            {achievement.title}
                          </h2>
                          <ArrowUpRight
                            className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent"
                            aria-hidden="true"
                          />
                        </div>

                        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-muted">
                          <span className="truncate font-medium text-ink-secondary">
                            {achievement.organization}
                          </span>
                          <span aria-hidden="true">/</span>
                          <span className="font-mono tabular-nums">
                            {achievement.date}
                          </span>
                        </div>
                      </div>
                    </div>

                    {achievement.award && (
                      <div className="mt-4 flex items-center gap-2 border-t border-rule/70 pt-3 text-xs font-semibold text-accent">
                        <TrophyIcon className="h-3.5 w-3.5 shrink-0" />
                        <span className="line-clamp-1">{achievement.award}</span>
                      </div>
                    )}

                    <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-ink-secondary">
                      {achievement.description}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-rule/70 pt-4">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                      <span aria-hidden="true">
                        {getCategoryIconNode(achievement.category)}
                      </span>
                      {achievement.category}
                    </span>
                    {achievement.validUntil && (
                      <span className="font-mono text-[11px] tabular-nums text-ink-muted">
                        Until {achievement.validUntil}
                      </span>
                    )}
                  </div>
                </article>
              </FadeIn>
            ))
          ) : (
            <div className="col-span-full border border-rule bg-surface py-12 text-center text-sm text-ink-muted">
              No achievements match the selected filters.
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {selectedAchievement && (
          <AchievementModal
            achievement={selectedAchievement}
            onClose={() => setSelectedAchievement(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

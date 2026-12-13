// src/app/events/page.tsx
"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Calendar, MapPin, User, X } from "lucide-react";
import { eventsData } from "../../data/events";
import { Event } from "../../types/events";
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

function EventModal({
  event,
  onClose,
}: {
  event: Event;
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
        aria-labelledby="event-modal-title"
        className="relative w-full max-w-3xl border border-ink bg-surface shadow-[0_24px_60px_rgba(10,10,10,0.22)]"
      >
        <div className="max-h-[88vh] overflow-y-auto p-6 md:p-8">
          {/* Header */}
          <div className="flex items-start justify-between gap-4 border-b border-rule pb-5">
            <div className="min-w-0">
              <h2
                id="event-modal-title"
                className="font-display text-2xl font-bold tracking-tight text-ink md:text-3xl"
              >
                {event.title}
              </h2>
              <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-ink-secondary">
                <span className="border border-rule bg-paper px-2 py-0.5 font-mono uppercase tracking-wider text-ink">
                  {event.type}
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono tabular-nums text-ink-muted">
                  <Calendar className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                  {event.date}
                </span>
                <span className="inline-flex items-center gap-1.5 text-ink-muted">
                  <MapPin className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                  {event.location}
                </span>
                <span className="inline-flex items-center gap-1.5 text-ink-muted">
                  <User className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                  {event.role}
                </span>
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

          {/* Image Preview */}
          <div
            onClick={() => setIsZoomOpen(true)}
            className="group relative my-6 h-64 w-full cursor-zoom-in overflow-hidden border border-rule bg-paper md:h-80"
          >
            <Image
              src={getImagePath(event.image)}
              alt={event.title}
              fill
              sizes="(max-width: 768px) 100vw, 768px"
              className="object-contain p-3 transition-transform duration-300 group-hover:scale-[1.02]"
              priority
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

          <p className="text-sm leading-relaxed text-ink-secondary md:text-base">
            {event.description}
          </p>

          {event.highlights.length > 0 && (
            <div className="mt-6">
              <h3 className="font-display text-xs font-bold tracking-[0.12em] text-ink uppercase">
                Highlights
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-ink-secondary">
                {event.highlights.map((highlight, index) => (
                  <li key={index} className="flex gap-3">
                    <span
                      aria-hidden="true"
                      className="mt-2.5 h-px w-3 shrink-0 bg-accent"
                    />
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {event.eventLink && (
            <div className="mt-8 flex justify-end border-t border-rule pt-6">
              <a
                href={event.eventLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border border-ink bg-ink px-5 py-2.5 text-xs font-semibold tracking-[0.08em] text-paper uppercase transition-colors hover:border-accent hover:bg-accent"
              >
                <span>Visit Event Website</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          )}
        </div>
      </motion.div>

      <ImageViewerModal
        isOpen={isZoomOpen}
        onClose={() => setIsZoomOpen(false)}
        images={event.image}
        title={event.title}
      />
    </motion.div>
  );
}

export default function Events() {
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const sortedEventsData = [...eventsData].sort((a, b) => b.id - a.id);

  return (
    <div className="min-h-screen bg-paper px-5 py-12 md:px-10 md:py-16">
      <div className="mx-auto max-w-6xl">
        {/* Editorial Page Header */}
        <header className="pb-10 md:pb-12">
          <RevealText>
            <h1 className="font-display text-4xl font-bold tracking-[-0.03em] text-ink md:text-6xl">
              Events
            </h1>
          </RevealText>
          <div aria-hidden="true" className="mt-4 h-[2px] w-12 bg-accent" />
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink-secondary md:text-base">
            Speaking, workshops, hackathons, and community activities.
          </p>
        </header>

        <HairlineRule />

        {/* Editorial Grid */}
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {sortedEventsData.map((event, idx) => (
            <FadeIn key={event.id} delay={Math.min(idx * 0.04, 0.24)}>
              <article
                onClick={() => setSelectedEvent(event)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedEvent(event);
                  }
                }}
                className="group flex h-full cursor-pointer flex-col border border-rule bg-surface transition-colors duration-200 hover:border-ink focus-visible:border-accent"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-rule bg-paper">
                  <Image
                    src={getImagePath(event.image)}
                    alt={event.title}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover grayscale-[20%] transition-all duration-500 ease-out group-hover:scale-[1.03] group-hover:grayscale-0"
                  />
                  <span className="absolute top-3 left-3 border border-white/20 bg-ink/85 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-paper">
                    {event.type}
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <h2 className="font-display text-lg font-bold tracking-tight text-ink transition-colors group-hover:text-accent">
                        {event.title}
                      </h2>
                      <ArrowUpRight
                        className="mt-1 h-4 w-4 shrink-0 text-ink-muted transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent"
                        aria-hidden="true"
                      />
                    </div>

                    <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-ink-secondary">
                      {event.description}
                    </p>
                  </div>

                  <div className="mt-5 flex flex-col gap-1.5 border-t border-rule/70 pt-4 text-xs text-ink-muted">
                    <div className="inline-flex items-center gap-2 font-mono tabular-nums">
                      <Calendar
                        className="h-3.5 w-3.5 text-accent"
                        aria-hidden="true"
                      />
                      <span>{event.date}</span>
                    </div>
                    <div className="inline-flex items-center gap-2">
                      <MapPin
                        className="h-3.5 w-3.5 text-accent"
                        aria-hidden="true"
                      />
                      <span className="truncate">{event.location}</span>
                    </div>
                  </div>
                </div>
              </article>
            </FadeIn>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {selectedEvent && (
          <EventModal
            event={selectedEvent}
            onClose={() => setSelectedEvent(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

// src/components/ui/ImageViewerModal.tsx
"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ZoomInIcon, ZoomOutIcon, ResetZoomIcon } from "./Icons";

export interface ImageViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  images: string | string[];
  initialIndex?: number;
  title?: string;
  onIndexChange?: (newIndex: number) => void;
}

const getImagePath = (imagePath: string): string => {
  if (!imagePath) return "";
  if (imagePath.startsWith("http")) return imagePath;
  if (imagePath.startsWith("/")) return imagePath;
  return `/${imagePath}`;
};

export default function ImageViewerModal({
  isOpen,
  onClose,
  images,
  initialIndex = 0,
  title,
  onIndexChange,
}: ImageViewerModalProps) {
  const imageList = Array.isArray(images) ? images : [images];
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0 });
  const positionRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (isOpen) {
      setCurrentIndex(
        initialIndex >= 0 && initialIndex < imageList.length ? initialIndex : 0
      );
      setScale(1);
      setPosition({ x: 0, y: 0 });
      positionRef.current = { x: 0, y: 0 };
    }
  }, [isOpen, initialIndex, imageList.length]);

  useEffect(() => {
    positionRef.current = position;
  }, [position]);

  const resetTransform = useCallback(() => {
    setScale(1);
    setPosition({ x: 0, y: 0 });
    positionRef.current = { x: 0, y: 0 };
  }, []);

  const handleNext = useCallback(() => {
    if (imageList.length <= 1) return;
    const nextIdx = (currentIndex + 1) % imageList.length;
    setCurrentIndex(nextIdx);
    resetTransform();
    onIndexChange?.(nextIdx);
  }, [currentIndex, imageList.length, onIndexChange, resetTransform]);

  const handlePrev = useCallback(() => {
    if (imageList.length <= 1) return;
    const prevIdx = (currentIndex - 1 + imageList.length) % imageList.length;
    setCurrentIndex(prevIdx);
    resetTransform();
    onIndexChange?.(prevIdx);
  }, [currentIndex, imageList.length, onIndexChange, resetTransform]);

  const handleZoomIn = useCallback(() => {
    setScale((prev) => Math.min(prev + 0.5, 4));
  }, []);

  const handleZoomOut = useCallback(() => {
    setScale((prev) => {
      const nextScale = Math.max(prev - 0.5, 1);
      if (nextScale === 1) {
        setPosition({ x: 0, y: 0 });
        positionRef.current = { x: 0, y: 0 };
      }
      return nextScale;
    });
  }, []);

  const handleDoubleClick = useCallback(() => {
    setScale((prev) => {
      if (prev > 1) {
        setPosition({ x: 0, y: 0 });
        positionRef.current = { x: 0, y: 0 };
        return 1;
      }
      return 2.5;
    });
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") handleNext();
      else if (e.key === "ArrowLeft") handlePrev();
      else if (e.key === "+" || e.key === "=") handleZoomIn();
      else if (e.key === "-") handleZoomOut();
      else if (e.key === "0") resetTransform();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    isOpen,
    onClose,
    handleNext,
    handlePrev,
    handleZoomIn,
    handleZoomOut,
    resetTransform,
  ]);

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    if (e.deltaY < 0) {
      setScale((prev) => Math.min(prev + 0.2, 4));
    } else {
      setScale((prev) => {
        const nextScale = Math.max(prev - 0.2, 1);
        if (nextScale === 1) {
          setPosition({ x: 0, y: 0 });
          positionRef.current = { x: 0, y: 0 };
        }
        return nextScale;
      });
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (scale <= 1) return;
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX - positionRef.current.x,
      y: e.clientY - positionRef.current.y,
    };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || scale <= 1) return;
    setPosition({
      x: e.clientX - dragStartRef.current.x,
      y: e.clientY - dragStartRef.current.y,
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const currentImage = imageList[currentIndex];

  return (
    <AnimatePresence>
      {isOpen && imageList.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[99999] flex select-none flex-col items-center justify-between overflow-hidden bg-[#0A0A0A]/95 backdrop-blur-md"
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
        >
          {/* Top Bar */}
          <div className="relative z-10 flex w-full items-center justify-between border-b border-white/10 px-5 py-4 text-white md:px-8">
            <div className="flex max-w-[75%] items-center gap-3">
              {title && (
                <h3 className="truncate font-display text-sm font-semibold tracking-tight text-white md:text-base">
                  {title}
                </h3>
              )}
              {imageList.length > 1 && (
                <span className="border border-white/20 px-2 py-0.5 font-mono text-xs tabular-nums text-white/80">
                  {currentIndex + 1} / {imageList.length}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close image viewer"
              className="flex h-9 w-9 items-center justify-center border border-white/20 text-white/85 transition-colors hover:border-white hover:bg-white hover:text-[#0A0A0A]"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="square"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          {/* Main Image Display */}
          <div
            className="relative flex w-full flex-1 items-center justify-center overflow-hidden p-4 md:p-8"
            onWheel={handleWheel}
            onClick={(e) => {
              if (e.target === e.currentTarget && scale === 1) {
                onClose();
              }
            }}
          >
            {imageList.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePrev();
                  }}
                  aria-label="Previous image"
                  className="absolute left-4 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center border border-white/20 bg-[#0A0A0A]/80 text-white transition-colors hover:border-white hover:bg-white hover:text-[#0A0A0A]"
                >
                  <span className="text-xl leading-none">‹</span>
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleNext();
                  }}
                  aria-label="Next image"
                  className="absolute right-4 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center border border-white/20 bg-[#0A0A0A]/80 text-white transition-colors hover:border-white hover:bg-white hover:text-[#0A0A0A]"
                >
                  <span className="text-xl leading-none">›</span>
                </button>
              </>
            )}

            <div
              className={`relative flex max-h-full max-w-full items-center justify-center transition-transform ${
                isDragging ? "duration-0" : "duration-200"
              } ${
                scale > 1
                  ? isDragging
                    ? "cursor-grabbing"
                    : "cursor-grab"
                  : "cursor-zoom-in"
              }`}
              style={{
                transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
                transformOrigin: "center center",
              }}
              onMouseDown={handleMouseDown}
              onDoubleClick={handleDoubleClick}
            >
              <div className="relative h-[70vh] w-[85vw] max-w-6xl md:h-[78vh] md:w-[80vw]">
                <Image
                  src={getImagePath(currentImage)}
                  alt={title || `Image ${currentIndex + 1}`}
                  fill
                  sizes="(max-width: 1200px) 100vw, 1200px"
                  className="pointer-events-none object-contain"
                  priority
                />
              </div>
            </div>
          </div>

          {/* Bottom Controls */}
          <div className="relative z-10 flex flex-col items-center gap-3 px-4 pb-6">
            <div className="flex items-center gap-1 border border-white/20 bg-[#0A0A0A]/90 px-3 py-1.5 text-white">
              <button
                type="button"
                onClick={handleZoomOut}
                disabled={scale <= 1}
                title="Zoom Out (-)"
                className="flex h-8 w-8 items-center justify-center text-white/80 transition hover:bg-white/10 hover:text-white disabled:opacity-35"
              >
                <ZoomOutIcon className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={resetTransform}
                title="Reset Zoom (0)"
                className="px-2.5 py-1 font-mono text-xs tabular-nums text-white/90 transition hover:bg-white/10"
              >
                {Math.round(scale * 100)}%
              </button>

              <button
                type="button"
                onClick={handleZoomIn}
                disabled={scale >= 4}
                title="Zoom In (+)"
                className="flex h-8 w-8 items-center justify-center text-white/80 transition hover:bg-white/10 hover:text-white disabled:opacity-35"
              >
                <ZoomInIcon className="h-4 w-4" />
              </button>

              <div className="mx-1 h-4 w-px bg-white/20" />

              <button
                type="button"
                onClick={resetTransform}
                title="Fit to Screen"
                className="flex h-8 w-8 items-center justify-center text-white/80 transition hover:bg-white/10 hover:text-white"
              >
                <ResetZoomIcon className="h-4 w-4" />
              </button>
            </div>

            {imageList.length > 1 && (
              <div className="flex max-w-[90vw] items-center gap-2 overflow-x-auto border border-white/15 bg-[#0A0A0A]/80 p-1.5">
                {imageList.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setCurrentIndex(idx);
                      resetTransform();
                      onIndexChange?.(idx);
                    }}
                    className={`relative h-12 w-12 flex-shrink-0 overflow-hidden border transition-all ${
                      currentIndex === idx
                        ? "border-accent opacity-100"
                        : "border-white/20 opacity-50 hover:opacity-90"
                    }`}
                  >
                    <Image
                      src={getImagePath(img)}
                      alt={`Thumbnail ${idx + 1}`}
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import html2canvas from "html2canvas";
import { useTransitionContext } from "../../context/TransitionContext";

interface TransitionLinkProps extends React.ComponentProps<typeof Link> {
  href: string;
  children: React.ReactNode;
}

export default function TransitionLink({
  href,
  children,
  onClick,
  ...props
}: TransitionLinkProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { startCapture, startTransition, cancelTransition, isTransitioning, isCapturing } = useTransitionContext();

  const handleClick = async (e: React.MouseEvent<HTMLAnchorElement>) => {
    // Allow standard browser behavior for modified clicks (new tab, etc.)
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      onClick?.(e);
      return;
    }

    e.preventDefault();

    // Prevent double clicks or parallel screen captures while transitioning/capturing
    if (isTransitioning || isCapturing) return;

    // Skip shatter if already on the target route
    if (pathname === href) {
      onClick?.(e);
      return;
    }

    try {
      // Instantly start capture feedback and yield frames so the loading bar paints before html2canvas blocks
      startCapture();
      await new Promise<void>((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
      });

      const currentScrollX = window.scrollX;
      const currentScrollY = window.scrollY;

      const canvas = await html2canvas(document.body, {
        scale: window.devicePixelRatio > 1.5 ? 1.5 : window.devicePixelRatio,
        useCORS: true,
        backgroundColor: "#ffffff",
        scrollX: 0,
        scrollY: -currentScrollY,
        width: window.innerWidth,
        height: window.innerHeight,
        windowWidth: window.innerWidth,
        windowHeight: window.innerHeight,
        logging: false,
        onclone: (clonedDoc) => {
          // Strip browser-extension stylesheets that can corrupt Tailwind/layout inside html2canvas's cloned iframe
          clonedDoc
            .querySelectorAll(
              'link[href^="chrome-extension://"], link[href^="moz-extension://"], link[href^="safari-web-extension://"]'
            )
            .forEach((node) => node.remove());

          // When Next.js CSS bundles are present, strip unknown extension-injected <style> tags
          // while preserving styled-jsx and Next.js internal style tags
          const hasAppStylesheet = Boolean(
            clonedDoc.querySelector('link[rel="stylesheet"][href*="/_next/static/css/"]')
          );
          if (hasAppStylesheet) {
            clonedDoc.querySelectorAll("style").forEach((styleEl) => {
              const id = styleEl.getAttribute("id") || "";
              const isAppStyle =
                id.startsWith("__jsx-") ||
                styleEl.hasAttribute("data-next-hide-fouc") ||
                styleEl.hasAttribute("data-n-href");
              if (!isAppStyle) {
                styleEl.remove();
              }
            });
          }

          // Preserve the live root font-size so rem-based Tailwind utilities resolve identically
          const rootFontSize = window.getComputedStyle(document.documentElement).fontSize;
          if (rootFontSize) {
            clonedDoc.documentElement.style.fontSize = rootFontSize;
          }

          // Freeze CSS animations/transitions so fade-in elements do not reset to opacity: 0
          const style = clonedDoc.createElement("style");
          style.textContent =
            "*, *::before, *::after { animation: none !important; transition: none !important; }";
          clonedDoc.head.appendChild(style);
        },
      });

      // Restore scroll position in case html2canvas forced a scroll jump
      window.scrollTo(currentScrollX, currentScrollY);

      const dataUrl = canvas.toDataURL("image/jpeg", 0.75);

      // Run caller onClick (e.g. closing mobile drawer) only after capture so the drawer state is clean
      onClick?.(e);

      // Start the shatter animation and navigate immediately behind the opaque cracking overlay
      startTransition(dataUrl);
      router.push(href);
    } catch (error) {
      console.error("Failed to capture screen for transition", error);
      onClick?.(e);
      cancelTransition();
      router.push(href);
    }
  };

  return (
    <Link href={href} onClick={handleClick} {...props}>
      {children}
    </Link>
  );
}

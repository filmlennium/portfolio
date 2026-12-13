"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useTransitionContext,
  type NavigationSource,
} from "../../context/TransitionContext";

interface TransitionLinkProps extends React.ComponentProps<typeof Link> {
  href: string;
  children: React.ReactNode;
  transitionSource?: NavigationSource;
}

export default function TransitionLink({
  href,
  children,
  onClick,
  transitionSource = "default",
  ...props
}: TransitionLinkProps) {
  const pathname = usePathname();
  const { navigateTo, isTransitioning } = useTransitionContext();

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    // Allow standard browser behavior for modified clicks (new tab, etc.)
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      onClick?.(e);
      return;
    }

    // External or file links bypass the transition curtain
    if (
      href.startsWith("http") ||
      href.startsWith("mailto:") ||
      href.startsWith("tel:") ||
      href.endsWith(".pdf")
    ) {
      onClick?.(e);
      return;
    }

    e.preventDefault();
    onClick?.(e);

    if (isTransitioning || pathname === href) return;

    navigateTo(href, { source: transitionSource });
  };

  return (
    <Link href={href} onClick={handleClick} {...props}>
      {children}
    </Link>
  );
}

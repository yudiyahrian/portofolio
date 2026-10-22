"use client";

import { useEffect, useRef, type CSSProperties } from "react";

interface ScrollRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  direction?: "up" | "down" | "left" | "right" | "none";
  once?: boolean;
}

export default function ScrollReveal({
  children,
  className = "",
  delay = 0,
  direction = "up",
  once = true,
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = ref.current;
    const media = window.matchMedia("(min-width: 1024px) and (prefers-reduced-motion: no-preference)");
    if (!element || !media.matches || !("IntersectionObserver" in window)) return;

    // Keep server-rendered and initially visible content immediately readable.
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        element.dataset.reveal = "visible";
        if (once) observer.disconnect();
      } else {
        element.dataset.reveal = "pending";
      }
    });
    const onPreferenceChange = () => {
      if (!media.matches) {
        observer.disconnect();
        delete element.dataset.reveal;
      }
    };
    observer.observe(element);
    media.addEventListener("change", onPreferenceChange);
    return () => {
      observer.disconnect();
      media.removeEventListener("change", onPreferenceChange);
      delete element.dataset.reveal;
    };
  }, [once]);

  return (
    <div
      ref={ref}
      data-direction={direction}
      style={{ "--reveal-delay": `${delay}s` } as CSSProperties}
      className={`scroll-reveal ${className}`}
    >
      {children}
    </div>
  );
}

"use client";

import { useState, useEffect, useRef } from "react";

interface TypewriterProps {
  strings: string[];
  speed?: number;
  deleteSpeed?: number;
  pauseTime?: number;
  className?: string;
}

export default function Typewriter({
  strings,
  speed = 80,
  deleteSpeed = 40,
  pauseTime = 2000,
  className = "",
}: TypewriterProps) {
  const [displayText, setDisplayText] = useState(strings[0] ?? "");
  const elementRef = useRef<HTMLSpanElement>(null);
  const longest = strings.reduce((a, b) => a.length >= b.length ? a : b, "");

  useEffect(() => {
    if (!strings.length) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let index = 0;
    let text = strings[0];
    let deleting = true;
    let inView = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const tick = () => {
      const target = strings[index];
      if (deleting) {
        text = text.slice(0, -1);
        if (!text) {
          deleting = false;
          index = (index + 1) % strings.length;
        }
      } else {
        text = strings[index].slice(0, text.length + 1);
        if (text === target) deleting = true;
      }
      setDisplayText(text);
      timer = setTimeout(tick, text === target ? pauseTime : deleting ? deleteSpeed : speed);
    };
    const update = () => {
      clearTimeout(timer);
      if (media.matches) {
        index = 0;
        text = strings[0];
        deleting = true;
        setDisplayText(strings[0]);
        return;
      }
      if (!document.hidden && inView) timer = setTimeout(tick, pauseTime);
    };
    const observer = "IntersectionObserver" in window ? new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      update();
    }) : null;
    if (elementRef.current) observer?.observe(elementRef.current);
    update();
    media.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      clearTimeout(timer);
      observer?.disconnect();
      media.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
    };
  }, [strings, speed, deleteSpeed, pauseTime]);

  return (
    <span ref={elementRef} className={`inline-grid max-w-full ${className}`}>
      <span className="sr-only">{strings[0]}</span>
      <span className="invisible col-start-1 row-start-1" aria-hidden="true">{longest}█</span>
      <span className="col-start-1 row-start-1" aria-hidden="true">
        {displayText}<span className="animate-pixel-blink text-pixel-blue ml-0.5">█</span>
      </span>
    </span>
  );
}

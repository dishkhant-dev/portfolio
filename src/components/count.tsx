"use client";

import { useEffect, useRef } from "react";
import { signals } from "@/world/signals";

/** Counts up to a number the first time it comes on screen. */
export function Count({ to }: { to: number }) {
  const span = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = span.current;
    if (!element) return;
    let frame = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      observer.disconnect();
      if (!signals.motion) return;
      const start = performance.now();
      const draw = (now: number) => {
        const part = Math.min(1, Math.max(0, now - start) / 1100);
        element.textContent = String(Math.round(to * (1 - (1 - part) ** 3)));
        if (part < 1) frame = requestAnimationFrame(draw);
      };
      frame = requestAnimationFrame(draw);
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      element.textContent = String(to);
    };
  }, [to]);

  return <span ref={span}>{to}</span>;
}

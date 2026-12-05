"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Giant italic brand word. Letters reveal each time it scrolls into view and reset
 * once it has fully left the viewport, so scrolling away and back replays it.
 */
export default function FooterWord({ word = "Smart Prep Station" }: { word?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (es) => {
        const e = es[es.length - 1];
        if (e.intersectionRatio >= 0.2) setOn(true);
        else if (!e.isIntersecting) setOn(false);
      },
      { threshold: [0, 0.2] }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`foot-word${on ? " in" : ""}`} aria-label={word} role="img">
      {Array.from(word).map((c, i) => (
        <span key={i} aria-hidden="true" style={{ ["--k" as string]: i }}>{c === " " ? " " : c}</span>
      ))}
    </div>
  );
}

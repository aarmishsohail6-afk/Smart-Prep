"use client";

import { useEffect, useRef, useState } from "react";

export default function FooterWord({ word = "Smart Prep Station" }: { word?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver((es) => {
      if (es[es.length - 1].isIntersecting) { setOn(true); io.disconnect(); }
    }, { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`foot-word${on ? " in" : ""}`} aria-label={word} role="img">
      {Array.from(word).map((c, i) => (
        <span key={i} aria-hidden="true" style={{ ["--k" as string]: i }}>{c === " " ? "\u00a0" : c}</span>
      ))}
    </div>
  );
}

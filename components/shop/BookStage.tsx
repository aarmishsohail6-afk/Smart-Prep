"use client";

import { useEffect, useRef, useState } from "react";
import { mountBooks, type SceneItem } from "@/components/shop/bookScene";

interface BookStageProps {
  items: SceneItem[];
mode: "shelf" | "spin" | "card";  
  labels?: string[];
  onPick?: (index: number) => void;
  className?: string;
}

/** A canvas that draws /models/book.glb copies; keyboard users get hidden buttons. */
export default function BookStage({ items, mode, labels, onPick, className }: BookStageProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);
  const pickRef = useRef(onPick);
  pickRef.current = onPick;

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;
    let dead = false;
    let off: (() => void) | null = null;
    mountBooks({ canvas, stage, items, mode, onPick: (i) => pickRef.current?.(i) })
      .then((f) => (dead ? f() : (off = f)))
      .catch(() => setFailed(true));
    return () => {
      dead = true;
      off?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, items.map((i) => i.cover).join("|")]);

  return (
    <div ref={stageRef} className={`bs-stage ${mode === "spin" ? "is-spin" : ""} ${className || ""}`}>
      {mode === "shelf" && <div className="bs-board" aria-hidden="true" />}
      <canvas ref={canvasRef} className="bs-canvas" style={{ cursor: mode === "spin" ? "grab" : "default" }} />
      {failed && <p className="bs-fail">3D books are unavailable in this browser.</p>}
      {mode === "shelf" &&
        labels?.map((l, i) => (
          <button key={i} type="button" className="sr-only" onClick={() => onPick?.(i)}>
            Open {l}
          </button>
        ))}
    </div>
  );
}

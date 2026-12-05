"use client";

import Link from "next/link";
import BookStage from "@/components/shop/BookStage";
import type { BookshopItem } from "@/components/shop/OpenBookModal";

// Placeholder testimonial — replace with a real customer review.
const PICK: BookshopItem = {
  id: "pick-physics-notes",
  title: "Physics Notes",
  subtitle: "Grade IX–X · AKU-EB",
  board: "AKU-EB · Grade IX–X",
  price: 650,
  spineColor: "#4A3D33",
  image: "/images/covers/physics.jpg",
  pages: 190,
  excerpt: "The best revision starts with knowing exactly what the paper will ask.",
  toc: ["Mechanics and forces", "Electricity and magnetism", "Waves, light and atomic physics", "Quick revision pages"],
};
const ITEMS = [{ cover: PICK.image }];

export default function CustomerPick({ onOpenBook }: { onOpenBook: (b: BookshopItem) => void }) {
  return (
    <section className="bs-pick">
      <BookStage mode="spin" items={ITEMS} />
      <div>
        <p className="eyebrow">What a student said</p>
        <blockquote style={{ margin: "18px 0 22px" }}>
          <span className="serif" style={{ display: "block", fontSize: 90, lineHeight: 0.6, height: 40, color: "var(--accent)" }}>“</span>
          <p className="serif" style={{ fontSize: "clamp(22px,2.4vw,34px)", lineHeight: 1.3, letterSpacing: "-0.01em" }}>
            I stopped panicking before Physics papers. The notes explained each topic exactly the way the paper asked, and the past papers showed me my mistakes. I went from a B to an A in one term.
          </p>
          <cite style={{ display: "block", marginTop: 16, fontStyle: "normal", fontSize: 13, color: "var(--dim)" }}>— Hira A., Grade 10, Karachi</cite>
        </blockquote>
        <h3 className="serif" style={{ fontSize: "clamp(28px,3vw,40px)" }}>Physics <em>Notes</em></h3>
        <p style={{ color: "var(--dim)", margin: "6px 0 22px" }}>Grade IX–X · AKU-EB</p>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <button type="button" className="btn-paper" onClick={() => onOpenBook(PICK)}>First page</button>
          <Link href="/products" className="uline" style={{ alignSelf: "center" }}>Order a copy</Link>
        </div>
      </div>
    </section>
  );
}

"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { X, ShoppingBag, Check } from "lucide-react";
import { useCartStore } from "@/store/cart";
import { useUIStore } from "@/store/ui";

export interface BookshopItem {
  id: string;
  slug?: string;
  title: string;
  subtitle: string;
  board: string;
  price: number;
  spineColor: string;
  image?: string;
  pages?: number;
  excerpt: string;
  toc: string[];
  stock?: number;
}

interface OpenBookModalProps {
  book: BookshopItem | null;
  onClose: () => void;
}

const FORMATS = [
  { id: "paperback", label: "Paperback (90 gsm)", mult: 1 },
  { id: "spiral", label: "Lay-flat Spiral", mult: 1.15 },
  { id: "bundle", label: "Print + Annotated PDF", mult: 1.3 },
];

export default function OpenBookModal({ book, onClose }: OpenBookModalProps) {
  const [format, setFormat] = useState("paperback");
  const [added, setAdded] = useState(false);
  const addItem = useCartStore((s) => s.addItem);
  const openCart = useUIStore((s) => s.openCart);

  useEffect(() => {
    setFormat("paperback");
    setAdded(false);
  }, [book?.id]);

  useEffect(() => {
    if (!book) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [book, onClose]);

  // Cover swing: the closed cover hinges open from the spine (desktop spread only)
  const [swung, setSwung] = useState(false);
  useEffect(() => {
    setSwung(false);
    if (!book) return;
    let r2 = 0;
    const r1 = requestAnimationFrame(() => { r2 = requestAnimationFrame(() => setSwung(true)); });
    return () => { cancelAnimationFrame(r1); cancelAnimationFrame(r2); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [book?.id]);

  if (!book) return null;

  const activeFormat = FORMATS.find((f) => f.id === format) || FORMATS[0];
  const computedPrice = Math.round(book.price * activeFormat.mult);

  const handleAdd = () => {
    addItem({
      id: `${book.id}-${activeFormat.id}`,
      productId: book.id,
      name: book.title,
      unitPrice: computedPrice,
      quantity: 1,
      image: book.image || "/images/placeholder.png",
      variant: activeFormat.label,
      stock: book.stock ?? 25,
    });
    setAdded(true);
    setTimeout(() => {
      onClose();
      openCart();
    }, 350);
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6"
      style={{
        background: "rgba(42, 37, 33, 0.52)",
        backdropFilter: "blur(6px)",
      }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={book.title}
    >
      <div
        className="w-full max-w-4xl overflow-hidden grid grid-cols-1 md:grid-cols-2 relative"
        style={{
          background: "var(--page)",
          color: "var(--ink)",
          borderRadius: "16px",
          border: "1px solid var(--line)",
          boxShadow: "0 36px 80px -24px rgba(var(--shadow-warm), 0.5)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          aria-hidden="true"
          className="ob-swing hidden md:flex"
          style={{
            position: "absolute", top: 0, left: "50%", width: "50%", height: "100%", zIndex: 5, pointerEvents: "none",
            transformOrigin: "0 50%", backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden",
            transform: `perspective(2600px) rotateY(${swung ? -170 : 0}deg)`,
            transition: "transform 1.1s var(--ease-io)",
            background: book.image ? `${book.spineColor} url(${book.image}) center/cover` : book.spineColor,
            boxShadow: "inset 8px 0 14px -6px rgba(0,0,0,0.35)",
          }}
        />
        {/* Left page: Specimen spread */}
        <div
          className="p-6 sm:p-8 flex flex-col justify-between relative"
          style={{
            background:
              "linear-gradient(135deg, var(--paper-bg) 0%, var(--page) 100%)",
            borderRight: "1px solid var(--line)",
          }}
        >
          <div className="flex items-center justify-between">
            <span className="eyebrow">Specimen Spread</span>
            <span className="cap" style={{ color: "var(--dim)" }}>
              {book.pages || 240} pages
            </span>
          </div>

          <div className="my-6 flex items-center gap-5">
            {/* Tactile Spine + Cover Preview */}
            <div
              className="w-28 h-40 rounded-r-md shrink-0 flex flex-col justify-between p-3 relative overflow-hidden"
              style={{
                background: book.spineColor || "var(--spine-default)",
                color: "var(--spine-ink)",
                boxShadow:
                  "inset 8px 0 14px rgba(42,37,33,0.22), 10px 14px 26px -12px rgba(70,48,25,0.45)",
              }}
            >
              <span className="text-[9px] uppercase tracking-[0.18em] opacity-80">
                {book.board}
              </span>
              <span
                className="serif text-sm leading-tight"
                style={{ color: "var(--spine-ink)" }}
              >
                {book.title}
              </span>
              <span className="text-[9px] opacity-75">Smart Prep</span>
            </div>

            <div className="space-y-2">
              <p className="cap" style={{ color: "var(--dim)" }}>
                Inside this edition
              </p>
              <ul className="space-y-1.5 text-xs" style={{ color: "var(--ink)" }}>
                {book.toc.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span
                      className="mono text-[11px]"
                      style={{ color: "var(--accent)" }}
                    >
                      0{idx + 1}
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <blockquote
            className="serif italic text-base leading-relaxed p-4 rounded-lg"
            style={{
              background: "var(--page)",
              border: "1px solid var(--line)",
              color: "var(--ink)",
            }}
          >
            “{book.excerpt}”
          </blockquote>
        </div>

        {/* Right page: Order & Format */}
        <div className="p-6 sm:p-8 flex flex-col justify-between relative">
          <button
            type="button"
            onClick={onClose}
            className="icon-btn-paper absolute top-5 right-5"
            aria-label="Close reader preview"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="space-y-5 pr-8">
            <div>
              <p className="eyebrow">{book.board}</p>
              <h3
                className="serif mt-2"
                style={{
                  fontSize: "clamp(26px, 2.8vw, 34px)",
                  lineHeight: 1.08,
                  letterSpacing: "-0.02em",
                }}
              >
                {book.title}
              </h3>
              <p className="mt-2 text-sm" style={{ color: "var(--dim)" }}>
                {book.subtitle}
              </p>
            </div>

            <div
              className="pt-4 border-t"
              style={{ borderColor: "var(--line)" }}
            >
              <p className="cap mb-2.5" style={{ color: "var(--dim)" }}>
                Binding &amp; Format
              </p>
              <div className="flex flex-wrap gap-2">
                {FORMATS.map((f) => {
                  const active = f.id === format;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setFormat(f.id)}
                      className="px-3.5 py-2 rounded-full text-xs font-medium transition-all cursor-pointer"
                      style={{
                        background: active ? "var(--ink)" : "transparent",
                        color: active ? "var(--page)" : "var(--ink)",
                        border: `1px solid ${active ? "var(--ink)" : "var(--i15)"}`,
                      }}
                    >
                      {f.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div
            className="mt-8 pt-5 border-t flex flex-wrap items-center justify-between gap-4"
            style={{ borderColor: "var(--line)" }}
          >
            <div>
              <span className="cap block" style={{ color: "var(--dim)" }}>
                Edition Price
              </span>
              <span className="serif text-2xl mono">
                Rs {computedPrice.toLocaleString()}
              </span>
            </div>

            <div className="flex items-center gap-3">
              {book.slug && (
                <Link
                  href={`/products/${book.slug}`}
                  className="uline"
                  onClick={onClose}
                >
                  Full details
                </Link>
              )}
              <button
                type="button"
                onClick={handleAdd}
                className="btn-paper"
              >
                {added ? (
                  <>
                    <Check className="w-4 h-4" />
                    Added to bag
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    Add to bag
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

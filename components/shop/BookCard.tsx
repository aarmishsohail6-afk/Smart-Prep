"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useCartStore } from "@/store/cart";
import { flyToBag } from "@/lib/flyToBag";
import type { BookOrigin, BookshopItem } from "@/components/shop/OpenBookModal";

/** Delay after landing before the book re-appears in its card. */
const RETURN_MS = 2600;

interface Props {
  book: BookshopItem;
  index?: number;
  onPreview: (b: BookshopItem, origin?: BookOrigin) => void;
}

export default function BookCard({ book, index = 0, onPreview }: Props) {
  const addItem = useCartStore((s) => s.addItem);
  const [away, setAway] = useState(false);
  const [inView, setInView] = useState(false);
  const rootRef = useRef<HTMLElement>(null);
  const frontRef = useRef<HTMLDivElement>(null);
  const pbRef = useRef<HTMLDivElement>(null);
  const timer = useRef<number>();

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting)) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  // the reader flies this book out of the card, and back into it on close
  const preview = () =>
    onPreview(book, {
      rect: () => {
        const r = (pbRef.current || rootRef.current!).getBoundingClientRect();
        return { left: r.left, top: r.top, width: r.width, height: r.height };
      },
      hide: (h) => {
        if (pbRef.current) pbRef.current.style.visibility = h ? "hidden" : "";
      },
    });

  const handleAdd = () => {
    if (away) return;
    const front = frontRef.current;
    const from = front?.getBoundingClientRect();
    setAway(true); // the book leaves its block while the flyer travels
    const land = () => {
      addItem({
        id: book.id,
        productId: book.id,
        name: book.title,
        unitPrice: book.price,
        quantity: 1,
        image: book.image || "/images/placeholder.png",
        variant: "Paperback (90 gsm)",
        stock: book.stock ?? 25,
      });
      timer.current = window.setTimeout(() => setAway(false), RETURN_MS);
    };
    if (from) flyToBag({ from, clone: front, image: book.image, color: book.spineColor, onLand: land });
    else land();
  };

  const cover = book.image
    ? { background: `${book.spineColor} url("${book.image}") center/cover` }
    : { background: book.spineColor };

  return (
    <article
      ref={rootRef}
      className={`pc ${away ? "is-away" : ""} ${inView ? "is-in" : ""}`}
      style={{ ["--k" as string]: index }}
    >
      <div className="pc-pic" onClick={preview}>
        <div ref={pbRef} className="pb" aria-hidden="true">
          <div className="pb-face pb-back" style={{ background: book.spineColor }} />
          <div className="pb-face pb-spine" style={{ background: book.spineColor }}>
            <span>{book.title}</span>
          </div>
          <div className="pb-face pb-pages" />
          <div ref={frontRef} className="pb-face pb-front" style={cover}>
            {!book.image && (
              <div className="pb-cover-text">
                <small>{book.pages}p</small>
                <b>{book.title}</b>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="pc-meta">
        <p className="eyebrow truncate">{book.board}</p>
        <h3 className="serif pc-title">
          {book.slug ? <Link href={`/products/${book.slug}`}>{book.title}</Link> : book.title}
        </h3>
        <p className="pc-sub">{book.subtitle}</p>
        <p className="pc-price">Rs {book.price.toLocaleString()}</p>
        <div className="pc-btns">
          <button type="button" className="pc-btn" onClick={preview}>
            First line
          </button>
          <button type="button" className="pc-btn is-solid" onClick={handleAdd} disabled={away}>
            {away ? "Added" : "Add"}
          </button>
        </div>
      </div>
    </article>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Search, User, X } from "lucide-react";

interface SearchBook {
  id: string;
  name: string;
  slug: string;
  regularPrice: number;
  salePrice?: number | null;
  category?: { name: string } | null;
}

const SPINE_COLORS = [
  "#7a3b2a",
  "#2f6b5e",
  "#4a3d33",
  "#9c4a2f",
  "#3f4b57",
  "#6b4f2a",
  "#5f6b56",
  "#1f2f55",
];

const DEFAULT_CATS = ["All", "Featured", "Study Guides", "Past Papers"];

export default function MarginaliaNav({
  onAccountClick,
}: {
  onAccountClick?: () => void;
}) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeCat, setActiveCat] = useState("All");
  const [books, setBooks] = useState<SearchBook[]>([]);
  const [filtered, setFiltered] = useState<SearchBook[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSearchOpen(false);
      if (
        e.key === "/" &&
        !/INPUT|TEXTAREA/.test(document.activeElement?.tagName || "")
      ) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!searchOpen) return;
    setTimeout(() => inputRef.current?.focus(), 280);
    if (books.length === 0) {
      fetch("/api/products?limit=8")
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          const list: SearchBook[] =
            data?.products || (Array.isArray(data) ? data : []);
          setBooks(list);
        })
        .catch(() => {});
    }
  }, [searchOpen, books.length]);

  useEffect(() => {
    const q = query.trim();
    if (q.length >= 2) {
      let active = true;
      setLoading(true);
      fetch(`/api/search?q=${encodeURIComponent(q)}&limit=8`)
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (!active) return;
          if (data?.success && Array.isArray(data.data)) {
            setFiltered(data.data);
          }
        })
        .catch(() => {})
        .finally(() => active && setLoading(false));
      return () => {
        active = false;
      };
    }

    const qLower = q.toLowerCase();
    const list = books.filter((b) => {
      const catMatch =
        activeCat === "All" ||
        (b.category?.name || "").toLowerCase().includes(activeCat.toLowerCase());
      const qMatch =
        !qLower ||
        b.name.toLowerCase().includes(qLower) ||
        (b.category?.name || "").toLowerCase().includes(qLower);
      return catMatch && qMatch;
    });
    setFiltered(list);
  }, [query, activeCat, books]);

  return (
    <>
      <header className="m-nav">
        <div className="m-nav-in">
          <Link
            href="/shop"
            className="m-brand"
            aria-label="Smart Prep Station home"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/logo.png"
              alt="Smart Prep Station"
              className="m-brand-logo"
            />
          </Link>

          <nav className="m-links" aria-label="Primary">
            <Link href="/products">All Products</Link>
            <Link href="/products?isFeatured=true">Featured</Link>
            <Link href="/products?isBundleDeal=true">Bundle Deals</Link>
            <Link href="/shop">Bookshop</Link>
          </nav>

          <div className="m-ico-row">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="m-ico"
              aria-label="Search books"
            >
              <Search className="w-[17px] h-[17px]" strokeWidth={1.6} />
            </button>

            {onAccountClick ? (
              <button
                type="button"
                onClick={onAccountClick}
                className="m-ico"
                aria-label="Sign in"
              >
                <User className="w-[17px] h-[17px]" strokeWidth={1.6} />
              </button>
            ) : (
              <Link href="/login" className="m-ico" aria-label="Sign in">
                <User className="w-[17px] h-[17px]" strokeWidth={1.6} />
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Slide-down Search Veil & Sheet */}
      <div
        className={`m-veil ${searchOpen ? "on" : ""}`}
        onClick={() => setSearchOpen(false)}
      />

      <div
        className={`m-sheet ${searchOpen ? "on" : ""}`}
        role="dialog"
        aria-label="Search books"
        aria-modal="true"
      >
        <div className="m-s-top">
          <Search
            className="w-[22px] h-[22px] shrink-0"
            style={{ color: "var(--dim)" }}
            strokeWidth={1.5}
          />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search titles, subjects, past papers"
            autoComplete="off"
            aria-label="Search books"
          />
          <kbd
            className="hidden sm:inline-block text-[11px] font-medium px-2 py-0.5 rounded-md"
            style={{
              color: "var(--dim)",
              boxShadow: "inset 0 0 0 1px var(--line)",
            }}
          >
            Esc
          </kbd>
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            className="m-ico"
            aria-label="Close search"
          >
            <X className="w-[17px] h-[17px]" strokeWidth={1.6} />
          </button>
        </div>

        <div className="max-w-[900px] mx-auto">
          <div className="flex gap-2 flex-wrap mt-4 mb-1">
            {DEFAULT_CATS.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCat(cat)}
                className="h-[34px] px-4 rounded-full text-[12.5px] transition-all cursor-pointer"
                style={{
                  background: activeCat === cat ? "var(--ink)" : "transparent",
                  color: activeCat === cat ? "var(--paper-bg)" : "var(--ink)",
                  boxShadow:
                    activeCat === cat
                      ? "none"
                      : "inset 0 0 0 1px color-mix(in srgb, var(--ink) 28%, transparent)",
                }}
              >
                {cat}
              </button>
            ))}
          </div>

          <div
            className="mt-5 mb-1 text-[11px] font-medium tracking-[0.2em] uppercase"
            style={{ color: "var(--dim)" }}
          >
            {loading
              ? "Searching shelves…"
              : query.trim()
              ? `${filtered.length} ${
                  filtered.length === 1 ? "result" : "results"
                } for “${query.trim()}”`
              : "Popular on the shelves"}
          </div>

          {filtered.length > 0 ? (
            <div className="m-res">
              {filtered.map((book, idx) => {
                const price = book.salePrice ?? book.regularPrice ?? 1500;
                const spineColor = SPINE_COLORS[idx % SPINE_COLORS.length];
                return (
                  <Link
                    key={book.id}
                    href={`/products/${book.slug}`}
                    onClick={() => setSearchOpen(false)}
                    className="m-hit"
                  >
                    <div className="stagebox">
                      <div
                        className="m-book"
                        style={{ ["--c" as string]: spineColor }}
                      >
                        <div className="face-back" />
                        <div className="face-pages" />
                        <div className="face-spine">{book.name}</div>
                        <div className="face-front">
                          {book.name}
                          <small>
                            {book.category?.name || "Smart Prep Edition"}
                          </small>
                        </div>
                      </div>
                    </div>
                    <b
                      className="block font-normal text-[17px] leading-[1.15] mt-2.5 line-clamp-2"
                      style={{ fontFamily: "var(--serif)" }}
                    >
                      {book.name}
                    </b>
                    <span
                      className="block text-[12.5px] mt-0.5"
                      style={{ color: "var(--dim)" }}
                    >
                      {book.category?.name || "Study Bookshop"}
                    </span>
                    <em className="block not-italic text-[12.5px] mt-1 font-medium">
                      Rs {Number(price).toLocaleString()}
                    </em>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div
              className="py-8 text-[24px] italic font-light"
              style={{ fontFamily: "var(--serif)", color: "var(--dim)" }}
            >
              Nothing on the shelves matches that yet.{" "}
              <Link
                href="/products"
                onClick={() => setSearchOpen(false)}
                style={{ color: "var(--accent)" }}
                className="underline"
              >
                Browse everything
              </Link>
              .
            </div>
          )}
        </div>
      </div>
    </>
  );
}

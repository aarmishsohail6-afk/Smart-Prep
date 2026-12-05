"use client";

import { useEffect, useRef, useState } from "react";
import FooterWord from "@/components/shop/FooterWord";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { Search, ShoppingBag, Menu, X, User } from "lucide-react";
import { useUIStore } from "@/store/ui";
import { useCartStore } from "@/store/cart";

export function BookshopAnnouncement() {
  return (
    <div className="ann" role="region" aria-label="Bookshop notice">
      <span>
        Free dispatch across Pakistan on orders over{" "}
        <span className="ann-b">Rs 3,500</span>
      </span>
      <span aria-hidden="true" style={{ opacity: 0.45 }}>
        ·
      </span>
      <span className="hidden sm:inline">
        Printed to order on 90 gsm cream stock
      </span>
    </div>
  );
}

export function BookshopHeader() {
  const { data: session } = useSession();
  const { isMobileMenuOpen, openCart, openSearch, toggleMobileMenu } = useUIStore();
  const totalItems = useCartStore((s) =>
    s.items.reduce((acc, item) => acc + item.quantity, 0)
  );
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Pop the counter whenever the bag count goes up
  const prev = useRef<number | null>(null);
  const [pop, setPop] = useState(0);
  useEffect(() => {
    if (!mounted) return;
    if (prev.current !== null && totalItems > prev.current) setPop((n) => n + 1);
    prev.current = totalItems;
  }, [totalItems, mounted]);

  return (
    <header className="hdr">
      <Link href="/shop" className="brand" aria-label="Smart Prep Station home">
        <span className="brand-w">Smart Prep Station</span>
        <span className="brand-t">Study Bookshop</span>
      </Link>

      <nav className="nav-links hidden md:flex" aria-label="Primary">
        <Link href="/products?isFeatured=true">New in</Link>
        <Link href="/products?search=past%20papers">Past papers</Link>
        <Link href="/products?search=notes">Notes</Link>
        <Link href="/products?isBundleDeal=true">Syllabi &amp; Bundles</Link>
        <Link href="/products">Catalogue</Link>
      </nav>

      <div className="hdr-acts">
        <button
          type="button"
          onClick={openSearch}
          className="icon-btn-paper"
          aria-label="Search books and notes"
        >
          <Search className="w-4 h-4" />
        </button>

        <Link
          href={session ? "/account" : "/login"}
          className="icon-btn-paper hidden sm:grid"
          aria-label={session ? "Account" : "Sign in"}
          title={session ? "Account" : "Sign in"}
        >
          <User className="w-4 h-4" />
        </Link>

        <button
          type="button"
          onClick={openCart}
          className="bag-pill"
          data-bag-target
          aria-label={`Open bag (${mounted ? totalItems : 0} items)`}
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          <span>Bag</span>
          <span key={pop} className={`bag-n ${pop ? "is-pop" : ""}`}>{mounted ? totalItems : 0}</span>
        </button>

        <button
          type="button"
          onClick={toggleMobileMenu}
          className="icon-btn-paper md:hidden"
          aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
        >
          {isMobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </button>
      </div>
    </header>
  );
}

export function BookshopFooter() {
  return (
    <footer
      style={{
        background: "var(--paper-2)",
        color: "var(--ink)",
        borderTop: "1px solid var(--line)",
      }}
    >
      <div className="oak-ledge" aria-hidden="true" />
      <div
        style={{
          padding: "clamp(48px, 6vw, 80px) var(--pad) clamp(32px, 4vw, 48px)",
          maxWidth: "1360px",
          margin: "0 auto",
        }}
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[var(--line)]">
          <div className="md:col-span-5 space-y-4">
            <p className="eyebrow">An independent study bookshop</p>
            <h2
              className="serif"
              style={{
                fontSize: "clamp(28px, 3.2vw, 40px)",
                lineHeight: 1.08,
                letterSpacing: "-0.02em",
              }}
            >
              Smart Prep <em>Station</em>
            </h2>
            <p
              style={{
                color: "var(--dim)",
                maxWidth: "38ch",
                fontSize: "14px",
                lineHeight: 1.65,
              }}
            >
              Annotated past papers, examiner-checked study guides, and
              thread-sewn revision books built for O/A-Level, Matric, FSc, and
              competitive entry exams across Pakistan.
            </p>
          </div>

          <div className="md:col-span-2 space-y-3">
            <p className="cap" style={{ color: "var(--dim)" }}>
              Shelves
            </p>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/products?isFeatured=true" className="hover:text-[var(--accent)] transition-colors">
                  New editions
                </Link>
              </li>
              <li>
                <Link href="/products?isBundleDeal=true" className="hover:text-[var(--accent)] transition-colors">
                  Syllabus bundles
                </Link>
              </li>
              <li>
                <Link href="/products?isBestSeller=true" className="hover:text-[var(--accent)] transition-colors">
                  Most read
                </Link>
              </li>
              <li>
                <Link href="/products" className="hover:text-[var(--accent)] transition-colors">
                  Full catalogue
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <p className="cap" style={{ color: "var(--dim)" }}>
              Readers
            </p>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/track-order" className="hover:text-[var(--accent)] transition-colors">
                  Track parcel
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="hover:text-[var(--accent)] transition-colors">
                  Reading list
                </Link>
              </li>
              <li>
                <Link href="/account" className="hover:text-[var(--accent)] transition-colors">
                  My account
                </Link>
              </li>
              <li>
                <Link href="/affiliate" className="hover:text-[var(--accent)] transition-colors">
                  Campus ambassadors
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <p className="cap" style={{ color: "var(--dim)" }}>
              Dispatch &amp; Help
            </p>
            <p className="text-sm" style={{ color: "var(--dim)" }}>
              Dispatched daily from Lahore &amp; Karachi. Cash on delivery and
              card payments accepted nationwide.
            </p>
            <div className="pt-1 flex gap-5">
              <Link href="/about" className="uline">
                Our story
              </Link>
              <Link href="/contact" className="uline">
                Contact Desk
              </Link>
            </div>
          </div>
        </div>

        <FooterWord />

        <div
          className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs"
          style={{ color: "var(--dim)" }}
        >
          <span>© {new Date().getFullYear()} Smart Prep Station. All rights reserved.</span>
          <div className="flex gap-5">
            <Link href="/privacy" className="hover:text-[var(--ink)] transition-colors">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-[var(--ink)] transition-colors">
              Terms
            </Link>
            <Link href="/shipping-policy" className="hover:text-[var(--ink)] transition-colors">
              Shipping
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

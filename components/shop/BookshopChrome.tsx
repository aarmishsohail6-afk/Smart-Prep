"use client";

import { useEffect, useRef, useState } from "react";
import FooterWord from "@/components/shop/FooterWord";
import Link from "next/link";
import { usePathname } from "next/navigation";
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

const NAV = [
  { label: "Product", href: "/products" },
  { label: "Featured", href: "/products?isFeatured=true" },
  { label: "Bundle Deals", href: "/products?isBundleDeal=true" },
];

export function BookshopHeader() {
  const { data: session } = useSession();
  const { isMobileMenuOpen, openCart, openSearch, toggleMobileMenu } = useUIStore();
  const totalItems = useCartStore((s) =>
    s.items.reduce((acc, item) => acc + item.quantity, 0)
  );
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();
  const [qs, setQs] = useState("");
  useEffect(() => setQs(window.location.search), [pathname]);
  const isActive = (href: string) => {
    const [path, q = ""] = href.split("?");
    return pathname === path && qs.replace(/^\?/, "") === q;
  };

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
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/logo.png" alt="Smart Prep Station" className="brand-logo" />
      </Link>

      <nav className="nav-links hidden md:flex" aria-label="Primary">
        {NAV.map((n) => (
          <Link key={n.label} href={n.href} className={isActive(n.href) ? "is-active" : ""}>
            {n.label}
          </Link>
        ))}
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
          <ShoppingBag className="w-4 h-4" />
          <span key={pop} className={`bag-n ${pop ? "is-pop" : ""}`}>{mounted ? totalItems : 0}</span>
        </button>

        <button
          type="button"
          onClick={toggleMobileMenu}
          className="icon-btn-paper hdr-menu"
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
          padding: "clamp(48px, 6vw, 80px) var(--pad) clamp(24px, 3vw, 36px)",
          maxWidth: "1360px",
          margin: "0 auto",
        }}
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-10 items-end">
          <h2
            className="serif md:col-span-6"
            style={{ fontSize: "clamp(28px, 3.2vw, 44px)", lineHeight: 1.08, letterSpacing: "-0.02em" }}
          >
            Quality study resources <em>for every student</em>
          </h2>
          <p
            className="md:col-span-5 md:col-start-8"
            style={{ color: "var(--dim)", fontSize: "14px", lineHeight: 1.65, maxWidth: "46ch" }}
          >
            Your trusted destination for high-quality past papers, comprehensive subject notes, revision booklets, and essential study materials designed for Aga Khan Examination Board.
          </p>
        </div>

        <FooterWord />
      </div>
    </footer>
  );
}

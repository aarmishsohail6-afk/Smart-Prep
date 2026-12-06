"use client";

import { usePathname } from "next/navigation";
import AnnouncementBar from "@/components/layout/AnnouncementBar";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import {
  BookshopAnnouncement,
  BookshopHeader,
  BookshopFooter,
} from "@/components/shop/BookshopChrome";
import BookshopCartDrawer from "@/components/shop/BookshopCartDrawer";
import "@/app/(shop)/shop/bookshop.css";
import { useEffect } from "react";
import { prefetchBookModel } from "@/lib/bookModel";

interface ShopShellProps {
  children: React.ReactNode;
  portals: React.ReactNode;
}

export default function ShopShell({ children, portals }: ShopShellProps) {
  const pathname = usePathname();
  const isBookshopHome = pathname === "/shop";
  useEffect(() => {
    if (isBookshopHome) prefetchBookModel().catch(() => {});
  }, [isBookshopHome]);

  // On a fresh visit the page opens with the notice bar already scrolled away, so the header sits
  // at the very top and the hero (Physics in the middle) is framed right under it.
  useEffect(() => {
    if (!isBookshopHome) return;
    try {
      const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
      if (nav && (nav.type === "reload" || nav.type === "back_forward")) return; // keep the browser's own position
      if (window.location.hash || window.scrollY > 0) return;
      const ann = document.querySelector<HTMLElement>(".shop-bookshop .ann");
      if (ann) window.scrollTo({ top: ann.offsetHeight, behavior: "instant" as ScrollBehavior });
    } catch {}
  }, [isBookshopHome]);

  if (isBookshopHome) {
    return (
      <div className="shop-bookshop min-h-screen">
        <BookshopAnnouncement />
        <BookshopHeader />
        <main>{children}</main>
        <BookshopFooter />
        <BookshopCartDrawer />
        {portals}
      </div>
    );
  }

  return (
    <div className="bg-[#161A35] min-h-screen">
      <AnnouncementBar />
      <Header />
      <main className="bg-[#161A35]">{children}</main>
      <Footer />
      {portals}
    </div>
  );
}

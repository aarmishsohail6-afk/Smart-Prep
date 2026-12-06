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

interface ShopShellProps {
  children: React.ReactNode;
  portals: React.ReactNode;
}

export default function ShopShell({ children, portals }: ShopShellProps) {
  const pathname = usePathname();
  const isBookshopHome = pathname === "/shop";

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

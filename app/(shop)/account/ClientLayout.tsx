
"use client";

import { usePathname } from "next/navigation";
import AccountSidebar from "@/components/shared/AccountSidebar";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isIndex = pathname === "/account";
  
  const titles: Record<string, string> = {
    "/account/profile": "Profile Information",
    "/account/password": "Change Password",
    "/account/addresses": "Addresses",
    "/account/orders": "My Orders",
    "/account/wishlist": "Wishlist",
    "/affiliate/dashboard": "Affiliate Portal"
  };
  
  // Try to match specific order page too
  let currentTitle = titles[pathname] || "My Account";
  if (pathname.startsWith("/account/orders/")) {
    currentTitle = "Order Details";
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-4 md:py-8">
      {/* Desktop Header */}
      <h1 className="hidden md:block text-2xl font-bold text-[#C9C6D6] mb-8">My Account</h1>
      
      {/* Mobile Header */}
      <div className="md:hidden mb-6">
        {isIndex ? (
          <h1 className="text-2xl font-bold text-[#C9C6D6]">My Account</h1>
        ) : (
          <Link href="/account" className="inline-flex items-center gap-2 text-[#C9C6D6] font-bold text-xl hover:text-[#C8FF1F] transition-colors">
            <ChevronLeft className="w-6 h-6" />
            {currentTitle}
          </Link>
        )}
      </div>

      <div className="flex flex-col md:flex-row gap-4 md:gap-8">
        <div className={`w-full md:w-64 shrink-0 ${isIndex ? "block" : "hidden md:block"}`}>
          <AccountSidebar />
        </div>
        <main className={`flex-1 ${isIndex ? "hidden md:block" : "block"}`}>
          {children}
        </main>
      </div>
    </div>
  );
}


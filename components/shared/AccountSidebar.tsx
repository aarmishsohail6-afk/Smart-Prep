
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  User,
  Lock,
  MapPin,
  ShoppingBag,
  Heart,
  LogOut,
  TrendingUp,
  ChevronRight
} from "lucide-react";

const baseLinks = [
  { href: "/account/profile", label: "Profile", icon: User },
  { href: "/account/password", label: "Change Password", icon: Lock },
  { href: "/account/addresses", label: "Addresses", icon: MapPin },
  { href: "/account/orders", label: "My Orders", icon: ShoppingBag },
  { href: "/account/wishlist", label: "Wishlist", icon: Heart },
];

export default function AccountSidebar() {
  const pathname = usePathname();
  const [isAffiliate, setIsAffiliate] = useState(false);

  useEffect(() => {
    fetch("/api/affiliate/me", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.data) {
          setIsAffiliate(true);
        }
      })
      .catch(() => {});
  }, []);

  const links = [...baseLinks];
  if (isAffiliate) {
    links.push({ href: "/affiliate/dashboard", label: "Affiliate Portal", icon: TrendingUp });
  }

  return (
    <aside className="w-full md:w-64 shrink-0">
      <div className="bg-[#1D2244] rounded-2xl border border-[rgba(201,198,214,0.14)] overflow-hidden">
        <nav className="flex flex-col p-2 gap-1 md:gap-0">
          {links.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={`flex items-center justify-between px-4 py-4 md:py-3 rounded-xl text-sm font-medium transition-colors ${
                pathname === href
                  ? "bg-[#C8FF1F]/10 text-[#C8FF1F]"
                  : "text-[#C9C6D6] hover:text-[#C9C6D6] hover:bg-[#252B54]"
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className="w-5 h-5 md:w-4 md:h-4" />
                <span className="text-base md:text-sm">{label}</span>
              </div>
              <ChevronRight className="w-5 h-5 md:hidden text-[#9995AD]" />
            </Link>
          ))}

          <button
            onClick={() => signOut({ callbackUrl: "/" })}
            className="w-full flex items-center justify-between px-4 py-4 md:py-3 rounded-xl text-sm font-medium text-red-400 hover:bg-red-400/10 transition-colors md:mt-1"
          >
            <div className="flex items-center gap-3">
              <LogOut className="w-5 h-5 md:w-4 md:h-4" />
              <span className="text-base md:text-sm">Sign Out</span>
            </div>
            <ChevronRight className="w-5 h-5 md:hidden text-red-400/50" />
          </button>
        </nav>
      </div>
    </aside>
  );
}

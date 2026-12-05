"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Package, ChevronRight, Loader2 } from "lucide-react";
import { formatPrice, formatDate } from "@/lib/utils";

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  total: number;
  createdAt: string;
  items: { id: string }[];
}

const STATUS_STYLES: Record<string, string> = {
  PENDING: "bg-[#C8FF1F]/10 text-[#C8FF1F]",
  CONFIRMED: "bg-[#C9C6D6]/10 text-[#C9C6D6]",
  PROCESSING: "bg-[#C9C6D6]/10 text-[#C9C6D6]",
  SHIPPED: "bg-cyan-500/10 text-cyan-400",
  DELIVERED: "bg-[#C8FF1F]/10 text-[#C8FF1F]",
  CANCELLED: "bg-red-500/10 text-red-400",
  REFUNDED: "bg-[#101329] text-[#C9C6D6]",
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch("/api/account/orders")
      .then((r) => r.json())
      .then((data) => {
        if (data.success) setOrders(data.data);
        setIsLoading(false);
      });
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-48">
        <Loader2 className="w-8 h-8 text-[#C8FF1F] animate-spin" />
      </div>
    );
  }

  return (
    <div className="bg-[#1D2244] rounded-2xl border border-[rgba(201,198,214,0.14)] p-6">
      <h2 className="text-lg font-bold text-[#C9C6D6] mb-6">My Orders</h2>

      {orders.length === 0 ? (
        <div className="text-center py-16">
          <Package className="w-16 h-16 text-[#9995AD] mx-auto mb-4" />
          <p className="text-[#C9C6D6] text-lg mb-2">No orders yet</p>
          <p className="text-[#9995AD] text-sm mb-6">
            When you place an order, it will appear here.
          </p>
          <Link
            href="/products"
            className="inline-flex items-center gap-2 bg-[#C8FF1F] hover:bg-[#B4EA10] text-[#161A35] font-bold py-2.5 px-6 rounded-full text-sm transition-colors hover:shadow-sps-glow"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <Link
              key={order.id}
              href={`/account/orders/${order.id}`}
              className="flex items-center justify-between p-4 bg-[#101329] hover:bg-[#101329]/70 border border-[rgba(201,198,214,0.14)] rounded-xl transition-colors"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-[#C8FF1F]/10 rounded-xl flex items-center justify-center shrink-0">
                  <Package className="w-5 h-5 text-[#C8FF1F]" />
                </div>
                <div>
                  <p className="text-[#C9C6D6] font-medium text-sm font-mono">
                    {order.orderNumber}
                  </p>
                  <p className="text-[#9995AD] text-xs mt-0.5 truncate">
                    {formatDate(new Date(order.createdAt))} • {order.items.length} item
                    {order.items.length > 1 ? "s" : ""}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <span
                  className={`hidden sm:inline-block text-xs font-medium px-2.5 py-1 rounded-full ${
                    STATUS_STYLES[order.status] || "bg-[#101329] text-[#C9C6D6]"
                  }`}
                >
                  {order.status}
                </span>
                <p className="text-[#C9C6D6] font-bold text-sm hidden sm:block">
                  {formatPrice(order.total)}
                </p>
                <ChevronRight className="w-4 h-4 text-[#9995AD]" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
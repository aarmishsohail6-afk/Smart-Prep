"use client";

import { useState } from "react";
import { Search, Package, Loader2, Check, AlertCircle, MapPin } from "lucide-react";
import { formatPrice, formatDate } from "@/lib/utils";

const STATUS_FLOW = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED"];

interface OrderResult {
  orderNumber: string;
  status: string;
  total: number;
  subtotal: number;
  shippingCost: number;
  discount: number;
  createdAt: string;
  items: { id: string; productName: string; variantSnapshot?: any; quantity: number; totalPrice: number }[];
  address: {
    fullName: string;
    address: string;
    city: string;
    country: string;
    postalCode: string;
  };
}

export default function TrackOrderPage() {
  const [orderNumber, setOrderNumber] = useState("");
  const [email, setEmail] = useState("");
  const [order, setOrder] = useState<OrderResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    setOrder(null);

    try {
      const res = await fetch(
        `/api/orders/track?orderNumber=${encodeURIComponent(orderNumber)}&email=${encodeURIComponent(email)}`
      );
      const data = await res.json();

      if (res.ok) {
        setOrder(data.data);
      } else {
        setError(data.error || "Order not found");
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  const currentStatusIndex = order ? STATUS_FLOW.indexOf(order.status) : -1;
  const isCancelled = order?.status === "CANCELLED";

  return (
    <div className="min-h-screen bg-[#161A35]">
      <div className="max-w-2xl mx-auto px-4 py-16">
        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-[#C8FF1F]/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Package className="w-8 h-8 text-[#C8FF1F]" />
          </div>
          <h1 className="text-3xl font-bold text-[#C9C6D6] mb-2">Track Your Order</h1>
          <p className="text-[#C9C6D6]">
            Enter your order number and email to check your order status.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-2xl p-6 space-y-4 mb-6"
        >
          <div>
            <label className="block text-sm font-medium text-[#C9C6D6] mb-1.5">
              Order Number
            </label>
            <input
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              required
              placeholder="SPS-20260618-123456"
              className="w-full bg-[#161A35] border border-[rgba(201,198,214,0.14)] rounded-lg px-4 py-3 text-[#C9C6D6] placeholder-[#9995AD] focus:outline-none focus:border-[#C8FF1F] transition-colors"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#C9C6D6] mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="you@example.com"
              className="w-full bg-[#161A35] border border-[rgba(201,198,214,0.14)] rounded-lg px-4 py-3 text-[#C9C6D6] placeholder-[#9995AD] focus:outline-none focus:border-[#C8FF1F] transition-colors"
            />
          </div>

          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-400" />
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="flex items-center justify-center gap-2 w-full bg-[#C8FF1F] hover:bg-[#B4EA10] disabled:opacity-50 text-[#161A35] font-bold py-3.5 rounded-full hover:shadow-sps-glow transition-colors"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Search className="w-4 h-4" />
            )}
            Track Order
          </button>
        </form>

        {order && (
          <div className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-2xl p-6 space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <p className="text-[#C9C6D6] text-sm">Order Number</p>
                <p className="text-[#C9C6D6] font-bold font-mono">{order.orderNumber}</p>
              </div>
              <span className="text-sm font-medium px-3 py-1 rounded-full bg-[#C8FF1F]/10 text-[#C8FF1F]">
                {order.status}
              </span>
            </div>

            {!isCancelled && (
              <div>
                <div className="flex items-center justify-between">
                  {STATUS_FLOW.map((status, index) => {
                    const isDone = index <= currentStatusIndex;
                    return (
                      <div key={status} className="flex items-center flex-1">
                        <div className="flex flex-col items-center">
                          <div
                            className={`w-6 h-6 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-[10px] sm:text-xs ${
                              isDone ? "bg-[#C8FF1F] text-[#161A35]" : "bg-[#101329] text-[#9995AD]"
                            }`}
                          >
                            {isDone ? <Check className="w-3 h-3 sm:w-4 sm:h-4" /> : index + 1}
                          </div>
                          <span
                            className={`text-[9px] sm:text-xs mt-1.5 text-center ${
                              isDone ? "text-[#C9C6D6]" : "text-[#9995AD]"
                            }`}
                          >
                            {status}
                          </span>
                        </div>
                        {index < STATUS_FLOW.length - 1 && (
                          <div
                            className={`flex-1 h-0.5 mx-0.5 sm:mx-1 ${
                              index < currentStatusIndex ? "bg-[#C8FF1F]" : "bg-[#101329]"
                            }`}
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div>
              <p className="text-[#C9C6D6] font-medium text-sm mb-3">Items</p>
              <div className="space-y-3">
                {order.items.map((item) => {
                  const variantName = item.variantSnapshot ? (item.variantSnapshot as any).variantName || (item.variantSnapshot as any).sku : null;
                  const unitPrice = item.quantity > 0 ? item.totalPrice / item.quantity : 0;
                  return (
                    <div key={item.id} className="flex items-start justify-between text-sm gap-3">
                      <div className="flex-1 min-w-0">
                        <p className="text-[#C9C6D6] font-medium">{item.productName}</p>
                        {variantName && (
                          <p className="text-[#9995AD] text-xs mt-0.5">{variantName}</p>
                        )}
                        <p className="text-[#9995AD] text-xs mt-0.5">
                          Qty: {item.quantity} &times; {formatPrice(unitPrice)}
                        </p>
                      </div>
                      <p className="text-[#C9C6D6] font-medium shrink-0">{formatPrice(item.totalPrice)}</p>
                    </div>
                  );
                })}
              </div>

              <div className="pt-4 mt-4 border-t border-[rgba(201,198,214,0.14)] space-y-2 text-sm">
                <div className="flex justify-between text-[#C9C6D6]">
                  <span>Subtotal</span>
                  <span>{formatPrice(order.subtotal || 0)}</span>
                </div>
                <div className="flex justify-between text-[#C9C6D6]">
                  <span>Shipping</span>
                  <span className={(order.shippingCost || 0) === 0 ? "text-[#C8FF1F] font-medium" : ""}>
                    {(order.shippingCost || 0) === 0 ? "Free" : formatPrice(order.shippingCost)}
                  </span>
                </div>
                {(order.discount || 0) > 0 && (
                  <div className="flex justify-between text-red-400">
                    <span>Discount</span>
                    <span>-{formatPrice(order.discount)}</span>
                  </div>
                )}
                <div className="flex items-center justify-between pt-2 mt-2 border-t border-[rgba(201,198,214,0.14)]">
                  <span className="text-[#C9C6D6] font-medium">Total</span>
                  <span className="text-[#C8FF1F] font-bold text-lg">{formatPrice(order.total || 0)}</span>
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2 mb-2">
                <MapPin className="w-4 h-4 text-[#C8FF1F]" />
                <p className="text-[#C9C6D6] font-medium text-sm">Shipping Address</p>
              </div>
              <p className="text-[#C9C6D6] text-sm">{order.address.fullName}</p>
              <p className="text-[#C9C6D6] text-sm">
                {order.address.address}, {order.address.city},{" "}
                {order.address.country} - {order.address.postalCode}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
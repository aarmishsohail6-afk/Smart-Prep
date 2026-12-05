"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { formatPrice as formatPrice, formatDate } from "@/lib/utils";
import {
  Package,
  MapPin,
  Loader2,
  ArrowLeft,
  Check,
  X,
  Download,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";

interface OrderItem {
  id: string;
  productName: string;
  variantName?: string;
  unitPrice: number;
  quantity: number;
  totalPrice: number;
}

interface StatusHistory {
  id: string;
  status: string;
  note?: string;
  createdAt: string;
}

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  subtotal: number;
  shippingCost: number;
  discount: number;
  total: number;
  createdAt: string;
  items: OrderItem[];
  address: {
    fullName: string;
    phone: string;
    address: string;
    city: string;
    country: string;
    postalCode: string;
  };
  statusHistory: StatusHistory[];
}

const STATUS_FLOW = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED"];

const STATUS_STYLES: Record<string, string> = {
  PENDING: "bg-[#C8FF1F]/10 text-[#C8FF1F]",
  CONFIRMED: "bg-[#C9C6D6]/10 text-[#C9C6D6]",
  PROCESSING: "bg-[#C9C6D6]/10 text-[#C9C6D6]",
  SHIPPED: "bg-cyan-500/10 text-cyan-400",
  DELIVERED: "bg-[#C8FF1F]/10 text-[#C8FF1F]",
  CANCELLED: "bg-red-500/10 text-red-400",
  REFUNDED: "bg-[#101329] text-[#C9C6D6]",
};

export default function OrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const orderId = params.id as string;

  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCancelling, setIsCancelling] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetchOrder();
  }, []);

  async function fetchOrder() {
    setIsLoading(true);
    const res = await fetch(`/api/orders/${orderId}`);
    const data = await res.json();
    if (data.success) setOrder(data.data);
    setIsLoading(false);
  }

  function handleCancelClick() {
    const orderAge = Date.now() - new Date(order!.createdAt).getTime();
    if (orderAge > 2 * 60 * 60 * 1000) {
      toast.error("Customers can cancel their order within 2 hours after placing it. Once this 2-hour window has passed, the order is finalized and cannot be canceled or refunded under any circumstances.", { duration: 6000 });
      return;
    }
    setShowCancelModal(true);
  }

  async function confirmCancel() {
    if (!cancelReason) {
      toast.error("Please select a reason for cancellation");
      return;
    }

    setIsCancelling(true);
    setError("");

    const res = await fetch(`/api/orders/${orderId}/cancel`, { 
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason: cancelReason })
    });
    const data = await res.json();

    if (res.ok) {
      toast.success("Order cancelled successfully");
      setShowCancelModal(false);
      fetchOrder();
    } else {
      setError(data.error || "Failed to cancel order");
    }

    setIsCancelling(false);
  }

  function handleDownloadInvoice() {
    window.open(`/api/orders/${orderId}/invoice`, "_blank");
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-48">
        <Loader2 className="w-8 h-8 text-[#C8FF1F] animate-spin" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="bg-[#1D2244] rounded-2xl border border-[rgba(201,198,214,0.14)] p-8 text-center">
        <p className="text-[#C9C6D6]">Order not found.</p>
      </div>
    );
  }

  const currentStatusIndex = STATUS_FLOW.indexOf(order.status);
  const isCancelled = order.status === "CANCELLED";

  // Cancel available only within 2 hours
  const orderAge = Date.now() - new Date(order.createdAt).getTime();
  const isPastCancelWindow = orderAge > 2 * 60 * 60 * 1000;
  const canCancel = order.status === "PENDING";

  return (
    <div className="space-y-6">
      <Link
        href="/account/orders"
        className="inline-flex items-center gap-2 text-[#C9C6D6] hover:text-[#C9C6D6] text-sm transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Orders
      </Link>

      {error && (
        <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-400" />
          <p className="text-red-400 text-sm">{error}</p>
        </div>
      )}

      <div className="bg-[#1D2244] rounded-2xl border border-[rgba(201,198,214,0.14)] p-6">
        <div className="flex items-center justify-between flex-wrap gap-3 mb-6">
          <div>
            <p className="text-[#C9C6D6] text-sm">Order Number</p>
            <p className="text-[#C9C6D6] font-bold font-mono text-lg">
              {order.orderNumber}
            </p>
            <p className="text-[#9995AD] text-xs mt-1">
              Placed on {formatDate(new Date(order.createdAt))}
            </p>
          </div>
          <span
            className={`text-sm font-medium px-3 py-1.5 rounded-full ${
              STATUS_STYLES[order.status] || "bg-[#101329] text-[#C9C6D6]"
            }`}
          >
            {order.status}
          </span>
        </div>

        {/* Status Timeline */}
        {!isCancelled && (
          <div className="mb-8">
            <div className="flex items-center justify-between">
              {STATUS_FLOW.map((status, index) => {
                const isDone = index <= currentStatusIndex;
                return (
                  <div key={status} className="flex items-center flex-1">
                    <div className="flex flex-col items-center">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                          isDone ? "bg-[#C8FF1F] text-[#161A35]" : "bg-[#101329] text-[#9995AD]"
                        }`}
                      >
                        {isDone ? <Check className="w-4 h-4" /> : index + 1}
                      </div>
                      <span
                        className={`text-[10px] sm:text-xs mt-1.5 text-center ${
                          isDone ? "text-[#C9C6D6]" : "text-[#9995AD]"
                        }`}
                      >
                        {status}
                      </span>
                    </div>
                    {index < STATUS_FLOW.length - 1 && (
                      <div
                        className={`flex-1 h-0.5 mx-1 ${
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

        {isCancelled && (
          <div className="mb-8 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-2">
            <X className="w-4 h-4 text-red-400" />
            <p className="text-red-400 text-sm">This order has been cancelled.</p>
          </div>
        )}

        {/* Items */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-3">
            <Package className="w-4 h-4 text-[#C8FF1F]" />
            <h3 className="text-[#C9C6D6] font-bold text-sm">Items</h3>
          </div>
          <div className="space-y-3">
            {order.items.map((item) => (
              <div key={item.id} className="flex items-center justify-between text-sm">
                <div>
                  <p className="text-[#C9C6D6]">{item.productName}</p>
                  {item.variantName && (
                    <p className="text-[#9995AD] text-xs">{item.variantName}</p>
                  )}
                  <p className="text-[#9995AD] text-xs">
  Qty: {item.quantity} × {formatPrice(item.unitPrice)}
</p>
                </div>
                <p className="text-[#C9C6D6] font-medium">{formatPrice(item.totalPrice)}</p>
              </div>
            ))}
          </div>

          <div className="space-y-2 pt-4 mt-4 border-t border-[rgba(201,198,214,0.14)]">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#C9C6D6]">Subtotal</span>
              <span className="text-[#C9C6D6]">{formatPrice(order.subtotal)}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#C9C6D6]">Shipping</span>
              <span className={order.shippingCost === 0 ? "text-[#C8FF1F]" : "text-[#C9C6D6]"}>
                {order.shippingCost === 0 ? "Free" : formatPrice(order.shippingCost)}
              </span>
            </div>
            {order.discount > 0 && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-[#C9C6D6]">Discount</span>
                <span className="text-[#C8FF1F]">-{formatPrice(order.discount)}</span>
              </div>
            )}
            <div className="flex items-center justify-between pt-2 border-t border-[rgba(201,198,214,0.14)]">
              <span className="text-[#C9C6D6] font-medium">Total</span>
              <span className="text-[#C9C6D6] font-bold text-lg">
                {formatPrice(order.total)}
              </span>
            </div>
          </div>
        </div>

        {/* Address */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-2">
            <MapPin className="w-4 h-4 text-[#C8FF1F]" />
            <h3 className="text-[#C9C6D6] font-bold text-sm">Shipping Address</h3>
          </div>
          <p className="text-[#C9C6D6] text-sm">{order.address.fullName}</p>
          <p className="text-[#C9C6D6] text-sm">
            {order.address.address}, {order.address.city},{" "}
            {order.address.country} - {order.address.postalCode}
          </p>
          <p className="text-[#C9C6D6] text-sm">{order.address.phone}</p>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-3 pt-4 border-t border-[rgba(201,198,214,0.14)]">
          <button
            onClick={handleDownloadInvoice}
            className="flex items-center justify-center gap-2 border border-[rgba(201,198,214,0.14)] hover:border-zinc-500 text-[#C9C6D6] hover:text-[#C9C6D6] font-medium py-2.5 px-5 rounded-xl text-sm transition-colors w-full sm:w-auto"
          >
            <Download className="w-4 h-4" />
            Download Invoice
          </button>

          {canCancel && (
            <button
              onClick={handleCancelClick}
              disabled={isCancelling}
              className={`flex items-center gap-2 border border-red-500/30 text-red-400 hover:bg-red-500/10 font-medium py-2.5 px-5 rounded-xl text-sm transition-colors ${isPastCancelWindow ? 'opacity-50 cursor-not-allowed' : 'disabled:opacity-50'}`}
            >
              {isCancelling ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <X className="w-4 h-4" />
              )}
              Cancel Order
            </button>
          )}
        </div>
      </div>

      {/* Cancel Reason Modal */}
      {showCancelModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#161A35]/85 backdrop-blur-sm">
          <div className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-2xl p-6 w-full max-w-md shadow-2xl relative">
            <button
              onClick={() => setShowCancelModal(false)}
              className="absolute top-4 right-4 text-[#C9C6D6] hover:text-[#C9C6D6] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-xl font-bold text-[#C9C6D6] mb-2">Cancel Order</h3>
            <p className="text-[#C9C6D6] text-sm mb-6">Please tell us why you are cancelling this order.</p>
            
            <div className="space-y-3 mb-6">
              {["Found a better price elsewhere", "Changed my mind", "Ordered by mistake", "Shipping time is too long", "Other"].map((reason) => (
                <label key={reason} className="flex items-center gap-3 p-3 border border-[rgba(201,198,214,0.14)] rounded-xl cursor-pointer hover:bg-[#1D2244]/[0.02] transition-colors">
                  <input
                    type="radio"
                    name="cancelReason"
                    value={reason}
                    checked={cancelReason === reason}
                    onChange={(e) => setCancelReason(e.target.value)}
                    className="w-4 h-4 accent-[#C8FF1F] bg-transparent border-[rgba(201,198,214,0.14)]"
                  />
                  <span className="text-[#C9C6D6] text-sm">{reason}</span>
                </label>
              ))}
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowCancelModal(false)}
                className="flex-1 py-3 text-sm font-medium text-[#C9C6D6] border border-[rgba(201,198,214,0.14)] rounded-xl hover:bg-[#1D2244]/[0.02] transition-colors"
              >
                Keep Order
              </button>
              <button
                onClick={confirmCancel}
                disabled={isCancelling || !cancelReason}
                className="flex-1 flex items-center justify-center gap-2 py-3 text-sm font-bold text-white bg-red-600 hover:bg-red-700 disabled:opacity-50 rounded-xl transition-colors"
              >
                {isCancelling ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                Confirm Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
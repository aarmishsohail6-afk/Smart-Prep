"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Heart, ShoppingCart, Trash2, Loader2, ArrowRight } from "lucide-react";
import { formatPrice, calculateDiscount } from "@/lib/utils";
import { useCartStore } from "@/store/cart";
import { useWishlistStore } from "@/store/wishlist";

interface WishlistItem {
  id: string;
  productId: string;
  product: {
    id: string;
    name: string;
    slug: string;
    regularPrice: number;
    salePrice?: number;
    isActive: boolean;
    media: { url: string; alt?: string }[];
    variants: { stock: number }[];
  };
}

export default function WishlistPage() {
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const { addItem } = useCartStore();
  const { removeItem: removeFromLocalWishlist } = useWishlistStore();

  useEffect(() => {
    fetchWishlist();
  }, []);

  async function fetchWishlist() {
    setIsLoading(true);
    const res = await fetch("/api/account/wishlist");
    const data = await res.json();
    if (data.success) setItems(data.data);
    setIsLoading(false);
  }

  async function removeItem(productId: string, wishlistId: string) {
    setRemovingId(wishlistId);
    await fetch("/api/account/wishlist", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId }),
    });
    removeFromLocalWishlist(productId);
    setItems((prev) => prev.filter((i) => i.id !== wishlistId));
    setRemovingId(null);
  }

  function addToCart(item: WishlistItem) {
    const product = item.product;
    addItem({
      id: product.id,
      productId: product.id,
      name: product.name,
      unitPrice: product.salePrice || product.regularPrice,
      quantity: 1,
      image: product.media[0]?.url || "",
    });
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-48 bg-[#1D2244] rounded-2xl border border-[rgba(201,198,214,0.14)]">
        <Loader2 className="w-8 h-8 text-[#C8FF1F] animate-spin" />
      </div>
    );
  }

  return (
    <div className="bg-[#1D2244] rounded-2xl border border-[rgba(201,198,214,0.14)] p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-red-400/10 rounded-full flex items-center justify-center">
          <Heart className="w-5 h-5 text-red-400" />
        </div>
        <h2 className="text-lg font-bold text-[#C9C6D6]">
          My Wishlist ({items.length})
        </h2>
      </div>

      {items.length === 0 ? (
        <div className="text-center py-16">
          <Heart className="w-16 h-16 text-[#9995AD] mx-auto mb-4" />
          <p className="text-[#C9C6D6] text-lg mb-2">Your wishlist is empty</p>
          <p className="text-[#9995AD] text-sm mb-6">
            Save products you love to buy them later
          </p>
          <Link
            href="/products"
            className="inline-flex items-center gap-2 bg-[#C8FF1F] hover:bg-[#B4EA10] text-[#161A35] font-bold py-3 px-8 rounded-full text-sm transition-colors hover:shadow-sps-glow"
          >
            Browse Products <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {items.map((item) => {
            const product = item.product;
            const totalStock = product.variants.reduce(
              (sum, v) => sum + v.stock,
              0
            );
            const isOutOfStock =
              product.variants.length > 0 && totalStock === 0;
            const discount = product.salePrice
              ? calculateDiscount(product.regularPrice, product.salePrice)
              : 0;

            return (
              <div
                key={item.id}
                className="bg-[#101329] border border-[rgba(201,198,214,0.14)] rounded-xl overflow-hidden group"
              >
                <Link href={`/products/${product.slug}`}>
                  <div className="relative aspect-square overflow-hidden bg-[#161A35]">
                    {product.media[0] ? (
                      <img
                        src={product.media[0].url}
                        alt={product.media[0].alt || product.name}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <ShoppingCart className="w-8 h-8 text-[#9995AD]" />
                      </div>
                    )}
                    {discount > 0 && (
                      <div className="absolute top-2 left-2 bg-[#C8FF1F] text-[#161A35] text-xs font-bold px-2 py-0.5 rounded-full">
                        -{discount}%
                      </div>
                    )}
                    {isOutOfStock && (
                      <div className="absolute inset-0 bg-[#161A35]/75 flex items-center justify-center">
                        <span className="text-white font-bold text-sm bg-[#161A35]/85 px-3 py-1 rounded-full">
                          Out of Stock
                        </span>
                      </div>
                    )}
                  </div>
                </Link>

                <div className="p-3">
                  <Link href={`/products/${product.slug}`}>
                    <h3 className="text-[#C9C6D6] font-medium text-sm line-clamp-2 hover:text-[#C8FF1F] transition-colors mb-2">
                      {product.name}
                    </h3>
                  </Link>

                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-[#C9C6D6] font-bold text-sm">
                      {formatPrice(product.salePrice || product.regularPrice)}
                    </span>
                    {product.salePrice && (
                      <span className="text-[#9995AD] text-xs line-through">
                        {formatPrice(product.regularPrice)}
                      </span>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => addToCart(item)}
                      disabled={isOutOfStock}
                      className="flex-1 flex items-center justify-center gap-1.5 bg-[#C8FF1F] hover:bg-[#B4EA10] disabled:bg-[#252B54] disabled:text-[#9995AD] text-[#161A35] font-bold py-2 rounded-lg text-xs transition-colors min-h-[44px]"
                    >
                      <ShoppingCart className="w-3.5 h-3.5" />
                      {isOutOfStock ? "Out of Stock" : "Add to Cart"}
                    </button>
                    <button
                      onClick={() => removeItem(product.id, item.id)}
                      disabled={removingId === item.id}
                      className="w-11 h-11 flex items-center justify-center text-[#C9C6D6] hover:text-red-400 hover:bg-[#1D2244] rounded-lg transition-colors"
                    >
                      {removingId === item.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Trash2 className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
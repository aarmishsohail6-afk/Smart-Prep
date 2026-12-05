"use client";


import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import ProductCard from "@/components/shop/ProductCard";
import ProductCardSkeleton from "@/components/shop/ProductCardSkeleton";
import { useUIStore } from "@/store/ui";
import {
  SlidersHorizontal,
  X,
  ChevronDown,
  Search,
} from "lucide-react";

interface Product {
  id: string;
  name: string;
  slug: string;
  shortDescription?: string;
  regularPrice: number;
  salePrice?: number | null;
  media: { url: string; alt?: string }[];
  variants: { stock: number }[];
  variantGroups?: { id: string }[];
  hasVariants?: boolean;
  _count: { reviews: number };
}

interface Pagination {
  total: number;
  page: number;
  totalPages: number;
}

const SORT_OPTIONS = [
  { value: "newest", label: "Newest First" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "name-asc", label: "Name A-Z" },
];

function ProductsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [products, setProducts] = useState<Product[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);
  const [pendingCategory, setPendingCategory] = useState("");
  const [pendingMinprice, setPendingMinprice] = useState("");
  const [pendingMaxprice, setPendingMaxprice] = useState("");
  const [pendingInStock, setPendingInStock] = useState("");
  const [categories, setCategories] = useState<{ id: string; name: string; slug: string }[]>([]);

  // Filter state from URL
  const category = searchParams.get("category") || "";
  const sort = searchParams.get("sort") || "newest";
  const minprice = searchParams.get("minprice") || "";
  const maxprice = searchParams.get("maxprice") || "";
  const inStock = searchParams.get("inStock") || "";
  const search = searchParams.get("search") || "";
  const page = parseInt(searchParams.get("page") || "1");

  useEffect(() => {
    fetch("/api/categories")
      .then((r) => r.json())
      .then((data) => {
        if (data.success) setCategories(data.data);
      });
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [category, sort, minprice, maxprice, inStock, search, page]);

  async function fetchProducts() {
    setIsLoading(true);
    const params = new URLSearchParams({
      page: page.toString(),
      limit: "12",
      sort,
      ...(category && { category }),
      ...(minprice && { minprice }),
      ...(maxprice && { maxprice }),
      ...(inStock && { inStock }),
      ...(search && { search }),
    });

    const res = await fetch(`/api/products?${params}`);
    const data = await res.json();

    if (data.success) {
      setProducts(data.data);
      setPagination(data.pagination);
    }
    setIsLoading(false);
  }

  function updateParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    params.delete("page");
    router.push(`/products?${params.toString()}`);
  }

  


  
  const hasFilters = category || minprice || maxprice || inStock || search;


  

  

  
  // Sync pending filters with URL
  useEffect(() => {
    setPendingCategory(category);
    setPendingMinprice(minprice);
    setPendingMaxprice(maxprice);
    setPendingInStock(inStock);
  }, [category, minprice, maxprice, inStock]);

  function applyFilters() {
    const params = new URLSearchParams(searchParams.toString());
    if (pendingCategory) params.set("category", pendingCategory); else params.delete("category");
    if (pendingMinprice) params.set("minprice", pendingMinprice); else params.delete("minprice");
    if (pendingMaxprice) params.set("maxprice", pendingMaxprice); else params.delete("maxprice");
    if (pendingInStock) params.set("inStock", pendingInStock); else params.delete("inStock");
    params.set("page", "1");
    router.push("/products?" + params.toString());
    setShowFilters(false);
  }

  function clearFilters() {
    setPendingCategory("");
    setPendingMinprice("");
    setPendingMaxprice("");
    setPendingInStock("");
    router.push("/products");
    setShowFilters(false);
  }




  

  

  return (
    <div className="min-h-screen bg-[#161A35]">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#C9C6D6]">All Products</h1>
            {pagination && typeof pagination.total === "number" && (
              <p className="text-[#9995AD] text-sm mt-1 tabular-nums">
                {pagination.total === 1
                  ? "1 product found"
                  : `${pagination.total} products found`}
              </p>
            )}
          </div>
          <div className="flex items-center gap-3">
            {/* Sort */}
            <div className="relative z-40">
              <button
                onClick={() => setSortOpen(!sortOpen)}
                onBlur={() => setTimeout(() => setSortOpen(false), 200)}
                className="flex items-center justify-between w-48 bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-lg px-4 py-2.5 text-[#C9C6D6] text-sm focus:outline-none focus:border-[#C8FF1F] transition-colors"
              >
                <span className="truncate">{SORT_OPTIONS.find(o => o.value === sort)?.label || "Newest First"}</span>
                <ChevronDown className={`w-4 h-4 text-[#C9C6D6] shrink-0 transition-transform duration-300 ${sortOpen ? "rotate-180" : ""}`} />
              </button>
              
              <div
                className={`absolute right-0 top-full mt-2 w-48 bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-xl shadow-xl overflow-hidden transition-all duration-200 ${
                  sortOpen ? "opacity-100 translate-y-0 visible" : "opacity-0 -translate-y-2 invisible"
                }`}
              >
                {SORT_OPTIONS.map((o) => (
                  <button
                    key={o.value}
                    onClick={() => {
                      updateParam("sort", o.value);
                      setSortOpen(false);
                    }}
                    className={`w-full text-left px-4 py-2.5 text-sm transition-colors ${
                      sort === o.value
                        ? "bg-[#C8FF1F]/10 text-[#C8FF1F]"
                        : "text-[#C9C6D6] hover:text-[#C9C6D6] hover:bg-[#252B54]"
                    }`}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Filter Toggle (Mobile) */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 border rounded-lg px-4 py-2.5 text-sm font-medium transition-colors md:hidden ${
                showFilters
                  ? "border-[#C8FF1F] text-[#C8FF1F]"
                  : "border-[rgba(201,198,214,0.14)] text-[#C9C6D6]"
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              Filters
            </button>
          </div>
        </div>

        <div className="flex gap-8">
          {/* Filter Sidebar */}
          {/* Mobile Overlay */}
          {showFilters && (
            <div 
              className="fixed inset-0 bg-[#161A35]/85 z-40 md:hidden" 
              onClick={() => setShowFilters(false)}
            />
          )}
          
          <aside
            className={`fixed inset-y-0 right-0 z-50 bg-[#1D2244] md:bg-transparent w-72 md:w-64 shrink-0 overflow-y-auto md:overflow-visible transition-transform duration-300 md:static flex flex-col ${
              showFilters ? "translate-x-0 shadow-2xl" : "translate-x-full md:translate-x-0"
            }`}
          >
            <div className="flex-1 p-6 md:p-0 space-y-6 pb-24 md:pb-0">
              <div className="flex items-center justify-between md:hidden">
                <h2 className="text-[#C9C6D6] font-bold text-lg">Filters</h2>
                <button onClick={() => setShowFilters(false)} className="text-[#C9C6D6] hover:text-[#C9C6D6] p-2">
                  <X className="w-5 h-5" />
                </button>
              </div>
            

            {/* Search */}
            <div>
              <label htmlFor="catalog-search-input" className="block text-[#C9C6D6] font-medium text-sm mb-2.5">
                Search
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9995AD]" strokeWidth={1.5} />
                <input
                  id="catalog-search-input"
                  name="search"
                  value={search}
                  onChange={(e) => updateParam("search", e.target.value)}
                  placeholder="Search"
                  className="w-full bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-lg pl-9 pr-4 py-2.5 text-[#C9C6D6] placeholder-[#9995AD] focus:outline-none focus:border-[#C8FF1F] text-sm"
                />
              </div>
            </div>

            {/* Categories */}
            <div>
              <h3 className="text-[#C9C6D6] font-medium mb-3">Category</h3>
              <div className="space-y-1">
                <button
                  onClick={() => setPendingCategory("")}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                      pendingCategory === ""
                      ? "bg-[#C8FF1F]/10 text-[#C8FF1F]"
                      : "text-[#C9C6D6] hover:text-[#C9C6D6] hover:bg-[#252B54]"
                  }`}
                >
                  All Categories
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setPendingCategory(cat.slug)}
                      className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                        pendingCategory === cat.slug
                        ? "bg-[#C8FF1F]/10 text-[#C8FF1F]"
                        : "text-[#C9C6D6] hover:text-[#C9C6D6] hover:bg-[#252B54]"
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Price Range */}
            <div>
              <h3 className="text-[#C9C6D6] font-medium text-sm mb-2.5">Price Range (PKR)</h3>
              <div className="flex gap-2">
                <input
                  id="filter-min-price"
                  name="minprice"
                  type="number"
                  value={pendingMinprice}
                  onChange={(e) => setPendingMinprice(e.target.value)}
                  placeholder="Min"
                  aria-label="Minimum price"
                  className="w-full bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-lg px-3 py-2 text-[#C9C6D6] placeholder-[#9995AD] focus:outline-none focus:border-[#C8FF1F] text-sm"
                />
                <input
                  id="filter-max-price"
                  name="maxprice"
                  type="number"
                  value={pendingMaxprice}
                  onChange={(e) => setPendingMaxprice(e.target.value)}
                  placeholder="Max"
                  aria-label="Maximum price"
                  className="w-full bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-lg px-3 py-2 text-[#C9C6D6] placeholder-[#9995AD] focus:outline-none focus:border-[#C8FF1F] text-sm"
                />
              </div>
            </div>

            {/* Availability */}
            <div>
              <h3 className="text-[#C9C6D6] font-medium text-sm mb-2.5">Availability</h3>
              <label htmlFor="filter-in-stock" className="flex items-center gap-2 cursor-pointer">
                <input
                  id="filter-in-stock"
                  name="inStock"
                  type="checkbox"
                  checked={pendingInStock === "true"}
                  onChange={(e) => setPendingInStock(e.target.checked ? "true" : "")}
                  className="w-4 h-4 rounded border-[rgba(201,198,214,0.14)] bg-[#1D2244] text-[#C8FF1F]"
                />
                <span className="text-[#C9C6D6] text-sm">In Stock Only</span>
              </label>
            </div>
            
              {/* Apply/Clear Buttons */}
              <div className="flex gap-3 pt-4 mt-4 border-t border-[rgba(201,198,214,0.14)]">
                <button
                  onClick={clearFilters}
                  className="flex-1 py-2.5 rounded-lg border border-[rgba(201,198,214,0.14)] text-[#C9C6D6] text-sm font-medium hover:border-white hover:text-[#C9C6D6] transition-colors"
                >
                  Clear
                </button>
                <button
                  onClick={applyFilters}
                  className="flex-1 py-2.5 rounded-lg bg-[#C8FF1F] text-[#161A35] font-semibold text-sm hover:bg-[#B4EA10] transition-colors active:scale-[0.97]"
                >
                  Apply Filters
                </button>
              </div>
              </div>
          </aside>

          {/* Products Grid */}
          <div className="flex-1">
            {isLoading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {Array.from({ length: 6 }).map((_, i) => (
                  <ProductCardSkeleton key={i} />
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-20">
                <p className="text-[#C9C6D6] text-lg mb-2">No products found.</p>
                <p className="text-[#9995AD] text-sm mb-6">
                  Try adjusting your filters.
                </p>
                <button
                  onClick={clearFilters}
                  className="bg-[#C8FF1F] hover:bg-[#B4EA10] text-[#161A35] font-semibold py-2.5 px-6 rounded-lg text-sm transition-colors active:scale-[0.97]"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {products.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>

                {/* Pagination */}
                {pagination && pagination.totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 mt-10">
                    <button
                      onClick={() =>
                        updateParam("page", (page - 1).toString())
                      }
                      disabled={page === 1}
                      className="px-4 py-2 rounded-lg border border-[rgba(201,198,214,0.14)] text-[#C9C6D6] hover:text-[#C9C6D6] disabled:opacity-40 text-sm transition-colors"
                    >
                      Previous
                    </button>
                    <span className="text-[#C9C6D6] text-sm">
                      Page {page} of {pagination.totalPages}
                    </span>
                    <button
                      onClick={() =>
                        updateParam("page", (page + 1).toString())
                      }
                      disabled={page === pagination.totalPages}
                      className="px-4 py-2 rounded-lg border border-[rgba(201,198,214,0.14)] text-[#C9C6D6] hover:text-[#C9C6D6] disabled:opacity-40 text-sm transition-colors"
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#161A35] p-8">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 max-w-7xl mx-auto">
            {Array.from({ length: 8 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        </div>
      }
    >
      <ProductsContent />
    </Suspense>
  );
}
"use client";

import { useState, useEffect, useRef } from "react";
import { useUIStore } from "@/store/ui";
import { useRouter } from "next/navigation";
import { Search, X, Loader2, Clock, ArrowRight, TrendingUp } from "lucide-react";
import { useDebounce } from "@/hooks/useDebounce";
import { formatPrice, highlightMatch } from "@/lib/utils";
import Link from "next/link";

interface SearchResult {
  id: string;
  name: string;
  slug: string;
  regularPrice: number;
  salePrice?: number;
  category?: { name: string };
  media: { url: string }[];
}

function HighlightedText({ text, query }: { text: string; query: string }) {
  const parts = highlightMatch(text, query);
  return (
    <>
      {parts.map((part, i) =>
        part.isMatch ? (
          <span key={i} className="text-[#C8FF1F] font-semibold">
            {part.text}
          </span>
        ) : (
          <span key={i}>{part.text}</span>
        )
      )}
    </>
  );
}

export default function SearchModal() {
  const { isSearchOpen, closeSearch } = useUIStore();
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  
  const debouncedQuery = useDebounce(query, 300);

  useEffect(() => {
    if (isSearchOpen) {
      setTimeout(() => inputRef.current?.focus(), 300);
      const saved = localStorage.getItem("recentSearches");
      if (saved) setRecentSearches(JSON.parse(saved));

      
    } else {
      setTimeout(() => {
        setQuery("");
        setResults([]);
      }, 300);
    }
  }, [isSearchOpen]);

  useEffect(() => {
    if (debouncedQuery.length < 2) {
      setResults([]);
      return;
    }
    searchProducts(debouncedQuery);
  }, [debouncedQuery]);

  async function searchProducts(q: string) {
    setIsLoading(true);
    const res = await fetch(`/api/search?q=${encodeURIComponent(q)}&limit=5`);
    const data = await res.json();
    if (data.success) setResults(data.data);
    setIsLoading(false);
  }

  function saveRecentSearch(q: string) {
    const updated = [q, ...recentSearches.filter((s) => s !== q)].slice(0, 5);
    setRecentSearches(updated);
    localStorage.setItem("recentSearches", JSON.stringify(updated));
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    saveRecentSearch(query.trim());
    closeSearch();
    router.push(`/search?q=${encodeURIComponent(query.trim())}`);
  }

  function handleResultClick(result: SearchResult) {
    saveRecentSearch(result.name);
    closeSearch();
  }

  function handleClear() {
    setQuery("");
    setResults([]);
    inputRef.current?.focus();
  }

  function handleRemoveRecentSearch(e: React.MouseEvent, q: string) {
    e.stopPropagation();
    const updated = recentSearches.filter(s => s !== q);
    setRecentSearches(updated);
    localStorage.setItem("recentSearches", JSON.stringify(updated));
  }

  const showDropdown = isSearchOpen && (query || recentSearches.length > 0 );

  return (
    <div 
      className={`fixed inset-0 z-[100] flex flex-col items-center px-4 transition-all duration-500 ${
        isSearchOpen ? "opacity-100" : "opacity-0 pointer-events-none"
      }`}
    >
      <div
        className={`absolute inset-0 bg-[#161A35]/85 backdrop-blur-sm transition-opacity duration-500 ${
          isSearchOpen ? "opacity-100" : "opacity-0"
        }`}
        onClick={closeSearch}
      />

      <button 
        onClick={closeSearch}
        className={`absolute top-4 right-4 md:top-8 md:right-8 w-10 h-10 md:w-12 md:h-12 bg-[#1D2244] rounded-full flex items-center justify-center hover:scale-105 transition-all shadow-lg z-[110] ${
          isSearchOpen ? "scale-100 opacity-100 delay-200" : "scale-75 opacity-0"
        }`}
      >
        <X className="w-6 h-6 text-[#161A35]" strokeWidth={2.5} />
      </button>

      <div 
        className={`relative z-10 w-full max-w-2xl flex flex-col items-center text-center mt-16 md:mt-32 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isSearchOpen ? "translate-y-0" : "-translate-y-24"
        }`}
      >
        <h2 className="text-[#C9C6D6] font-medium text-2xl md:text-3xl mb-6">
          Search Storefront
        </h2>
        
        <form onSubmit={handleSearch} className="w-full">
          <div className="relative flex items-center">
            <Search className="absolute left-4 md:left-5 w-5 h-5 text-[#9995AD]" strokeWidth={1.75} />
            <input
              ref={inputRef}
              id="global-search-input"
              name="q"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search study materials and products"
              className={`w-full h-12 md:h-14 bg-[#161A35] rounded-xl pl-12 md:pl-14 pr-20 text-base text-[#C9C6D6] outline-none border-2 transition-colors ${
                query ? "border-[#C8FF1F]" : "border-transparent focus:border-[#C8FF1F]"
              }`}
            />
            {query && !isLoading && (
              <button
                type="button"
                onClick={handleClear}
                aria-label="Clear search"
                className="absolute right-4 text-xs font-medium text-[#9995AD] hover:text-[#C8FF1F] px-2 py-1 rounded"
              >
                Clear
              </button>
            )}
            {isLoading && (
              <Loader2 className="absolute right-5 w-5 h-5 text-[#9995AD] animate-spin" />
            )}
          </div>
          
          <div className="flex flex-wrap items-center justify-center gap-3 mt-5">
            <button 
              type="submit"
              className="bg-[#C8FF1F] hover:bg-[#B4EA10] text-[#161A35] font-semibold py-2.5 px-7 rounded-lg transition-colors active:scale-[0.97]"
            >
              Search
            </button>
          </div>
        </form>

        <div 
          className={`w-full mt-8 transition-all duration-500 ease-out ${
            showDropdown ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none hidden"
          }`}
        >
          <div className="max-h-[45vh] overflow-y-auto w-full max-w-xl mx-auto text-left">
            {results.length > 0 && (
              <div>
                <p className="text-[#9995AD] text-xs px-5 py-3 border-b border-[#C9C6D6]/20 uppercase tracking-wider font-bold">
                  Products
                </p>
                {results.map((result) => (
                  <Link
                    key={result.id}
                    href={`/products/${result.slug}`}
                    onClick={() => handleResultClick(result)}
                    className="flex items-center gap-3 px-5 py-3 hover:bg-[#1D2244]/10 rounded-xl transition-colors"
                  >
                    <div className="w-12 h-12 bg-[#1D2244]/10 rounded-lg overflow-hidden shrink-0">
                      {result.media[0] && (
                        <img
                          src={result.media[0].url}
                          alt={result.name}
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[#C9C6D6] text-sm font-medium truncate">
                        <HighlightedText text={result.name} query={debouncedQuery} />
                      </p>
                      <div className="flex items-center gap-2">
                        {result.category && (
                          <span className="text-[#9995AD] text-xs">
                            {result.category.name}
                          </span>
                        )}
                        <span className="text-[#C8FF1F] text-xs font-bold">
                          {formatPrice(result.salePrice || result.regularPrice)}
                        </span>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#C9C6D6]/50 shrink-0" />
                  </Link>
                ))}
                {query && (
                  <button
                    onClick={handleSearch}
                    className="w-full flex items-center justify-center gap-2 px-5 py-4 text-[#C8FF1F] hover:bg-[#1D2244]/10 rounded-xl transition-colors text-sm font-medium mt-2"
                  >
                    <Search className="w-4 h-4" />
                    See all results for "{query}"
                  </button>
                )}
              </div>
            )}

            {!query && recentSearches.length > 0 && (
              <div className="mb-6">
                <p className="text-[#C9C6D6]/70 text-xs px-2 py-2 border-b border-[#C9C6D6]/10 uppercase tracking-widest font-bold mb-2">
                  Recent Searches
                </p>
                {recentSearches.map((search) => (
                  <div key={search} className="w-full flex items-center justify-between px-2 py-3 hover:bg-[#1D2244]/10 rounded-xl transition-colors group">
                    <button
                      onClick={() => setQuery(search)}
                      className="flex-1 flex items-center gap-3 text-left"
                    >
                      <Clock className="w-4 h-4 text-[#C9C6D6]/40 group-hover:text-[#C8FF1F]" />
                      <span className="text-[#C9C6D6] text-sm">{search}</span>
                    </button>
                    <button
                      onClick={(e) => handleRemoveRecentSearch(e, search)}
                      className="p-1 hover:bg-[#1D2244]/20 rounded-full text-[#C9C6D6]/40 hover:text-[#C9C6D6] transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {query.length >= 2 && results.length === 0 && !isLoading && (
              <div className="px-5 py-10 text-center">
                <p className="text-[#C9C6D6] text-lg">No products found for "{query}"</p>
                <p className="text-[#C9C6D6]/60 text-sm mt-2">
                  Try different keywords
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
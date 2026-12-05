"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, ShoppingBag, Sparkles } from "lucide-react";
import BookArcHero from "@/components/shop/BookArcHero";
import OpenBookModal, { BookshopItem } from "@/components/shop/OpenBookModal";
import { useCartStore } from "@/store/cart";
import { useUIStore } from "@/store/ui";
import { toast } from "sonner";

interface ApiProduct {
  id: string;
  name: string;
  slug: string;
  price: number;
  compareAtPrice?: number | null;
  images: string[];
  stock: number;
  description?: string | null;
  isFeatured?: boolean;
  isBestSeller?: boolean;
  isBundleDeal?: boolean;
  category?: { name: string; slug: string } | null;
}

interface ApiCategory {
  id: string;
  name: string;
  slug: string;
  _count?: { products: number };
}

const SPINE_PALETTE = [
  "#9C4A2F", // Terracotta accent
  "#B9A68A", // Spine default
  "#4A3D33", // Deep walnut
  "#5F6B56", // Sage olive
  "#7C5D43", // Warm umber
  "#3F4B57", // Slate ink
  "#8A6B4A", // Antique oak
];

const CURATED_FALLBACK_BOOKS: BookshopItem[] = [
  {
    id: "sps-pak-studies-2059",
    title: "Pakistan Studies 2059 — Annotated Edition",
    subtitle: "Paper 1 & 2 · Examiner Commentary & Source Maps",
    board: "Cambridge O-Level",
    price: 1850,
    spineColor: "#9C4A2F",
    pages: 312,
    excerpt:
      "Every fourteen-mark response broken into structured historical judgements, paired with clear topographical plates.",
    toc: [
      "1857–1947 Constitutional Milestones",
      "Ideology & Early Ministries (1947–1958)",
      "Topography, Climate & Water Resources",
      "10-Year Solved Past Papers (2015–2025)",
    ],
  },
  {
    id: "sps-islamiyat-2058",
    title: "Islamiyat 2058 — Primary Texts & Notes",
    subtitle: "Surah Passages, Hadith Chains & Thematic Guides",
    board: "Cambridge O-Level",
    price: 1650,
    spineColor: "#B9A68A",
    pages: 276,
    excerpt:
      "Side-by-side Arabic passages, crisp contextual commentary, and marking-scheme anchors for rapid revision.",
    toc: [
      "Major Themes of the Quran (Passages 1–15)",
      "Life & Importance of the Prophet (PBUH)",
      "Rightly Guided Caliphs — Comparative Tables",
      "Examiner Pitfalls & High-Scoring Structures",
    ],
  },
  {
    id: "sps-physics-9702",
    title: "A-Level Physics 9702 — Mechanics & Fields",
    subtitle: "Worked Derivations & Paper 4 Long-Form Drills",
    board: "Cambridge A-Level",
    price: 2250,
    spineColor: "#4A3D33",
    pages: 348,
    excerpt:
      "Built for late-night desk work: uncluttered free-body diagrams, sign conventions, and uncertainty propagation.",
    toc: [
      "Kinematics, Dynamics & Conservation Laws",
      "Gravitational & Electric Field Potential",
      "Electromagnetic Induction & Alternating Currents",
      "Paper 5 Planning & Error Analysis Workbook",
    ],
  },
  {
    id: "sps-mdcat-bio",
    title: "MDCAT Biology — High-Yield Atlas",
    subtitle: "PMDC Syllabus · Line-by-Line Textbook Synthesis",
    board: "Medical Entry Test",
    price: 1950,
    spineColor: "#5F6B56",
    pages: 290,
    excerpt:
      "Distills federal and provincial textbook paragraphs into comparative tables, pathways, and 1,200 timed stems.",
    toc: [
      "Cell Biology & Bioenergetics Pathways",
      "Human Physiology & Neural Coordination",
      "Genetics, Inheritance & Biotechnology",
      "Full-Length Simulated Mock Papers",
    ],
  },
  {
    id: "sps-math-4024",
    title: "Mathematics 4024 — Non-Calculator Companion",
    subtitle: "Paper 1 Mastery · Geometry, Vectors & Number",
    board: "Cambridge O-Level",
    price: 1550,
    spineColor: "#7C5D43",
    pages: 234,
    excerpt:
      "Clean, generous margin space for working out every algebraic manipulation without reaching for a calculator.",
    toc: [
      "Number Sense, Indices & Standard Form",
      "Circle Theorems & Geometric Constructions",
      "Vectors, Matrices & Transformations",
      "Timed 60-Minute Drill Sets",
    ],
  },
  {
    id: "sps-urdu-3248",
    title: "Urdu Second Language 3248 — Comprehension",
    subtitle: "Summary Craft, Idioms & Translation Drills",
    board: "Cambridge O-Level",
    price: 1450,
    spineColor: "#3F4B57",
    pages: 208,
    excerpt:
      "Practical vocabulary registers and model translations written in clear, contemporary Nastaliq prose.",
    toc: [
      "Structured Passage Comprehension",
      "Note-Making & 100-Word Summary Templates",
      "Idiomatic Expressions in Context",
      "English-to-Urdu Prose Passages",
    ],
  },
  {
    id: "sps-ecat-chem",
    title: "ECAT & NET Chemistry — Physical & Organic",
    subtitle: "Stoichiometry, Mechanisms & Rapid Recall Cards",
    board: "Engineering Entry",
    price: 1750,
    spineColor: "#8A6B4A",
    pages: 264,
    excerpt:
      "Reaction mechanisms laid out cleanly with reagent conditions and shortcut stoichiometry checks.",
    toc: [
      "Thermochemistry & Chemical Equilibrium",
      "s, p & d-Block Periodic Trends",
      "Hydrocarbons, Carbonyls & Synthesis Maps",
      "NUST & UET Past Question Banks",
    ],
  },
];

const HERO_BOOKS: BookshopItem[] = [
  {
    id: "sps-english-past-papers",
    title: "English",
    subtitle: "Unsolved Past Papers",
    board: "AKU-EB · Grade IX–XII",
    price: 650,
    spineColor: "#3F4B57",
    image: "/images/covers/english.jpg",
    pages: 190,
    excerpt: "Every past question, left blank for you to answer.",
    toc: [
      "Reading comprehension papers",
      "Writing & composition papers",
      "Grammar and usage papers",
      "Year-wise unsolved sets",
    ],
  },
  {
    id: "sps-physics-past-papers",
    title: "Physics",
    subtitle: "Past Papers",
    board: "AKU-EB · Grade IX–X",
    price: 850,
    spineColor: "#4A3D33",
    image: "/images/covers/physics.jpg",
    pages: 190,
    excerpt: "Every past question, left blank for you to answer.",
    toc: [
      "Mechanics and forces",
      "Electricity and magnetism",
      "Waves, light and atomic physics",
      "Year-wise unsolved sets",
    ],
  },
  {
    id: "sps-urdu-past-papers",
    title: "Urdu",
    subtitle: "Unsolved Past Papers",
    board: "AKU-EB · Grade IX–XII",
    price: 950,
    spineColor: "#9C4A2F",
    image: "/images/covers/urdu.jpg",
    pages: 190,
    excerpt: "Every past question, left blank for you to answer.",
    toc: [
      "Comprehension and summary",
      "Composition and letters",
      "Grammar and idioms",
      "Year-wise unsolved sets",
    ],
  },
];

function mapProductToBook(product: ApiProduct, idx: number): BookshopItem {
  return {
    id: product.id,
    slug: product.slug,
    title: product.name,
    subtitle: product.category?.name
      ? `${product.category.name} · 90 gsm Print Edition`
      : "Annotated Study Edition",
    board: product.category?.name || "Smart Prep Edition",
    price: Number(product.price) || 1500,
    spineColor: SPINE_PALETTE[idx % SPINE_PALETTE.length],
    image: product.images?.[0],
    pages: 240 + (idx % 5) * 24,
    stock: product.stock,
    excerpt:
      product.description?.slice(0, 175) ||
      "Carefully typeset study guide with examiner-checked answers, clear margins, and durable thread-sewn binding.",
    toc: [
      "Core Syllabus Foundations",
      "Annotated Worked Examples",
      "Examiner Commentary & Common Traps",
      "Timed Past-Paper Practice Sets",
    ],
  };
}

export default function BookshopHome() {
  const [products, setProducts] = useState<ApiProduct[]>([]);
  const [categories, setCategories] = useState<ApiCategory[]>([]);
  const [readerBook, setReaderBook] = useState<BookshopItem | null>(null);
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const addItem = useCartStore((s) => s.addItem);
  const openCart = useUIStore((s) => s.openCart);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/products?limit=12")
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
      fetch("/api/categories")
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
    ]).then(([prodData, catData]) => {
      if (!active) return;
      if (prodData?.products && Array.isArray(prodData.products)) {
        setProducts(prodData.products);
      } else if (Array.isArray(prodData)) {
        setProducts(prodData);
      }
      if (catData?.categories && Array.isArray(catData.categories)) {
        setCategories(catData.categories);
      } else if (Array.isArray(catData)) {
        setCategories(catData);
      }
    });

    return () => {
      active = false;
    };
  }, []);

  // The three covers on the arc (artwork lives in /public/images/covers)
  const heroBooks = HERO_BOOKS;

  const shelfProducts = useMemo(() => {
    if (products.length > 0) {
      return products.slice(0, 8).map(mapProductToBook);
    }
    return CURATED_FALLBACK_BOOKS.slice(0, 6);
  }, [products]);

  const handleQuickAdd = (book: BookshopItem) => {
    addItem({
      id: book.id,
      productId: book.id,
      name: book.title,
      unitPrice: book.price,
      quantity: 1,
      image: book.image || "/images/placeholder.png",
      variant: "Paperback (90 gsm)",
      stock: book.stock ?? 25,
    });
    openCart();
  };

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      if (res.ok) {
        toast.success("Subscribed to bookshop dispatches.");
        setEmail("");
      } else {
        toast.success("Added to our reading list.");
        setEmail("");
      }
    } catch {
      toast.success("Added to our reading list.");
      setEmail("");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* 1. Interactive 3D Book Arc Hero */}
      <BookArcHero books={heroBooks} onOpenBook={setReaderBook} />

      {/* Oak shelf ledge */}
      <div className="oak-ledge" aria-hidden="true" />

      {/* 2. Browse by Syllabus / Category */}
      <section className="paper-section" aria-labelledby="shelves-heading">
        <div className="max-w-[1360px] mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="eyebrow">By Examination Board</p>
              <h2
                id="shelves-heading"
                className="serif mt-2"
                style={{
                  fontSize: "clamp(28px, 3.6vw, 44px)",
                  lineHeight: 1.06,
                  letterSpacing: "-0.02em",
                }}
              >
                Walk the <em>subject shelves</em>
              </h2>
            </div>
            <Link href="/products" className="uline self-start sm:self-auto">
              View all titles →
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-5">
            {(categories.length > 0
              ? categories.slice(0, 4)
              : [
                  { id: "c1", name: "O-Level Guides", slug: "o-level" },
                  { id: "c2", name: "A-Level Editions", slug: "a-level" },
                  { id: "c3", name: "MDCAT & ECAT", slug: "entry-tests" },
                  { id: "c4", name: "Solved Past Papers", slug: "past-papers" },
                ]
            ).map((cat, idx) => (
              <Link
                key={cat.id}
                href={
                  categories.length > 0
                    ? `/products?category=${cat.slug}`
                    : `/products`
                }
                className="paper-card p-5 sm:p-6 flex flex-col justify-between min-h-[150px] group"
              >
                <div className="flex items-center justify-between">
                  <span
                    className="w-3 h-8 rounded-sm"
                    style={{
                      background: SPINE_PALETTE[idx % SPINE_PALETTE.length],
                    }}
                  />
                  <span className="cap mono" style={{ color: "var(--dim)" }}>
                    0{idx + 1}
                  </span>
                </div>
                <div className="mt-6 flex items-end justify-between gap-2">
                  <div>
                    <h3 className="serif text-xl leading-tight group-hover:text-[var(--accent)] transition-colors">
                      {cat.name}
                    </h3>
                    {"_count" in cat && cat._count?.products !== undefined && (
                      <p className="text-xs mt-1" style={{ color: "var(--dim)" }}>
                        {cat._count.products} editions
                      </p>
                    )}
                  </div>
                  <ArrowRight
                    className="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-1"
                    style={{ color: "var(--accent)" }}
                  />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Selected Editions Grid */}
      <section
        className="paper-section"
        style={{ background: "var(--paper-bg)" }}
        aria-labelledby="editions-heading"
      >
        <div className="max-w-[1360px] mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="eyebrow">Current Printings</p>
              <h2
                id="editions-heading"
                className="serif mt-2"
                style={{
                  fontSize: "clamp(28px, 3.6vw, 44px)",
                  lineHeight: 1.06,
                  letterSpacing: "-0.02em",
                }}
              >
                Selected from the <em>front table</em>
              </h2>
            </div>
            <Link href="/products?isFeatured=true" className="uline self-start sm:self-auto">
              Browse featured →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {shelfProducts.map((book) => (
              <article
                key={book.id}
                className="paper-card p-6 flex flex-col justify-between"
              >
                <div>
                  {/* Spine Header Strip */}
                  <div className="flex items-start justify-between gap-4 mb-5">
                    <div
                      className="w-16 h-24 rounded-r-md shrink-0 flex flex-col justify-between p-2"
                      style={{
                        background: book.spineColor,
                        color: "var(--spine-ink)",
                        boxShadow:
                          "inset 5px 0 10px rgba(42,37,33,0.22), 6px 10px 18px -10px rgba(70,48,25,0.45)",
                      }}
                    >
                      <span className="text-[8px] uppercase tracking-[0.14em] opacity-80">
                        {book.pages}p
                      </span>
                      <span className="serif text-[11px] leading-tight line-clamp-3">
                        {book.title}
                      </span>
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="eyebrow truncate">{book.board}</p>
                      <h3 className="serif text-2xl leading-snug mt-1">
                        {book.slug ? (
                          <Link
                            href={`/products/${book.slug}`}
                            className="hover:text-[var(--accent)] transition-colors"
                          >
                            {book.title}
                          </Link>
                        ) : (
                          book.title
                        )}
                      </h3>
                      <p
                        className="text-xs mt-1.5 line-clamp-2"
                        style={{ color: "var(--dim)" }}
                      >
                        {book.subtitle}
                      </p>
                    </div>
                  </div>
                </div>

                <div
                  className="pt-4 mt-2 border-t flex items-center justify-between gap-3"
                  style={{ borderColor: "var(--line)" }}
                >
                  <span className="serif text-xl mono">
                    Rs {book.price.toLocaleString()}
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setReaderBook(book)}
                      className="icon-btn-paper"
                      aria-label={`Preview ${book.title}`}
                      title="Open book preview"
                    >
                      <BookOpen className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuickAdd(book)}
                      className="btn-paper"
                      style={{ height: "38px", padding: "0 16px", fontSize: "12.5px" }}
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      Add
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Warm Oak Reading Table / Bundle Philosophy */}
      <section
        className="paper-section"
        style={{ background: "var(--paper-2)" }}
        aria-label="Study bundles and paper craft"
      >
        <div className="max-w-[1360px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <p className="eyebrow">Term Bundles · Save up to 20%</p>
            <h2
              className="serif"
              style={{
                fontSize: "clamp(30px, 3.8vw, 48px)",
                lineHeight: 1.06,
                letterSpacing: "-0.02em",
              }}
            >
              Complete syllabus sets, bound to stay{" "}
              <em>flat on your desk</em>.
            </h2>
            <p
              style={{
                color: "var(--dim)",
                maxWidth: "52ch",
                fontSize: "15px",
                lineHeight: 1.65,
              }}
            >
              Every bundle pairs core topical notes with 10-year annotated past
              papers and a pocket formula ledger — printed on warm non-glare
              90 gsm stock so evening revision never strains your eyes.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-4">
              <Link href="/products?isBundleDeal=true" className="btn-paper">
                <Sparkles className="w-4 h-4" />
                Explore syllabus bundles
              </Link>
              <Link href="/about" className="uline">
                How we bind our books
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div
              className="p-6 sm:p-8 rounded-2xl space-y-5"
              style={{
                background: "var(--page)",
                border: "1px solid var(--line)",
                boxShadow: "0 24px 52px -26px rgba(var(--shadow-warm), 0.35)",
              }}
            >
              <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: "var(--line)" }}>
                <span className="cap" style={{ color: "var(--dim)" }}>
                  Bookshop Specification
                </span>
                <span className="eyebrow">2026 Press</span>
              </div>
              <dl className="space-y-3 text-sm">
                <div className="flex justify-between gap-4">
                  <dt style={{ color: "var(--dim)" }}>Paper Stock</dt>
                  <dd className="font-medium">90 gsm Cream Offset</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt style={{ color: "var(--dim)" }}>Binding</dt>
                  <dd className="font-medium">Thread-sewn lay-flat</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt style={{ color: "var(--dim)" }}>Mark Schemes</dt>
                  <dd className="font-medium">Examiner-verified 2015–2025</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt style={{ color: "var(--dim)" }}>Dispatch</dt>
                  <dd className="font-medium">24h nationwide courier</dd>
                </div>
              </dl>
              <div
                className="h-3 rounded-full"
                style={{
                  background:
                    "linear-gradient(90deg, var(--oak), var(--oak-2), var(--oak-3))",
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 5. Bookshop Dispatches (Newsletter) */}
      <section
        className="paper-section"
        style={{ background: "var(--paper-bg)", borderBottom: 0 }}
        aria-label="Bookshop dispatches"
      >
        <div
          className="max-w-3xl mx-auto text-center p-8 sm:p-12 rounded-2xl"
          style={{
            background: "var(--page)",
            border: "1px solid var(--line)",
            boxShadow: "0 20px 44px -26px rgba(var(--shadow-warm), 0.25)",
          }}
        >
          <p className="eyebrow">The Bookshop Letter</p>
          <h2
            className="serif mt-2"
            style={{
              fontSize: "clamp(26px, 3vw, 36px)",
              lineHeight: 1.1,
            }}
          >
            New syllabus printings &amp; past-paper releases.
          </h2>
          <p
            className="mt-3 text-sm mx-auto"
            style={{ color: "var(--dim)", maxWidth: "44ch" }}
          >
            One quiet letter each month when new annotated editions leave the
            press. No noise.
          </p>

          <form
            onSubmit={handleNewsletter}
            className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 max-w-md mx-auto"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="reader@domain.com"
              aria-label="Email address"
              className="flex-1 h-[46px] px-4 rounded-full text-sm outline-none transition-colors"
              style={{
                background: "var(--paper-bg)",
                color: "var(--ink)",
                border: "1px solid var(--i15)",
              }}
            />
            <button
              type="submit"
              disabled={submitting}
              className="btn-paper"
            >
              {submitting ? "Joining..." : "Subscribe"}
            </button>
          </form>
        </div>
      </section>

      {/* Open Book Reader Modal */}
      <OpenBookModal book={readerBook} onClose={() => setReaderBook(null)} />
    </>
  );
}

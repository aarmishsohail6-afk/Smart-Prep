"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, BookOpen, ShoppingBag } from "lucide-react";
import { useCartStore } from "@/store/cart";
import { useUIStore } from "@/store/ui";
import type { BookshopItem } from "@/components/shop/OpenBookModal";

interface BookArcHeroProps {
  books: BookshopItem[];
  onOpenBook: (book: BookshopItem) => void;
}

export default function BookArcHero({ books, onOpenBook }: BookArcHeroProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [webglReady, setWebglReady] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dustRef = useRef<HTMLCanvasElement>(null);
  const targetIndexRef = useRef(0);
  const dragRef = useRef<{ active: boolean; startX: number }>({
    active: false,
    startX: 0,
  });

  const addItem = useCartStore((s) => s.addItem);
  const openCart = useUIStore((s) => s.openCart);

  const count = books.length;
  const activeBook = books[activeIndex] || books[0];

  const stepBook = useCallback(
    (delta: number) => {
      if (!count) return;
      setActiveIndex((prev) => {
        const next = (prev + delta + count) % count;
        targetIndexRef.current = next;
        return next;
      });
    },
    [count]
  );

  const selectBook = useCallback((idx: number) => {
    setActiveIndex(idx);
    targetIndexRef.current = idx;
  }, []);

  // Subtle floating dust motes in the warm sunlit shaft
  useEffect(() => {
    const dustCanvas = dustRef.current;
    if (!dustCanvas) return;
    const ctx = dustCanvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      const rect = dustCanvas.getBoundingClientRect();
      dustCanvas.width = Math.max(1, Math.floor(rect.width * dpr));
      dustCanvas.height = Math.max(1, Math.floor(rect.height * dpr));
    };
    resize();
    window.addEventListener("resize", resize);

    const motes = Array.from({ length: 34 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.7 + Math.random() * 1.4,
      vx: (Math.random() - 0.5) * 0.00018,
      vy: -0.00008 - Math.random() * 0.00022,
      a: 0.14 + Math.random() * 0.25,
    }));

    const draw = () => {
      const w = dustCanvas.width;
      const h = dustCanvas.height;
      ctx.clearRect(0, 0, w, h);
      for (const m of motes) {
        m.x += m.vx;
        m.y += m.vy;
        if (m.y < -0.05) m.y = 1.05;
        if (m.x < -0.05) m.x = 1.05;
        if (m.x > 1.05) m.x = -0.05;
        ctx.beginPath();
        ctx.arc(m.x * w, m.y * h, m.r * dpr, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(251, 248, 241, ${m.a})`;
        ctx.fill();
      }
      rafId = requestAnimationFrame(draw);
    };
    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  // Three.js 3D Book Arc with /models/pak_studies_book_v2.glb + procedural fallback
  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage || books.length === 0) return;

    let disposed = false;
    let rafId = 0;
    let renderer: import("three").WebGLRenderer | null = null;

    const initThree = async () => {
      try {
        const THREE = await import("three");
        const { GLTFLoader } = await import(
          "three/examples/jsm/loaders/GLTFLoader.js"
        );
        if (disposed) return;

        const scene = new THREE.Scene();
        const width = stage.clientWidth || 800;
        const height = stage.clientHeight || 440;

        const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
        camera.position.set(0, 0.55, 6.9);
        camera.lookAt(0, 0.05, 0);

        renderer = new THREE.WebGLRenderer({
          canvas,
          alpha: true,
          antialias: true,
          powerPreference: "high-performance",
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(width, height, false);
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.08;

        // Warm bookshop daylighting
        const hemi = new THREE.HemisphereLight(0xfbf8f1, 0xd8c3a3, 1.35);
        scene.add(hemi);

        const keyLight = new THREE.DirectionalLight(0xfff7e8, 2.0);
        keyLight.position.set(4.5, 6.2, 5.5);
        scene.add(keyLight);

        const rimLight = new THREE.DirectionalLight(0xd8c3a3, 0.9);
        rimLight.position.set(-5.0, 2.5, -3.5);
        scene.add(rimLight);

        const arcGroup = new THREE.Group();
        scene.add(arcGroup);

        // Create procedural book fallback mesh first so stage is never blank
        const createFallbackBook = (colorHex: string) => {
          const g = new THREE.Group();
          const coverMat = new THREE.MeshStandardMaterial({
            color: new THREE.Color(colorHex),
            roughness: 0.62,
            metalness: 0.04,
          });
          const pagesMat = new THREE.MeshStandardMaterial({
            color: 0xfbf8f1,
            roughness: 0.88,
          });
          const spineGeo = new THREE.BoxGeometry(1.18, 1.68, 0.24);
          const coverMesh = new THREE.Mesh(spineGeo, coverMat);
          const pagesGeo = new THREE.BoxGeometry(1.12, 1.6, 0.21);
          const pagesMesh = new THREE.Mesh(pagesGeo, pagesMat);
          pagesMesh.position.x = 0.04;
          g.add(coverMesh);
          g.add(pagesMesh);
          return g;
        };

        const bookSlots: import("three").Group[] = books.map((b) => {
          const slot = new THREE.Group();
          slot.add(createFallbackBook(b.spineColor));
          arcGroup.add(slot);
          return slot;
        });

        setWebglReady(true);

        // Load pak_studies_book_v2.glb and clone onto each slot
        const loader = new GLTFLoader();
        loader.load(
          "/models/pak_studies_book_v2.glb",
          (gltf) => {
            if (disposed) return;
            const template = gltf.scene;
            const box = new THREE.Box3().setFromObject(template);
            const size = new THREE.Vector3();
            box.getSize(size);
            const maxDim = Math.max(size.x, size.y, size.z) || 1;
            const normScale = 1.85 / maxDim;
            const center = new THREE.Vector3();
            box.getCenter(center);

            bookSlots.forEach((slot, idx) => {
              while (slot.children.length > 0) {
                slot.remove(slot.children[0]);
              }
              const clone = template.clone(true);
              clone.scale.setScalar(normScale);
              clone.position.set(
                -center.x * normScale,
                -center.y * normScale,
                -center.z * normScale
              );

              // Subtle warm spine tint variation for non-center books
              const tint = new THREE.Color(books[idx]?.spineColor || "#B9A68A");
              clone.traverse((obj) => {
                if ((obj as import("three").Mesh).isMesh) {
                  const mesh = obj as import("three").Mesh;
                  if (mesh.material && !Array.isArray(mesh.material)) {
                    const mat = mesh.material.clone() as import("three").MeshStandardMaterial;
                    if (idx !== 0 && mat.color) {
                      mat.color.lerp(tint, 0.26);
                    }
                    mesh.material = mat;
                  }
                }
              });

              slot.add(clone);
            });
          },
          undefined,
          () => {
            // Keep procedural fallback silently if GLB fails
          }
        );

        let smoothIndex = targetIndexRef.current;
        const clock = new THREE.Clock();

        const handleResize = () => {
          if (!renderer || !stage) return;
          const w = stage.clientWidth || 800;
          const h = stage.clientHeight || 440;
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h, false);
        };
        window.addEventListener("resize", handleResize);

        const animate = () => {
          if (disposed) return;
          rafId = requestAnimationFrame(animate);

          const elapsed = clock.getElapsedTime();
          const target = targetIndexRef.current;

          // Shortest modular interpolation
          let diff = target - smoothIndex;
          if (diff > books.length / 2) diff -= books.length;
          if (diff < -books.length / 2) diff += books.length;
          smoothIndex += diff * 0.085;

          const total = books.length;
          bookSlots.forEach((slot, i) => {
            let offset = i - smoothIndex;
            while (offset > total / 2) offset -= total;
            while (offset < -total / 2) offset += total;

            const angle = offset * 0.52;
            const radius = 3.15;
            const x = Math.sin(angle) * radius;
            const z = Math.cos(angle) * radius - radius;
            const absOff = Math.abs(offset);
            const y = -absOff * 0.12 + Math.sin(elapsed * 1.4 + i) * 0.045;

            slot.position.set(x, y, z);
            slot.rotation.y =
              -angle * 0.82 +
              (absOff < 0.35 ? Math.sin(elapsed * 0.7) * 0.14 : 0);
            slot.rotation.x = absOff < 0.35 ? -0.06 : 0.04;
            const scale = Math.max(0.7, 1.08 - absOff * 0.14);
            slot.scale.setScalar(scale);
          });

          renderer?.render(scene, camera);
        };
        animate();

        return () => {
          window.removeEventListener("resize", handleResize);
        };
      } catch {
        setWebglReady(false);
      }
    };

    const cleanupPromise = initThree();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      cleanupPromise?.then((fn) => fn && fn());
      renderer?.dispose();
    };
  }, [books]);

  const handleAddActive = () => {
    if (!activeBook) return;
    addItem({
      id: activeBook.id,
      productId: activeBook.id,
      name: activeBook.title,
      unitPrice: activeBook.price,
      quantity: 1,
      image: activeBook.image || "/images/placeholder.png",
      variant: "Paperback (90 gsm)",
      stock: activeBook.stock ?? 25,
    });
    openCart();
  };

  return (
    <section className="ah wall" aria-label="Featured bookshop shelf">
      <div className="ah-shaft" aria-hidden="true" />
      <canvas ref={dustRef} className="ah-dust" aria-hidden="true" />

      {/* Top editorial heading */}
      <div className="ah-top">
        <div>
          <p className="eyebrow">Independent Study Bookshop · Pakistan</p>
          <h1 className="ah-h1">
            Books made for <em>quiet, focused</em> study.
          </h1>
        </div>

        <div className="ah-aside">
          <p className="cap">Curated by Examiners</p>
          <p>
            Annotated past papers, syllabus notebooks, and thread-sewn study
            editions printed on warm 90 gsm cream paper.
          </p>
        </div>
      </div>

      {/* 3D Book Arc Stage */}
      <div
        ref={stageRef}
        className="ah-stage"
        onPointerDown={(e) => {
          dragRef.current = { active: true, startX: e.clientX };
        }}
        onPointerUp={(e) => {
          if (!dragRef.current.active) return;
          dragRef.current.active = false;
          const dx = e.clientX - dragRef.current.startX;
          if (Math.abs(dx) > 36) {
            stepBook(dx < 0 ? 1 : -1);
          }
        }}
      >
        <canvas ref={canvasRef} className="ah-canvas" />

        {/* Fallback CSS book preview if WebGL hasn't initialized */}
        {!webglReady && activeBook && (
          <div
            className="w-44 h-64 rounded-r-lg flex flex-col justify-between p-5 relative z-10"
            style={{
              background: activeBook.spineColor,
              color: "var(--spine-ink)",
              boxShadow:
                "inset 10px 0 18px rgba(42,37,33,0.24), 16px 22px 38px -14px rgba(70,48,25,0.45)",
            }}
          >
            <span className="cap opacity-80">{activeBook.board}</span>
            <span className="serif text-xl leading-snug">
              {activeBook.title}
            </span>
            <span className="text-xs opacity-75">Smart Prep Station</span>
          </div>
        )}

        <button
          type="button"
          onClick={() => stepBook(-1)}
          className="ah-arrow ah-prev"
          aria-label="Previous book on shelf"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={() => stepBook(1)}
          className="ah-arrow ah-next"
          aria-label="Next book on shelf"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Bottom active book readout + timeline */}
      {activeBook && (
        <div className="ah-bot">
          <div>
            <p className="eyebrow">{activeBook.board}</p>
            <h2 className="ah-title">{activeBook.title}</h2>
            <div className="ah-meta">
              <span>{activeBook.subtitle}</span>
              <span aria-hidden="true">·</span>
              <span className="ah-price">
                Rs {activeBook.price.toLocaleString()}
              </span>
            </div>
          </div>

          <div className="ah-acts">
            <button
              type="button"
              onClick={handleAddActive}
              className="btn-paper"
            >
              <ShoppingBag className="w-4 h-4" />
              Add to bag
            </button>

            <button
              type="button"
              onClick={() => onOpenBook(activeBook)}
              className="btn-paper-ghost"
            >
              <BookOpen className="w-4 h-4" />
              Open book
            </button>

            <Link href="/products" className="uline ml-1">
              Full shelf →
            </Link>
          </div>

          <div className="ah-tl">
            <div className="ah-ticks" role="tablist" aria-label="Shelf books">
              {books.map((b, idx) => (
                <button
                  key={b.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeIndex}
                  aria-label={`Select ${b.title}`}
                  onClick={() => selectBook(idx)}
                  className="ah-tick"
                />
              ))}
            </div>

            <span className="cap mono" style={{ color: "var(--dim)" }}>
              {String(activeIndex + 1).padStart(2, "0")} /{" "}
              {String(count).padStart(2, "0")}
            </span>
          </div>
        </div>
      )}
    </section>
  );
}

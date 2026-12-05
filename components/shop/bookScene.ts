// Shared helper: draws copies of /models/book.glb (with the cover art) into one canvas.
// Same camera/lighting approach as BookArcHero (CSS-style 1100px perspective).
//
// shelf  - books stand spine-forward on a board; hovering one slides its neighbours
//          apart and brings it to the very front, never leaving the shelf line.
// scroll - one book whose turn is driven from outside (0 = spine to the viewer,
//          1 = front cover facing the viewer).

export interface SceneItem {
  cover?: string;
}

/** Where a 3D book is on screen, and a way to hide the real one while a flying copy is shown. */
export interface BookOrigin {
  rect: () => { left: number; top: number; width: number; height: number };
  hide: (hidden: boolean) => void;
}

export interface SceneController {
  dispose: () => void;
  originFor: (index: number) => BookOrigin;
}

export interface TipInfo {
  index: number;
  /** pixels inside the stage */
  x: number;
  y: number;
}

interface MountOpts {
  canvas: HTMLCanvasElement;
  stage: HTMLElement;
  items: SceneItem[];
  mode: "shelf" | "scroll";
  onPick?: (index: number, origin: BookOrigin) => void;
  onTip?: (tip: TipInfo | null) => void;
  getProgress?: () => number;
}

export async function mountBooks(o: MountOpts): Promise<SceneController> {
  const THREE = await import("three");
  const { GLTFLoader } = await import("three/examples/jsm/loaders/GLTFLoader.js");
  const { RoomEnvironment } = await import("three/examples/jsm/environments/RoomEnvironment.js");

  const { canvas, stage, items, mode } = o;
  const N = items.length;
  const MR = 0.708;
  const PERSP = 1100;
  const SHELF_LIP = 22; // board top sits this far above the stage bottom (see .bs-board)
  const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const rad = (d: number) => (d * Math.PI) / 180;
  const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.6;
  const key = new THREE.DirectionalLight(0xfff3e2, 1.9);
  key.position.set(-600, 700, 900);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xdfe8ff, 0.5);
  fill.position.set(700, 100, 500);
  scene.add(fill);
  const cam = new THREE.PerspectiveCamera();
  cam.position.z = PERSP;
  cam.updateMatrixWorld();

  const gltf = await new GLTFLoader().loadAsync("/models/book.glb");
  const model = gltf.scene;
  const box = new THREE.Box3().setFromObject(model);
  const ctr = box.getCenter(new THREE.Vector3());
  const hgt = box.getSize(new THREE.Vector3()).y || 1;

  const texLoader = new THREE.TextureLoader();
  const texCache = new Map<string, import("three").Texture>();
  const hidden: boolean[] = new Array(N).fill(false);
  const groups = items.map((it) => {
    const g = new THREE.Group();
    g.rotation.order = "ZYX"; // spin about the vertical first, then lean in the screen plane
    const m = model.clone(true);
    // shelf books pivot on their bottom edge so they always stand on the board
    m.position.set(-ctr.x, mode === "shelf" ? -(ctr.y - hgt / 2) : -ctr.y, -ctr.z);
    g.add(m);
    m.traverse((obj) => {
      const mesh = obj as import("three").Mesh;
      if (!mesh.isMesh || Array.isArray(mesh.material)) return;
      if (mesh.material.name === "Cover_Print" && it.cover) {
        const cm = (mesh.material as import("three").MeshPhysicalMaterial).clone();
        mesh.material = cm;
        const apply = (t: import("three").Texture) => {
          cm.map = t;
          cm.needsUpdate = true;
        };
        const hit = texCache.get(it.cover);
        if (hit) apply(hit);
        else
          texLoader.load(it.cover, (t) => {
            t.colorSpace = THREE.SRGBColorSpace;
            t.flipY = false;
            t.anisotropy = 8;
            const img = t.image as HTMLImageElement;
            const k = Math.min(1, img.width / img.height / MR);
            t.repeat.set(k, 1);
            t.offset.set((1 - k) / 2, 0);
            texCache.set(it.cover as string, t);
            apply(t);
          });
      }
    });
    scene.add(g);
    return g;
  });

  // soft contact shadow under each book (a camera-facing smudge: the horizon sits on the
  // shelf line, so a flat ground plane would be edge-on)
  const sc = document.createElement("canvas");
  sc.width = 256; sc.height = 64;
  const sctx = sc.getContext("2d")!;
  sctx.translate(128, 32);
  sctx.scale(1, 0.25);
  const sg = sctx.createRadialGradient(0, 0, 0, 0, 0, 128);
  sg.addColorStop(0, "rgba(52,36,20,0.55)");
  sg.addColorStop(0.55, "rgba(52,36,20,0.22)");
  sg.addColorStop(1, "rgba(52,36,20,0)");
  sctx.fillStyle = sg;
  sctx.fillRect(-128, -128, 256, 256);
  const shadowTex = new THREE.CanvasTexture(sc);
  shadowTex.colorSpace = THREE.SRGBColorSpace;
  const shadowGeo = new THREE.PlaneGeometry(1, 1);
  const shadows = groups.map(() => {
    const m = new THREE.Mesh(
      shadowGeo,
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, toneMapped: false })
    );
    m.renderOrder = -1;
    scene.add(m);
    return m;
  });
  const placeShadow = (i: number, BH: number, baseY: number, shelf: boolean) => {
    const g = groups[i];
    const m = shadows[i];
    m.visible = g.visible;
    m.position.set(g.position.x, baseY - BH * 0.012, g.position.z - 6);
    m.scale.set(BH * (shelf ? 0.82 : 0.95), BH * (shelf ? 0.2 : 0.22), 1);
  };

  let W = 0, H = 0, dpr = 0, OY = 0;
  const fit = () => {
    const w = stage.clientWidth || 600;
    const h = stage.clientHeight || 300;
    const d = Math.min(2, window.devicePixelRatio || 1);
    if (w === W && h === H && d === dpr) return;
    W = w; H = h; dpr = d;
    renderer.setPixelRatio(d);
    renderer.setSize(w, h, false);
    // shelf: the horizon sits on the board, so a book's bottom edge stays on the shelf line
    // whatever its depth. scroll: horizon through the middle.
    OY = mode === "shelf" ? h - SHELF_LIP : h / 2;
    const n = 100, ox = w / 2;
    cam.projectionMatrix.makePerspective(
      (-ox * n) / PERSP, ((w - ox) * n) / PERSP, (OY * n) / PERSP, (-(h - OY) * n) / PERSP, n, 4000
    );
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  };
  fit();
  window.addEventListener("resize", fit);

  // screen rectangle of a book, relative to the canvas
  const corner = new THREE.Vector3();
  const bb = new THREE.Box3();
  const localRect = (g: import("three").Group) => {
    g.updateMatrixWorld(true);
    bb.setFromObject(g);
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (let k = 0; k < 8; k++) {
      corner.set(k & 1 ? bb.max.x : bb.min.x, k & 2 ? bb.max.y : bb.min.y, k & 4 ? bb.max.z : bb.min.z).project(cam);
      const sx = ((corner.x + 1) / 2) * W, sy = ((1 - corner.y) / 2) * H;
      x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy);
    }
    return { x0, y0, x1, y1 };
  };
  const originFor = (i: number): BookOrigin => ({
    rect: () => {
      const r = localRect(groups[i]);
      const c = canvas.getBoundingClientRect();
      return { left: c.left + r.x0, top: c.top + r.y0, width: r.x1 - r.x0, height: r.y1 - r.y0 };
    },
    hide: (h) => { hidden[i] = h; groups[i].visible = !h; },
  });

  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const pick = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, cam);
    const hit = ray.intersectObjects(groups.filter((_, k) => !hidden[k]), true)[0];
    if (!hit) return -1;
    let obj: import("three").Object3D | null = hit.object;
    while (obj && !groups.includes(obj as import("three").Group)) obj = obj.parent;
    return obj ? groups.indexOf(obj as import("three").Group) : -1;
  };

  // shelf hover state
  const hov = new Array(N).fill(0);
  let target = -1;
  const move = (e: PointerEvent) => {
    if (mode !== "shelf") return;
    const i = pick(e);
    target = i;
    canvas.style.cursor = i >= 0 ? "pointer" : "default";
  };
  const up = (e: PointerEvent) => {
    if (mode !== "shelf") return;
    const i = pick(e);
    if (i >= 0) o.onPick?.(i, originFor(i));
  };
  const leave = () => { target = -1; };
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointerleave", leave);

  let visible = true;
  const io = new IntersectionObserver((es) => { visible = es[es.length - 1].isIntersecting; });
  io.observe(stage);

  let rafId = 0;
  let last = performance.now();
  let alive = true;
  let tipKey = "";
  const frame = (now: number) => {
    if (!alive) return;
    rafId = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!visible) return;
    fit();

    if (mode === "scroll") {
      const BH = H / 1.12;
      const p = clamp(o.getProgress ? o.getProgress() : 1);
      const e = ease(clamp(p / 0.9));
      const g = groups[0];
      g.position.set(0, 0, 0);
      g.rotation.set(0, rad(90 + (-12 - 90) * e), 0);
      g.scale.setScalar(BH / hgt);
      g.visible = !hidden[0];
      placeShadow(0, BH, -BH / 2, false);
    } else {
      const BH = clamp((H - SHELF_LIP) / 1.5, 130, 230);
      const rest = BH * 0.64; // resting slot: identical for every book, so spacing is even
      const open = BH * 0.86; // hovered slot: a front-facing cover plus a small gap
      let acc = BH * 0.12;
      groups.forEach((g, i) => {
        const goal = target === i ? 1 : 0;
        hov[i] = reduced ? goal : hov[i] + (goal - hov[i]) * (1 - Math.exp(-dt * 5));
        if (Math.abs(goal - hov[i]) < 0.001) hov[i] = goal;
        const e = ease(hov[i]);
        const width = rest + (open - rest) * e; // neighbours make room instead of being overlapped
        const cx = acc + width / 2;
        acc += width;
        const s = 1; // every book is the same size
        // y stays 0: the book never leaves the shelf. Pulled-out books come forward in z only,
        // which puts them in front of everything else in the depth buffer.
        g.position.set(cx - W / 2, 0, e * 0.28 * BH);
        g.rotation.set(0, rad(30 + (10 - 30) * e), 0); // upright and straight, spine edge showing
        g.scale.setScalar((BH * s) / hgt);
        g.visible = !hidden[i];
        placeShadow(i, BH, 0, true);
      });

      // tooltip follows the hovered book
      if (o.onTip) {
        const t = target;
        if (t >= 0 && hov[t] > 0.35 && !hidden[t]) {
          const r = localRect(groups[t]);
          const x = Math.round((r.x0 + r.x1) / 2), y = Math.round(r.y0);
          const k = `${t}:${x}:${y}`;
          if (k !== tipKey) { tipKey = k; o.onTip({ index: t, x, y }); }
        } else if (tipKey !== "") {
          tipKey = "";
          o.onTip(null);
        }
      }
    }
    renderer.render(scene, cam);
  };
  rafId = requestAnimationFrame(frame);

  return {
    originFor,
    dispose: () => {
      alive = false;
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", fit);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointerleave", leave);
      io.disconnect();
      pmrem.dispose();
      shadowTex.dispose();
      shadowGeo.dispose();
      shadows.forEach((m) => (m.material as import("three").Material).dispose());
      renderer.dispose();
    },
  };
}

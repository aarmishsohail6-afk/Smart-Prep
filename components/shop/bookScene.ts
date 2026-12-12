// Shared helper: draws copies of /models/book.glb (with the cover art) into one canvas.
// Same camera/lighting approach as BookArcHero (CSS-style 1100px perspective).
export interface SceneItem {
  cover?: string;
}
interface MountOpts {
  canvas: HTMLCanvasElement;
  stage: HTMLElement;
  items: SceneItem[];
  mode: "shelf" | "spin" | "card";
  onPick?: (index: number) => void;
  onHover?: (index: number) => void;
}

export async function mountBooks(o: MountOpts): Promise<() => void> {
  const THREE = await import("three");
  const { GLTFLoader } = await import("three/examples/jsm/loaders/GLTFLoader.js");
  const { RoomEnvironment } = await import("three/examples/jsm/environments/RoomEnvironment.js");

  const { canvas, stage, items, mode } = o;
  const N = items.length;
  const MR = 0.708;
  const PERSP = 1100;
  const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const rad = (d: number) => (d * Math.PI) / 180;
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

  const gltf = await new GLTFLoader().loadAsync("/models/book.glb");
  const model = gltf.scene;
  const box = new THREE.Box3().setFromObject(model);
  const ctr = box.getCenter(new THREE.Vector3());
  const hgt = box.getSize(new THREE.Vector3()).y || 1;

  const texLoader = new THREE.TextureLoader();
  const texCache = new Map<string, import("three").Texture>();
  const groups = items.map((it) => {
    const g = new THREE.Group();
    const m = model.clone(true);
    m.position.sub(ctr);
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

  let W = 0, H = 0, dpr = 0;
  const fit = () => {
    const w = stage.clientWidth || 600;
    const h = stage.clientHeight || 300;
    const d = Math.min(2, window.devicePixelRatio || 1);
    if (w === W && h === H && d === dpr) return;
    W = w; H = h; dpr = d;
    renderer.setPixelRatio(d);
    renderer.setSize(w, h, false);
    const oy = mode === "shelf" ? h - 22 - clamp(h / 1.45, 140, 240) / 2 : h / 2;
    const n = 100, ox = w / 2;
    cam.projectionMatrix.makePerspective(
      (-ox * n) / PERSP, ((w - ox) * n) / PERSP, (oy * n) / PERSP, (-(h - oy) * n) / PERSP, n, 4000
    );
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  };
  fit();
  window.addEventListener("resize", fit);

  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const pick = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, cam);
    const hit = ray.intersectObjects(groups, true)[0];
    if (!hit) return -1;
    let obj: import("three").Object3D | null = hit.object;
    while (obj && !groups.includes(obj as import("three").Group)) obj = obj.parent;
    return obj ? groups.indexOf(obj as import("three").Group) : -1;
  };

  // shelf hover state / spin state
  const hov = new Array(N).fill(0);
  let target = -1;
  let ang = -24, vel = 0, drag = false, lx = 0;
  const down = (e: PointerEvent) => {
    if (mode !== "spin") return;
    drag = true; lx = e.clientX;
    try { canvas.setPointerCapture(e.pointerId); } catch {}
    canvas.style.cursor = "grabbing";
  };
  const move = (e: PointerEvent) => {
    if (mode === "spin") {
      if (drag) { vel = (e.clientX - lx) * 0.4; ang += vel; lx = e.clientX; }
      return;
    }
    const i = pick(e);
    if (i !== target) { target = i; o.onHover?.(i); }
    canvas.style.cursor = i >= 0 ? "pointer" : "default";
  };
  const up = (e: PointerEvent) => {
    if (mode === "spin") { drag = false; canvas.style.cursor = "grab"; return; }
    const i = pick(e);
    if (i >= 0) o.onPick?.(i);
  };
  const leave = () => { target = -1; };
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointerleave", leave);

  let visible = true;
  const io = new IntersectionObserver((es) => { visible = es[es.length - 1].isIntersecting; });
  io.observe(stage);

  let rafId = 0;
  let last = performance.now();
  let alive = true;
  const frame = (now: number) => {
    if (!alive) return;
    rafId = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!visible) return;
    fit();
    if (mode === "spin") {
      const BH = H / 1.12;
      if (!drag) { vel *= 0.95; ang += vel + (!reduced && Math.abs(vel) < 0.05 ? 6 * dt : 0); }
      groups[0].position.set(0, 0, 0);
      groups[0].rotation.y = rad(ang);
      groups[0].scale.setScalar(BH / hgt);
    } else if (mode === "card") {
      // one book on a catalogue card: angled cover, turns to face you on hover
      const goal = target === 0 ? 1 : 0;
      hov[0] = reduced ? goal : hov[0] + (goal - hov[0]) * (1 - Math.exp(-dt * 4.5));
      const e = hov[0];
      const BH = H / 1.2;
      groups[0].position.set(0, e * 0.03 * BH, e * 0.2 * BH);
      groups[0].rotation.set(0, rad(-28 + 20 * e), 0);
      groups[0].scale.setScalar(BH / hgt);  
    } else {
      const BH = clamp(H / 1.45, 140, 240);
      const step = BH * 0.26;
      groups.forEach((g, i) => {
        const goal = target === i ? 1 : 0;
        hov[i] = reduced ? goal : hov[i] + (goal - hov[i]) * (1 - Math.exp(-dt * 4.5));
        const e = hov[i];
        const s = 0.95 + ((i * 7) % 5) / 100;
        const x = BH * 0.35 + i * step - W / 2;
        g.position.set(x, e * 0.12 * BH, e * 0.32 * BH);
        g.rotation.set(0, rad(66 + (14 - 66) * e), i === 2 ? rad(-5) * (1 - e) : 0);
        g.scale.setScalar((BH * s) / hgt);
      });
    }
    renderer.render(scene, cam);
  };
  rafId = requestAnimationFrame(frame);

  return () => {
    alive = false;
    cancelAnimationFrame(rafId);
    window.removeEventListener("resize", fit);
    canvas.removeEventListener("pointerdown", down);
    canvas.removeEventListener("pointermove", move);
    canvas.removeEventListener("pointerup", up);
    canvas.removeEventListener("pointerleave", leave);
    io.disconnect();
    pmrem.dispose();
    renderer.dispose();
  };
}

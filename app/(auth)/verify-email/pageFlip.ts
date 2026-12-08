// Page turn: a copy of this page peels away from left to right with a straight
// vertical curl, uncovering the next route underneath.

export function flipTo(page: HTMLElement | null, navigate: () => void) {
  if (!page || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    navigate();
    return;
  }
  if (document.querySelector("[data-page-flip]")) return;

  const layer = document.createElement("div");
  layer.dataset.pageFlip = "";
  layer.style.cssText = "position:fixed;inset:0;z-index:9999;overflow:hidden";

  const sheet = page.cloneNode(true) as HTMLElement;
  sheet.style.cssText += `;position:absolute;left:0;top:${-window.scrollY}px;width:100%;min-height:100vh`;
  const front = document.createElement("div");
  front.style.cssText = "position:absolute;inset:0;overflow:hidden";
  front.appendChild(sheet);

  const shadow = document.createElement("div");
  shadow.style.cssText =
    "position:absolute;top:0;bottom:0;width:70px;background:linear-gradient(to left,rgba(42,36,31,.35),transparent)";
  const curl = document.createElement("div");
  curl.style.cssText =
    "position:absolute;top:0;bottom:0;box-shadow:18px 0 30px rgba(42,36,31,.25);" +
    "background:linear-gradient(to right,#bfae93 0%,#e9dfce 14%,#fffaf0 42%,#efe6d6 75%,#cdbda3 100%)";
  layer.append(front, shadow, curl);
  document.body.appendChild(layer);

  const draw = (t: number) => {
    const W = window.innerWidth;
    const width = Math.max(1, Math.sin(Math.PI * t) * W * 0.16);
    const x = t * (W + 20); // fold line
    front.style.clipPath = `inset(0 0 0 ${x}px)`;
    curl.style.left = `${x}px`;
    curl.style.width = `${width}px`;
    shadow.style.left = `${x - 70}px`;
    shadow.style.opacity = `${Math.sin(Math.PI * t)}`;
  };
  draw(0);
  navigate();

  const asked = performance.now();
  let start = 0;
  const frame = (now: number) => {
    // Hold the page until the login route is there (give up after 8s)
    if (!start) {
      if (location.pathname === "/login" || now - asked > 8000) start = now + 120;
    } else {
      const p = Math.min(1, Math.max(0, (now - start) / 1300));
      draw(p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2);
      if (p === 1) return layer.remove();
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

/**
 * Fly-to-bag animation.
 * Clones a cover element (the `.flyer`) and arcs it from its source rect to the
 * bag icon: 850ms, cubic-bezier(.5,0,.3,1), scaling down and rotating -18deg
 * mid-flight (Web Animations API). The solid book turns see-through within the first fifth of
 * the flight, leaving only its outline, so it reads as something dropping into the bag. Calls onLand when it arrives, bumps the bag.
 */
export interface FlyOptions {
  /** Where the flyer starts (e.g. the cover's bounding rect). */
  from: DOMRect;
  /** Element to clone (preferred: the real cover face). */
  clone?: HTMLElement | null;
  /** Fallbacks when there is nothing to clone. */
  image?: string;
  color?: string;
  /** `image` is a transparent render of the 3D book: no card background, shadow or crop */
  model?: boolean;
  onLand?: () => void;
}

export const FLY_MS = 850;
export const FLY_EASE = "cubic-bezier(.5,0,.3,1)";

export function getBagTarget(): HTMLElement | null {
  return document.querySelector<HTMLElement>("[data-bag-target]");
}

export function bumpBag() {
  const el = getBagTarget();
  if (!el) return;
  el.classList.remove("is-bump");
  void el.offsetWidth; // restart the animation
  el.classList.add("is-bump");
  window.setTimeout(() => el.classList.remove("is-bump"), 600);
}

const GHOST_ID = "sps-ghost-filter";
/** outline-only look: the silhouette's edge stays solid, the inside turns see-through */
function ensureGhostFilter() {
  if (document.getElementById(GHOST_ID + "-svg")) return;
  const wrap = document.createElement("div");
  wrap.id = GHOST_ID + "-svg";
  wrap.setAttribute("aria-hidden", "true");
  wrap.style.cssText = "position:absolute;width:0;height:0;overflow:hidden;pointer-events:none";
  wrap.innerHTML = `<svg width="0" height="0" xmlns="http://www.w3.org/2000/svg"><filter id="${GHOST_ID}" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">
    <feMorphology in="SourceAlpha" operator="dilate" radius="2.2" result="d"/>
    <feComposite in="d" in2="SourceAlpha" operator="out" result="ring"/>
    <feFlood flood-color="#2a2521" flood-opacity="0.9" result="ink"/>
    <feComposite in="ink" in2="ring" operator="in" result="edge"/>
    <feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.16 0" result="faint"/>
    <feMerge><feMergeNode in="faint"/><feMergeNode in="edge"/></feMerge>
  </filter></svg>`;
  document.body.appendChild(wrap);
}

export function flyToBag({ from, clone, image, color, model, onLand }: FlyOptions): void {
  const target = getBagTarget();
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const land = () => {
    onLand?.();
    bumpBag();
  };
  if (!target || reduced || typeof Element.prototype.animate !== "function" || from.width < 2) {
    land();
    return;
  }

  const icon = target.querySelector("svg") || target;
  const t = icon.getBoundingClientRect();
  const dx = t.left + t.width / 2 - (from.left + from.width / 2);
  const dy = t.top + t.height / 2 - (from.top + from.height / 2);

  let flyer: HTMLElement;
  if (clone) {
    flyer = clone.cloneNode(true) as HTMLElement;
  } else {
    flyer = document.createElement("div");
    flyer.style.background = model && image
      ? `url("${image}") center/contain no-repeat`
      : image
      ? `${color || "#b9a68a"} url("${image}") center/cover`
      : color || "#b9a68a";
  }
  flyer.classList.add("flyer");
  flyer.removeAttribute("id");
  Object.assign(flyer.style, {
    position: "fixed",
    left: `${from.left}px`,
    top: `${from.top}px`,
    width: `${from.width}px`,
    height: `${from.height}px`,
    margin: "0",
    inset: "auto",
    right: "auto",
    bottom: "auto",
    zIndex: "9999",
    pointerEvents: "none",
    transformOrigin: "50% 50%",
    borderRadius: model ? "0" : "4px 2px 2px 4px",
    boxShadow: model ? "none" : "0 18px 40px -16px rgba(70,48,25,.5)",
    filter: model ? "drop-shadow(0 14px 18px rgba(70,48,25,.35))" : "",
    willChange: "transform, opacity",
    transform: "none",
    opacity: "1",
  } as Partial<CSSStyleDeclaration>);
  document.body.appendChild(flyer);

  // a see-through twin (faint body, solid outline) takes over as the book heads for the bag
  ensureGhostFilter();
  const ghost = flyer.cloneNode(true) as HTMLElement;
  ghost.classList.add("flyer-ghost");
  Object.assign(ghost.style, {
    boxShadow: "none",
    filter: `url(#${GHOST_ID})`,
    opacity: "0",
  } as Partial<CSSStyleDeclaration>);
  document.body.appendChild(ghost);

  const arc = Math.min(140, Math.max(60, Math.abs(dx) * 0.18 + 50));
  const anim = flyer.animate(
    [
      { transform: "translate(0px,0px) scale(1) rotate(0deg)", opacity: 1, offset: 0 },
      { transform: `translate(${dx * 0.18}px,${dy * 0.18 - arc * 0.6}px) scale(.85) rotate(-6deg)`, opacity: 0, offset: 0.22 },
      { transform: `translate(${dx * 0.5}px,${dy * 0.5 - arc}px) scale(.55) rotate(-18deg)`, opacity: 0, offset: 0.5 },
      { transform: `translate(${dx}px,${dy}px) scale(.08) rotate(-18deg)`, opacity: 0, offset: 1 },
    ],
    { duration: FLY_MS, easing: FLY_EASE, fill: "forwards" }
  );
  const gFrames = [
    { transform: "translate(0px,0px) scale(1) rotate(0deg)", opacity: 0, offset: 0 },
    { transform: `translate(${dx * 0.18}px,${dy * 0.18 - arc * 0.6}px) scale(.85) rotate(-6deg)`, opacity: 1, offset: 0.22 },
    {
      transform: `translate(${dx * 0.5}px,${dy * 0.5 - arc}px) scale(.55) rotate(-18deg)`,
      opacity: 1,
      offset: 0.5,
    },
    { transform: `translate(${dx * 0.9}px,${dy * 0.9}px) scale(.2) rotate(-18deg)`, opacity: 0.85, offset: 0.85 },
    { transform: `translate(${dx}px,${dy}px) scale(.08) rotate(-18deg)`, opacity: 0, offset: 1 },
  ];
  const ganim = ghost.animate(gFrames, { duration: FLY_MS, easing: FLY_EASE, fill: "forwards" });
  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    flyer.remove();
    ghost.remove();
    ganim.cancel();
    land();
  };
  anim.onfinish = finish;
  anim.oncancel = finish;
  window.setTimeout(finish, FLY_MS + 400); // safety net
}

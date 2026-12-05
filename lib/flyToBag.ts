/**
 * Fly-to-bag animation.
 * Clones a cover element (the `.flyer`) and arcs it from its source rect to the
 * bag icon: 850ms, cubic-bezier(.5,0,.3,1), scaling down and rotating -18deg
 * mid-flight (Web Animations API). Calls onLand when it arrives, bumps the bag.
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

  const arc = Math.min(140, Math.max(60, Math.abs(dx) * 0.18 + 50));
  const anim = flyer.animate(
    [
      { transform: "translate(0px,0px) scale(1) rotate(0deg)", opacity: 1, offset: 0 },
      {
        transform: `translate(${dx * 0.5}px,${dy * 0.5 - arc}px) scale(.55) rotate(-18deg)`,
        opacity: 1,
        offset: 0.5,
      },
      // gets small and fades out as it reaches the icon
      { transform: `translate(${dx * 0.9}px,${dy * 0.9}px) scale(.2) rotate(-18deg)`, opacity: 0.7, offset: 0.85 },
      { transform: `translate(${dx}px,${dy}px) scale(.08) rotate(-18deg)`, opacity: 0, offset: 1 },
    ],
    { duration: FLY_MS, easing: FLY_EASE, fill: "forwards" }
  );
  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    flyer.remove();
    land();
  };
  anim.onfinish = finish;
  anim.oncancel = finish;
  window.setTimeout(finish, FLY_MS + 400); // safety net
}

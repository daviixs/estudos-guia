import Lenis from "lenis";
import { useEffect } from "react";

let instance: Lenis | null = null;
export const getLenis = () => instance;

export function useLenis() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ lerp: 0.1, smoothWheel: true, anchors: { offset: -16 } });
    instance = lenis;
    let raf = 0;
    const loop = (t: number) => { lenis.raf(t); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); lenis.destroy(); instance = null; };
  }, []);
}

export function scrollToHash(href: string) {
  if (!href.startsWith("#")) return false;
  const el = document.querySelector(href === "#" ? "body" : href);
  if (!el) return false;
  if (instance) instance.scrollTo(el as HTMLElement, { offset: 0 });
  else el.scrollIntoView({ behavior: "smooth" });
  return true;
}

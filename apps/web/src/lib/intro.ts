/** Decide (uma vez, no carregamento) se o loader de entrada vai rodar. */
function decide(): boolean {
  if (typeof window === "undefined") return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  try { return !sessionStorage.getItem("recall-loaded"); } catch { return true; }
}
export const SHOW_LOADER = decide();
/** Atraso (s) para as animações de entrada do hero começarem após o loader. */
export const INTRO_DELAY = SHOW_LOADER ? 1.95 : 0;

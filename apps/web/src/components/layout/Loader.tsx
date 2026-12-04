import { useEffect, useState } from "react";
import { SHOW_LOADER } from "../../lib/intro";

/** Loader de entrada (revelação radial, porta do `ld-*`). 1x por sessão. */
export function Loader() {
  const [show, setShow] = useState(SHOW_LOADER);
  useEffect(() => {
    if (!show) return;
    try { sessionStorage.setItem("recall-loaded", "1"); } catch { /* ignore */ }
    const t = setTimeout(() => setShow(false), 3300);
    return () => clearTimeout(t);
  }, [show]);
  if (!show) return null;
  return (
    <div className="ld" aria-hidden>
      <div className="ld-glow" />
      <div className="ld-fill" />
      <div className="ld-word">ReCall</div>
    </div>
  );
}

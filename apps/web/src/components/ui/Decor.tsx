import type { CSSProperties } from "react";
import { cn } from "../../lib/cn";

/** Ruído/grão (feTurbulence) em soft-light, como no template. */
export function Grain({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn("pointer-events-none absolute inset-0 z-10 opacity-[0.16] mix-blend-soft-light", className)}
      style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")" }}
    />
  );
}

const starBg: CSSProperties = {
  backgroundImage:
    "radial-gradient(1.5px 1.5px at 12% 18%, white, transparent), radial-gradient(1px 1px at 37% 72%, white, transparent), radial-gradient(1px 1px at 63% 34%, white, transparent), radial-gradient(1.5px 1.5px at 81% 81%, white, transparent), radial-gradient(1px 1px at 92% 12%, white, transparent), radial-gradient(1px 1px at 24% 52%, rgb(255 255 255 / 0.7), transparent), radial-gradient(2px 2px at 52% 91%, rgb(255 255 255 / 0.8), transparent)",
  backgroundSize: "340px 340px",
};

/** Campo de estrelas em duas camadas com twinkle. */
export function Starfield({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-0", className)}>
      <div className="absolute inset-0 opacity-70" style={starBg} />
      <div className="absolute inset-0 animate-twinkle opacity-50" style={{ ...starBg, backgroundPosition: "170px 120px" }} />
    </div>
  );
}

/** Horizonte de planeta: arco luminoso (escala com container via cqw). */
export function Horizon({ className, glow = "#338ced", world = "#0b1622" }: { className?: string; glow?: string; world?: string }) {
  return (
    <div aria-hidden className={cn("pointer-events-none absolute aspect-square [container-type:inline-size]", className)}>
      <div className="absolute -inset-x-[30%] -top-[22%] h-[60%] rounded-[50%] opacity-90 blur-[10cqw]" style={{ background: `radial-gradient(closest-side, ${glow}, transparent)` }} />
      <div className="absolute inset-x-[4%] -top-[5%] h-[22%] rounded-[50%] bg-white/60 blur-[5cqw]" />
      <div
        className="absolute inset-0 rounded-full"
        style={{
          background: `radial-gradient(120% 90% at 50% 0%, color-mix(in oklab, ${glow} 45%, ${world}) 0%, ${world} 38%)`,
          boxShadow: `inset 0 0.9cqw 1.2cqw -0.2cqw rgb(255 255 255 / 0.95), inset 0 5cqw 8cqw -3cqw ${glow}, 0 -1cqw 6cqw ${glow}`,
        }}
      />
    </div>
  );
}

/** Nuvens borradas do hero. */
export function Clouds() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <div className="absolute top-[8%] left-[6%] h-[22%] w-[34%] animate-drift rounded-full bg-white/25 blur-[60px]" />
      <div className="absolute top-[30%] right-[-4%] h-[26%] w-[40%] animate-drift rounded-full bg-white/20 blur-[70px] [animation-delay:-3s]" />
      <div className="absolute top-[52%] left-[-6%] h-[20%] w-[30%] animate-drift rounded-full bg-white/15 blur-[60px] [animation-delay:-5s]" />
    </div>
  );
}

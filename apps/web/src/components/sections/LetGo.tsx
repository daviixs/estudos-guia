import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";
import { letGo } from "../../content/home";

function Word({ children, progress, range, accent }: { children: string; progress: MotionValue<number>; range: [number, number]; accent?: boolean }) {
  const opacity = useTransform(progress, range, [0.15, 1]);
  const y = useTransform(progress, range, ["0.25em", "0em"]);
  return (
    <motion.span style={{ opacity, y }} className={"inline-block " + (accent ? "bg-[linear-gradient(90deg,#7fd3ff,#ffffff)] bg-clip-text text-transparent" : "")}>
      {children}
    </motion.span>
  );
}

/** "Não releia. Lembre." — bloco sticky com fundo que escurece (porta do "Let the day go."). */
export function LetGo() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const bg = useTransform(scrollYProgress, [0.2, 0.6, 1], ["#eaf3fc", "#338ced", "#0b1622"]);
  const color = useTransform(scrollYProgress, [0.2, 0.45], ["#0b1622", "#ffffff"]);
  const glowO = useTransform(scrollYProgress, [0.3, 0.7, 1], [0, 1, 0.3]);
  const all = [...letGo.words, letGo.accent];
  return (
    <div ref={ref} data-tone="dark" className="relative -mt-10 h-[170svh] m:h-[220svh]">
      <motion.div style={{ backgroundColor: bg }} className="sticky top-0 grid h-svh place-items-center overflow-hidden">
        <motion.div aria-hidden style={{ opacity: glowO }} className="absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_100%,rgb(127_211_255/0.55),transparent_70%)]" />
        <motion.p style={{ color }} className="relative px-edge text-center text-[clamp(3.2rem,9vw,8rem)] leading-none font-normal tracking-[-0.05em]" aria-label={all.join(" ")}>
          {all.map((w, i) => (
            <span key={i} aria-hidden>
              <Word progress={scrollYProgress} range={[0.3 + i * 0.12, 0.42 + i * 0.12]} accent={i === all.length - 1}>{w}</Word>
              {i < all.length - 1 ? " " : ""}
            </span>
          ))}
        </motion.p>
      </motion.div>
    </div>
  );
}

import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { chooser } from "../../content/home";
import { Enter } from "../ui/Reveal";

function Option({ text }: { text: string }) {
  const ref = useRef<HTMLLIElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const opacity = useTransform(scrollYProgress, [0.15, 0.5, 0.85], [0.28, 1, 0.28]);
  const scale = useTransform(scrollYProgress, [0.15, 0.5, 0.85], [0.92, 1, 0.92]);
  return (
    <motion.li ref={ref} style={{ opacity, scale }} className="py-1 text-[clamp(2.2rem,5.2vw,4.5rem)] leading-[1.08] tracking-[-0.045em]">
      {text}
    </motion.li>
  );
}

/** "Para que você estuda?" — lista que acende a frase no centro da tela. */
export function Chooser() {
  return (
    <section data-tone="dark" className="relative bg-[linear-gradient(180deg,#0b1622_0%,#0e3f87_45%,#1b6fd4_80%,#338ced_100%)] px-4 py-28 text-center text-white m:py-40">
      <Enter><p className="text-body text-white/70">{chooser.eyebrow}</p></Enter>
      <ul className="mt-6">{chooser.options.map((o) => <Option key={o} text={o} />)}</ul>
      <Enter><p className="text-balance mx-auto mt-10 max-w-md text-small text-white/75">{chooser.caption}</p></Enter>
    </section>
  );
}

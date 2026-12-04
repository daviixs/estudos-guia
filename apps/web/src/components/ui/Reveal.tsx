import { motion, useInView } from "motion/react";
import { useRef, type ElementType, type ReactNode } from "react";
import { cn } from "../../lib/cn";

const ease = [0.22, 1, 0.36, 1] as const;

/** Revela palavra a palavra (keyframe `word` do template). */
export function WordReveal({ text, as: Tag = "span", className, delay = 0, stagger = 0.06, wordClassName }: {
  text: string; as?: ElementType; className?: string; delay?: number; stagger?: number; wordClassName?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -12% 0px" });
  const words = text.split(" ");
  return (
    <Tag ref={ref} className={className} aria-label={text}>
      {words.map((w, i) => (
        <span key={i} aria-hidden className="inline-block overflow-hidden pb-[0.12em] align-bottom -mb-[0.12em]">
          <motion.span
            className={cn("inline-block will-change-transform", wordClassName)}
            initial={{ y: "140%" }}
            animate={inView ? { y: "0%" } : undefined}
            transition={{ duration: 1, ease, delay: delay + i * stagger }}
          >
            {w}
          </motion.span>
          {i < words.length - 1 ? "\u00a0" : null}
        </span>
      ))}
    </Tag>
  );
}

/** Revela letra a letra com leve rotação (keyframe `letter`). */
export function LetterReveal({ text, delay = 0, className }: { text: string; delay?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  let n = 0;
  return (
    <span ref={ref} className={cn("block", className)} aria-label={text}>
      {text.split(" ").map((word, wi, arr) => (
        <span key={wi} aria-hidden className="inline-block overflow-hidden pb-[0.08em] -mb-[0.08em] whitespace-nowrap">
          {word.split("").map((ch) => {
            const i = n++;
            return (
              <motion.span
                key={i}
                className="inline-block origin-bottom-left will-change-transform"
                initial={{ y: "115%", rotate: 10 }}
                animate={inView ? { y: "0%", rotate: 0 } : undefined}
                transition={{ duration: 1.1, ease, delay: delay + i * 0.028 }}
              >
                {ch}
              </motion.span>
            );
          })}
          {wi < arr.length - 1 ? "\u00a0" : null}
        </span>
      ))}
    </span>
  );
}

/** Fade + translate ao entrar na tela (keyframe `enter`). */
export function Enter({ children, className, delay = 0, y = 24, scale = 1, as = "div", glow = false }: {
  children: ReactNode; className?: string; delay?: number; y?: number; scale?: number; as?: "div" | "li" | "article"; glow?: boolean;
}) {
  const M = as === "li" ? motion.li : as === "article" ? motion.article : motion.div;
  return (
    <M
      className={className}
      {...(glow ? { "data-glow": "" } : {})}
      initial={{ opacity: 0.001, y, scale }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 1.1, ease, delay }}
    >
      {children}
    </M>
  );
}

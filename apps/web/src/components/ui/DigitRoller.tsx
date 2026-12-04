import { motion, useInView } from "motion/react";
import { useRef } from "react";

/** Contador "digit roller": cada dígito é uma coluna 0–9 que rola até o valor. */
export function DigitRoller({ value, className }: { value: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  let d = 0;
  return (
    <span ref={ref} className={className} aria-label={value}>
      <span aria-hidden className="inline-flex leading-none">
        {value.split("").map((ch, i) => {
          if (!/\d/.test(ch)) return <span key={i} className="inline-block">{ch}</span>;
          const target = Number(ch);
          const delay = d++ * 0.12;
          return (
            <span key={i} className="relative inline-block h-[1em] overflow-hidden">
              <span className="invisible">0</span>
              <motion.span
                className="absolute inset-x-0 top-0 flex flex-col"
                initial={{ y: "0em" }}
                animate={inView ? { y: `-${(target + 10)}em` } : undefined}
                transition={{ duration: 2, ease: [0.22, 1, 0.36, 1], delay }}
              >
                {Array.from({ length: 20 }, (_, k) => (
                  <span key={k} className="block h-[1em]">{k % 10}</span>
                ))}
              </motion.span>
            </span>
          );
        })}
      </span>
    </span>
  );
}

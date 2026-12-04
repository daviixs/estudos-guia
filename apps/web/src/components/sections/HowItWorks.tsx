import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { useRef, useState } from "react";
import { steps } from "../../content/home";
import { cn } from "../../lib/cn";
import { getLenis } from "../../lib/lenis";
import { Starfield } from "../ui/Decor";
import { WordReveal } from "../ui/Reveal";
import { MacWindow } from "../device/MacWindow";
import { StepScreenView } from "../device/Screens";

const ease = [0.22, 1, 0.36, 1] as const;

/** Timeline sticky de 5 passos (porta de "One night with Dusk"). */
export function HowItWorks() {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (p) => setActive(Math.min(steps.length - 1, Math.max(0, Math.floor(p * steps.length)))));

  const goTo = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const span = el.offsetHeight - window.innerHeight;
    const y = top + span * ((i + 0.5) / steps.length);
    const l = getLenis();
    if (l) l.scrollTo(y); else window.scrollTo({ top: y, behavior: "smooth" });
  };

  const s = steps[active];
  return (
    <section id="como-funciona" data-tone="dark" className="relative overflow-clip bg-night text-white">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[78%] [mask-image:linear-gradient(180deg,transparent,#000_8%,#000_80%,transparent)]">
        <Starfield />
      </div>
      {/* feixes de luz */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-[10%] left-[20%] h-[60%] w-[18rem] rotate-[24deg] bg-[linear-gradient(180deg,rgb(127_211_255/0.22),transparent)] blur-2xl" />
        <div className="absolute -top-[10%] left-[55%] h-[50%] w-[10rem] rotate-[24deg] bg-[linear-gradient(180deg,rgb(51_140_237/0.25),transparent)] blur-2xl" />
      </div>

      <div ref={ref} className="relative" style={{ height: `${(steps.length + 1) * 100}svh` }}>
        <div className="sticky top-0 flex h-svh items-center">
          <div className="mx-auto grid w-full max-w-[90rem] items-center gap-6 px-edge pt-20 pb-6 l:grid-cols-[minmax(0,25rem)_1fr] l:gap-12 l:pt-16">
            <div>
              <WordReveal as="h2" text="Um dia com o ReCall" className="text-[clamp(2.2rem,5.4vw,4.86rem)] leading-[0.95] font-normal tracking-[-0.05em]" />
              <ol className="mt-8 hidden space-y-1 l:block">
                {steps.map((st, i) => (
                  <li key={i}>
                    <button type="button" onClick={() => goTo(i)}
                      className={cn("relative flex items-center gap-3 rounded-full px-3 py-1.5 text-small transition-colors duration-500", i === active ? "text-[#0b1622]" : "text-white/55 hover:text-white")}>
                      {i === active && <motion.span layoutId="step-pill" className="absolute inset-0 rounded-full bg-white" transition={{ type: "spring", stiffness: 400, damping: 36 }} />}
                      <span className="relative w-10 text-left tabular-nums opacity-70">{st.time}</span>
                      <span className="relative font-medium">{st.title}</span>
                    </button>
                  </li>
                ))}
              </ol>
              <div className="relative mt-4 min-h-[7.5rem] l:mt-8">
                <AnimatePresence mode="wait">
                  <motion.div key={active} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.45, ease }}>
                    <div className="text-body font-medium l:hidden">{s.time} · {s.title}</div>
                    <p className="mt-2 max-w-[34ch] text-small text-white/70 m:text-body l:mt-0">{s.text}</p>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            <div className="relative overflow-hidden rounded-[1.75rem] bg-white/[0.04] p-4 ring-1 ring-inset ring-white/12 backdrop-blur-sm m:p-8 l:rounded-[2rem] l:p-10">
              <div className="relative z-10 mb-3 text-caption text-white/60 tabular-nums">0{active + 1} / 0{steps.length}</div>
              <AnimatePresence mode="popLayout">
                <motion.div key={s.big} initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.7, ease }}
                  aria-hidden className="pointer-events-none absolute inset-0 grid place-items-center text-[clamp(7rem,22vw,20rem)] leading-none font-normal tracking-[-0.06em] text-white/[0.07]">
                  {s.big}
                </motion.div>
              </AnimatePresence>
              <div className="relative mx-auto w-full max-w-[46rem] [container-type:inline-size]">
                <AnimatePresence mode="wait">
                  <motion.div key={active} initial={{ opacity: 0, y: 30, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, y: -20, filter: "blur(6px)" }} transition={{ duration: 0.55, ease }}>
                    <MacWindow bare><StepScreenView screen={s.screen} /></MacWindow>
                  </motion.div>
                </AnimatePresence>
              </div>
              <div className="mt-5 flex justify-center gap-1.5 l:hidden">
                {steps.map((_, i) => <button key={i} type="button" aria-label={`Passo ${i + 1}`} onClick={() => goTo(i)} className={cn("h-1.5 rounded-full transition-all duration-500", i === active ? "w-6 bg-white" : "w-1.5 bg-white/35")} />)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

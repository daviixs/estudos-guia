import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { carouselScreens, screensSection } from "../../content/home";
import { screenById, type ScreenId } from "../../config/screens";
import { Button } from "../ui/Button";
import { WordReveal, Enter } from "../ui/Reveal";
import { IconArrow, IconClose, IconExpand } from "../ui/Icons";
import { AppScreen } from "../device/Screens";

/** Carrossel das 7 telas do app (porta de "Fall asleep somewhere else"). */
export function Screens() {
  const track = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<ScreenId | null>(null);
  const scrollBy = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>("[data-card]");
    el.scrollBy({ left: dir * ((card?.offsetWidth ?? 320) + 16), behavior: "smooth" });
  };
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open]);

  return (
    <section id="telas" data-tone="light" className="scroll-mt-10 overflow-hidden pt-20 pb-24 m:pt-32 m:pb-36">
      <div className="mx-auto flex max-w-[90rem] flex-wrap items-end justify-between gap-6 px-edge">
        <WordReveal as="h2" text={screensSection.title} className="max-w-[14ch] text-h2 font-normal" />
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => scrollBy(-1)} aria-label="Anterior" className="grid size-12 place-items-center rounded-full bg-ink/5 text-ink ring-1 ring-ink/10 transition hover:bg-ink/10 active:scale-95"><IconArrow className="size-5 rotate-180" /></button>
          <button type="button" onClick={() => scrollBy(1)} aria-label="Próxima" className="grid size-12 place-items-center rounded-full bg-ink/5 text-ink ring-1 ring-ink/10 transition hover:bg-ink/10 active:scale-95"><IconArrow className="size-5" /></button>
          <Button href="github" variant="dark">{screensSection.cta}</Button>
        </div>
      </div>

      <div ref={track} data-lenis-prevent-horizontal className="no-scrollbar mt-12 flex snap-x snap-mandatory scroll-px-[var(--spacing-edge)] gap-4 overflow-x-auto px-edge pb-4 m:mt-16">
        {carouselScreens.map((id, i) => {
          const s = screenById(id);
          return (
            <Enter key={id} delay={Math.min(i, 4) * 0.07} className="w-[84vw] shrink-0 snap-start m:w-[30rem] l:w-[34rem]">
              <article data-card>
                <button type="button" onClick={() => setOpen(id)} data-glow aria-label={`Ampliar tela ${s.title}`}
                  className="group relative block w-full overflow-hidden rounded-[1.5rem] text-left shadow-[0_24px_60px_-28px_rgb(11_22_34/0.55)] [container-type:inline-size]">
                  <div className="transition-transform duration-700 ease-out group-hover:scale-[1.03]"><AppScreen id={id} /></div>
                  <span className="absolute right-4 bottom-4 z-30 grid size-11 place-items-center rounded-full bg-white text-[#0b1622] shadow-lg transition-transform duration-300 group-hover:scale-110"><IconExpand className="size-4" /></span>
                </button>
                <h3 className="mt-4 text-[1.15rem] font-medium tracking-[-0.02em]">{s.title}</h3>
                <p className="text-small text-mute">{s.meta}</p>
              </article>
            </Enter>
          );
        })}
      </div>

      {createPortal(<AnimatePresence>
        {open && (
          <motion.div role="dialog" aria-modal="true" aria-label={screenById(open).title}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] grid place-items-center bg-[#0b1622]/80 p-4 backdrop-blur-xl" onClick={() => setOpen(null)} data-lenis-prevent>
            <motion.div initial={{ scale: 0.94, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.96, opacity: 0 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="w-[min(72rem,100%)] overflow-hidden rounded-[1.5rem] [container-type:inline-size]" onClick={(e) => e.stopPropagation()}>
              <AppScreen id={open} />
            </motion.div>
            <button type="button" onClick={() => setOpen(null)} aria-label="Fechar" className="absolute top-5 right-5 grid size-12 place-items-center rounded-full bg-white/15 text-white ring-1 ring-white/30"><IconClose className="size-5" /></button>
          </motion.div>
        )}
      </AnimatePresence>, document.body)}
    </section>
  );
}

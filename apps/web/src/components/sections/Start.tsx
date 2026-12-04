import { start } from "../../content/home";
import { cn } from "../../lib/cn";
import { Button } from "../ui/Button";
import { Horizon, Starfield } from "../ui/Decor";
import { Enter, WordReveal } from "../ui/Reveal";
import { IconCheck } from "../ui/Icons";

/** "Comece do seu jeito" — 3 cards (porta de "Pick your nights", sem preços). */
export function Start() {
  return (
    <section id="comecar" data-tone="light" className="scroll-mt-10 pb-12 m:pb-18">
      <div className="px-edge text-center">
        <WordReveal as="h2" text={start.title} className="text-h2 font-normal" />
        <Enter><p className="mt-4 text-body text-mute">{start.lead}</p></Enter>
      </div>
      <div className="mx-auto mt-12 grid max-w-[90rem] gap-3 px-4 m:px-8 l:grid-cols-3">
        {start.cards.map((c, i) => {
          const featured = "featured" in c && c.featured;
          return (
            <Enter key={c.name} delay={i * 0.08} glow className={cn("relative flex flex-col overflow-hidden rounded-[1.75rem] p-6 m:p-8", featured ? "bg-[#0b1622] text-white" : "bg-card ring-1 ring-ink/[0.06]")}>
              {featured && (<><Starfield /><Horizon className="-bottom-[118%] left-1/2 w-[220%] -translate-x-1/2" /></>)}
              <div className="relative flex items-center justify-between">
                <h3 className="text-h3 font-medium">{c.name}</h3>
                <span className={cn("rounded-full px-3 py-1 text-caption font-medium", featured ? "bg-white text-[#0b1622]" : "bg-ink/[0.06]")}>{c.badge}</span>
              </div>
              <p className={cn("relative mt-6 text-lead", featured ? "text-white/80" : "text-mute")}>{c.desc}</p>
              <ul className="relative mt-6 flex-1 space-y-2.5">
                {c.items.map((it) => (
                  <li key={it} className="flex items-center gap-2.5 text-small"><IconCheck className={cn("size-4", featured ? "text-[#7fd3ff]" : "text-[#338ced]")} />{it}</li>
                ))}
              </ul>
              <Button href={c.href} variant={featured ? "light" : "dark"} className="relative mt-8 w-full">{c.cta}</Button>
            </Enter>
          );
        })}
      </div>
    </section>
  );
}

import { stats } from "../../content/home";
import { cn } from "../../lib/cn";
import { DigitRoller } from "../ui/DigitRoller";
import { Horizon, Starfield } from "../ui/Decor";
import { Enter } from "../ui/Reveal";
import { IconArrowUpRight } from "../ui/Icons";

function Arrow({ dark }: { dark?: boolean }) {
  return (
    <span className={cn("grid size-9 place-items-center rounded-full transition-transform duration-500 ease-out group-hover:rotate-45", dark ? "bg-white text-[#0b1622]" : "bg-[#0b1622] text-white")}>
      <IconArrowUpRight className="size-4" />
    </span>
  );
}

export function Stats() {
  const [a, b, c] = stats.cards;
  return (
    <div data-tone="light" className="relative bg-[linear-gradient(180deg,#338ced_0%,#6aaef5_30%,#d6e8fb_60%,var(--color-paper)_100%)]">
      <div className="keep-light relative mx-auto grid max-w-[90rem] gap-4 px-4 pt-8 pb-40 text-[#0b1622] m:grid-cols-[1.45fr_1fr] m:px-8 m:pb-56">
        <Enter glow className="group relative min-h-[19rem] overflow-hidden rounded-[1.75rem] bg-white p-6 m:p-8" >
                    <div className="flex items-start justify-between"><span className="text-small text-[#5f7186]">{a.label}</span><Arrow /></div>
          <DigitRoller value={a.value} className="mt-6 block text-[clamp(4.5rem,10vw,8.5rem)] leading-none font-normal tracking-[-0.06em]" />
          <p className="mt-4 max-w-[34ch] text-body text-[#5f7186]">{a.text}</p>
        </Enter>

        <Enter glow delay={0.1} className="group relative min-h-[24rem] overflow-hidden rounded-[1.75rem] bg-[#0b1622] p-6 text-white m:row-span-2 m:p-8">
          <Starfield />
          <Horizon className="-bottom-[95%] left-1/2 w-[200%] -translate-x-1/2" />
          <div className="relative flex items-start justify-between"><span className="text-small text-white/70">{c.label}</span><Arrow dark /></div>
          <div className="relative mt-[clamp(3rem,14vw,12rem)]">
            <DigitRoller value={c.value} className="block text-[clamp(5rem,12vw,10rem)] leading-none font-normal tracking-[-0.06em]" />
            <p className="mt-3 max-w-[30ch] text-body text-white/75">{c.text}</p>
          </div>
        </Enter>

        <Enter glow delay={0.2} className="group relative min-h-[19rem] overflow-hidden rounded-[1.75rem] bg-[linear-gradient(180deg,#d6e8fb_0%,#6aaef5_45%,#1b6fd4_100%)] p-6 m:p-8">
          <div className="flex items-start justify-between"><span className="text-small text-[#0b1622]/70">{b.label}</span><Arrow /></div>
          <div className="mt-6 flex flex-wrap items-end gap-6">
            <div className="rounded-2xl bg-white p-5 shadow-[0_20px_40px_-20px_rgb(11_22_34/0.5)]">
              <div className="flex items-end gap-6">
                <DigitRoller value={b.value} className="block text-[clamp(3rem,6vw,4.5rem)] leading-none font-normal tracking-[-0.05em]" />
                {/* mini gráfico de degraus 1→5 */}
                <div className="flex h-12 items-end gap-1" aria-hidden>
                  {[1, 2, 3, 4, 5].map((n) => <i key={n} className="block w-2.5 rounded-sm bg-[#338ced]" style={{ height: `${n * 20}%`, opacity: 0.35 + n * 0.13 }} />)}
                </div>
              </div>
              <p className="mt-3 max-w-[28ch] text-small text-[#5f7186]">{b.text}</p>
            </div>
          </div>
        </Enter>
      </div>
    </div>
  );
}

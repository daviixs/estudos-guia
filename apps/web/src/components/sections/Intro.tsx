import type { ReactNode } from "react";
import { intro } from "../../content/home";
import { cn } from "../../lib/cn";
import { Button } from "../ui/Button";
import { Horizon, Starfield } from "../ui/Decor";
import { Enter } from "../ui/Reveal";
import { IconApple, IconCheck, IconFolder, IconNote, IconPen } from "../ui/Icons";

const chipIcon = { apple: IconApple, note: IconNote, pen: IconPen } as const;

function Chip({ label, icon }: { label: string; icon: keyof typeof chipIcon }) {
  const I = chipIcon[icon];
  return (
    <span className="mx-[0.12em] inline-flex translate-y-[-0.06em] items-center gap-[0.3em] rounded-[0.4em] bg-card py-[0.04em] pr-[0.35em] pl-[0.08em] align-middle shadow-[0_1px_0_rgb(11_22_34/0.06),0_6px_18px_-6px_rgb(11_22_34/0.18)] ring-1 ring-[#0b1622]/[0.06]">
      <span className="grid size-[1.05em] place-items-center rounded-[0.28em] bg-[linear-gradient(160deg,#6aaef5,#1b6fd4)] text-white">
        <I className="size-[0.62em]" />
      </span>
      {label}
    </span>
  );
}

function Card({ title, children, className }: { title: string; children: ReactNode; className?: string }) {
  return (
    <div data-glow className={cn("relative aspect-[4/5] w-[78vw] shrink-0 snap-start overflow-hidden rounded-[1.75rem] text-white m:w-auto", className)}>
      {children}
      <h3 className="absolute top-5 left-6 z-10 text-[1.35rem] font-medium tracking-[-0.03em]">{title}</h3>
    </div>
  );
}

function VaultVisual() {
  return (
    <>
      <div className="absolute inset-0 bg-[linear-gradient(170deg,#0e3f87,#0b1622_70%)]" />
      <Starfield />
      <div className="absolute inset-x-6 bottom-6 space-y-2 font-app">
        {["18-10-26", "19-10-26", "20-10-26"].map((d, i) => (
          <div key={d} className={cn("flex items-center gap-2 rounded-xl px-3 py-2.5 text-small font-semibold ring-1", i === 2 ? "bg-white text-[#0b1622] ring-white" : "bg-white/10 text-white/80 ring-white/15 backdrop-blur")}>
            <IconFolder className="size-4" /> ESTUDOS/{d}
            {i === 2 && <span className="ml-auto text-caption text-[#338ced]">3 .md</span>}
          </div>
        ))}
      </div>
    </>
  );
}

function PackVisual() {
  return (
    <>
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#0e3f87_0%,#1b6fd4_45%,#6aaef5_72%,#0b1622_73%,#0b1622)]" />
      <div className="absolute inset-x-0 top-[72%] h-px bg-white/40" />
      <Starfield className="h-[70%]" />
      <img src="/brand/recall-logo.png" alt="" className="absolute top-[24%] left-1/2 size-24 -translate-x-1/2 animate-breathe rounded-full object-cover shadow-[0_0_60px_rgb(127_211_255/0.8)] [clip-path:circle(38%)]" />
      <div className="absolute inset-x-6 bottom-6 rounded-2xl bg-white p-4 text-[#0b1622] shadow-xl keep-light">
        <div className="text-small font-semibold">Pacote de hoje</div>
        <div className="text-caption text-[#5f7186]">3 abertas · 2 fechadas · nível 2</div>
        <div className="mt-3 h-1 overflow-hidden rounded-full bg-[#0b1622]/10"><div className="h-full w-2/5 rounded-full bg-[#338ced]" /></div>
      </div>
    </>
  );
}

function WriteVisual() {
  return (
    <>
      <div className="absolute inset-0 bg-[linear-gradient(200deg,#1b6fd4,#0b1622_75%)]" />
      <div className="absolute inset-0 opacity-25 [background:repeating-linear-gradient(0deg,transparent_0_31px,rgb(255_255_255/0.35)_31px_32px)]" />
      <div className="absolute inset-x-6 top-20 rounded-2xl bg-white/10 p-4 font-app ring-1 ring-white/20 backdrop-blur-md">
        <div className="text-caption font-bold tracking-wider text-[#9fcaf8] uppercase">Aberta</div>
        <div className="mt-1 text-small font-semibold">Por que o SRS remarca um cartão errado?</div>
      </div>
      <div className="absolute inset-x-6 bottom-6 rounded-2xl bg-white p-4 font-app text-small text-[#0b1622] shadow-xl">
        Porque volta para reaprendizagem e o intervalo encurta<span className="ml-0.5 inline-block h-4 w-px translate-y-0.5 animate-[caret_1s_steps(1)_infinite] bg-[#0b1622]" />
        <div className="mt-3 flex items-center gap-2 text-caption">
          <span className="rounded-full bg-[#6fe3c6] px-2 py-0.5 font-bold">good</span>
          <span className="text-[#5f7186]">próxima: amanhã</span>
        </div>
      </div>
    </>
  );
}

function FocusVisual() {
  return (
    <>
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#07101a,#0e2a4f)]" />
      <Starfield />
      <Horizon className="-bottom-[85%] left-1/2 w-[190%] -translate-x-1/2" />
      <div className="absolute inset-x-6 top-[30%] space-y-2.5">
        <div className="w-fit -rotate-2 rounded-xl bg-white px-3 py-2 text-small font-medium text-[#0b1622] shadow-lg">Pomodoro #3 · Edital 2022</div>
        <div className="ml-auto w-fit rotate-1 rounded-xl bg-white px-3 py-2 text-small font-medium text-[#0b1622] shadow-lg">Classes de palavras → Feito</div>
        <div className="rounded-2xl bg-white/12 p-3 ring-1 ring-white/20 backdrop-blur-md">
          <div className="text-caption text-white/70">Meta: revisar cards</div>
          <div className="flex items-center gap-2 text-small font-semibold">Streak de 12 dias <IconCheck className="size-4 text-[#6fe3c6]" /></div>
        </div>
      </div>
    </>
  );
}

const visuals = { vault: VaultVisual, pack: PackVisual, write: WriteVisual, focus: FocusVisual } as const;

export function Intro() {
  return (
    <div className="relative z-10 -mt-10">
      <section data-tone="light" className="relative overflow-hidden rounded-[2rem] bg-paper pt-20 pb-24 text-ink m:rounded-[2.75rem] m:pt-28 m:pb-32">
        <div className="mx-auto grid max-w-[90rem] gap-10 px-edge l:grid-cols-[1fr_auto] l:items-end">
          <Enter>
            <h2 className="max-w-[22ch] text-[clamp(1.75rem,3.3vw,3rem)] leading-[1.42] font-medium tracking-[-0.035em]">
              {intro.sentence.map((s, i) =>
                typeof s === "string" ? <span key={i}>{s} </span> : <span key={i}><Chip label={s.chip} icon={s.icon} /> </span>,
              )}
            </h2>
          </Enter>
          <Enter delay={0.15}>
            <Button href="#como-funciona" variant="dark">{intro.cta}</Button>
          </Enter>
        </div>

        <div className="no-scrollbar mt-14 flex snap-x snap-mandatory gap-3 overflow-x-auto px-edge pb-2 m:mt-20 m:grid m:grid-cols-2 m:gap-4 m:overflow-visible l:grid-cols-4" data-lenis-prevent-horizontal>
          {intro.features.map((f, i) => {
            const V = visuals[f.id as keyof typeof visuals];
            return (
              <Enter key={f.id} delay={i * 0.08} className="shrink-0 m:shrink">
                <Card title={f.title}><V /></Card>
                <p className="mt-4 max-w-[30ch] px-1 text-small text-mute">{f.text}</p>
              </Enter>
            );
          })}
        </div>
      </section>
    </div>
  );
}

import { motion, useScroll, useTransform } from "motion/react";
import { useRef, type ReactNode } from "react";
import type { MotionValue } from "motion/react";
import { hero } from "../../content/home";
import { DOWNLOAD_URL } from "../../config/site";
import { INTRO_DELAY } from "../../lib/intro";
import { cn } from "../../lib/cn";
import { Button } from "../ui/Button";
import { Clouds, Grain } from "../ui/Decor";
import { LetterReveal } from "../ui/Reveal";
import { IconApple, IconCheck, IconGithub } from "../ui/Icons";
import { MacWindow } from "../device/MacWindow";
import { AppScreen } from "../device/Screens";

const ease = [0.22, 1, 0.36, 1] as const;

function Floating({ children, className, delay, blur = false, y }: { children: ReactNode; className: string; delay: number; blur?: boolean; y: MotionValue<number> }) {
  return (
    <motion.div style={{ y }} className={cn("absolute z-20", className)}>
      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.92 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 1.2, ease, delay: INTRO_DELAY + delay }}
        className={cn("animate-drift rounded-2xl px-4 py-3 shadow-[0_20px_50px_-12px_rgb(8_30_70/0.45)] m:px-5 m:py-4", blur ? "bg-white/45 text-[#0b1622]/70 blur-[2px] backdrop-blur-md" : "bg-white text-[#0b1622]")}
        style={{ animationDelay: `${-delay * 3}s` }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const winScale = useTransform(scrollYProgress, [0, 0.6], [0.94, 1.04]);
  const winY = useTransform(scrollYProgress, [0, 1], [0, -60]);
  const titleY = useTransform(scrollYProgress, [0, 1], [0, 180]);
  const titleO = useTransform(scrollYProgress, [0, 0.45], [1, 0]);
  const p1 = useTransform(scrollYProgress, [0, 1], [0, -220]);
  const p2 = useTransform(scrollYProgress, [0, 1], [0, -140]);
  const p3 = useTransform(scrollYProgress, [0, 1], [0, -300]);
  const p4 = useTransform(scrollYProgress, [0, 1], [0, -90]);

  return (
    <section id="inicio" ref={ref} data-tone="dark" className="relative isolate min-h-svh overflow-hidden bg-[#2a7fe6] pb-[11rem] text-white m:pb-[12rem]">
      <div aria-hidden className="absolute inset-0 -z-20 bg-[linear-gradient(180deg,#1d6fe0_0%,#338ced_45%,#6aaef5_75%,#bfe3f7_100%)]" />
      <div aria-hidden className="absolute inset-0 -z-20 bg-[radial-gradient(55%_45%_at_50%_72%,rgb(127_211_255/0.9),transparent)]" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(50%_40%_at_50%_75%,rgb(27_111_212/0.45),transparent)]" />
      <Clouds />
      <Grain />

      <motion.div style={{ y: titleY, opacity: titleO }} className="relative z-10 px-edge pt-32 text-center m:pt-36 l:pt-36">
        <h1 className="text-h1 font-normal">
          <LetterReveal text={hero.lines[0]} delay={INTRO_DELAY + 0.1} />
          <LetterReveal text={hero.lines[1]} delay={INTRO_DELAY + 0.35} />
        </h1>
        <motion.p
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease, delay: INTRO_DELAY + 0.9 }}
          className="text-balance mx-auto mt-6 max-w-xl text-lead text-white/85"
        >
          {hero.lead}
        </motion.p>
      </motion.div>

      <div className="relative mx-auto mt-10 w-[min(62rem,92vw)] origin-top m:mt-12">
        {/* anel de "planeta" atrás da janela */}
        <div aria-hidden className="absolute top-[18%] left-1/2 aspect-square w-[140%] -translate-x-1/2 rounded-full border border-white/35 bg-[radial-gradient(closest-side,rgb(255_255_255/0.12),transparent)]" />

        <motion.div style={{ scale: winScale, y: winY }} className="relative z-10">
          <motion.div initial={{ opacity: 0, y: 80 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.4, ease, delay: INTRO_DELAY + 0.5 }}>
            <MacWindow bare className="[container-type:inline-size]">
              <AppScreen id="home" />
            </MacWindow>
          </motion.div>
        </motion.div>

        <Floating y={p1} delay={0.9} className="top-[34%] -left-[4%] m:-left-[9%]">
          <div className="text-caption text-[#5f7186]">{hero.floating.next.label}</div>
          <div className="mt-0.5 flex items-center gap-3 text-[1.05rem] font-semibold tracking-tight m:text-lg">
            {hero.floating.next.value}
            <span className="grid size-8 place-items-center rounded-full bg-[#0b1622] text-white"><IconCheck className="size-4" /></span>
          </div>
        </Floating>
        <Floating y={p3} delay={0.75} blur className="top-[12%] -left-[2%] hidden m:block m:-left-[6%]">
          <div className="text-caption">{hero.floating.streak.label}</div>
          <div className="text-[2rem] leading-tight font-medium tracking-[-0.04em]">{hero.floating.streak.value}</div>
        </Floating>
        <Floating y={p2} delay={1.05} blur className="top-[6%] -right-[2%] hidden m:block m:-right-[7%]">
          <div className="text-caption">{hero.floating.pack.label}</div>
          <div className="text-[1.6rem] leading-tight font-medium tracking-[-0.04em]">3 + 2</div>
        </Floating>
        <Floating y={p4} delay={1.2} className="top-[58%] -right-[3%] m:-right-[8%]">
          <div className="text-caption text-[#5f7186]">{hero.floating.grade.label}</div>
          <div className="mt-1 flex items-end gap-3">
            <span className="rounded-full bg-[#6fe3c6] px-3 py-1 text-[1.4rem] leading-none font-semibold tracking-tight text-[#0b1622] m:text-[1.8rem]">{hero.floating.grade.value}</span>
            <span className="flex h-7 items-end gap-0.5" aria-hidden>
              {[0, 1, 2, 3].map((i) => <i key={i} className="block w-1.5 animate-eq rounded-full bg-[#338ced]" style={{ animationDelay: `${-i * 0.22}s` }} />)}
            </span>
          </div>
        </Floating>
      </div>

      {/* barra inferior */}
      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease, delay: INTRO_DELAY + 1.4 }}
        className="absolute inset-x-0 bottom-[4.5rem] z-30 flex justify-center px-edge m:bottom-[5.5rem]"
      >
        <div className="flex items-center gap-3 rounded-full bg-[#0b1622]/55 p-1.5 pl-5 ring-1 ring-white/15 backdrop-blur-xl">
          <span className="hidden text-small text-white/90 m:inline">{hero.bar}</span>
          <Button href={DOWNLOAD_URL} variant="light" icon={<IconApple className="size-4" />} className="h-10 px-5 text-small">Baixar para Mac</Button>
          <Button href="github" variant="glass" icon={<IconGithub className="size-4" />} className="h-10 px-5 text-small m:hidden">GitHub</Button>
        </div>
      </motion.div>
    </section>
  );
}

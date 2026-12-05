import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { footer } from "../../content/home";
import { DOWNLOAD_URL, GITHUB_URL } from "../../config/site";
import { isExternal, resolveHref } from "../../lib/links";
import { scrollToHash } from "../../lib/lenis";
import { Button } from "../ui/Button";
import { Grain, Horizon, Starfield } from "../ui/Decor";
import { WordReveal } from "../ui/Reveal";
import { IconApple, IconGithub } from "../ui/Icons";

export function Footer() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const wordY = useTransform(scrollYProgress, [0.3, 1], ["35%", "0%"]);
  const horizonY = useTransform(scrollYProgress, [0.3, 1], ["20%", "0%"]);
  return (
    <footer ref={ref} data-tone="dark" className="relative isolate -mt-10 overflow-hidden bg-night pt-10 text-white">
      <Starfield />
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute top-0 left-[30%] h-[70%] w-[12rem] rotate-[20deg] bg-[linear-gradient(180deg,rgb(127_211_255/0.18),transparent)] blur-2xl" />
      </div>
      <div className="relative mx-auto grid max-w-[90rem] gap-12 px-edge pt-20 m:pt-28 l:grid-cols-[1.3fr_1fr]">
        <div>
          <WordReveal as="h2" text={footer.title} className="max-w-[16ch] text-h2 font-normal" />
          <div className="mt-8 flex flex-wrap gap-2">
            <Button href={DOWNLOAD_URL} variant="light" icon={<IconApple className="size-4" />}>Baixar para Mac</Button>
            <Button href={GITHUB_URL} variant="glass" icon={<IconGithub className="size-4" />}>Ver no GitHub</Button>
          </div>
        </div>
        <nav aria-label="Rodapé" className="grid grid-cols-3 gap-6">
          {footer.columns.map((col) => (
            <div key={col.title}>
              <div className="text-caption text-white/50">{col.title}</div>
              <ul className="mt-3 space-y-2">
                {col.links.map(([label, h]) => {
                  const url = resolveHref(h);
                  return (
                    <li key={label}>
                      <a href={url} {...(isExternal(url) ? { target: "_blank", rel: "noreferrer" } : {})}
                        onClick={(e) => { if (url.length > 1 && scrollToHash(url)) e.preventDefault(); }}
                        className="text-small text-white/85 transition-colors hover:text-white">{label}</a>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      <div className="relative mt-16 h-[clamp(15rem,40vw,38rem)] [container-type:inline-size]">
        <motion.div style={{ y: horizonY }} className="absolute inset-0">
          <Horizon className="top-[62%] left-1/2 w-[150%] -translate-x-1/2" />
        </motion.div>
        <motion.div style={{ y: wordY }} aria-hidden
          className="absolute inset-x-0 top-[4%] text-center text-[25cqw] leading-[0.8] font-normal tracking-[-0.07em] text-transparent select-none bg-[linear-gradient(180deg,#d6e8fb_10%,rgb(106_174_245/0.55)_70%,transparent_92%)] bg-clip-text">
          {footer.word}
        </motion.div>
        <Grain />
      </div>

      <div className="relative z-20 mx-auto flex max-w-[90rem] flex-wrap items-center justify-between gap-3 px-edge pb-6 text-caption text-white/55">
        <span>© {new Date().getFullYear()} ReCall · {footer.goodbye}</span>
        <span className="flex gap-4">
          <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="hover:text-white">GitHub</a>
          <a href={`${GITHUB_URL}/issues`} target="_blank" rel="noreferrer" className="hover:text-white">Issues</a>
        </span>
      </div>
    </footer>
  );
}

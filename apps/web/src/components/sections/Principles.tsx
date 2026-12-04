import { useEffect, useState } from "react";
import { principles } from "../../content/home";
import { GITHUB_REPO, GITHUB_URL } from "../../config/site";
import { cn } from "../../lib/cn";
import { WordReveal } from "../ui/Reveal";
import { IconStar } from "../ui/Icons";

/** Estrelas do repo via API pública do GitHub (sem token; falha silenciosa). */
function useStars() {
  const [n, setN] = useState<number | null>(null);
  useEffect(() => {
    const ctl = new AbortController();
    fetch(`https://api.github.com/repos/${GITHUB_REPO}`, { signal: ctl.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && typeof d.stargazers_count === "number" && setN(d.stargazers_count))
      .catch(() => {});
    return () => ctl.abort();
  }, []);
  return n;
}

function Card({ tag, quote }: { tag: string; quote: string }) {
  return (
    <figure data-glow className="w-[19rem] shrink-0 rounded-[1.5rem] bg-card p-6 shadow-[0_1px_0_rgb(11_22_34/0.04)] ring-1 ring-ink/[0.06] m:w-[22rem]">
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#338ced]/12 px-2.5 py-1 text-caption font-medium text-[#1b6fd4]">
        <span className="size-1.5 rounded-full bg-[#338ced]" />{tag}
      </span>
      <blockquote className="mt-4 text-[1.08rem] leading-snug tracking-[-0.01em]">{quote}</blockquote>
      <figcaption className="mt-6 flex items-center gap-3">
        <img src="/brand/recall-logo.png" alt="" className="size-8 rounded-full object-cover" />
        <span className="text-small"><b className="block font-medium">ReCall</b><span className="text-mute">Princípio do produto</span></span>
      </figcaption>
    </figure>
  );
}

/** Marquee de princípios (no lugar de depoimentos, que não inventamos). */
export function Principles() {
  const raw = useStars();
  // só mostra o número quando já impressiona; senão, convida a dar estrela
  const stars = raw !== null && raw >= 10 ? raw : null;
  return (
    <section data-tone="light" className="pb-24 m:pb-36">
      <div className="mx-auto flex max-w-[90rem] flex-wrap items-end justify-between gap-6 px-edge">
        <WordReveal as="h2" text={principles.title} className="max-w-[13ch] text-h2 font-normal" />
        <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="group flex items-end gap-3">
          <span className="text-[clamp(3rem,5vw,4.5rem)] leading-none tracking-[-0.05em] tabular-nums">{stars ?? "★"}</span>
          <span className="pb-1">
            <span className="flex gap-0.5 text-[#338ced]">{[0, 1, 2, 3, 4].map((i) => <IconStar key={i} className="size-3.5" />)}</span>
            <span className="text-caption text-mute group-hover:text-ink">{stars === null ? "Dê uma estrela no GitHub" : principles.starsLabel}</span>
          </span>
        </a>
      </div>
      <div className="mask-x mt-12 space-y-4 m:mt-16">
        {principles.rows.map((row, r) => (
          <div key={r} className="group/marquee flex overflow-hidden">
            <div className={cn("flex w-max animate-marquee gap-4 pr-4 group-hover/marquee:[animation-play-state:paused]", r === 1 && "[animation-direction:reverse]")} style={{ animationDuration: `${50 + r * 10}s` }}>
              {[...row, ...row, ...row, ...row].map((c, i) => <Card key={i} {...c} />)}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

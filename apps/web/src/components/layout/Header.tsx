import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState, type MouseEvent } from "react";
import { NAV, DOWNLOAD_URL, GITHUB_URL } from "../../config/site";
import { cn } from "../../lib/cn";
import { scrollToHash } from "../../lib/lenis";
import { Button } from "../ui/Button";
import { IconApple, IconClose, IconGithub, IconMenu, IconMoon, IconSun } from "../ui/Icons";
import { LogoMark } from "../ui/Logo";
import { INTRO_DELAY } from "../../lib/intro";

type Tone = "dark" | "light";
const ease = [0.22, 1, 0.36, 1] as const;

/** Lê o tom da seção sob o header ([data-tone]) e a seção ativa (scroll-spy). */
function useScrollState() {
  const [tone, setTone] = useState<Tone>("dark");
  const [active, setActive] = useState<string>("inicio");
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const toned = [...document.querySelectorAll<HTMLElement>("[data-tone]")];
      let t: Tone = "dark";
      for (const el of toned) {
        const r = el.getBoundingClientRect();
        if (r.top <= 48 && r.bottom > 48) t = el.dataset.tone as Tone;
      }
      setTone(t);
      let a = "inicio";
      for (const n of NAV) {
        const el = document.getElementById(n.id);
        if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.4) a = n.id;
      }
      setActive(a);
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); };
  }, []);
  return { tone, active };
}

function ThemeToggle({ glass }: { glass: string }) {
  const [dark, setDark] = useState(() => typeof document !== "undefined" && document.documentElement.dataset.theme === "dark");
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    try { localStorage.setItem("recall-theme", dark ? "dark" : "light"); } catch { /* ignore */ }
  }, [dark]);
  return (
    <button
      type="button"
      onClick={() => setDark((d) => !d)}
      aria-label={dark ? "Usar tema claro" : "Usar tema escuro"}
      className={cn("group/theme grid size-10 shrink-0 place-items-center rounded-full ring-1 ring-inset backdrop-blur-xl transition-[background-color,scale] duration-500 active:scale-90 m:size-12", glass)}
    >
      <span className="relative size-5 transition-transform duration-700 ease-out group-hover/theme:rotate-45">
        {dark ? <IconMoon className="size-5" /> : <IconSun className="size-5" />}
      </span>
    </button>
  );
}

export function Header() {
  const { tone, active } = useScrollState();
  const [open, setOpen] = useState(false);
  const glass = tone === "dark" ? "bg-white/15 ring-white/30 text-white" : "bg-[#0b1622]/45 ring-white/10 text-white";

  const go = (e: MouseEvent, href: string) => {
    if (scrollToHash(href)) e.preventDefault();
    setOpen(false);
  };

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
  }, [open]);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 flex items-center justify-between gap-6 px-edge py-4 text-white">
        <motion.a
          href="#inicio"
          onClick={(e) => go(e, "#inicio")}
          initial={{ opacity: 0, y: -14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease, delay: INTRO_DELAY + 0.3 }}
          className={cn("relative z-50 -ml-3 flex h-12 items-center gap-2 rounded-full px-3 text-[1.35rem] font-medium tracking-[-0.04em] ring-1 ring-inset backdrop-blur-xl transition-colors duration-500", tone === "dark" ? "bg-transparent ring-transparent" : glass)}
          aria-label="ReCall, início"
        >
          <LogoMark className="size-7" />
          ReCall
        </motion.a>

        <motion.nav
          aria-label="Principal"
          initial={{ opacity: 0, y: -14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease, delay: INTRO_DELAY + 0.4 }}
          className={cn("absolute left-1/2 hidden -translate-x-1/2 rounded-full p-1.5 ring-1 ring-inset backdrop-blur-xl transition-colors duration-500 l:flex", glass)}
        >
          {NAV.map((n) => (
            <a key={n.id} href={n.href} onClick={(e) => go(e, n.href)} aria-current={active === n.id ? "true" : undefined}
              className="relative flex items-center gap-2 rounded-full px-4.5 py-2.5 text-body font-medium">
              {active === n.id && (
                <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-[#1b6fd4] shadow-[inset_0_1px_0_rgb(255_255_255/0.25)]" transition={{ type: "spring", stiffness: 380, damping: 34 }} />
              )}
              {active === n.id && <span className="relative size-1.5 rounded-full bg-white" />}
              <span className="relative">{n.label}</span>
            </a>
          ))}
        </motion.nav>

        <motion.div initial={{ opacity: 0, y: -14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease, delay: INTRO_DELAY + 0.5 }} className="relative z-50 flex items-center gap-2">
          <ThemeToggle glass={glass} />
          <span className="hidden m:flex m:items-center m:gap-2">
            <Button href={GITHUB_URL} variant="glass" icon={<IconGithub className="size-4" />}>GitHub</Button>
            <Button href={DOWNLOAD_URL} variant="light" icon={<IconApple className="size-4" />}>Baixar para Mac</Button>
          </span>
          <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={open ? "Fechar menu" : "Abrir menu"}
            className={cn("grid size-10 shrink-0 place-items-center rounded-full ring-1 ring-inset backdrop-blur-xl transition-colors duration-500 m:size-12 l:hidden", glass)}>
            {open ? <IconClose className="size-5" /> : <IconMenu className="size-5" />}
          </button>
        </motion.div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-40 flex flex-col justify-end bg-[#0b1622]/70 p-edge pb-10 backdrop-blur-2xl l:hidden"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}
            data-lenis-prevent
          >
            <ul className="space-y-1">
              {NAV.map((n, i) => (
                <motion.li key={n.id} initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.05 * i, duration: 0.6, ease }}>
                  <a href={n.href} onClick={(e) => go(e, n.href)} className="block py-2 text-[2.6rem] leading-tight font-normal tracking-[-0.04em] text-white">{n.label}</a>
                </motion.li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-2">
              <Button href={GITHUB_URL} variant="glass" icon={<IconGithub className="size-4" />}>GitHub</Button>
              <Button href={DOWNLOAD_URL} variant="light" icon={<IconApple className="size-4" />}>Baixar para Mac</Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

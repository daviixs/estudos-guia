/**
 * Prévias das telas do ReCall desenhadas em HTML/CSS (placeholders).
 * Tudo é dimensionado em `em` sobre uma fonte em `cqw`, então a tela escala
 * com a largura da janela. Para usar um print real, veja src/config/screens.ts.
 */
import type { ReactNode } from "react";
import { cn } from "../../lib/cn";
import { screenById, type ScreenId } from "../../config/screens";
import type { StepScreen } from "../../content/home";

const TABS = ["home", "estudar", "metas", "vault", "ajustes", "foco", "cards"] as const;

function Glass({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("rounded-[1.4em] bg-white/[0.07] ring-1 ring-inset ring-white/15 backdrop-blur-md", className)}>{children}</div>;
}
const Eyebrow = ({ children }: { children: ReactNode }) => <div className="text-[0.62em] font-bold tracking-[0.08em] text-[#6aaef5] uppercase">{children}</div>;

function Shell({ active, children, placeholder = true }: { active: (typeof TABS)[number]; children: ReactNode; placeholder?: boolean }) {
  return (
    <div className="@container relative aspect-[3/2] w-full overflow-hidden font-app text-[#f1f5f3]">
      <div className="absolute inset-0 text-[1.45cqw]">
        {/* fundo Liquid Glass (ondas azuis escurecidas) */}
        <div className="absolute inset-0 bg-[radial-gradient(80%_60%_at_80%_10%,#4f86c6_0%,transparent_60%),radial-gradient(70%_70%_at_10%_90%,#2b5a92_0%,transparent_60%),linear-gradient(160deg,#36618f,#16304d_55%,#0b1622)]" />
        <div className="absolute inset-0 opacity-30 [background:repeating-radial-gradient(circle_at_70%_-20%,transparent_0_2.2em,rgb(255_255_255/0.08)_2.3em_2.5em)]" />
        <div className="relative flex h-full flex-col gap-[0.9em] p-[1em]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-[0.6em]">
              <span className="flex gap-[0.35em]">{["#ff5f57", "#febc2e", "#28c840"].map((c) => <i key={c} className="block size-[0.6em] rounded-full" style={{ background: c }} />)}</span>
              <img src="/brand/recall-logo.png" alt="" className="ml-[0.6em] size-[1.3em] rounded-[0.35em]" />
              <b className="text-[0.85em] font-bold">ReCall</b>
            </div>
            <div className="flex gap-[0.15em] rounded-full bg-white/10 p-[0.25em] ring-1 ring-white/15">
              {TABS.map((t) => (
                <span key={t} className={cn("rounded-full px-[0.7em] py-[0.25em] text-[0.62em] font-semibold", t === active ? "bg-white/25 text-white" : "text-white/70")}>{t}</span>
              ))}
            </div>
          </div>
          <div className="min-h-0 flex-1">{children}</div>
        </div>
        {placeholder && (
          <span className="absolute right-[1em] bottom-[0.8em] rounded-full bg-black/40 px-[0.7em] py-[0.2em] text-[0.55em] font-semibold tracking-wide text-white/80 uppercase ring-1 ring-white/20">prévia · substituir por print</span>
        )}
      </div>
    </div>
  );
}

function VaultScreen() {
  const files = ["classes-de-palavras.md", "concordancia-verbal.md", "swiftui-layout.md"];
  return (
    <Shell active="vault">
      <div className="grid h-full grid-cols-[1fr_2fr] gap-[0.9em]">
        <Glass className="p-[1em]">
          <Eyebrow>ESTUDOS/</Eyebrow>
          <ul className="mt-[0.8em] space-y-[0.45em] text-[0.72em]">
            {["18-10-26", "19-10-26", "20-10-26", "21-10-26"].map((d) => (
              <li key={d} className={cn("flex items-center gap-[0.5em] rounded-[0.6em] px-[0.6em] py-[0.4em]", d === "20-10-26" ? "bg-[#338ced] text-white" : "text-white/75")}>
                <span className="size-[0.8em] rounded-[0.2em] bg-current opacity-60" /> {d}
              </li>
            ))}
          </ul>
        </Glass>
        <Glass className="p-[1em]">
          <Eyebrow>Notas do dia · 20-10-26</Eyebrow>
          <div className="mt-[0.8em] space-y-[0.5em]">
            {files.map((f, i) => (
              <div key={f} className="rounded-[0.8em] bg-white/[0.06] p-[0.7em] ring-1 ring-white/10">
                <div className="text-[0.72em] font-semibold">{f}</div>
                <div className="mt-[0.4em] space-y-[0.3em]">
                  <div className="h-[0.35em] w-[92%] rounded bg-white/20" />
                  <div className="h-[0.35em] rounded bg-white/15" style={{ width: `${70 - i * 12}%` }} />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-[0.8em] inline-flex rounded-full bg-[#338ced] px-[0.9em] py-[0.35em] text-[0.62em] font-bold">GERAR PACOTE 3+2</div>
        </Glass>
      </div>
    </Shell>
  );
}

function PackScreen() {
  const qs = [
    ["ABERTA", "O que diferencia substantivo de adjetivo?"],
    ["ABERTA", "Por que o SRS remarca um cartão errado?"],
    ["ABERTA", "Como o SwiftUI descreve a interface?"],
    ["FECHADA", "Qual pasta diária o app lê no vault?"],
    ["FECHADA", "Qual algoritmo agenda as revisões?"],
  ];
  return (
    <Shell active="cards">
      <Glass className="h-full p-[1.1em]">
        <div className="flex items-center justify-between">
          <Eyebrow>Pacote de hoje · 20-10-26</Eyebrow>
          <span className="rounded-full bg-[#6fe3c6]/20 px-[0.7em] py-[0.2em] text-[0.6em] font-bold text-[#6fe3c6]">nível 2 de 5</span>
        </div>
        <div className="mt-[0.3em] text-[0.72em] text-white/70">3 abertas · 2 fechadas</div>
        <ul className="mt-[0.8em] space-y-[0.45em]">
          {qs.map(([t, q]) => (
            <li key={q} className="flex items-center gap-[0.7em] rounded-[0.8em] bg-white/[0.06] px-[0.8em] py-[0.55em] ring-1 ring-white/10">
              <span className={cn("rounded-full px-[0.6em] py-[0.15em] text-[0.52em] font-bold", t === "ABERTA" ? "bg-[#338ced]/30 text-[#9fcaf8]" : "bg-white/15 text-white/80")}>{t}</span>
              <span className="text-[0.72em] font-semibold">{q}</span>
            </li>
          ))}
        </ul>
      </Glass>
    </Shell>
  );
}

function SessionScreen({ graded = false }: { graded?: boolean }) {
  return (
    <Shell active="cards">
      <Glass className="flex h-full flex-col p-[1.2em]">
        <div className="flex items-center justify-between">
          <Eyebrow>Sessão · 2 de 5</Eyebrow>
          <span className="rounded-full bg-[#338ced]/30 px-[0.6em] py-[0.15em] text-[0.55em] font-bold text-[#9fcaf8]">ABERTA</span>
        </div>
        <div className="mt-[0.7em] text-[1.25em] leading-tight font-bold tracking-tight">Por que o SRS remarca um cartão errado para daqui a 10 minutos?</div>
        <div className="mt-[0.9em] flex-1 rounded-[0.9em] bg-black/25 p-[0.9em] text-[0.78em] leading-relaxed text-white/90 ring-1 ring-white/15">
          Porque errar coloca o cartão em reaprendizagem: o SM-2 volta ao passo curto (10 min) para reforçar antes de espaçar de novo
          {!graded && <span className="ml-[0.1em] inline-block h-[1em] w-[0.08em] translate-y-[0.15em] animate-[caret_1s_steps(1)_infinite] bg-white" />}
        </div>
        {graded ? (
          <div className="mt-[0.8em] rounded-[0.9em] bg-[#6fe3c6]/15 p-[0.8em] ring-1 ring-[#6fe3c6]/40">
            <div className="flex items-center gap-[0.6em]">
              <span className="rounded-full bg-[#6fe3c6] px-[0.8em] py-[0.2em] text-[0.7em] font-extrabold text-[#0b1622]">good</span>
              <span className="text-[0.66em] text-white/75">próxima revisão: amanhã</span>
            </div>
            <div className="mt-[0.4em] text-[0.68em] text-white/85">Correto. Faltou citar que o lapse reduz o fator de facilidade.</div>
          </div>
        ) : (
          <div className="mt-[0.8em] flex justify-end"><span className="rounded-full bg-[#338ced] px-[1em] py-[0.4em] text-[0.65em] font-bold">ENVIAR RESPOSTA</span></div>
        )}
      </Glass>
    </Shell>
  );
}

function FocoScreen() {
  return (
    <Shell active="foco">
      <div className="grid h-full grid-cols-[1.3fr_1fr] gap-[0.9em]">
        <Glass className="flex flex-col items-center justify-center p-[1em]">
          <div className="flex gap-[0.3em] text-[0.62em] font-semibold"><span className="rounded-full bg-white/25 px-[0.8em] py-[0.2em]">Foco</span><span className="px-[0.8em] py-[0.2em] text-white/60">Pausa</span></div>
          <div className="mt-[0.6em] flex gap-[0.3em]">
            {"24:59".split("").map((c, i) => (
              <span key={i} className={cn("grid place-items-center font-mono text-[3.4em] leading-none font-bold text-[#6aaef5] [text-shadow:0_0_0.3em_rgb(51_140_237/0.7)]", c !== ":" && "rounded-[0.12em] bg-black/30 px-[0.12em] ring-1 ring-white/10")}>{c}</span>
            ))}
          </div>
          <div className="mt-[0.9em] rounded-full bg-[#338ced] px-[2em] py-[0.5em] text-[0.75em] font-extrabold">INICIAR</div>
          <div className="mt-[0.5em] text-[0.6em] text-white/60">#3 · Classes de palavras</div>
        </Glass>
        <Glass className="p-[0.9em]">
          {[["A estudar", ["Classes de palavras", "Edital 2022"]], ["Estudando", ["SwiftUI layout"]], ["Feito", ["Revisão D+1"]]].map(([lane, items]) => (
            <div key={lane as string} className="mb-[0.7em]">
              <Eyebrow>{lane as string}</Eyebrow>
              {(items as string[]).map((it) => <div key={it} className="mt-[0.35em] rounded-[0.6em] bg-white/[0.07] px-[0.6em] py-[0.4em] text-[0.66em] font-semibold ring-1 ring-white/10">{it}</div>)}
            </div>
          ))}
        </Glass>
      </div>
    </Shell>
  );
}

function MetasScreen() {
  const goals = [["Ler 1 capítulo", 12, 5], ["Revisar cards", 8, 7], ["Pomodoro x4", 3, 4]] as const;
  return (
    <Shell active="metas">
      <div className="grid h-full grid-rows-[auto_1fr] gap-[0.9em]">
        <Glass className="flex items-center justify-between p-[1em]">
          <div><Eyebrow>Maior streak</Eyebrow><div className="text-[2.2em] font-extrabold">12 dias</div></div>
          <div className="text-right text-[0.72em] text-white/75">2 de 3 metas<br />cumpridas hoje</div>
        </Glass>
        <div className="grid grid-cols-3 gap-[0.7em]">
          {goals.map(([t, s, w]) => (
            <Glass key={t} className="p-[0.9em]">
              <div className="text-[0.78em] font-bold">{t}</div>
              <div className="mt-[0.2em] text-[0.6em] text-white/60">{w}x por semana</div>
              <div className="mt-[0.7em] flex gap-[0.25em]">{Array.from({ length: 7 }, (_, i) => <i key={i} className={cn("h-[1.2em] flex-1 rounded-[0.25em]", i < w ? "bg-[#338ced]" : "bg-white/12")} />)}</div>
              <div className="mt-[0.7em] text-[1.4em] font-extrabold">{s}<span className="text-[0.5em] font-semibold text-white/60"> dias</span></div>
              <div className="mt-[0.5em] rounded-full bg-white/15 py-[0.3em] text-center text-[0.58em] font-bold">MARCAR HOJE</div>
            </Glass>
          ))}
        </div>
      </div>
    </Shell>
  );
}

function EstudarScreen() {
  return (
    <Shell active="estudar">
      <div className="grid h-full grid-cols-2 gap-[0.9em]">
        <Glass className="p-[1em]">
          <Eyebrow>Novo item</Eyebrow>
          {["Título", "Detalhe"].map((l) => (
            <div key={l} className="mt-[0.7em]"><div className="text-[0.6em] text-white/60">{l}</div><div className="mt-[0.25em] h-[1.8em] rounded-[0.5em] bg-black/25 ring-1 ring-white/15" /></div>
          ))}
          <div className="mt-[0.7em] text-[0.6em] text-white/60">Coluna inicial</div>
          <div className="mt-[0.25em] inline-flex rounded-full bg-white/15 px-[0.8em] py-[0.25em] text-[0.62em] font-semibold">A estudar ▾</div>
          <div className="mt-[0.9em] rounded-full bg-[#338ced] py-[0.45em] text-center text-[0.65em] font-bold">ADICIONAR</div>
        </Glass>
        <Glass className="p-[1em]">
          <Eyebrow>Itens</Eyebrow>
          {["Classes de palavras", "Edital 2022", "SwiftUI layout", "Teste API"].map((t) => (
            <div key={t} className="mt-[0.5em] flex items-center justify-between rounded-[0.6em] bg-white/[0.07] px-[0.7em] py-[0.45em] ring-1 ring-white/10">
              <span className="text-[0.68em] font-semibold">{t}</span><span className="text-[0.55em] text-[#6aaef5]">editar</span>
            </div>
          ))}
        </Glass>
      </div>
    </Shell>
  );
}

function AjustesScreen() {
  return (
    <Shell active="ajustes">
      <Glass className="h-full p-[1.1em]">
        <Eyebrow>Vault</Eyebrow>
        <div className="mt-[0.4em] rounded-[0.6em] bg-black/25 px-[0.8em] py-[0.5em] font-mono text-[0.66em] text-white/80 ring-1 ring-white/15">~/Documents/ESTUDOS</div>
        <div className="mt-[1em]"><Eyebrow>Provider de IA</Eyebrow></div>
        <div className="mt-[0.5em] grid grid-cols-4 gap-[0.4em]">
          {["OpenRouter", "OpenAI", "Anthropic", "Gemini", "Groq", "DeepSeek", "Mistral", "Mock"].map((p) => (
            <span key={p} className={cn("rounded-[0.6em] px-[0.5em] py-[0.45em] text-center text-[0.6em] font-semibold ring-1", p === "OpenRouter" ? "bg-[#338ced] ring-[#338ced]" : "bg-white/[0.06] text-white/80 ring-white/12")}>{p}</span>
          ))}
        </div>
        <div className="mt-[1em]"><Eyebrow>Chave de API</Eyebrow></div>
        <div className="mt-[0.4em] flex items-center justify-between rounded-[0.6em] bg-black/25 px-[0.8em] py-[0.5em] ring-1 ring-white/15">
          <span className="font-mono text-[0.66em] text-white/70">sk-or-••••••••••••</span>
          <span className="text-[0.55em] font-bold text-[#6fe3c6]">salva no Keychain</span>
        </div>
      </Glass>
    </Shell>
  );
}

function ImageScreen({ src, alt }: { src: string; alt: string }) {
  return <img src={src} alt={alt} loading="lazy" decoding="async" className="block aspect-[3/2] w-full object-cover object-top" />;
}

/** Renderiza uma tela do carrossel: print real se configurado, senão a prévia HTML. */
export function AppScreen({ id }: { id: ScreenId }) {
  const cfg = screenById(id);
  if (cfg.image) return <ImageScreen src={cfg.image} alt={`Tela ${cfg.title} do ReCall`} />;
  switch (id) {
    case "cards": return <SessionScreen graded />;
    case "foco": return <FocoScreen />;
    case "vault": return <VaultScreen />;
    case "metas": return <MetasScreen />;
    case "estudar": return <EstudarScreen />;
    case "ajustes": return <AjustesScreen />;
    default: return <PackScreen />;
  }
}

/** Telas usadas na timeline "Como funciona". */
export function StepScreenView({ screen }: { screen: StepScreen }) {
  switch (screen) {
    case "vault": return <VaultScreen />;
    case "pack": return <PackScreen />;
    case "session": return <SessionScreen />;
    case "feedback": return <SessionScreen graded />;
    case "home": return <AppScreen id="home" />;
  }
}

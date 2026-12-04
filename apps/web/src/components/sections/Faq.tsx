import { faq } from "../../content/home";
import { Enter, WordReveal } from "../ui/Reveal";
import { IconPlus } from "../ui/Icons";

export function Faq() {
  return (
    <section id="faq" data-tone="light" className="scroll-mt-10 pt-12 pb-24 m:pt-18 m:pb-36">
      <div className="mx-auto grid max-w-[90rem] gap-10 px-edge l:grid-cols-2">
        <WordReveal as="h2" text={faq.title} className="max-w-[12ch] text-h2 font-normal" />
        <div className="space-y-2">
          {faq.items.map((f, i) => (
            <Enter key={f.q} delay={i * 0.05} y={12}>
              <details className="faq group rounded-[1.25rem] bg-card ring-1 ring-ink/[0.06]" name="faq">
                <summary className="flex cursor-pointer items-center justify-between gap-4 p-5 text-body font-medium m:p-6">
                  {f.q}
                  <span className="faq-icon grid size-7 shrink-0 place-items-center rounded-full bg-ink text-paper"><IconPlus className="size-4" /></span>
                </summary>
                <p className="px-5 pb-6 text-body text-mute m:px-6">{f.a}</p>
              </details>
            </Enter>
          ))}
        </div>
      </div>
    </section>
  );
}

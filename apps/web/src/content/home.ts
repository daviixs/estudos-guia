/**
 * Toda a copy da home em pt-BR. Edite aqui, não nos componentes.
 * Fatos vêm do README / AGENTS.md do repositório.
 */
import type { ScreenId } from "../config/screens";

export const hero = {
  lines: ["Escreva hoje.", "Lembre amanhã."],
  lead: "ReCall transforma suas notas do Obsidian em perguntas, corrige o que você escreve com IA e agenda a próxima revisão.",
  bar: "Suas notas já sabem o que cobrar de você.",
  floating: {
    next: { label: "Próxima revisão", value: "em 10 min" },
    pack: { label: "Pacote de hoje", value: "3 abertas + 2 fechadas" },
    streak: { label: "Streak (exemplo)", value: "12 dias" },
    grade: { label: "Correção da IA", value: "good" },
  },
};

export const intro = {
  // segmentos: string = texto; objeto = chip com ícone
  sentence: [
    "ReCall é um",
    { chip: "app de macOS", icon: "apple" },
    "que transforma suas",
    { chip: "notas do dia", icon: "note" },
    "em",
    { chip: "cartões escritos", icon: "pen" },
    "com repetição espaçada.",
  ] as const,
  cta: "Como funciona",
  features: [
    { id: "vault", title: "Vault local", text: "Aponte para a pasta ESTUDOS/. Uma pasta por dia, DD-MM-YY." },
    { id: "pack", title: "Perguntas das suas notas", text: "3 abertas + 2 de múltipla escolha, ancoradas no que você escreveu." },
    { id: "write", title: "Resposta escrita", text: "Sem virar o card. Você escreve; a IA dá o grau." },
    { id: "focus", title: "Foco e constância", text: "Pomodoro ligado ao kanban, calendário e streaks." },
  ],
};

export const letGo = { words: ["Não", "releia."], accent: "Lembre." };

export type StepScreen = "vault" | "pack" | "session" | "feedback" | "home";
export const steps: { time: string; title: string; text: string; big: string; screen: StepScreen }[] = [
  { time: "Dia 0", title: "Anote como sempre", big: "D0", screen: "vault",
    text: "Escreva no Obsidian, em uma pasta por dia. O ReCall lê todos os .md do dia como contexto." },
  { time: "Dia 0", title: "A IA monta o pacote", big: "3+2", screen: "pack",
    text: "3 perguntas abertas e 2 de múltipla escolha, só com o que está nas suas notas. A dificuldade sobe de 1 a 5." },
  { time: "Dia 0", title: "Você escreve a resposta", big: "Aa", screen: "session",
    text: "Nada de revelar o verso. Digitar a resposta é o que fixa." },
  { time: "Dia 0", title: "A IA corrige e dá o grau", big: "good", screen: "feedback",
    text: "again, hard, good ou easy, com um feedback curto. Sem autoavaliação." },
  { time: "D+1", title: "O SM-2 agenda a volta", big: "D+1", screen: "home",
    text: "Intervalos do Anki SM-2: 1 min, 10 min, depois dias. O Plano de hoje junta revisões e kanban." },
];

export const chooser = {
  eyebrow: "Para que você estuda?",
  options: ["Passar no concurso", "Aprender SwiftUI", "Fixar o que anotei hoje", "Não esquecer em 30 dias", "Dominar inglês"],
  caption: "Seja qual for o assunto: se está nas suas notas, o ReCall transforma em prática ativa.",
};

export const stats = {
  eyebrow: "Números do ReCall",
  cards: [
    { kind: "light", label: "Em cada pacote", value: "3+2", unit: "", text: "perguntas: 3 abertas e 2 de múltipla escolha, sempre." },
    { kind: "blue", label: "Dificuldade progressiva", value: "1→5", unit: "", text: "níveis: cada pacote novo da mesma pasta pede mais." },
    { kind: "night", label: "Providers de IA", value: "7", unit: "", text: "OpenRouter, OpenAI, Anthropic, Gemini, Groq, DeepSeek e Mistral. Ou Mock, sem chave." },
  ] as const,
};

export const screensSection = {
  title: "Tudo para estudar, numa janela",
  cta: "Ver no GitHub",
};

export const principles = {
  title: "Feito para lembrar de verdade",
  starsLabel: "estrelas no GitHub",
  rows: [
    [
      { tag: "Recall ativo", quote: "Anotações do dia viram perguntas. A sessão exige resposta digitada." },
      { tag: "LLM no fluxo", quote: "A IA gera e corrige. Quem agenda é o SRS." },
      { tag: "Vault local", quote: "Caminho configurável, sem sync obrigatório. Suas notas, sua pasta." },
      { tag: "Anki SM-2", quote: "Intervalos clássicos (1 min, 10 min, dias) sem depender do Anki." },
    ],
    [
      { tag: "Seu provider", quote: "OpenRouter por padrão. Troque quando quiser; chaves no Keychain." },
      { tag: "Dificuldade 1–5", quote: "Recall, porquê, mecanismos, aplicar, síntese. Sempre das suas notas." },
      { tag: "Foco + kanban", quote: "O Pomodoro puxa as tarefas do kanban. Terminou, vai para Feito." },
      { tag: "Open source", quote: "Código aberto no GitHub. Issues e PRs são bem-vindos." },
    ],
  ],
};

export const start = {
  title: "Comece do seu jeito",
  lead: "Open source e gratuito. Você só paga o uso da IA, se quiser usar uma.",
  cards: [
    { name: "Experimentar", badge: "Sem chave", desc: "Use o provider Mock para ver o fluxo inteiro.",
      items: ["Pacote 3+2 de exemplo", "Anki SM-2", "Vault de exemplo (vault-samples)"], cta: "Rodar localmente", href: "github" },
    { name: "Com sua chave", badge: "Recomendado", featured: true, desc: "Perguntas e correção de verdade, das suas notas.",
      items: ["OpenRouter, OpenAI, Anthropic", "Gemini, Groq, DeepSeek, Mistral", "Chave guardada no Keychain", "Home, Foco, Metas e Vault"], cta: "Baixar para Mac", href: "download" },
    { name: "No radar", badge: "Roadmap", desc: "O que vem depois do MVP.",
      items: ["FSRS", "“Próximo em 10 min” na UI", "Detecção de leech", "iOS"], cta: "Acompanhar no GitHub", href: "github" },
  ] as const,
};

export const faq = {
  title: "Perguntas, antes de estudar",
  items: [
    { q: "Preciso do Obsidian?", a: "Não. Qualquer pasta com arquivos .md serve. O Obsidian é só o jeito mais comum de escrever." },
    { q: "Preciso do Anki?", a: "Não. O ReCall tem o próprio SRS (Anki SM-2). Não usa .apkg nem AnkiConnect." },
    { q: "Minhas notas saem do meu Mac?", a: "Seu vault fica local. Ao gerar o pacote ou corrigir, o texto das notas do dia e a sua resposta vão para o provider de IA que você escolheu, exceto no modo Mock, que não envia nada. As chaves ficam no Keychain." },
    { q: "Quais IAs posso usar?", a: "OpenRouter (padrão), OpenAI, Anthropic, Google Gemini, Groq, DeepSeek e Mistral." },
    { q: "Funciona no iPhone ou no Windows?", a: "Hoje é só macOS 14 ou mais novo (o vidro Liquid Glass nativo pede macOS 26). iOS está fora do MVP." },
  ],
};

export const footer = {
  title: "Hoje você anotou. Amanhã você lembra.",
  word: "ReCall",
  goodbye: "Boa noite. Até a próxima revisão.",
  columns: [
    { title: "ReCall", links: [["Como funciona", "#como-funciona"], ["Telas", "#telas"], ["Começar", "#comecar"], ["Baixar", "download"]] },
    { title: "Ler", links: [["Documentação", "docs"], ["Perguntas", "#faq"], ["Issues", "issues"]] },
    { title: "Seguir", links: [["GitHub", "github"]] },
  ] as const,
};

export const carouselScreens: ScreenId[] = ["home", "cards", "foco", "vault", "metas", "estudar", "ajustes"];

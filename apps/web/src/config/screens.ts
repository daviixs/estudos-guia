/**
 * As 7 telas do app exibidas na landing (carrossel "Telas" e mockups).
 *
 * PLACEHOLDERS: enquanto `image` for null, a tela é desenhada em HTML/CSS
 * (componente em src/components/device/Screens.tsx) com um selo "prévia".
 * Para trocar por um print real:
 *   1. coloque o arquivo em apps/web/public/screens/ (ex.: foco.webp, ~1600px de largura)
 *   2. preencha `image: "/screens/foco.webp"` abaixo.
 */
export type ScreenId = "home" | "estudar" | "metas" | "vault" | "foco" | "cards" | "ajustes";

export interface ScreenConfig {
  id: ScreenId;
  title: string;
  meta: string;
  image: string | null;
}

export const SCREENS: ScreenConfig[] = [
  { id: "home", title: "Home", meta: "Progresso · calendário · plano de hoje", image: "/screens/home.webp" },
  { id: "cards", title: "Cards e sessão", meta: "Resposta escrita · correção por IA", image: "/screens/cards.webp" },
  { id: "foco", title: "Foco", meta: "Pomodoro · timer Flip Disk", image: "/screens/foco.webp" },
  { id: "vault", title: "Vault", meta: "ESTUDOS/DD-MM-YY · .md do dia", image: "/screens/vault.webp" },
  { id: "metas", title: "Metas", meta: "Streaks · meta semanal", image: "/screens/metas.webp" },
  { id: "estudar", title: "Estudar", meta: "Itens do kanban", image: "/screens/estudar.webp" },
  { id: "ajustes", title: "Ajustes", meta: "Provider de IA · Keychain", image: "/screens/ajustes.webp" },
];

export const screenById = (id: ScreenId) => SCREENS.find((s) => s.id === id)!;

# Design — EstudosGuia

Referências:

- Shell / glass / fundo / tipografia: **Liquid Glass Insights** (21st.dev) — top nav, cards de vidro, foto de fundo, Manrope
- Acento do produto: **azul** (`#338CED`), sem coral/laranja
- Material dos cards: **Liquid Glass nativo da Apple** (`glassEffect`) no macOS 26+
- Wireframe legado (estrutura de conteúdo): [assets/wireframe-home.png](assets/wireframe-home.png)

## Intent

Dashboard macOS de estudo no visual da referência Liquid Glass: navegação no **topo**, **cards de vidro**, **fundo fotográfico** escurecido, tipografia **Manrope**, acentos **azuis**. Conteúdo do produto permanece; Kyoto dusk / LED / coral foram substituídos.

## Layout

```
┌──────────────────────────────────────────────────────────┐
│ brand          [ home · metas · vault · … · cards ]      │  ← top nav
├──────────────────────────────────────────────────────────┤
│  Progresso                     │  Calendário             │
├────────────────────────────────┼─────────────────────────┤
│  Plano de hoje / Revisões      │  Kanban                 │
└────────────────────────────────┴─────────────────────────┘
```

Espaçamento ~16 pt. Cantos dos cards ~28 pt.

## Navegação

- Esquerda: marca (mark gradiente cat-1→cat-3 + “EstudosGuia”)
- Direita: tabs em pílula glass com pill deslizante
- Sem sidebar vertical

## Tema (tokens da referência)

| Token | Hex / valor | Uso |
|---|---|---|
| bg | `#0B1622` | base / fallback |
| text | `#F1F5F3` | texto principal |
| muted | text @ 66% | labels secundários |
| accent | `#338CED` | acento / CTA / títulos / OK |
| accentDeep | `#1B6FD4` | ênfase secundária |
| accentSoft | `#6AAEF5` | highlights |
| mint | `#6FE3C6` | positivo pontual |

### Fundo

- Asset `ReferenceBackground.jpg` (foto da demo 21st.dev)
- `saturation(0.8)` + brightness reduzido + scrim vertical escuro (como `.ixd-bg`)
- Halftone Kyoto dusk **não** é mais o fundo padrão

### Cards

- macOS 26+: `glassEffect`
- Anterior: ultraThinMaterial + rim highlight
- Home usa `GlassEffectContainer` quando disponível

### Tipografia

- Família **Manrope** (bundled em `Resources/Fonts`)
- Títulos e métricas: SemiBold/Bold (API `DotMatrixText` agora renderiza Manrope, sem LED)
- Corpo: Regular 13

## Conteúdo

Home (progresso / calendário / plano / kanban), **Estudar** (criar/editar itens do kanban), Streak, Vault, Ajustes, Pomodoro, Cards/Sessão.

### Aba Estudar

- Formulário: título, detalhe, coluna inicial (default **A estudar**)
- Lista com editar / apagar
- Mesma fonte de dados do kanban (`HomeViewModel.studyItems`) — Pomodoro lê daqui

### Calendário → detalhe do dia

- Clique num dia → painel glass ao lado com feito / revisões / metas / foco
- Spec: `docs/superpowers/specs/2026-12-04-calendar-day-detail-design.md`

### SRS + Plano de hoje

- SRS online só na API (SM-2 lite); Swift só no offline
- Plano = cards devidos + kanban ativo (`buildTodayPlan`)
- Spec: `docs/superpowers/specs/2026-12-04-srs-and-today-plan-design.md`

Pacote LLM: **3 abertas + 2 fechadas**.

## Não-objetivos

- Manter Kyoto dusk / tipografia LED como skin padrão
- Portar charts GSAP da referência React
- Sidebar vertical
- iOS / web neste momento

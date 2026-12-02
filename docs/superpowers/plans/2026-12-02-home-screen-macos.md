# Home Screen macOS Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Scaffold o app SwiftUI macOS e entregar a tela inicial com meta do mês, calendário, kanban e plano de hoje (dados mock).

**Architecture:** App SwiftUI nativo em `apps/EstudosGuia`, gerado via XcodeGen. Home composta por views pequenas (`MonthGoalView`, `MonthCalendarView`, `StudyKanbanView`, `TodayPlanView`) alimentadas por `HomeViewModel` com mock até existir vault/`ESTUDOS`.

**Tech Stack:** Swift 6, SwiftUI, macOS 14+, XcodeGen

**Spec:** [docs/superpowers/specs/2026-12-02-home-screen-design.md](../specs/2026-12-02-home-screen-design.md)

## Global Constraints

- Plataforma: macOS only (SwiftUI)
- Idioma da UI: português
- Path de estudos futuro: `ESTUDOS/DD-MM-YY/` (não hardcodar path pessoal)
- Sem App Store / sandbox estrito no MVP local
- Commits só se o usuário pedir

## Review Focus

- Calendário com mês de 28–31 dias e início em dias diferentes da semana
- Meta 0% e 100% não quebram o anel/barra
- Kanban com coluna vazia continua usável
- Janela estreita: scroll vertical sem sobrepor CTAs
- Clique em “Iniciar sessão” não crasha (pode ser stub)

---

### Task 1: Scaffold Xcode + app entry

**Files:**
- Create: `apps/EstudosGuia/project.yml`
- Create: `apps/EstudosGuia/EstudosGuia/EstudosGuiaApp.swift`
- Create: `apps/EstudosGuia/EstudosGuia/Design/Theme.swift`
- Create: `apps/EstudosGuia/EstudosGuia/Resources/Assets.xcassets/...`

**Interfaces:**
- Produces: `@main struct EstudosGuiaApp` abrindo `HomeView`

- [ ] Gerar projeto com XcodeGen (`project.yml` → `.xcodeproj`)
- [ ] App compila com `xcodebuild -scheme EstudosGuia -destination 'platform=macOS'`
- [ ] Theme com cores navy/link/surface alinhadas à referência

### Task 2: Models + HomeViewModel mock

**Files:**
- Create: `apps/EstudosGuia/EstudosGuia/Models/HomeModels.swift`
- Create: `apps/EstudosGuia/EstudosGuia/Features/Home/HomeViewModel.swift`

**Interfaces:**
- Produces: `DayStatus`, `StudyItem`, `StudyColumn`, `PlanEntry`, `HomeViewModel` com `monthProgress`, `dayStatuses`, `kanbanItems`, `planEntries`

- [ ] Definir enums/structs Codable-friendly
- [ ] Popular mock realista (mês parcial, kanban, timeline estilo foto)

### Task 3: Subviews da Home

**Files:**
- Create: `.../MonthGoalView.swift`
- Create: `.../MonthCalendarView.swift`
- Create: `.../StudyKanbanView.swift`
- Create: `.../TodayPlanView.swift`
- Create: `.../HomeView.swift`

**Interfaces:**
- Consumes: `HomeViewModel`
- Produces: layout completo da spec

- [ ] Meta % (anel ou barra) + texto “X de Y dias”
- [ ] Calendário mensal com estados studied/missed/today/empty
- [ ] Kanban 3 colunas com cards
- [ ] Plano de hoje em timeline + CTAs inferiores

### Task 4: Build check

- [ ] `xcodebuild` succeed
- [ ] Atualizar `AGENTS.md` com decisão da Home

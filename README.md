# estudos-guia

App macOS em SwiftUI para transformar anotações do Obsidian (`ESTUDOS/DD-MM-YY`) em cartões de estudo com revisão espaçada, pomodoro e streaks de metas.

## Stack

- SwiftUI (macOS 14+)
- XcodeGen (`apps/EstudosGuia`)

## Abrir o app

```bash
cd apps/EstudosGuia
xcodegen generate
open EstudosGuia.xcodeproj
```

## Estrutura

- `apps/EstudosGuia` — app SwiftUI
- `docs/design` — design system Kyoto dusk
- `docs/superpowers` — specs e planos
- `vault-samples` — exemplos de notas `.md`

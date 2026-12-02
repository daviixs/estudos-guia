# Design — EstudosGuia (Home)

Referências:

- Wireframe: [assets/wireframe-home.png](assets/wireframe-home.png)
- Tema: [assets/kyoto-dusk.png](assets/kyoto-dusk.png) — **Kyoto dusk**
- Tipografia principal (LED / dot-matrix): [assets/font-led-sample.png](assets/font-led-sample.png)

## Intent

Dashboard macOS de estudo: sidebar de navegação + bento com progresso do mês, calendário, plano/revisões do dia (CTA de sessão) e kanban. Visual escuro com gradiente **Kyoto dusk**, textura de fundo `digits`, e títulos/métricas principais em **fonte LED (dot-matrix)**.

## Layout (estrutura fixa)

```
┌──────┬────────────────────────────┬──────────────┐
│      │ Progresso no mês           │ Calendário   │
│Barra │  (métricas: 0h · — · 0%)   │              │
│de    ├────────────────────────────┼──────────────┤
│Tare- │ Plano de hoje / Revisões   │ Kanban       │
│fas   │  …timeline…                │ A estudar /  │
│      │  [Iniciar sessão]          │ Estudando /  │
│      │                            │ Feito        │
└──────┴────────────────────────────┴──────────────┘
```

Proporções alvo (janela ~1120×860):

| Região | Largura / peso |
|---|---|
| Barra de tarefas | ~64–72 pt, altura total |
| Progresso no mês | ~1.6 fr da área principal (topo) |
| Calendário | ~1 fr, compacto (topo) |
| Plano de hoje | ~1.7 fr (baixo), painel dominante |
| Kanban | ~1 fr (baixo), coluna vertical |

Espaçamento entre painéis: 12–16 pt. Cantos arredondados ~18–22 pt.

## Tema: Kyoto dusk

### Gradiente de fundo (`--gradient-kyoto-dusk`)

| Stop | Hex | Uso |
|---|---|---|
| 0% | `#0A1633` | topo / fundo profundo |
| 25% | `#1E3D6E` | azul real |
| 50% | `#8294A8` | ardósia / texto secundário |
| 75% | `#EBAE7E` | pêssego / destaque suave |
| 100% | `#E66C27` | laranja / CTA |

Direção: **vertical** (topo → base).

### Efeito de fundo `digits`

- Grade de dígitos `0–9` em células de **16 px**
- Monoespaçado, opacidade baixa; mais visível na metade inferior
- Atrás dos painéis

### Superfície dos painéis

- Painéis opacos em navy `#0A1633` com alpha ~0.62
- Borda clara suave (~14% branco)
- CTA principal em peach `#EBAE7E` / ember `#E66C27`

## Tipografia

### Principal — LED / Dot-matrix (obrigatória nas partes principais)

Estilo da referência: caracteres formados por **pontos circulares brancos acesos** sobre grade de pontos apagados (efeito display LED), com leve bloom.

Usar em:

- Títulos dos painéis (`PROGRESSO NO MES`, `CALENDARIO`, `PLANO DE HOJE`, `KANBAN`)
- Métricas grandes (%, horas, contagens do progresso)
- Label do CTA quando for destaque (`INICIAR SESSAO`)

Regras:

- Texto em **MAIÚSCULAS** sem acento na renderização LED (`SESSAO`, `MES`, `REVISOES`)
- Cor dos pontos acesos: branco / pêssego `#EBAE7E` para ênfase
- Pontos apagados: branco ~8–12% opacidade
- Implementação no app: `DotMatrixText` (bitmap 5×7), não depende de arquivo `.ttf` externo no MVP

### Secundária — System

- Corpo da timeline, detalhes do kanban, tooltips: SF Pro
- Dados auxiliares miúdos: SF Mono

## Conteúdo por painel

### Barra de tarefas

Ícones: Home, Sessão, Vault/`ESTUDOS`, Ajustes.

### Progresso no mês

Título LED + anel/barra de meta + faixa `0 H` · `—` · `0%`.

### Calendário

Grade do mês; concluído = pêssego, falho = ember, hoje = anel peach.

### Plano de hoje / Revisões

Timeline + botão **Iniciar sessão** no canto inferior esquerdo.

### Kanban

Colunas empilhadas: A estudar → Estudando → Feito.

## Streak / Metas

Na sidebar (**tarefas** → ícone flame):

- Resumo: maior streak atual + metas cumpridas hoje
- Lista de metas ativas (streak, meta semanal, melhor marca)
- **Nova meta** / editar: título, detalhe, dias por semana (1–7)
- **Marcar hoje** alterna conclusão do dia e recalcula streak
- Arquivar meta (some da lista ativa)
- Cards Kyoto dusk + números LED

## Pomodoro (segunda parte da barra)

Na sidebar, seção **foco** → ícone timer abre a tela Pomodoro.

- Lista tarefas do kanban (`A estudar` + `Estudando`)
- Usuário escolhe uma tarefa e inicia o ciclo (25 min foco / 5 min pausa)
- Relógio: **Flip Disk Matrix**; discos acesos em **peach/ember** do Kyoto dusk
- Ao terminar o foco, a tarefa vai para **Feito**

## Não-objetivos

- Tema neon roxo/ciano genérico (fora do Kyoto dusk)
- Wireframe azul sketch como skin final
- iOS / web neste momento

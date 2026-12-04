# Tela: ESTUDOS (vault)

**Onde:** sidebar → tarefas → ESTUDOS  
**Papel:** conectar e inspecionar a pasta local de notas do dia.

## O que faz

É a ponte com o vault estilo Obsidian. O app **não** substitui o editor de notas: lê a raiz `ESTUDOS/` configurada e resolve o dia para gerar contexto da LLM.

## Convenção

```
Estudos/   (nome da pasta livre — o usuario escolhe no Mac)
  20-10-26/          # DD-MM-YY
    nota-a.md
  10-11-2026/        # DD-MM-YYYY tambem aceito
    WebHook.md
  Welcome.md         # .md na raiz tambem listados
```

- Raiz: **qualquer pasta** no PC (path em Ajustes / tela ESTUDOS / `ESTUDOS_ROOT`). **Nunca** hardcodar path pessoal no git.
- Pasta do dia: **`DD-MM-YY`** ou **`DD-MM-YYYY`**.
- Conteúdo: arquivos `.md` (raiz + pastas do dia).
- **Pacote LLM do dia:** concatena **todos** os `.md` da pasta escolhida (não há ficheiro principal). Um pacote 3+2 por geração.

## O que a tela deve oferecer

- Status da conexão (path válido / ilegível / vazio).
- Dia selecionado (hoje por padrão; poder escolher outra data).
- Lista dos `.md` da pasta do dia (nome + preview curto).
- Metadados úteis: última geração de cards, hash/leitura, quantos arquivos.
- Atalho para **gerar pacote LLM** a partir do dia (3 abertas + 2 fechadas) → Cards / Sessão.
- Não copiar o vault para dentro do app; só indexar metadados.

## API

| Método | Path | Descrição |
|---|---|---|
| `GET` | `/api/vault/status` | Path, legível, contagens |
| `PATCH` | `/api/vault/root` | `{ "rootPath": "…" }` — sync da pasta escolhida |
| `GET` | `/api/vault/days` | Pastas do dia |
| `GET` | `/api/vault/files` | `.md` na raiz |
| `GET` | `/api/vault/days/:day/files` | `.md` do dia |
| `GET` | `/api/vault/note?path=` | Conteúdo do `.md` |
| `GET` | `/api/vault/asset?name=` | Prints/imagens do vault (`![[…]]`) |

## Fluxo desejado

1. Usuario escolhe a pasta no Mac (Finder ou campo de path).
2. App/API sincroniza a raiz → lista dias e `.md`.
3. Usuario abre a nota para ler; depois gera pacote LLM (Cards).

## Fora desta tela

- Digitar respostas / correção LLM (Cards / Sessão).
- Guardar API key LLM (Ajustes / `.env`).
- Editar o `.md` (fica no Obsidian / editor do usuário).

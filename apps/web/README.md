# apps/web — landing do ReCall (home)

Landing page de marketing do ReCall (não é o produto). Uma página só (home),
com layout/animações inspirados no template Dusk e conteúdo do ReCall em pt-BR.

**Stack:** Vite · React 19 · TypeScript · Tailwind CSS v4 · motion · Lenis.

```bash
cd apps/web
npm install
npm run dev        # http://localhost:5173
npm run build      # typecheck + build em dist/
npm run preview    # serve o dist/
```

## Onde trocar o quê

| O quê | Onde |
|---|---|
| Link do `.dmg` ("Baixar para Mac") | `src/config/site.ts` → `DOWNLOAD_URL` (hoje `"#"`) |
| Link do GitHub, issues, docs | `src/config/site.ts` |
| Prints das 7 telas | coloque em `public/screens/` e preencha `image` em `src/config/screens.ts` (enquanto `null`, aparece uma prévia HTML marcada "prévia · substituir por print") |
| Toda a copy | `src/content/home.ts` |
| Cores / tipografia / breakpoints (`m` 810px, `l` 1200px) | `src/styles/index.css` (`@theme`) |
| Logo / favicon | `public/brand/` (gerados a partir de `docs/media/recall-logo.png`) |

## Estrutura

```
src/
  config/      site.ts (links), screens.ts (7 telas)
  content/     home.ts (copy pt-BR)
  styles/      index.css (tokens + keyframes), effects.css (loader, glow, FAQ)
  lib/         lenis, hooks (glow do mouse), intro (atraso pós-loader)
  components/
    layout/    Header, Footer, Loader
    ui/        Button, Reveal (palavra/letra/entrada), DigitRoller, Decor (grão, estrelas, horizonte), Icons
    device/    MacWindow, Screens (prévias HTML das telas)
    sections/  Hero, Intro, LetGo, HowItWorks, Chooser, Stats, Screens, Principles, Start, Faq
```

Deploy: qualquer host estático (Vercel, Cloudflare Pages, GitHub Pages…) servindo `dist/`.

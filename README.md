# Dietitian Equation Calculator

Client-only calculator for Penn State 2003b, Penn State 2010, and protein needs. Shared patient inputs stay in the browser. BMI, Hamwi IBW, and Mifflin-St Jeor appear on the patient card. Each result keeps the substituted equation with KaTeX behind Show work so it can be checked. Clear all inputs sits above the patient card and at the bottom of the calculator. Increment settings live at `/settings`. Keyboard shortcuts and entry tips live at `/shortcuts`.

## Local

```bash
bun install
bun test
bun dev
bun run build
```

The production build is a static site in `dist/`.

## Cloudflare Pages

Connect the repository and use:

- Framework preset: Vite
- Build command: `bun run build`
- Build output directory: `dist`

`bun run build` runs the Vite+ production build. Set the Pages environment variable `NODE_VERSION` to `22` if the build image does not already include a current Bun or Node. The site has no server, API, or database. `public/_redirects` sends unknown paths to `index.html` so `/settings` and `/shortcuts` work on refresh.

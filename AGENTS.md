# Portfolio

A static Next.js portfolio, deployed to GitHub Pages by every push to `main`.

## Before you push

`pnpm build` does not fail on type errors (`ignoreBuildErrors` in `next.config.mjs`), but the deploy does. There is no test suite, so run what the deploy runs:

```bash
pnpm lint && pnpm exec tsc --noEmit && pnpm build
```

The site is a static export: no route handlers with dynamic data, no middleware, no image optimisation.

## Design

`DESIGN.md` is the source of truth for everything visual. Read it before touching UI. If it and the code disagree, fix the code. When the design itself changes, change `DESIGN.md` and the tokens in `app/globals.css` together, and validate with `npx @google/design.md lint DESIGN.md`.

1. **Reuse tokens.** Don't hard-code hex values or add font families.
2. **Ask first.** The hero prompt is the primary action; keep it above the fold and keep every answer sourced.
3. **Every section** opens with a mono eyebrow and a serif heading via `<Section>`.
4. **One accent**, flat surfaces (hairlines and tints, no shadows), pills for controls, `rounded-tile` for cards.
5. **Accessible by default**: AA contrast (`accent-text` for small accent text), visible focus, `prefers-reduced-motion`, semantic landmarks.
6. **Honest copy**: the Ask is retrieval over this site, not an AI model; never imply otherwise.

## Copy

All page copy lives in `lib/content.ts`, not in components. When the site gains a new fact, add it to `facts` there too, or the Ask cannot answer it. Projects and blog posts (`content/articles`) reach the Ask by themselves.

## The swarm crew

A crew of cursors builds each section as it is read. The markup contract is at the top of `components/swarm.tsx`. What breaks it:

- `public/crew.js` is a byte-for-byte copy of `~/.claude/skills/swarm-build/assets/crew.js`. Change the skill's file and copy it over, never this copy alone; check with `cmp`.
- `data-swt` goes only on static plain text. Never on text React updates after mount, and wrap text that shares an element with an icon in its own `<span data-swt>`.
- Never put the crew on an element with an `opacity` animation of its own (`.rise`, `.reveal`). Type or hide a child instead.
- The hero types nothing. Typed text counts as new paint, so typing there moved the largest paint of the first screen (LCP) to 2 to 3.5 seconds. Its lead and Ask are only boxed, with `data-swarm-box`.

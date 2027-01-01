# Finding

A digital bouquet you send as one link. Pick the flowers, wrap them, write the
card, send the link. On the other end the envelope opens, the stems grow, the
blooms open ring by ring, the ribbon ties itself, and the card arrives last.

Live: https://thegkc77-afk.github.io/finding/

## What is in here

- `src/three/blooms.ts` — a bloom is built from rings of curved petals. Each
  petal is a grid that narrows at the base, widens past the middle and rounds
  at the tip, cupped across its width and curled along its length. Every ring
  carries a closed pose as a morph target, so a bloom opens by sliding one
  influence from 1 to 0.
- `src/three/blooms.ts` (material) — the petal shader: procedural veins fanning
  from the base, a midrib, a base-to-tip gradient, edge falloff, and light
  passing through the petal where it turns away from the key light.
- `src/three/stage.ts` — the scene: vessel meshes per vase, stems, leaves,
  greenery, ribbon, the reveal timeline, drag to rotate, tap to pick, sway.
- `src/builder/` — the five-step sender flow. `src/gift/` — the recipient flow.
- `src/lib/payload.ts` — the gift lives in the link (`#/g/<base64url>`), so
  there is no server and nothing to expire.
- `src/assets/blooms/` — petal textures cut from Gautam's own painted botanical
  plates, recoloured per flower. Nothing here is taken from another site.
- `tools/assets.py` — rebuilds those atlases from the painted plates.
- `tools/inline.mjs` — folds the build into one self-contained `index.html`.

## Build

    npm install
    npx vite build
    node tools/inline.mjs      # writes dist/single.html

`dist/single.html` is the whole site in one file, about 1.4 MB, no external
requests. That file is what is served from this repo's root as `index.html`.

## Stack

React 18, three.js, Vite, TypeScript. No backend, no accounts, no tracking.

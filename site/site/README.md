# Finding

A digital bouquet you send as one link. Pick the flowers, wrap them, write the
card, send the link. On the other end the envelope opens, the stems grow, the
blooms open ring by ring, the ribbon ties itself, and the card arrives last.

Live: https://thegkc77-afk.github.io/finding/

## Layout

- `index.html` at the repo root is the **built** site: one self-contained file,
  about 1.4 MB, no external requests. That is what GitHub Pages serves.
- `site/` is the **source**. Build it with:

      cd site
      npm install
      npx vite build
      node tools/inline.mjs        # folds the build into one dist/single.html
      cp dist/single.html ../index.html

## Where things live in the source

- `src/three/blooms.ts` — a bloom is built from rings of curved petals. Each
  petal narrows at its base, widens past the middle, rounds and recurses at the
  tip, cups across its width and curls along its length. Every ring carries a
  closed pose as a morph target, so a bloom opens by sliding one influence.
  The petal material carries the shader: procedural veins fanning from the base,
  a midrib, base-to-tip gradient, edge fade, grain, and light passing through
  the petal where it turns away from the key light.
- `src/three/stage.ts` — the scene: a mesh per vessel, stems, leaves, greenery,
  ribbon, the reveal timeline, drag to rotate, tap to pick, sway.
- `src/builder/` — the five-step sender flow. `src/gift/` — the recipient flow.
- `src/lib/payload.ts` — the gift lives in the link (`#/g/<base64url>`), so there
  is no server and nothing expires.
- `src/assets/blooms/` — petal textures cut from Gautam's own painted botanical
  plates, recoloured per flower. `tools/assets.py` rebuilds them from the
  plates; the binary atlases are generated output and are not committed here.

## Stack

React 18, three.js, Vite, TypeScript. No backend, no accounts, no tracking.

# Chair Chase art style

Chair Chase is drawn as **chunky, soft-edged desk toys in a warm office**. The
people and chairs set the look; every prop, building and track should read as
made by the same hands. The numbers live in `STYLE` and `PAL` in `index.html`,
and `tools/style-check.js` checks them.

## Rules

| Rule | What it means | Number |
| --- | --- | --- |
| Shape | Few big simple forms, silhouette first. No wireframe-thin lines. | Thinnest rod or leg `STYLE.minRod` = 0.07 units (about 4 cm) |
| Edges | Every visible box has a soft bevel. Plain boxes only for plates and decals (thinnest side under 0.06), small trim (no side over 0.3), screens and floor markings. | Bevel radius 14% of the smallest side, clamped 0.012 to 0.16 |
| Round parts | Side count comes from the radius, so equal-size round things look equally smooth. | `STYLE.sides(r)`: 8 under 0.15, 12 under 0.6, 16 above |
| Scale | One slightly toy-like scale. People are 3.33 units tall. | `STYLE.unitsPerM` = 1.9 units per metre. Size things to the real object |
| Detail | Detail where the camera is. Trackside props get bevels and small parts; far props stay plain silhouettes. | |
| Materials | Matte (Lambert with grit). Gloss only on racers' chairs. Textures soft and large-scale, never photo-like. | Use the SURFACE-based `wood`, `metal`, `felt`, `cloth`, `clay` |
| Palette | Wardrobe neutrals and autumn accents, terracotta as the signature colour. | Every colour is a `PAL` name. No raw hex in props |
| Glow | Self-lit colour only for screens, lamps, pickups and ability effects. Teal and cyan belong to AI things (Copilot chair, Data Centre, pickups). | `glowMat` |
| Light | Each map has its own hour, all warm-leaning and soft. Cool light is a fill, never a map's main colour. The Open Office keeps its PR 5 lighting. | `LIGHTING` |

Standing decisions: the logo stays blue; no new on-screen text pop-ups (prefer
in-world or audio cues); no god rays unless asked.

## How to build a prop

Every world prop is listed in `STYLED_PROPS` in `index.html`. Its builder is
wrapped so that whatever it returns goes through `styleProp`, which applies the
rules for you:

- plain boxes become **soft boxes** (bevelled, see below), except plates and decals
  (thinnest side under 0.06), small trim (no side over 0.3), glow and glass, and
  anything marked `userData.flat = true`
- bars thinner than `STYLE.minRod` are thickened to it, and so are thin cylinders
- cylinders get `STYLE.sides(radius)`
- every colour, plain or textured (`wood`, `metal`, `felt`...), is snapped to the
  nearest `PAL` colour by eye (CIE Lab). People inside props are left alone

So a new prop is: write `makeThing()` the usual way, add `'makeThing'` to
`STYLED_PROPS` and to `PROPS` in `tools/style-check.js`, and run the check. Still
name colours from `PAL` so you get the colour you meant rather than the nearest.

The builders are there when you want to be explicit:

- `part.box(w, h, d, mat)` is the soft box: one shared 44-triangle chamfer box whose
  bevel the vertex shader puts back from the box's size, so every size batches in
  one draw call like `boxM`, and shadows see the plain cube. `bakeStatic` turns it
  into real geometry when it merges a chair or figure.
- `part.flat` is `boxM`, for things that must stay sharp.
- `part.cyl(rt, rb, h, mat)` and `part.rod(r, h, mat)` pick the side count.
- Varying colours go in `userData.tint = { mat: lam(0xffffff), color: PAL.x }`.

## Checks

Run before every PR that touches art (needs Playwright):

```
node tools/style-check.js                      # fails on new drift
node tools/style-check.js --gallery out.png    # every asset on one board, drift outlined
node tools/style-check.js --update-baseline    # after fixing drift, lock it in
```

`tools/style-baseline.json` lists drift that already existed. The check fails only
on problems that are not in it, so drift can only go down. A new `make*()` prop
must be added to `PROPS` in the script.

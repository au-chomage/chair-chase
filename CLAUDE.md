# Chair Chase

The whole game is `index.html` (three.js r128 and Tone.js self-hosted in `vendor/`).
Serve the repo root with any static server to play it.

## Art

Read `STYLE.md` before adding or changing any 3D asset, track, colour or light.
A new world prop goes into `STYLED_PROPS` in `index.html` (it is then bevelled,
thickened and snapped to the palette automatically) and into `PROPS` in
`tools/style-check.js`. Take colours from `PAL`, and run `node tools/style-check.js`
before opening the PR. UI colours are `var(--name)` from `UI_TOKENS` (see STYLE.md, "The interface").

After changing how a map, chair or character looks, retake the loading screen pictures with
`node tools/loading-pictures.js` (see STYLE.md, "The loading screen before a race").

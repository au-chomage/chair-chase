# Chair Chase

The whole game is `index.html` (three.js r128 and Tone.js self-hosted in `vendor/`).
Serve the repo root with any static server to play it.

## Art

Read `STYLE.md` before adding or changing any 3D asset, track, colour or light.
Build props with `part.box`, `part.flat`, `part.cyl` and `part.rod`, take colours
from `PAL`, and run `node tools/style-check.js` before opening the PR. A new
`make*()` prop goes into `PROPS` in that script.

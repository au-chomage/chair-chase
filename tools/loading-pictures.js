#!/usr/bin/env node
// Takes the picture each track shows on its loading screen, straight from the game,
// and writes them to loading/. Run it again after a map, the chairs or the people
// change, look at the pictures, and bump the ?v= in Loader.fetchArt (index.html).
//
//   node tools/loading-pictures.js                   all tracks, wide and tall
//   node tools/loading-pictures.js office carpark    just these
//   node tools/loading-pictures.js --scout office    a contact sheet of the whole lap, to pick a
//                                                    new spot from (written to scout-office.jpg)
// Needs Playwright, like tools/style-check.js.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), OUT = path.join(ROOT, 'loading');

// Where each picture is taken. `at` is how far round the lap the chairs are (0 to 1). cam and look
// are [along the lane, to the right, up] from the middle of the first three chairs, in world units, so a spot keeps working when the scenery round it changes. `tall` overrides anything
// for the picture phones held upright get. `dice` re-rolls who does what, `turn` swings
// the camera round the chairs (degrees).
const SPOTS = {
  office:    { at: 0.145, cam: [16, 3, 2.6], look: [0, 0, 0.9], fov: 47, tall: { cam: [18, 2.5, 2.8], look: [0, 0, 0.4], fov: 58 } },
  warehouse: { at: 0.225, cam: [16, 3, 2.6], look: [0, 0, 0.9], fov: 47, tall: { cam: [18, 2.5, 2.8], look: [0, 0, 0.4], fov: 58 } },
  startup:   { at: 0.60, cam: [16, 3, 2.6], look: [0, 0, 0.9], fov: 47, tall: { cam: [18, 2.5, 2.8], look: [0, 0, 0.4], fov: 58 } },
  carpark:   { at: 0.91, cam: [16, 3, 2.6], look: [0, 0, 0.9], fov: 47, tall: { cam: [18, 2.5, 2.8], look: [0, 0, 0.4], fov: 58 } },
  hq:        { at: 0.60, turn: -50, cam: [16, 3, 2.6], look: [0, 0, 0.9], fov: 47, tall: { cam: [18, 2.5, 2.8], look: [0, 0, 0.4], fov: 58 } },
  rooftop:   { at: 0.70, cam: [16, 3, 2.6], look: [0, 0, 0.9], fov: 47, tall: { cam: [18, 2.5, 2.8], look: [0, 0, 0.4], fov: 58 } },
  servers:   { at: 0.40, cam: [16, 3, 2.6], look: [0, 0, 0.9], fov: 47, tall: { cam: [18, 2.5, 2.8], look: [0, 0, 0.4], fov: 58 } }
};
const WIDE = [1600, 900], TALL = [810, 1440], QUALITY = 0.74;

const args = process.argv.slice(2), scout = args.includes('--scout');
const maps = args.filter(a => !a.startsWith('--')).filter(m => SPOTS[m] || console.error('No such track: ' + m));
const list = maps.length ? maps : Object.keys(SPOTS);

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2' };
const server = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/, '') || 'index.html');
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});

// Runs in the page. Takes the draw loop over, so time only moves when we say.
function takeOver() {
  window.__next = []; window.requestAnimationFrame = f => { window.__next.push(f); return 1; };
  clock.getDelta = () => 1 / 30;
  Webcam.update = Webcam.draw = () => {};
  Pace.tick = () => {};                    // no dropping to a softer picture on a slow machine
  const draw = Post.render.bind(Post), before = RayLook.before.bind(RayLook);
  let shot = null, live = false;
  Post.render = (...a) => { if (live) draw(...a); };
  RayLook.before = (...a) => { if (live) before(...a); };
  const gameCam = updateCamera;
  updateCamera = dt => {
    gameCam(dt);
    if (!shot) return;
    const front = racers.slice(0, 3), i = front[1].nextWp % WP_COUNT, d = wpDir(i).applyAxisAngle(camera.up.set(0, 1, 0), (shot.turn || 0) * Math.PI / 180), n = new THREE.Vector3(-d.z, 0, d.x), mid = new THREE.Vector3();
    for (const r of front) mid.add(r.mesh.position); mid.multiplyScalar(1 / 3);
    const p = v => mid.clone().addScaledVector(d, v[0]).addScaledVector(n, v[1]).setY(mid.y + v[2]);
    camera.position.copy(p(shot.cam)); camera.up.set(0, 1, 0); camera.lookAt(p(shot.look));
    camera.fov = shot.fov; camera.updateProjectionMatrix();
  };
  const step = () => { const fs = window.__next; window.__next = []; for (const f of fs) f(performance.now()); };
  const RUN = 24;
  window.takeShot = (s, type, q) => {
    countdownT = -2; raceT = 20; window.__dice = s.dice || 7;
    // Everyone is set down a second back up the road and drives into the picture, so they
    // lean, steer and pedal the way they do in a race. The five spread out behind the leader.
    const at = Math.round(s.at * WP_COUNT) % WP_COUNT, back = Math.round(28 / wpSpacing);
    const line = s.pack || [[0, -1.2], [5, 2.4], [9, -2.6], [14, 1], [19, -2.2]];
    racers.forEach((r, k) => {
      const i = (at - back - Math.round(line[k][0] / wpSpacing) + WP_COUNT * 2) % WP_COUNT, d = wpDir(i);
      r.pos.copy(waypoints[i]).addScaledVector(wpNormal(i), line[k][1]); r.dir = r.heading = Math.atan2(d.x, d.z);
      r.slip = 0; r.speed = 30; r.nextWp = (i + 1) % WP_COUNT; r.boostT = 0; r.finished = false;
      if (r.ai) { r.ai.mistakeT = 99; r.ai.unstickT = 0; }
      r.mesh.position.x = r.pos.x; r.mesh.position.z = r.pos.z; r.mesh.rotation.y = r.dir;
    });
    camInit = false; shot = s; live = false;
    for (let k = 0; k < RUN; k++) {
      const me = racers[0], t = waypoints[(me.nextWp + 5) % WP_COUNT];
      input.up = true; input.axisX = -Math.max(-1, Math.min(1, 3 * normAngle(Math.atan2(t.x - me.pos.x, t.z - me.pos.z) - me.dir)));
      step();
    }
    live = true; step(); step();
    return renderer.domElement.toDataURL(type, q);
  };
}

async function take(b, port, map) {
  const p = await b.newPage({ viewport: { width: 384, height: 216 } });
  p.on('pageerror', e => console.error(map, e.message));
  await p.route('**/*', r => r.request().url().startsWith('http://localhost') ? r.continue() : r.abort());
  await p.addInitScript(() => {            // the same dice every time, so the same race every time
    window.__dice = 7; Math.random = () => { const s = __dice = (__dice + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ s >>> 15, s | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  });
  await p.goto('http://localhost:' + port + '/');
  await p.waitForFunction(() => document.getElementById('loadVeil').classList.contains('gone'), null, { timeout: 90000 });
  await p.evaluate(m => { selMap = m; selChair = 'gaming'; selChar = 'manager'; startRace(); }, map);
  await p.waitForFunction(() => mode === 'race' && running && !startPending, null, { timeout: 180000 });
  await p.evaluate(takeOver);
  await p.waitForFunction(() => window.__next.includes(animate), null, { polling: 50 });   // the frame already on its way
  const save = async (file, s, w, h, type, q) => {
    await p.setViewportSize({ width: w, height: h });
    await p.waitForFunction(([w, h]) => {
      if (innerWidth !== w || innerHeight !== h) return false;
      renderer.setPixelRatio(1); dispatchEvent(new Event('resize'));
      return renderer.domElement.width === w && renderer.domElement.height === h;
    }, [w, h], { polling: 50 });
    const url = await p.evaluate(([s, type, q]) => takeShot(s, type, q), [s, type, q]);
    const buf = Buffer.from(url.split(',')[1], 'base64');
    if (file) { fs.writeFileSync(file, buf); console.log(path.relative(ROOT, file), Math.round(buf.length / 1024) + ' KB'); }
    return url;
  };
  if (scout) {
    const cells = [];
    for (let k = 0; k < 20; k++) for (const [dir, s] of [['facing', { cam: [16, 5, 2.2], look: [-6, 0, 3] }], ['behind', { cam: [-20, -4, 5], look: [8, 0, 3] }]])
      cells.push([(k / 20).toFixed(2) + ' ' + dir, await save(null, { at: k / 20, fov: 58, ...s }, 384, 216, 'image/jpeg', 0.8)]);
    const sheet = await b.newPage({ viewport: { width: 1600, height: 900 } });
    await sheet.setContent('<body style="margin:0;display:grid;grid-template-columns:repeat(4,1fr);gap:4px;font:14px sans-serif">' + cells.map(c => '<div>' + c[0] + '<img style="width:100%;display:block" src="' + c[1] + '"></div>').join(''));
    await sheet.screenshot({ path: 'scout-' + map + '.jpg', type: 'jpeg', quality: 80, fullPage: true });
    await sheet.close(); console.log('scout-' + map + '.jpg');
  } else {
    const { tall, ...wide } = SPOTS[map];
    await save(path.join(OUT, map + '.webp'), wide, ...WIDE, 'image/webp', QUALITY);
    await save(path.join(OUT, map + '-tall.webp'), { ...wide, ...tall }, ...TALL, 'image/webp', QUALITY);
  }
  await p.close();
}

(async () => {
  await new Promise(res => server.listen(0, res));
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const todo = [...list], port = server.address().port;
  let failed = false;
  // Two at a time: each page keeps a whole track in memory.
  await Promise.all([0, 1].map(async () => { while (todo.length) { const m = todo.shift(); try { await take(b, port, m); } catch (e) { failed = true; console.error(m, e.message); } } }));
  await b.close(); server.close();
  if (failed) process.exitCode = 1;
})();

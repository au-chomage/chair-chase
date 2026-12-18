#!/usr/bin/env node
// Chair Chase style check. Builds every prop, chair, character and crowd figure in
// a headless browser and checks them against STYLE.md:
//   sharp   - too much of the prop is plain sharp boxes (use part.box, not boxM/BoxG)
//   colour  - a colour that is not in PAL (use PAL.name, not a raw hex)
//   sides   - a round part whose side count is not STYLE.sides(radius) (use part.cyl/part.rod)
//   rod     - a leg, rod or frame thinner than STYLE.minRod
//   scale   - height outside the range listed for that asset in SCALE below
// Known drift lives in tools/style-baseline.json. The check fails only on problems
// that are not in the baseline, so drift can only go down. After fixing drift, run
// with --update-baseline to lock the gain in.
//
//   node tools/style-check.js                     check, exit 1 on new problems
//   node tools/style-check.js --update-baseline   rewrite the baseline
//   node tools/style-check.js --gallery out.png   also render every asset on one board
//   node tools/style-check.js --only makeDesk     just these assets (comma list)
// Needs Playwright (require('playwright') must resolve; in a cloud container run
// with NODE_PATH=$(npm root -g)). Serves the repo itself on a free port.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const BASE = path.join(__dirname, 'style-baseline.json');
const args = process.argv.slice(2);
const flag = f => args.includes(f), opt = f => { const i = args.indexOf(f); return i >= 0 ? args[i + 1] : null; };

// Every prop builder with the arguments to build a typical one. A new make*()
// prop must be added here, or the check fails with "unlisted".
const PROPS = `makeDesk();makePlant();makeCrate();makeForklift();makeBigPlant();makeWaterCooler();makeFilingCabinet();makePrinter();makeFloorLamp();makeWhiteboard();makeShelf();makePallet();makeCone();makeCubicleDesk(0x88aacc);makeCeilingFan();makeCoffeeMachine();makeVendingMachine();makePhotocopier();makeBreakSofa();makeCoatRack();makeRecycleBins();makeServerRack();makeStandingFan();makeStrayChair();makePingPong();makeArcade();makeBeanBag(0xa8552f);makeStandingDesk();makeRGBDesk();makePhoneBooth();makeReceptionDesk();makeSolarPanel();makeScooter();makeRobotVacuum();makeDog();makeCoffeeBoost();makeTree(1);makeHedge(4,1);makeCampusBuilding(20,14,3);makePavilion();makeSculpture();makePlanter(3,1.2);makeCafeSet(true);makeParasol(0xd29a3a);makeBench();makeWaterFeature(3);makeBikeRack();makeCanopy(8);makeDeliveryBot();makeParkedCar(0x46648a);makePillar();makeWheelStop();makeTicketMachine();makeBoomGate();makeBankerBoxes();makeEvictedDesk();makeCityTower(10,30,10);makeHVACUnit();makeTreePlanter();makeLoungers();makeWaterTower();makePergola();makeGPURack(0);makeCRAC();makeCableRamp();makeCoolantBridge(8);makeRobotArm();makeMopBucket();makeSprinkler();makeCrateStack();makeRacking(3,3);makeStockStack();makeMezzanine();makeSolarArray();makeBenchRun();makeMeetingPod(6,4,3,'',{});makeInfieldPlant();makeStartupDesks();makePhoneBooths();makeBreakout();makeLaptop();makeCup();makePhone()`.split(';');
// make*() functions that are not props (or not standalone): skipped, not unlisted.
const NOT_PROPS = ['makeCubicle', 'makePaperPlane', 'makeAllHands', 'makeBanner', 'makeBatcher', 'makeCaster', 'makeCladBay', 'makeDockBay', 'makeDockOffice', 'makeDoorBay', 'makeDrillCrowd', 'makeFestoon', 'makeGlassRoom', 'makeGlazingBay', 'makeLiftLobby', 'makeLogoWall', 'makeMotes', 'makeNeonSign', 'makeNightGlazingBay', 'makePoster', 'makeRacer', 'makeReceptionWall', 'makeRemoteRacer', 'makeRoomCode', 'makeScreenWall', 'makeSeated', 'makeSignPanel', 'makeStartupDoorBay', 'makeStorageBay', 'makeTaskChair', 'makeTile', 'makeTrainingBoard', 'makeColumn'];
// Expected height in metres [min, max] (world units / STYLE.unitsPerM). The GPU
// rack is oversized on purpose: the AI Data Centre's racks tower over you.
const SCALE = {
  'makeArcade()': [1.6, 2.0], 'makeBench()': [0.4, 0.55], 'makePingPong()': [0.7, 0.95], 'makeVendingMachine()': [1.5, 2.0],
  'makeWaterCooler()': [1.0, 1.4], 'makeFilingCabinet()': [0.9, 1.4], 'makeDesk()': [1.0, 1.5], 'makeServerRack()': [1.2, 2.2],
  'makeGPURack(0)': [2.0, 4.0], 'makeCrate()': [0.6, 1.5], 'makeParkedCar(0x46648a)': [1.3, 1.6], 'makeDog()': [0.45, 0.7], 'makeCone()': [0.4, 0.8]
};
const SHARP_MAX = 0.35;   // share of a prop's surface allowed to be plain sharp boxes

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.ico': 'image/x-icon' };
const server = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/, '') || 'index.html');
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});

(async () => {
  await new Promise(res => server.listen(0, res));
  const port = server.address().port;
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 400, height: 300 } });
  await p.route('**/*', r => r.request().url().startsWith(`http://localhost:${port}`) ? r.continue() : r.abort());
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(`http://localhost:${port}/index.html`); await p.waitForTimeout(3000);
  const only = opt('--only') ? opt('--only').split(',') : null;
  const res = await p.evaluate(([PROPS, NOT_PROPS, SCALE, SHARP_MAX, only, gallery]) => {
    window.requestAnimationFrame = () => 0;
    const palSet = new Set(Object.values(PAL));
    const matHex = {};   // textured materials: the hex their texture was made from
    for (const [k, m] of Object.entries(_mat)) { const h = k.match(/^(?:wd|met|flt|clo|lea|msh|cly)(\d+)$/); if (h) matHex[m.uuid] = +h[1]; }
    const listed = new Set(PROPS.map(n => n.split('(')[0]));
    const unlisted = Object.getOwnPropertyNames(window).filter(k => /^make[A-Z]/.test(k) && typeof window[k] === 'function' && !listed.has(k) && !NOT_PROPS.includes(k));
    const items = [];
    for (const n of PROPS) items.push(['prop', n, () => eval(n)]);
    for (const k of CHAIR_MENU) items.push(['chair', k, () => buildChair(k)]);
    for (const k of Object.keys(CHARACTERS)) items.push(['char', k, () => buildStanding(CHARACTERS[k], 'idle', 0)]);
    const out = [], v = new THREE.Vector3(), sc = new THREE.Vector3(), q = new THREE.Quaternion(), pp = new THREE.Vector3();
    let R, S, cam;
    if (gallery) {
      R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, alpha: true }); R.setSize(200, 200); R.setClearColor(0, 0);
      R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.1;
      S = new THREE.Scene(); S.add(new THREE.HemisphereLight(0xfff4e6, 0x4e4740, 0.85)); S.add(new THREE.AmbientLight(0xffffff, 0.12));
      const sun = new THREE.DirectionalLight(0xfff0dc, 0.85); sun.position.set(5, 10, 7); S.add(sun);
      cam = new THREE.PerspectiveCamera(30, 1, 0.05, 500);
    }
    for (const [kind, n, f] of items) {
      if (only && !only.some(o => n.startsWith(o))) continue;
      let o; try { o = f(); } catch (e) { out.push({ kind, n, problems: ['error ' + String(e).slice(0, 80)] }); continue; }
      o.updateMatrixWorld(true);
      let area = 0, sharp = 0; const problems = new Set();
      o.traverse(m => {
        if (!m.isMesh || m.visible === false) return;
        for (let a = m; a && a !== o; a = a.parent) if (a.userData.person && kind === 'prop') return;   // people inside props are checked as characters
        const g = m.geometry; if (!g.boundingBox) g.computeBoundingBox();
        m.matrixWorld.decompose(pp, q, sc);
        const sz = g.boundingBox.getSize(v.clone()).multiply(sc).toArray().map(Math.abs).sort((a, b) => a - b);
        const a = 2 * (sz[0] * sz[1] + sz[1] * sz[2] + sz[0] * sz[2]);
        const mt = Array.isArray(m.material) ? m.material[0] : m.material;
        const lit = mt.type !== 'MeshBasicMaterial' && !mt.transparent;
        if (lit) area += a;
        const isBox = (g.type === 'BoxGeometry') && !(g.userData.lowPoly) && !g.userData.soft;
        if (isBox && lit && sz[0] >= 0.06 && sz[2] >= 0.3) sharp += a;   // plates under 0.06 and trim under 0.3 may stay plain (as in styleProp)
        if (kind !== 'char' && lit && sz[0] < STYLE.minRod * 0.999 && sz[1] < STYLE.minRod * 0.999 && sz[2] > STYLE.minRod * 4) problems.add('rod ' + sz[0].toFixed(3));
        if (g.type === 'CylinderGeometry' && lit && kind !== 'char') {   // people are the reference look, so their parts are not policed
          const P = g.parameters, r = Math.max(P.radiusTop, P.radiusBottom) * Math.max(Math.abs(sc.x), Math.abs(sc.z));
          if (P.radialSegments !== STYLE.sides(r)) problems.add('sides ' + P.radialSegments + '@r' + r.toFixed(2));
          if (P.radiusTop > 0 && P.radiusBottom > 0 && 2 * r < STYLE.minRod * 0.999 && P.height * Math.abs(sc.y) > STYLE.minRod * 4) problems.add('rod ' + (2 * r).toFixed(3));
        }
        if (lit) {
          let hex = null;
          if (m.userData.tint && typeof m.userData.tint.color === 'number') hex = m.userData.tint.color;
          else if (m.userData.tint && m.userData.tint.color && m.userData.tint.color.hex !== undefined) hex = m.userData.tint.color.hex;
          else if (matHex[(mt.userData.softOf || mt).uuid] !== undefined) hex = matHex[(mt.userData.softOf || mt).uuid];
          else if (mt.userData.clothHex !== undefined) hex = mt.userData.clothHex;
          else if (!mt.map && mt.color) hex = mt.color.getHex();
          if (hex !== null && hex !== 0xffffff && !palSet.has(hex) && kind === 'prop') problems.add('colour ' + hex.toString(16).padStart(6, '0'));
        }
      });
      const share = area ? sharp / area : 0;
      if (kind === 'prop' && share > SHARP_MAX) problems.add('sharp ' + Math.round(share * 100) + '%');
      const bb = new THREE.Box3().setFromObject(o), hM = (bb.max.y - bb.min.y) / STYLE.unitsPerM;
      if (SCALE[n] && (hM < SCALE[n][0] || hM > SCALE[n][1])) problems.add('scale ' + hM.toFixed(2) + 'm');
      const rec = { kind, n, problems: [...problems] };
      if (gallery) {
        S.add(o); const c = bb.getCenter(new THREE.Vector3()), d = bb.getSize(new THREE.Vector3()).length() * 0.5 / Math.tan(15 * Math.PI / 180);
        cam.position.set(c.x + Math.sin(0.7) * d * 0.88, c.y + d * 0.42, c.z + Math.cos(0.7) * d * 0.88); cam.lookAt(c);
        R.render(S, cam); rec.img = R.domElement.toDataURL('image/png'); S.remove(o);
      }
      out.push(rec);
    }
    return { out, unlisted };
  }, [PROPS, NOT_PROPS, SCALE, SHARP_MAX, only, !!opt('--gallery')]);

  if (opt('--gallery')) {
    const imgs = res.out.filter(r => r.img);
    const cols = 10, T = 200, rows = Math.ceil(imgs.length / cols);
    await p.setViewportSize({ width: cols * T, height: rows * (T + 18) });
    await p.evaluate(([imgs, cols, T]) => {
      document.body.innerHTML = ''; document.body.style.cssText = 'margin:0;background:#3a3733;display:grid;grid-template-columns:repeat(' + cols + ',' + T + 'px);font:12px sans-serif;color:#e6e1d7';
      for (const r of imgs) document.body.insertAdjacentHTML('beforeend', `<div style="height:${T + 18}px;outline:${r.problems.length ? '2px solid #c8664f' : 'none'};outline-offset:-2px"><img src="${r.img}" width="${T}" height="${T}"><div style="padding:0 4px;white-space:nowrap;overflow:hidden">${r.n.replace(/^make|\(.*$/g, '')}</div></div>`);
    }, [imgs, cols, T]);
    await p.waitForTimeout(500);
    await p.screenshot({ path: opt('--gallery'), fullPage: true });
  }
  await b.close(); server.close();

  const cur = {};
  for (const r of res.out) for (const pr of r.problems) (cur[r.n] = cur[r.n] || []).push(pr.split(' ')[0]);
  for (const u of res.unlisted) cur[u] = ['unlisted'];
  for (const k in cur) cur[k] = [...new Set(cur[k])].sort();
  if (flag('--update-baseline')) {
    fs.writeFileSync(BASE, JSON.stringify(cur, null, 1) + '\n');
    console.log(`Baseline written: ${Object.keys(cur).length} assets with known drift.`);
    return;
  }
  const base = fs.existsSync(BASE) ? JSON.parse(fs.readFileSync(BASE, 'utf8')) : {};
  const fresh = [], fixed = [];
  for (const r of res.out) {
    const known = base[r.n] || [];
    const bad = r.problems.filter(pr => !known.includes(pr.split(' ')[0]));
    if (bad.length) fresh.push(`  ${r.n}: ${bad.join(', ')}`);
    if (known.length && !r.problems.length) fixed.push(r.n);
  }
  for (const u of res.unlisted) if (!(base[u] || []).includes('unlisted')) fresh.push(`  ${u}: unlisted (add it to PROPS or NOT_PROPS in tools/style-check.js)`);
  for (const r of res.out) if (r.problems.length) console.log(`${(base[r.n] || []).length ? 'known' : 'NEW  '} ${r.n}: ${r.problems.join(', ')}`);
  if (errs.length) console.log('Page errors:\n  ' + errs.join('\n  '));
  console.log(`\n${res.out.length} assets checked, ${res.out.filter(r => r.problems.length).length} with drift, ${Object.keys(base).length} in the baseline.`);
  if (fixed.length) console.log(`Now clean, drop from the baseline with --update-baseline: ${fixed.join(', ')}`);
  if (fresh.length) { console.log('\nNew style problems:\n' + fresh.join('\n')); process.exit(1); }
  console.log('No new style problems.');
})().catch(e => { console.error(e); process.exit(2); });

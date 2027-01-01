#!/usr/bin/env node
// Chair Chase style check. Builds every prop, chair, character and crowd figure in
// a headless browser and checks them against STYLE.md:
//   sharp   - too much of the prop is plain sharp boxes (use part.box, not boxM/BoxG)
//   colour  - a colour that is not in PAL (use PAL.name, not a raw hex)
//   sides   - a round part whose side count is not STYLE.sides(radius) (use part.cyl/part.rod)
//   rod     - a leg, rod or frame thinner than STYLE.minRod
//   scale   - height outside the range listed for that asset in SCALE below
//   size    - height more than 8% away from the one recorded in tools/sizes.json. Every
//             prop, racers' chair and person is in that file (metres), all compared with
//             the same standing person, so one thing can't grow or shrink on its own.
//             After a resize you meant, look at it beside a person and run --update-sizes
// and the interface (index.html's stylesheet and markup):
//   ui-palette - the :root first-paint copy of UI_TOKENS is out of step with PAL
//   ui-colour  - a raw colour in the CSS or markup (use var(--name) or rgba(var(--name-rgb),a))
//   ui-radius  - a corner radius that is not var(--r-xs|s|m|l), 50% or 0
//   ui-teal    - a UI token in the teal/cyan range (teal is for AI things only)
//   ui-depth   - a hard-edged shadow (0 Npx 0) not built from the depth tokens
//   ui-icon    - an icon with square or mitred ends/corners (icons are round, see --icon-stroke)
// UI problems have no baseline: the interface is clean, so any of them fails.
// Known drift lives in tools/style-baseline.json. The check fails only on problems
// that are not in the baseline, so drift can only go down. After fixing drift, run
// with --update-baseline to lock the gain in.
//
//   node tools/style-check.js                     check, exit 1 on new problems
//   node tools/style-check.js --update-baseline   rewrite the baseline
//   node tools/style-check.js --update-sizes      rewrite tools/sizes.json
//   node tools/style-check.js --gallery out.png   also render every asset on one board
//   node tools/style-check.js --only makeDesk     just these assets (comma list)
//   node tools/style-check.js --fix-ui            rewrite the :root UI palette copy from UI_TOKENS
// Needs Playwright (require('playwright') must resolve; in a cloud container run
// with NODE_PATH=$(npm root -g)). Serves the repo itself on a free port.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const BASE = path.join(__dirname, 'style-baseline.json');
const SIZES = path.join(__dirname, 'sizes.json');
const args = process.argv.slice(2);
const flag = f => args.includes(f), opt = f => { const i = args.indexOf(f); return i >= 0 ? args[i + 1] : null; };

// Every prop builder with the arguments to build a typical one. A new make*()
// prop must be added here, or the check fails with "unlisted".
const PROPS = `makeFishTank(12);makeLanePool(14, 64);makeTinPail();makeGrandPiano();makeDrumKit('denim');makeGuitar('honey');makeGuitarAmp();makeRollingStack(9, 0);makeRollingStack(9, 1, true);makePartyTable(0);makePartyTable(1);makeBalloonBunch(0);makeBunting(20);makeMirrorBall(1.7);makeDrone();makeTestRobot('bump');makeTestRobot('load');makeTestRobot('seat');makeTestBoard(2.15);makeTestCart();makeRobotDock();makeStartLine('notes');makeStartLine('parcel');makeStartLine('masking');makeStartLine('ribbon');makeStartLine('chalk');makeStartLine('cable');makeSeatChair(PAL.denim);makeFireDoors();makeFireDoors(2);makeSlidingDoor();makeSlidingDoor(-1);makeReadingLamp();makeStaffBadge('INTERN');makeLoosePage();makeSleepingDog();makeOfficeColumn(8.6);makeCoffeeTray();makeLaunchRamp();makeCopierClutter(-1);makeCopierClutter(1);makePlaneTree(0);makeMorrisColumn();makeWallaceFountain();makeMetroEntrance();makeNewsKiosk();makeBistroChair('burgundy');makeBistroTable();makeParisLamp();makeParisBench();makeCityCar('denim');makeFlowerStand();makeSeatScreen();makePartyArch(18);makeDJStage();makePartyBar(20);makeHighTable('paper');makePicnicTable('honey');makeGazebo('brick');makePartyGrill();makeGiantJenga();makeCornhole('denim');makeDeckChair('denim');makeHotTub();makeRoofPool(20, 12);makeFlamingo();makeAwardPodium();makeIceCreamCart();makeTelescope();makeHelipad();makeHelicopter();makePenthouseBay(0);makeHallFan(4);makeCoolingTower(10, 17);makeChillerTank(0);makePenguin(0);makeConsoleDesk(3, 0);makeBeacon();makeCableDrum('plum');makeGPUCrate(0);makeGreatPlug();makeCoreEye();makeWashBrush(5);makeWashRoller(17.6);makeWashCurtain(17.6);makeFoam(0);makeDryer();makeBaySign('CEO', 6, 'burgundy', 'paper');makeBoat();makeHorseBay();makeTrike();makeCoveredCar('oat');makeDeckTube(6);makeBicycle('denim');makePennyFarthing();makeCageRun(12);makeCRT(true);makeOldPile(1);makeCarpetRolls(0);makeOldMascot();makeOldDesk(0);makePump();makeLifeguardChair();makeTollBooth();makeRaisedBarrier();makeBusStop();makeStreetLamp();makeUmbrella('brick');makeParkTree('oak');makeParkTree('birch');makeParkTree('apple');makeFlowerDrift(0);makePond(24, 15);makeDuck();makeTopiaryChair();makeSheeted('chair');makeSheeted('desk');makeClearDesk();makeRoundPod();makeBranchColumn(14);makeKeynoteScreen();makePickersLadder();makeRingModel();makeStockChair(PAL.denim);makeChairRack(2, 3, PAL.terracotta, 0);makeChairPallet(0);makeGiantChair();makeChairHeap(6, 5, 0);makeAssemblyLine(8.8, 0.6, 0);makeDockTruck(0);makeHighBay(2);makeRollerRun(6, 0);makeDeckRail();makeWrapStand();makeAisleSign('7', 'SWIVEL');makeTruss(20);makeBulbString(16, 1.2);makeHackDesk(3, 0);makeBrewTank();makeBrewBar(12);makeBarrelTable();makeStickyWall(8, 4);makeOfficeSlide();makeBallPit(10);makeWorkbench(8);makePegboard(8, 3);makePrototype(0);makeMakerBot();makeNapPod();makeTent(0);makeHammock(0);makeFoodTruck();makeBigFan();makeDesk();makeDeskBank(3, 0);makeLowCabinet(6);makeHangingSign('SALES');makePaperShelf(6);makePigeonholes(6, 3);makeBleachers(12);makeLockerRun(6);makeFoosball();makePoolTable();makeGong();makeSortingTable(6);makeMailTrolley();makeShutterDoor(7);makeBaffleLight(8);makeLibraryShelf(5);makeStage(20);makeFrontDesk();makeLowTable();makeLiftDoors();makeSpeedGate();makeWallClock(1.2);makeMeetingTable(9);makeWallArt('hills', 4, 3);makeWallScreen(0);makeKitchenUnit('coffee');makeKitchenUnit('sink');makeKitchenUnit('fridge');makeKitchenShelf(5);makeKitchenIsland(12);makeBarStool();makePlanterRun(7);makeCanteenTable();makeDomePendant(PAL.terracotta, 1.5, 1);makeRingPendant(2, 2);makeLivingWall(8, 6);makePlant();makeCrate();makeCarton(2,1.5,1.5);makeForklift();makeBigPlant();makeWaterCooler();makeCoolerCart();makeMeetingCalendar();makeMop();makeCheerSign();makeFilingCabinet();makePrinter();makePrinter(true);makeFloorLamp();makeWhiteboard();makeShelf();makePallet();makeCone();makeCubicleDesk(0x88aacc);makeCoffeeMachine();makeVendingMachine();makePhotocopier();makeBreakSofa();makeCoatRack();makeRecycleBins();makeServerRack();makeStandingFan();makeStrayChair();makePingPong();makeArcade();makeBeanBag(0xa8552f);makeStandingDesk();makePhoneBooth();makeScooter();makeParkedScooter();makeRobotVacuum();makeDog();makeCoffeeBoost();makeTree(1);makeHedge(4,1);makePlanter(3,1.2);makeCafeSet(true);makeParasol(0xd29a3a);makeBench();makeWaterFeature(3);makeBikeRack();makeDeliveryBot();makeParkedCar(0x46648a);makePillar();makeWheelStop();makeTicketMachine();makeBankerBoxes();makeEvictedDesk();makeHVACUnit();makeTreePlanter();makeLoungers();makeWaterTower();makePergola();makeGPURack(0);makeCRAC();makeCableRamp();makeCoolantBridge(8);makeRobotArm();makeMopBucket();makeSprinkler();makeCrateStack();makeRacking(3,3);makeSolarArray();makeBenchRun();makeMeetingPod(6,4,3,'',{});makeInfieldPlant();makePhoneBooths();makeLaptop();makeCup();makePhone()`.split(';');
// make*() functions that are not props (or not standalone): skipped, not unlisted.
const NOT_PROPS = ['makeLoose', 'makeTownRing', 'makeTownBlocks', 'makeCubicle', 'makePaperPlane', 'makeBatcher', 'makeDoorBay', 'makeGlazingBay', 'makeLiftLobby', 'makeMotes', 'makeNeonSign', 'makeRacer', 'makeRemoteRacer', 'makeRoomCode', 'makeSeated', 'makeStorageBay', 'makeTaskChair', 'makeTile', 'makeTrainingBoard', 'makeControlWall', 'makeColumn'];
// Expected height in metres [min, max] (world units / STYLE.unitsPerM). The GPU
// rack is oversized on purpose: the AI Data Centre's racks tower over you.
const SCALE = {
  'makeArcade()': [1.6, 2.0], 'makeBench()': [0.42, 0.52], 'makePingPong()': [0.85, 1.05], 'makeVendingMachine()': [1.75, 2.0],
  'makeWaterCooler()': [1.0, 1.4], 'makeFilingCabinet()': [0.9, 1.4], 'makeDesk()': [1.0, 1.5], 'makeServerRack()': [1.7, 2.2],
  'makeGPURack(0)': [2.0, 4.0], 'makeCrate()': [0.6, 1.5], 'makeParkedCar(0x46648a)': [1.3, 1.6], "makeCityCar('denim')": [1.3, 2.0], 'makeDog()': [0.55, 0.85], 'makeCone()': [0.4, 0.8],
  // what people sit on, stand at or stand in: sized to go with the people (STYLE.md, "Sizes")
  'makeBreakSofa()': [0.72, 0.88], 'makeBeanBag(0xa8552f)': [0.52, 0.68], 'makeLowTable()': [0.7, 0.95], 'makeCafeSet(true)': [0.85, 1.1], 'makePhoneBooths()': [2.1, 2.4],
  'makeStandingDesk()': [1.45, 1.75], 'makeWhiteboard()': [1.75, 2.1], 'makeRecycleBins()': [0.6, 0.9], 'makeTicketMachine()': [1.5, 1.8], 'makeParasol(0xd29a3a)': [2.2, 2.6],
  'makeBikeRack()': [0.8, 1.05], "makeBicycle('denim')": [0.9, 1.1], 'makeSeatChair(PAL.denim)': [1.1, 1.3],
  // the racers' chairs and the people
  gaming: [1.2, 1.4], ergo: [1.05, 1.25], boardroom: [1.1, 1.4], folding: [0.85, 1.05], wheelchair: [0.88, 1.1], copilot: [1.1, 1.5], throne: [1.4, 1.7], manager: [1.65, 1.85],
  // held in a hand: close to the real thing
  'makeCoffeeTray()': [0.08, 0.13], "makeStaffBadge('INTERN')": [0.12, 0.18], 'makeCup()': [0.11, 0.16], 'makePhone()': [0.13, 0.17]
};
const sizes = fs.existsSync(SIZES) ? JSON.parse(fs.readFileSync(SIZES, 'utf8')) : {};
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
  const res = await p.evaluate(([PROPS, NOT_PROPS, SCALE, SHARP_MAX, only, gallery, sizes]) => {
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
      let sd = 7; Math.random = () => (sd = sd * 16807 % 2147483647) / 2147483647;      // the same crate every time, so sizes can be compared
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
      const was = sizes[kind + ' ' + n]; if (was && Math.abs(hM / was - 1) > 0.08) problems.add('size ' + hM.toFixed(2) + 'm, was ' + was + 'm');
      const rec = { kind, n, h: +hM.toFixed(3), problems: [...problems] };
      if (gallery) {
        S.add(o); const c = bb.getCenter(new THREE.Vector3()), d = bb.getSize(new THREE.Vector3()).length() * 0.5 / Math.tan(15 * Math.PI / 180);
        cam.position.set(c.x + Math.sin(0.7) * d * 0.88, c.y + d * 0.42, c.z + Math.cos(0.7) * d * 0.88); cam.lookAt(c);
        R.render(S, cam); rec.img = R.domElement.toDataURL('image/png'); S.remove(o);
      }
      out.push(rec);
    }
    return { out, unlisted };
  }, [PROPS, NOT_PROPS, SCALE, SHARP_MAX, only, !!opt('--gallery'), flag('--update-sizes') ? {} : sizes]);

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
  const ui = await p.evaluate(() => ({ UI, UI_TOKENS, PAL }));
  await b.close(); server.close();
  const uiProblems = checkUI(ui);

  const cur = {};
  for (const r of res.out) for (const pr of r.problems) (cur[r.n] = cur[r.n] || []).push(pr.split(' ')[0]);
  for (const u of res.unlisted) cur[u] = ['unlisted'];
  for (const k in cur) cur[k] = [...new Set(cur[k])].sort();
  if (flag('--update-sizes')) {
    const o = only ? sizes : {}; for (const r of res.out) if (r.h) o[r.kind + ' ' + r.n] = +r.h.toFixed(2);
    fs.writeFileSync(SIZES, JSON.stringify(o, null, 1) + '\n');
    console.log(`Sizes written: ${Object.keys(o).length} things.`);
  }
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
  for (const r of res.out) if (!only && r.h && !flag('--update-sizes') && !sizes[r.kind + ' ' + r.n]) fresh.push(`  ${r.n}: no size recorded (compare it with a person, then run --update-sizes)`);
  for (const r of res.out) if (r.problems.length) console.log(`${(base[r.n] || []).length ? 'known' : 'NEW  '} ${r.n}: ${r.problems.join(', ')}`);
  if (errs.length) console.log('Page errors:\n  ' + errs.join('\n  '));
  console.log(`\n${res.out.length} assets checked, ${res.out.filter(r => r.problems.length).length} with drift, ${Object.keys(base).length} in the baseline.`);
  if (fixed.length) console.log(`Now clean, drop from the baseline with --update-baseline: ${fixed.join(', ')}`);
  if (uiProblems.length) console.log('\nInterface problems:\n' + uiProblems.map(x => '  ' + x).join('\n'));
  else console.log('Interface: palette, colours, radii, depth, icons and teal all on-style.');
  if (fresh.length) { console.log('\nNew style problems:\n' + fresh.join('\n')); process.exit(1); }
  if (uiProblems.length) process.exit(1);
  console.log('No new style problems.');
})().catch(e => { console.error(e); process.exit(2); });

// The interface: every colour comes from UI_TOKENS (PAL colours), every corner
// from the radius tokens, and only AI things are teal. See STYLE.md.
function checkUI({ UI, UI_TOKENS, PAL }) {
  const file = path.join(ROOT, 'index.html');
  let src = fs.readFileSync(file, 'utf8');
  const out = [];
  const rgbOf = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const line = (s, i) => s.slice(0, i).split('\n').length;
  // 1. The first-paint copy between the ui-palette markers.
  const A = src.indexOf('/* ui-palette:start'), B = src.indexOf('/* ui-palette:end */');
  if (A < 0 || B < 0) return ['ui-palette markers missing from :root in index.html'];
  const want = Object.keys(UI).map(k => `--${k}:${UI[k]}; --${k}-rgb:${rgbOf(UI[k]).join(',')};`);
  if (flag('--fix-ui')) {
    const head = src.slice(A, src.indexOf('*/', A) + 2), rows = [];
    for (let i = 0; i < want.length; i += 3) rows.push(want.slice(i, i + 3).join(' '));
    src = src.slice(0, A) + head + '\n          ' + rows.join('\n          ') + '\n          ' + src.slice(B);
    fs.writeFileSync(file, src); console.log('UI palette copy rewritten from UI_TOKENS.');
  } else {
    const block = src.slice(A, B);
    for (const w of want) if (!block.includes(w)) out.push(`ui-palette ${w.split(':')[0]} should be ${w} (run --fix-ui)`);
    for (const m of block.matchAll(/--([\w-]+?):#/g)) if (!(m[1] in UI)) out.push(`ui-palette --${m[1]} is not in UI_TOKENS`);
  }
  for (const [k, r] of Object.entries(UI_TOKENS)) if (!(r.split(/[+-]/)[0] in PAL)) out.push(`ui-palette ${k}: '${r}' is not a PAL colour`);
  // 2. Raw colours in the stylesheet (outside the copy) and in the page markup.
  const s0 = src.indexOf('<style>'), s1 = src.indexOf('</style>');
  const css = src.slice(s0, A) + ' '.repeat(src.indexOf('/* ui-palette:end */') - A) + src.slice(src.indexOf('/* ui-palette:end */'), s1);
  const markup = src.slice(s1).replace(/<script[\s\S]*?<\/script>/g, m => m.replace(/[^\n]/g, ' '));
  const RAW = /#[0-9a-fA-F]{3,8}\b|rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+[^)]*\)/g;
  for (const [txt, off] of [[css, s0], [markup, s1]]) {
    for (const m of txt.matchAll(RAW)) {
      const ln = txt.slice(txt.lastIndexOf('\n', m.index), txt.indexOf('\n', m.index));
      if (/^rgba\(\s*0\s*,\s*0\s*,\s*0\s*,/.test(m[0])) continue;      // shadows: see-through black is fine
      if (/^#000(000)?$/.test(m[0]) && /mask/.test(ln)) continue;          // mask alpha, not a colour
      if (txt === markup && !/(fill|stroke|style|color)\s*[=:]/.test(ln)) continue;
      out.push(`ui-colour ${m[0]} at index.html:${line(src, off + m.index)} (use var(--name))`);
    }
  }
  // 3. Corner radii.
  for (const m of css.matchAll(/border(?:-[a-z]+)*-radius\s*:\s*([^;}]+)/g)) {
    const bad = m[1].replace(/var\(--r-(xs|s|m|l)\)|\b0\b|50%|!important/g, '').trim();
    if (bad) out.push(`ui-radius '${m[1].trim()}' at index.html:${line(src, s0 + m.index)} (use var(--r-xs|s|m|l), 50% or 0)`);
  }
  // 3b. Toy depth: a hard-edged shadow is the edge of a chunky piece, so its
  // height comes from --depth / --depth-hover / --depth-press / --card-depth.
  for (const t of ['--depth', '--depth-hover', '--depth-press', '--card-depth', '--icon-stroke', '--icon-round'])
    if (!new RegExp(t + '\\s*:').test(css)) out.push(`ui-depth token ${t} missing from :root`);
  for (const m of css.matchAll(/box-shadow\s*:\s*([^;}]+)/g))
    for (const part of m[1].split(/,(?![^(]*\))/))
      if (/^\s*(inset\s+)?0\s+\d+(\.\d+)?px\s+0(\s|$)/.test(part) && !/^\s*inset/.test(part))
        out.push(`ui-depth '${part.trim()}' at index.html:${line(src, s0 + m.index)} (use 0 var(--depth) 0 <edge colour>)`);
  // 3c. Icons: round ends and corners only.
  for (const m of markup.matchAll(/stroke-line(cap|join)="(?!round")[^"]*"/g)) out.push(`ui-icon ${m[0]} at index.html:${line(src, s1 + m.index)} (icons are round)`);
  // 4. Teal is for AI things: only a token named ai* may be teal or cyan.
  for (const [k, h] of Object.entries(UI)) {
    const [r, g, b] = rgbOf(h).map(v => v / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    if (mx - mn < 0.12 || !mx || /^ai/.test(k)) continue;   // tokens for AI things (ai, ai-hi...) may be teal
    let hue = mx === r ? ((g - b) / (mx - mn)) % 6 : mx === g ? (b - r) / (mx - mn) + 2 : (r - g) / (mx - mn) + 4;
    hue = (hue * 60 + 360) % 360;
    if (hue > 150 && hue < 205) out.push(`ui-teal --${k} ${h} is teal/cyan; that colour belongs to AI things`);
  }
  return out;
}

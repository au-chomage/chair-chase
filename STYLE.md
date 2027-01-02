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
| Detail | Detail where the camera is. Beside the lane a prop has its real parts, joints and seams; far off the same piece keeps its outline and colours with fewer sides. | Three levels, see "The furniture kit" |
| Materials | Matte (Lambert with grit). Gloss only on racers' chairs, and on the real metal parts of furniture-kit pieces. Textures soft and large-scale, never photo-like. | Use the SURFACE-based `wood`, `metal`, `felt`, `cloth`, `clay` |
| Palette | Wardrobe neutrals and autumn accents, terracotta as the signature colour. | Every colour is a `PAL` name. No raw hex in props |
| Glow | Self-lit colour only for screens, lamps, pickups and ability effects. Teal and cyan belong to AI things (ChairGPT, Data Centre, robots). Neon signs, coves and other abilities use warm glows; the Applied AI Engineer's reboot is terminal green. | `glowMat` |
| Light | Each map has its own hour, all warm-leaning and soft. Cool light is a fill, never a map's main colour. The Open Office keeps its PR 5 lighting. | `LIGHTING` |

### Sizes

People are the measure. A standing person is 3.33 units, 1.75 m, and everything else in the
game is the size it would be beside that person: chairs, furniture, doors, vehicles, held things.

- **Seats.** A seat top is 0.94 units (0.49 m) off the floor, with the feet on the floor. A person from
  `makeSeated` at y 0 sits on exactly that. For any other seat pass its height as the last argument
  (`makeSeated(cfg, lod, sit, live, seat)`), and the legs reach the floor by themselves. Never scale a person to fit a seat.
- **Racers' chairs** are modelled at their own scale and shown at `CHAIR_K` (0.72), inside `buildChair`.
  `ud.shell` is the chair at that scale and `ud.top` holds the rider at full size, so anything fixed to the
  chair goes in `ud.shell` and anything a person touches is in world units. They are the same size in races,
  scenes, menus, the lobby and After hours: move the camera closer, don't enlarge the chair.
- **A chair fits the body in it**, not only its height: the seat ends just behind the calves, the armrests are
  0.2 m above the seat so that a forearm lies on them, the back holds the shoulders, and a headrest is at
  `HEAD_REST`, behind the widest part of the head. `SEAT_FIT` says how somebody sits in each chair: hands, feet, how
  far they lean back (`up`), and `rest`, the front of its headrest, where everybody's own head and hair then lies.
- **Desks and tables** are 0.72 to 0.76 m high, bars and high tables 1.05 to 1.25 m, doors about 2.3 m.
- Set a prop's size once, inside its builder: `sized(group, k)` for all of it, `tall(group, k)` for its height
  only, `STOCK_K` for warehouse and visitors' chairs. Never scale it where it is placed: the same prop must
  be the same size on every map.
- Landmarks may be giant on purpose (the topiary chair, the core's eye, the giant chair, the GPU racks), and then clearly so.
- A prop's collision circle or solid must be changed with its size, and the lane must
  stay as wide as it was.
- Anything held in a hand or standing on a table (cups, badges, plates, bottles, fruit) stays close to its real size:
  a mug is 0.17 units across, a big cup 0.2, and a phone 0.16. Compare it with the hand and the head beside it. If a
  message on it must be read, bring the camera closer; don't make the thing bigger. Pickups in the lane are the exception.
- `tools/sizes.json` holds the height in metres of every prop, chair and person. The style check fails when one
  of them changes by more than 8%. After a resize you meant, look at it beside a person and run
  `node tools/style-check.js --update-sizes`. `SCALE` in `tools/style-check.js` holds real-world ranges for the main ones.

Standing decisions: the logo stays blue (a soft denim blue since Dec 2026, not
teal, so the logo is not mistaken for an AI thing); no new on-screen text pop-ups (prefer
in-world or audio cues); no god rays unless asked.

## The standard

Every object in the game gets the same care, however small. Before calling one done, ask: **have you
ever seen a real one like that?** If not, rebuild it.

- Look up how the real thing is made, what holds it up and what it is fixed to, then build that.
- Look at it close up from the front, the side and the back, and from where the player passes it.
- Look at it in every combination it can appear in: every chair, every character, empty and ridden,
  standing still and moving, near and far.
- Look at it in its place on the map too. Most faults are where two things meet: a lamp inside a
  pipe, a gap between two shelves, a post that stops short of its beam.
- Shapes that swell or live are one smooth skin. Anything with a clean edge is its own part, because
  colour painted on a coarse mesh gives a ragged edge.
- It must cost no more than what it replaces. Measure at many points round the lap (about 60), because
  a few points can mislead.

## The interface

Menus, HUD and cards are part of the same world: charcoal panels, terracotta for
actions, honey for highlights, the cream label-tape titles.

- **Colours come from `PAL`.** `UI_TOKENS` in `index.html` names every UI colour
  as a `PAL` colour, or one stepped toward paper (`'linen+50'`, N% lighter) or soot
  (`'charcoal-30'`) for the lighter text and darker panels a dark screen needs.
  In CSS use `var(--clay)`, or `rgba(var(--clay-rgb), .4)` when it must be
  see-through. In script use `UI.clay` (`'#rrggbb'`), `UIHEX.clay` (number) or
  `uiRgba('clay', .4)`. The only raw colours allowed are see-through black for
  shadows and `#000` inside a mask.
- **The `:root` copy is generated.** The stylesheet keeps a first-paint copy of the
  tokens between the `ui-palette` markers; `applyUIPalette` writes the real values
  over it on load. After changing `UI_TOKENS` or `PAL`, run
  `node tools/style-check.js --fix-ui`.
- **Corners** are `var(--r-xs)` 2px, `var(--r-s)` 4px, `var(--r-m)` 7px or
  `var(--r-l)` 10px, or `50%` for round things.
- **Toy depth.** Buttons and cards are chunky pieces: a light top lip, an edge
  of their own darker colour underneath (`--clay-deep` under terracotta, `--soot`
  under charcoal) and a soft drop below that. The edge is `var(--depth)` 5px,
  `--depth-hover` 7px when lifted, `--depth-press` 2px when pressed, and
  `--card-depth` 4px under cards and sheets. A new button gets it by being a
  `button.go` (`.alt` for the charcoal one). Any hard-edged shadow (`0 Npx 0`) must
  use these tokens.
- **Icons** are 24-unit SVGs drawn in `currentColor` with one stroke,
  `--icon-stroke` (2.6), and round caps and joins. Filled glyphs get a thin
  `--icon-round` outline so their corners are soft; filled bars get rounded
  corners instead. The stylesheet applies all of this, so a new icon only needs
  `viewBox="0 0 24 24"` and `currentColor`. Never square or mitred ends. The share
  sheet's app logos are other companies' marks and are left as drawn.
- **Each map has one symbol** (`TRACK_ICONS`): a single thing you remember from it, such as the
  desk lamp or the parasol, never its circuit, which at that size is a squiggle. One colour, a few strokes,
  readable at 26px, with a finer line (2.1) because they are shown larger than other icons. The circuit's shape belongs on the in-race minimap.
- **Teal is for AI things** in the UI too (ChairGPT's card and icon). Your own
  ability card has a honey edge, a rival's a red one. Only a token named `ai*` may
  be teal. Character ability colours are effect glows and keep their own tints.
- **The title screen** has one wide terracotta button, Quick race, and the other ways to play as three small cards
  under it, each a name and a line of one or two words. The name tag, settings and sound sit along the top. Upright, the
  buttons are at the bottom and the racer you last picked sits clear of everything in the middle (`MenuStage.aim`), so
  nothing new goes there. Something not made yet is a dashed, muted card with a padlock and "Coming soon".
- **The share card is a photo** (`Curtain.photo`, `drawShareCard`): you in your chair over the finish line, taking your
  result the way your character does, with place, track, best lap and HR complaints over the title screen's fall of
  shade. Upright type, no stripes. A dark map gets more light on the face (`FLASH`).
- **Race messages are one card** (`AbilNotes.push`): abilities, traps, drifts and the throne taking the lead all
  use it. Never float loose text over the road. Something that happens every corner, like a drift, is `minor`:
  short, rewritten in place, and never pushes out an ability or a trap.
- **The race HUD stays quiet**, because it is read at speed out of the corner of the
  eye. Every piece is a flat, see-through charcoal panel (`--slab`), without the toy edge
  menu buttons have. Nothing loops, pulses or glows. A meter is dim while it fills and
  turns solid only when you can use it. Each rival has one colour (`RIVAL_COLS`), the same
  on the map and in the order list; terracotta is you. Numbers that change all the time
  show tenths at most.
- The logo is the denim-blue lettering on its dark outline; the favicons, the
  iPhone icon and the social preview use the same blue. Don't hue-shift it again.

## Story mode

Chapters, rules, rivals and prizes are the `STORY` table in `index.html`; `Story` keeps the progress and the
rules, `Cut` plays the scenes in `SCENES`.

- **Scenes are played by the real people on the real floor**: same bodies, faces, chairs and light as the race.
  Say what a shot must show (`at`, `w`, `v`) and the camera finds its distance, on a wide screen and an upright phone.
- **A scene is acted, not told.** About 20 seconds before a duel, 30 to 40 after it, up to a minute to open the story.
  The time goes to looks, pauses, props and moves; lines stay short, one thought each, no em dashes. One tap skips.
- **Every scene moves the story**: what the Intern wants, what the other one stands to lose, and a question left open.
- **Every race has a scene before it** that says why you are there: whose floor it is, what changed, what you race for. Never
  start one cold. The rules of the story are said once and then kept: every department has a race, the best two go on, the winner
  races the CEO; the Consultant decides until then; the CEO will not sign her plan, so she needs the next one to; the list says who
  has to go. Whoever races you again says what they want this time.
- **Small things carry the story**: the badge with an empty Name line (`makeStaffBadge`), the folding chair the CEO
  knows, a message on a phone. Show them close (`K.close`, with `eyes` for whose look it is), readable on a phone.
- **A scene plays each time you enter a race, until you have finished that race once.** A retry goes straight to racing.
- **Watch scene is offered only for a scene already seen** (`S.seen`). Never hint at one that has not been.
- **People keep their feeling while they talk** (`talk-` faces), listeners react, and hands and chairs make their
  sounds (`fx`, `Sound.foley`).
- **Everybody moves like themselves.** `Acting` (above `Cut`) turns a pose into a performance: a small wind-up, the
  eyes before the head before the body, weight on one leg, planted feet, breathing, lips that follow the letters.
  `MANNER` says how a person carries themselves (the Freelancer loose and quick, the Manager upright), `FEEL` where a
  feeling sits in the body. A new character needs a row in `MANNER`; a new face that changes the posture, one in `FEEL`.
- **The people around follow the story.** In a scene nobody notices racers. They cheer on the fx `cheer`, gasp on the fx
  `gasp`, stop and watch when the music is tense (`TENSE`), and otherwise get on with their day. Arms up is for a win.
- **Give each line its own beats.** `beats([t, pose], ...)` and `sees([t, target], ...)` change the pose and the look with the
  thought, not with the shot. Let a face drop when nobody is looking: what somebody hides is what makes them real.
- **Hands really touch things.** A hand that meets a chair, a bag or another hand gets a point to reach (`r0` left, `r1`
  right, in the scene's own coordinates). Never aim a fist bump by eye.
- **People should be loved or hated for what they do.** The Freelancer is the friend (the fist bump, the bag left on your
  chair), so that what she does later hurts. The Consultant smiles a little and never quite looks at you.
- **Words go in a speech bubble** beside the head of whoever says them (`speak` in `Cut` finds the place: near, off
  every face, clear of Skip), word by word while the mouth moves. The shot leaves room over the heads for it.
- **Every scene has music** from `SCORES` in `Sound`, never the race's: a shot names its cue (`music`) and the cue
  starts there. The Intern has a tune (G C D E): hopeful, warm with a friend, alone and minor when something is wrong.
- **The film band** (`filmBand`: bows, a soft piano, short strings, one low drum) plays in scenes only. The office, the menu and the races never use it.
- **A button says where it goes**: `Next: The Manager`, `All chapters`, not `Story` or `Continue`.
- **Never give away what is ahead.** A chapter has a title from the story, never the name of its floor or a hint of
  where it is. A locked chapter is a lock and a number, a locked race is `Race 2`. The face of a chapter's rival
  appears once they are beaten.
- **Cut inside the shot.** `cam: cuts([0, a], [2.5, b])` gives one shot several set-ups while the acting plays on: where we
  are (from the side, a little low), then past a shoulder to whoever talks, then the face it lands on. Cut on a line, a look
  or a hand, never in the middle of a word, and give each set-up about two seconds or more. Whoever speaks is in the picture,
  if only from behind.
- **Frame people, not places.** `K.on(who)` is a head and shoulders, `K.over(who, past)` the same past somebody's shoulder;
  both follow the person and fit every screen. Don't shoot past somebody who is still walking, past the back of an office chair or from
  in front of a chair somebody is pushing: use `K.on`. Stay on the near side of the two of them, so nobody swaps sides.
- **Nothing is nailed down.** `push` moves in, `drift` swings round a little, `to` goes somewhere.
- **Soft backgrounds are for High only** (`Post.lens`, set by `focus` in `Cut`). What the shot is of is sharp; `who` on a camera says who,
  otherwise it is everybody in the picture. Three quarters as strong as in the trailer. A slow machine loses it by itself.
- **Before a race they roll up to the line** (`roll: [when, who]`), together and low in the picture.
- **Two people talking face the camera a little.** Eyes and a part turn of the head say who they look at. Check
  every shot up close: hats hide brows, so use `guilt`, not `worry` or `lose`, for somebody under a beanie.
- **You are always the Intern.** The scenes are about them, so the story never offers anybody else. Rewards are
  chairs and personal touches; their clothes are the player's to choose.
- **The Intern does not speak** until the last scene (`monday`), and then asks the question nobody asked them. The
  name on the badge is the one typed on the title screen; without one, the ending waits and asks (`ask`, `named`).
- **The last scene of a chapter says where you go next, and why** ("The warehouse, tomorrow."), in somebody's words. It
  is the one place a floor is named ahead of time: the chapter list still keeps it secret.
- **ChairGPT is a character.** It has no lines: it looks at you by turning, copies your head with a tilt of the whole chair
  (`g.rotation.z`), and its scenes are `dread` and `dusk`.
- **Everybody is called by their job** until `monday`. Only the Freelancer gets a name before that (Maya, on the staff badge she
  betrays you for, and she says why it matters). In `monday` they all have one: Thierry (Manager), Julian (Co-Founder), Mathilde
  (Consultant), Tomas (engineer).
- **Wide shots need `far`** (18 to 25) or an upright phone cuts people off at the sides. A `live` shot keeps the room
  itself going (the eye in the data centre) and lifts the light on faces a little.
  `dusk: 0.2` leaves a fifth of the light on, for a floor after six.
  Where a face still can't be read, `lit: 0.5` on the shot brings the room's side lamp round to the camera. Never add a light.
- An upright phone puts the camera far back, where a sofa or a screen may be standing. Give the place a `deep` (how far back it is clear) and the camera stops there and takes a wider lens. Look at every new scene on a phone.
- **An empty chair is a rival too**: `'ai'` in `rivals` is ChairGPT with nobody on it.
- **The race display gets one short goal** over the order list and, for a stage with its own rule, one meter.
- The story has its own chair, person and personal touch. It never changes the quick race's picks or the leaderboard.
- **Erasing asks first.** Start over is an ordinary charcoal button; it puts Keep and Erase in the place of the card's buttons, with
  Keep in terracotta where the finger already is, so a double tap never erases anything.
- **The trailer plays on the laptop on the cubicle desk** (`Trailer`). Watch trailer moves the camera in on its screen, the lights go
  down, and the film (`media/story-trailer-hd.mp4`, a smaller `.mp4` for phones, a `.webm` and a still) is laid exactly over the picture. It is fetched only when asked for.
  The Employee of the Month's monitor is never used for it. The film shows chapter 1 and raises questions; what comes later is at most
  an image nobody explains. It is filmed from the real scenes, so film it again when the people or the opening change.

## After hours

One long ride through the empty office at night. `HOURS_ROOMS` lists the rooms, `HOURS_DRESS` fills them,
`Hours` lays them end to end and drives, `HOURS_SKY` is the clock. Five rooms stand at a time; entering one
hands the last back and sets it down again far ahead, so nothing loads during the ride.

- **Nothing asks anything of you**: no choosing, timer, rivals, abilities or words on the picture, only faint pause and
  POV buttons and your own face on the team call, without its name tag. The chair goes only while you push, rolls to a stop when you let go, and backs up or swings round on the
  spot. Pushing without steering, it follows the lane. Bumps are never loud.
- **You ride with somebody.** The face on the call answers the ride (`Hours.feel`): `felt()` says what a thing you roll
  through does to it. Now and then it looks out at the town, and always at whoever is still about. `r.push` drives the
  feet; without it the whole rider disappears.
- **Everything is solid.** Never slip the chair through furniture to free it. Whatever stands where the chair can reach
  needs a `solid` or an `ob` as wide as it looks, leaves included.
- **So are people.** Anybody standing, sitting or strolling is met by `bumpPerson` (`PERSON_R`), so a new kind of person needs
  a `{ px, pz }` in `crowd`, `sitters` or a routine's `who`. Whoever walks across the track is bowled over (`FALLS`), gets up and leaves.
- **Nothing appears or goes while it can be seen**, and the call looks behind you. The doors (`makeSlidingDoor`) wait in
  the wall, slide shut in about three seconds once you are well through, and only then is the last room taken away. They
  open again if you come back first. Nothing on them may stand out past the wall's face.
  Lamps go the same way: `rideLights` turns each one down before its light is lent to another. Pictures keep clear of the
  door frame by themselves (`art` in `buildHours`); anything else on a doorway wall has to be placed clear of it.
- **A room is a box you enter at `x` 0 on the south side** and leave through `out`; the lane between is made from
  `via`. Keep 2 units clear of the lane, and lamps off it. Every room has the things that are always there (`b`) and
  two dressings (`v0`, `v1`) that take turns. Give each something to roll through, somebody asleep, or a different corner.
- **Each of the twenty rooms is a place you could name in one word**, with one thing in it no other room has. A new room needs both.
- **What you roll through** is a kind in `LITTER`: `reset` lays it out, `tick` moves it, and it makes one soft sound of its own. Balloons
  and anything else that travels must be kept out of the walls, the furniture and the doorway.
- **A glass roof** (`roof: true`, and `lay` with a null tint) leaves the ceiling to the room. The rain is then close wherever you are.
- **Water glows, softly.** The tanks and the pool are the one cool light: `hoursTank` and `hoursPool` are painted on a flat pane and
  follow your eye, `hoursRipple` is what they throw on the floor and ceiling. Denim blue, never teal, and dimmer by day.
- **`in` draws the sides closer.** Things that belong together go in `bunch`, or they are squeezed into each other.
- **Dark with pools of light.** Most lamps are off; one left on throws a pool, then there is dark until the next. The
  town and the rain are painted on the panes (`hoursPane`), so a room behind a window never shows.
- **Puddles and the mop only on hard floors.** Carpet gets paper, wood and stone get anything.
- **The floor is the music.** A room names its floor (`carpet`, `wood`, `tile`, `lino`) and how far apart its joints
  tick (`tap`); each chair has its own voice (`RIDE_VOICE`). The tune (`THEMES.hours`) has no beat,
  except for a minute and a half of soft lo-fi about every two minutes (`lofi`), which drifts in and out and never starts or stops short.
- **The rain stays under the tune**, even with your ear to the glass (about 8 dB). It is made of separate drops
  (`rainBuild`), swells with the wind and comes from the side the window is on. Thunder is far off and slow, never a crack.
- **The board counts time, distance and sunrises** (`Hours.bank`), never while paused. A new chair or person must be
  on the score server's lists too.

## How to build a prop

Furniture, machines, plants, vehicles and anything else seen up close is made with **the furniture kit** (next
section). All seven maps, the cubicle and the lounge use it. The boxes and cylinders below are for plain things:
walls, plates, signs, far scenery. Either way the prop goes in `STYLED_PROPS` and `PROPS`.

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

## The furniture kit

Every map's props are built to the standard of the racers' chairs, with the same hardware. Look at a real
one, and build the parts that hold it up.

- **One description, one mesh.** `kitMesh(key, H => { ... }, tint)` runs the description three times
  and gives one merged, vertex-coloured mesh per level of detail. A detailed desk is one draw call,
  plus one each for its timber and its screens.
- **`H` is a `KitHardware`**: `tube`, `lathe` and the rest from `ChairHardware`, plus `slab` (a board
  with rounded corners and a soft edge), `pad` (a cushion with a smooth crown), `at` (put
  a group of parts somewhere) and `shade` (darken toward the floor). Ready parts: `kitCaster`,
  `kitStar`, `kitMonitor`, `kitKeys`, `kitMug`, `kitPapers`, `kitLamp`, `kitPedestal`, `kitLegs`,
  `kitFront` (a door or drawer front), `kitPull` (a handle), `kitBooks`, `kitParcel`, `kitPlate`, `kitCup`.
- **Everything is joined**, as on the racers' chairs: a leg runs into the top, a screen stands on its
  foot, a caster has a stem. Drawers have a gap round them and a handle, tops have a thickness.
- **Three levels.** `H.lv` is 0 beside the lane, 1 across the room, 2 far off. A level may drop
  small parts and sides, never change the outline, the colours or where an edge is. Aim for about
  5,000, 1,500 and 300 triangles for a chair or a desk, and less for anything drawn by the hundred.
  Each copy fades from one level to the next by itself (`LodSet`), and casts the shadow of the level
  below.
- **Colours.** `KIT_TINT` paints a part in the copy's own colour, so chairs of six colours are one
  draw. `KIT_WEAVE` as the gloss is woven mesh. Timber goes in `kitWood`, which lays every `PAL` wood
  colour over one oak grain. Pictures on screens go in `kitScreens`, from the shared sheet
  `KIT_SCREENS`.
- **Cardboard is `makeCarton(w, h, d)`.** Crisp edges, tape over the seam, a label, two arrows. It
  stretches three drawn shapes to any size, so a shed full of boxes is three pieces. Pallets are
  `palletWood`, racking is `rackSteel`. Things that repeat along a line (a roof truss) are one bay, repeated.
- **Things with one outline all along** (a slide's trough, an awning, tent canvas, hammock cloth) are
  `kitSweep(H, path, outline, colour, gloss)`; the colour can change step by step, for stripes. Tyres and
  castor wheels are `kitTyre`, hoops and wire cages `kitRing`, a glass of beer `kitPint`.
- **Something strung up by the hundred** (bulbs, flex) keeps its plainest shape at every distance:
  set `geometry.userData.many = 99`. Make that shape round enough to pass overhead.
- Anything that changes shape along its length (a car body, a hull, a dust sheet) is `kitLoft(H, rings, colour, gloss)`:
  one closed ring of points per station, all with the same count. Cars come from `CARS` + `kitCar`; keep a car's lamps
  at its `lampX`, `lampY` and `end`, because the alarm trap lights up those spots.
- **Greenery is never a plain green ball or box.** A tree or bush is `kitCrown` (lumps with a coat of leaves), a hedge or
  topiary is `kitClipped`, a trunk `kitTrunk` + `kitBough`, flowers `kitBloom`, pond stones `kitStone`. The leaves kept far
  away are ones that were already there close up, so the change of detail doesn't show; `many: 0.72` keeps trees detailed for longer.
- **Pipes and machines are joined, not stuck on.** Two lengths of pipe meet in a `kitFlange`, a wheel that opens something is
  `kitValve`, a gauge is `kitDial`. What repeats side by side (server racks) crosses its own edge at the same height on every
  copy, so pipes and cables run on. Lights that blink stay separate small pieces; everything else is one mesh.
- **Cloth hangs.** A seat, awning, parasol or tent roof is `kitCloth` or `kitSheet` (both sides of it drawn), with a hem or
  scallops, and sags between what holds it. A striped or coloured one takes its colour from the copy (`KIT_TINT`).
- **Tables are laid.** Drinks are `kitDrink`, bottles `kitBottle`, food `kitBurger`: part of the table's own mesh, never loose.
- **Hoops round staves** (hot tub, water tower) are `kitHoop` far away, on the staves' corners, so they don't sink in.
- Things people read as balls (eyes, heads) are `kitBall`, which stays round far away; `H.ball` turns into a cone.
- **Tape, labels and holes are `H.face`,** one flat rectangle, not a thin box.
- **A profile for `lathe` that is open at both ends** needs its axis points (`[0, y]`) or it turns inside
  out. Only a plain wall of two points, bottom to top, faces out without them. A flat disc is
  `[[0, y], [r, y]]` to face up and the reverse to face down. A shallow dish (a speaker's cone) needs a back as well.
- **Start trunks and feet at y 0.1.** The contact shadow lies at 0.12 and paints anything lower black.
- **Plants have real leaves.** `kitPlant(H, kind, ...)` grows one of `PLANTS` (snake, fern, broad,
  trail, coin, bush, fig, paddle, monstera) and `kitPot` makes its pot. No indoor plant is a lump of
  green balls. Leaves are thick enough to read from a chair, come from stems, fold along the middle
  and move a little in the air. Mix two or three kinds in a planter, tall ones at the back.
- **Big leafy pieces** (the living wall) keep every leaf in the same place at every level. If leaves
  move between levels, the change shows, however long the fade.
- **Lit parts** (a vending machine's window, a button, a cabinet screen) use `KIT_GLOW` as the gloss.
  They are drawn at their own colour's brightness, with no extra light or draw call.
- **Lamps** have a ceiling rose, a cord, a shade with a lit inside (`H.inside` turns a surface to face
  inward) and a bulb. Build one lamp at a size of 1 and scale it, as `makeDomePendant` does, so every
  lamp on a floor is the same few draws. The same goes for clocks and anything else made in many sizes.
- **Things on walls** stand off the wall: art sits back inside its frame, a screen has a bracket.
- Keep the piece's old size and `userData.radius`, or it will stick into the lane. Keep the number and order of its
  `Math.random()` calls too (use `_srng` for anything new), or the rest of the map moves and online players see different maps.
- **Detail must not cost speed.** Measure draw calls and triangles round the lap on all seven maps, before and after,
  since pieces are shared. If a map got heavier, trim it. A change of level must not be noticeable from the lane.

## Traps, water and things that get loose

- **An armed trap is marked with office things**: tape round the spot (`trapTape`) and a sticky note with an arrow (`trapNote`), and
  the prop fidgets. When it fires the note comes off and flutters down. Never a floating shape, a ring or a flashing disc.
- **The thing itself does it**: the printer's lid claps and the paper comes out of it, the bucket tips and the water runs out of it.
  What slows you on the floor must be visible on the floor (`trapSlick`), and come from where it was spilt.
- **All water is `Wet`**: `Wet.spill` is a puddle that runs out, ripples and dries, `Wet.throwOut` and `Wet.drop` are drops. Coffee
  is the same drops in brown. Never a flat coloured disc.
- **Anything that rolls or is knocked about** is `makeLoose` + `Loose.step`/`Loose.knock`: it has a weight, goes over its edge, lands on a side.
  `laneAt` gives a smooth way along the road. Anything with wheels faces the way it is going.
- **Only heavy things stop a chair** (desks, forklifts, plants in pots, wheel stops). Something light standing on the road has
  `userData.light` and goes through `LightThings.stand`: it flies off, costs a little speed (`keep`) and is stood up again out of sight.
  A thing that is not a box lists the points it touches the floor with (`pts`) and the ways it can come to rest (`rests`).
- Effects roll their own dice (`Wet.R`), never the seeded ones.

## Loose paper and arrows on the floor

- **Every loose sheet is one of `Papers`**: one mesh for all of them, whatever the map. `Papers.lay(x, z)` leaves a
  page on the floor for the whole race, `spawnPapers` throws a handful, and `sheetMesh` makes the same pages for After hours.
  Never add a flat plane with a page on it.
- **Paper comes from somewhere** (a copier's tray, a box somebody hit), bends as it falls, slides the last bit, and lies
  with a corner or two up. A chair going by lifts it. It never hangs in the air, shrinks away or crosses the lens.
- **An arrow on the floor is made of what the floor is made of** (`WAY`, `wayMat`): green terrazzo edged in brass in the office, a
  stencil in the warehouse, tape at the Startup, slate at Headquarters, road paint on Level -3, line paint on the Rooftop,
  lights under glass in the data centre. One on the start line, and at most five more, each before a bend. A new map needs its own.
- **The start line is never a racing line**: no checks, flags or hazard stripes, here or anywhere. Colleagues have just made it
  out of what was lying about (`START_LINES`, `makeStartLine`): sticky notes in the office, parcel tape in the warehouse, masking tape
  at the Startup, an opening ribbon at Headquarters, parking bays on Level -3, chalk and streamers on the Rooftop, patch cables in the
  data centre. It is one clear band across the whole lane, lit by the room, and what stands up is beside the lane. No writing on it.

## Checks

Run before every PR that touches art or the interface (needs Playwright). GitHub
Actions also runs it on every pull request and push to `main`
(`.github/workflows/style-check.yml`); a red check means drift, and the failed run
uploads a gallery of every asset with the drifting ones outlined.

```
node tools/style-check.js                      # fails on new drift
node tools/style-check.js --gallery out.png    # every asset on one board, drift outlined
node tools/style-check.js --update-baseline    # after fixing drift, lock it in
node tools/style-check.js --fix-ui             # regenerate the UI palette copy in :root
```

`tools/style-baseline.json` lists drift that already existed. The check fails only
on problems that are not in it, so drift can only go down. A new `make*()` prop
must be added to `PROPS` in the script. The interface has no baseline: any raw
colour, off-token corner or shadow edge, square icon end, stale palette copy or
non-AI teal in the UI fails.

## Rooms (the Open Office, The Startup, the Warehouse, Headquarters, Level -3 and the AI Data Centre)

These maps are one floor of a building, not a hall. `BUILDINGS` in `index.html` holds
each floor's areas (`plan`) and the openings between them (`doors`). `buildRooms`
furnishes the office, `buildLoft` the Startup, `buildShed` the Warehouse, `buildCampus` Headquarters,
`buildDeck` the car park and `buildData` the data centre.

- Each area has its own floor, ceiling height, wall colour and one thing it is known
  for (the living wall, the stage, the parcel aisles), all from the same materials.
- Two areas are open desk floors. Keep them the longest stretches of the lap.
- Something stands within a few units of the lane all the way along (`lineLane`), with
  gaps. A big floor with everything at the far wall looks empty from a chair.
- Windows go on the outside of the ring only. Openings are oak-lined and 14+ wide.
- Lights come from `lampAt`. Only six are lit at once, so add lamps freely.
- An area is drawn only when it can be seen through the openings. Put things in with
  `put`, `block` or `loose` so they are counted in the area named by `CH`.
- The lap needs bends: the open floors carry the switchbacks. Rooms are not an excuse
  for a straight line. The lane is `TRACK_HALF` wide everywhere, as on every other map.
- From about 35 units away a batch is drawn with simpler shapes (`chunkDetail`), and
  things under 0.35 units are left out. The standard look has no floor
  reflections, which mean drawing the scene twice; only the rich look has them (see `Gfx`).
- What holds the building up must meet it. A column (`makeOfficeColumn`) has a kick plate at the
  floor and a moulding at the ceiling; beams run wall to wall and land on a plate (`beamsX`, `beamsZ`);
  a blind has its bottom rail and cord. Look up as well as down before calling a room done.
  A roof truss sits on a bracket, and what hangs has a hook, a rod and something to run on.
  It stops at the walls of the part of the room it is in, a skylight never opens over a column,
  and a string of bulbs is tied up to the roof at both ends.
- **An animal is one skin.** The dog is a melted shape (`_sdfGeo`) with real joints in its legs, not
  blocks. One that runs has poses to switch between, and faces the way it goes (+z).
- **A barrel is staves, a coat hangs from its loop, a ramp has a frame.** Show how a thing is made.
- Stripes for danger are slanted, yellow and black, and lie flat on a sleeve (`hazardWrap`), never loose blocks.
- A cushion is one smooth swelling (`H.pad`). Don't press seams into it: at furniture size they read as tears.
- Nothing printed is blank. Loose sheets take `pageTexture(0..2)`, parcels carry an address and a bar code.

The Startup must never look like the office in other colours. It is a converted brick
factory at night:

- Walls are `brickPaint` in world units, so bricks are one size everywhere: raw rust
  outside, painted inside, one paint per room. Windows have small factory panes.
- Roofs are dark planks on steel trusses, with bulb strings and big dome lamps. The
  light comes in warm pools with real dark between them. It is after hours: only one
  dome in three is on (`pend` decides), and most monitors are asleep. Do not fill it in.
- Neon on the brick (`neon`) names the room, or is a wordless shape (`NEON_SHAPES`: chair, cup,
  bolt, moon, arrows). Colours come from `PAL`, never pure pink or green.
- Areas may be L-shaped: give them `parts`, and build each wall face with `face`.
- Inside the hairpin is the robot test area (`buildRobotLab`, its numbers in `LAB`): prototypes on a taped course
  behind low plywood boards, no signs. One drives into the same cone, backs up and tries again, and its two engineers
  suffer with it. It runs on the clock (`robotTick`) and takes no `Math.random`. Chairs cannot get in.

The Warehouse is the opposite: one enormous shed full of chairs, not rooms.

- Four of its five halls are 17 to 30 units high. Only packing, under the mezzanine, is
  low, and it is there to make the next hall feel bigger. Don't add small rooms.
- Height needs something to measure it by: racks to the roof, trusses, the giant chair,
  the ring of chairs overhead. A tall empty hall reads as a low one.
- A loading ramp climbs through the assembly hall to a raised level nine units up, which
  carries on through the door and round returns before a long ramp back down. It is only in
  the picture (`shedGround`), like the hills at Headquarters. Every drop is in `SHED_EDGES`,
  which builds the clad wall under it, the `makeDeckRail` along it and the solid that keeps
  chairs from driving through it. Nothing may stand across a drop: place goods with `free`
  and check a line with `groundRuns`. What hangs from the roof is above `SHED_LEVEL` and stays put.
- It is daytime. Neutral daylight comes from rooflights and a strip high on the walls,
  with warm high-bay lamps over the lane. Floors stay mid-grey concrete.
- Walls are `cladPaint` in world units: ribbed steel, one colour per hall. Words are
  stencilled on the steel (`paint`) or on aisle signs, never neon.
- Stock is `makeStockChair`, coloured with `tbox` and `tflat` so that a rack of many
  colours is still one or two draw calls. A rack's chairs come in one colour.

Headquarters is one glass ring round a park, in bright late-morning sun. It is our own
company's campus: no real company's building, logo or product.

- Everything in the ring is set out in polar form about the middle of the map (`pol`, in
  degrees). `CAMPUS` holds its radii, rooms and door openings. The shell is one module of
  5 degrees repeated 72 times (`arcGeo`), pale stone, oak fins and glass. Walls are `arcWall`s.
- You should see the ring curving away from almost anywhere. Don't put anything tall
  against its inner face, or trees between the lane and the glass on the outside of a bend.
- A slice of ring is only furnished while you are near it. Past that its glass shows
  `painted`, a picture of the room. The colours of the two have to match. The picture
  fades out as you come closer (`CAMPUS_FADE`), so nothing in the ring may pop into view.
- The offices are spotless: pale wood, white desks, one plant. The one dark room is the
  design studio, where everything is under a sheet.
- The one joke is the keynote: a new chair to launch, and it is the same chair.
- The ring stands on level ground, the park rolls and the forecourt dips. `CAMPUS_HILLS` holds the
  hills, drawn the way Level -3's ramps are (below), and unlike those they never change anyone's speed.
  They have to be flat under the stage and gone by the ring's pavers (114 from the middle). A surface
  that covers a hill needs points every 2 units or so (`campusLawn`, `sheet` with `bend`,
  `floorDisc`) and `groundNormals`, or it sinks into the grass and looks flat.
- What holds things up is visible and lands on something: the canopy's timber columns end under
  its beams in steel shoes (`BOUGHS` and the beam radii go together), and the kitchen shelves hang
  from the ceiling because there is only glass behind them.
- Flower beds are kinds you could name (lavender, tulips, daisies, rudbeckia), with leaves much smaller
  than the mound they grow on. Dust sheets hang in folds from the highest edge of what is under them.

Level -3 is a car park that goes down three floors and comes back up into the rain. It gets
stranger the deeper you go: carpet and brass for the CEO, then the car wash, the bikes,
the last office's furniture, the people who came with it, and the water at the bottom.

- The hills are real, but only in the picture. Driving, collisions, traps and online play
  stay on a flat plan, and `LIFT_GLSL` raises every vertex by the height of the ground under
  it. `DECK_LEVELS` holds the heights. In plan nothing may cross, so there are no bridges.
- Anything long on a ramp needs points along it to bend with: use `sheet`, `face` and `mark`,
  not one big quad. Keep things clear of an area's edges, where the next floor's height starts.
- Walls are `deckPaint`: poured concrete with the floor's colour painted round the bottom.
  Every floor has its own colour, so you can tell how deep you are without a sign.
- Light is warm tubes over the lane, and it gets darker going down. `deckMood` brings the
  daylight in as you climb, so the street is the one bright, open place on the lap.
- The street is Paris: a small square, then a boulevard. Buildings come from `parisFront`,
  `parisShop`, `parisDoor` and `parisGround`, drawn into a `streetKit` (every wall, window and
  roof of a few houses in up to four draws). Stone houses share their balcony and cornice lines, and
  plaster houses break the row every so often. Shops are rows of `STREET_SHOPS`: each name
  is used once, says what is sold, and has its own window. Street furniture is one bottle
  green (`PARIS_GREEN`). The corner house is `parisStudio`, the au chômage studios office:
  keep the lettering lower case and the glass free of clutter. No real transport,
  advertising or shop brands.
- The painted bands run level from a straight wall into a curved one: use `deckPaint('bend')` on
  a bend. A doorway's posts wear one striped sleeve (`hazardWrap`) with a steel cap.
- Soft and living things are one skin (`_sdfGeo`): suds are heaps covered in small bubbles, never
  a few big balls. Colours painted per vertex fade into each other; anything that needs a clean
  edge, like a duck's wing or neck ring, is its own part.
- Words are painted on the walls or on a parking bay's sign, and say where you are. What is
  parked in the CEO's five bays is the joke, so the signs only say CEO.

The AI Data Centre is dark, and that is what makes it look expensive. It has hundreds of
machines in it, so the lighting has to be held back.

- One lighting idea per room, and nothing else in there glows: a line of tubes over the rack
  halls, the video wall in the control room, daylight through the fans in the cooling hall,
  green shades in the library, the eye in the core, slots under the racks in the hot aisle.
  To add a light to a room, take one away.
- The core is sunk six units, with the plug's room behind it. A slope runs down the south side of
  the library, under bookcases that stay up on a ledge, and the hot aisle climbs back out. It is only
  in the picture (`dataGround`). The two sunken rooms go down whole, roof and all; in the library and
  the hot aisle the walls and ceiling stay, and `under` closes the wall below the old floor level.
- Teal belongs to the AI: its eye, the plinth and the traces on the core's floor, and its face
  on the control room wall. No coolant, screen or status light may use it. Everything
  else that shines is a warm white. No coloured strips, no purple.
- A rack (`makeGPURack`) gets one thin line, a dot per chassis and one busy bar. There are about
  three hundred of them, so anything more turns into a fairground.
- Ceilings and walls are darker than the floor, so the lane is the first thing you see.
  `DC_MOOD` holds each room's general light and fog, and `coreTick` blends between them.
  `DC_HAZE` is the same table for the rich look (the Graphics setting on High, see `Gfx`; Auto is High or Standard, never a look of its own):
  haze starts nearer and is a little lighter than the room, darks go deeper, and the floor
  reflects the room (`shinePatch` in `RayLook`). Keep both tables in step when a room changes,
  and keep haze colours dark: a doorway must never read as a pale square.
  Objects join in by the gloss they were built with (`polishPatch`): steel, gloss paint, varnish, glass
  and screens show a blurred picture of their room; under about 0.25 nothing changes, so give card,
  cloth, plants and matt paint a low gloss. A painted thing must never look see-through: blur first.
  Every place has the rich look (`RICH` in `Gfx`: how dark, how wet, how much haze; bright rooms get
  less of it, and a Standard picture must stay exactly as it was). Which floors shine goes by the
  texture's name (`GLOSS` in `RayLook`): terrazzo, tile, oak, lino, sealed concrete and wet stone do;
  carpet, runners, felt and grass never. A new floor texture that should shine goes in that table.
  Floors are satin, never mirrors: a soft sheen at a low angle far ahead, almost nothing under the chair (`F` in
  `shinePatch`). If you can make out an object in the floor beside you, it is too much. Only rain on the street is wetter.
  High also has these (`Gfx.full`, 0 to 1); Standard never draws them.
  Glowing things light what is near them: anything unlit and brighter than 1, kit parts with `KIT_GLOW`
  and the screens are found by themselves (`bakeGlow`). Say `material.userData.glow = [r, g, b]` if it guesses
  wrong, `null` for a mark that comes and goes. `glow` in `RICH` is how strong; the sign stays the brightest thing.
  Surfaces get their own fine relief (`finePatch`): leather, weave, brushed metal, wood. It must be gone at
  racing distance and never read as a pattern: if you can count the threads from across the desk, it is too coarse.
  Matt things have theirs in `mattPatch`, drawn as light and shade (`MATT`): paint on flat walls, stone, carpet, grass, card and
  paper, leaves, skin. A new floor picture goes in `MATT_OF`. Skin stays smooth at a glance, concrete is sanded, not hide.
  A patch of shade or light under anything that leans goes through `lieFlat`, or it dips into the floor in every turn.
  Shadows are crisp where a thing touches the floor and soft where it is high above it (`highShadow`, switched on by `shadowFor`).
  Where things meet, the corner goes softly darker (`SHADE_FRAG` in `Post`). It reads the finished picture, so a new prop
  needs nothing for it. It should sit a thing in its room, never draw an outline round it.
  Dust, sparks, steam and caster scuffs are in `Rich`. Scuffs are two thin lines of office casters, not tyre marks.
- The AI talks on its own screen and with `Sound.aiVoice`, never in a pop-up. It speaks when you
  come in and once more over the way out. New remarks go in `CORE_SAYS`: a test, the words, a mood.
- An opening marked `'glass'` in `DATA_DOORS` is a window: you see through it and can't drive
  through it. The track itself is the original one, so lap times stay comparable.
- Every doorway you drive through has steel guards up to trolley height and a dark foot. They don't glow.
- Two bookcases back to back are one piece: a board across each end and one over the gap.
- The penguins are one skin with the white front laid on as its own sheet, so its edge is clean. Paint
  on a coarse mesh gives a ragged edge. There are fourteen of them and no far level: keep one under 3,800 triangles.

## The racers' chairs

The chairs are what the game is about, so they are built the way real ones are and must survive
being looked at from half a metre away in the menu.

- **Everything is joined.** Every part ends inside another part: a leg goes into its caster's
  socket, a rail runs into both legs, an armrest has a bracket down to the seat. No square bar ends,
  no parts floating next to each other, no tube that stops in the air.
- **Two ways to make a part.** Upholstery is a smooth shell (`shellGeometry`). Hardware (tubes,
  hubs, wheels, casters, levers, blades, bent sheets) comes from `ChairHardware`: `tube` bends round
  its corners and caps its ends, `lathe` turns a profile, `sheet` presses or bends a panel. Don't use
  `BoxG` or `CylG` on a racer's chair.
- **One mesh for all of a chair's hardware** (`hardMesh`), coloured in its vertices, so detail costs
  triangles on the player's chair and not draw calls. Rivals get fewer sides from the same code.
- **Finishes come from `HW`** (black, rubber, dark, steel, chrome, brass). Gloss over 1 is bare metal,
  which reflects the room's light. No brushed or wood-like texture on metal.
- **Room for the legs.** A seat, tray or body stops at z 0.55, behind the rider's shins, and the
  seat's front edge falls away. `SEAT_FIT` gives the height of the soles in world units: anything meant to carry them has its top there (divide by `CHAIR_K` inside the chair).
- A seam is pressed in at least 0.05 wide, or the mesh turns it into dashes, and it fades out
  (`SH.seam`'s last argument) instead of being cut off by an `if`.
- Swivel chairs share `raceBase` and `seatMech`; every caster is a `raceCaster`.

### Personal touches

One thing a player leaves on the back of their chair, or nothing (`TOUCHES`, picked under the
chair's name). It never changes how the chair drives, and rivals carry none, so one on the track
always belongs to a person.

- **The fun is how it moves.** Every touch has its own answer to speed, corners, braking and
  knocks. No text, no sound, no pop-up about it. One that only sits there isn't worth adding.
- **It fits the chair by measuring it.** `chairBack` reads the back of each chair (how high, how
  wide, how deep at each height) and a touch in `TOUCH_BUILD` is built from that, so a new chair
  needs nothing here unless there is something odd to hang from (`TOUCH_FIT`, the throne's sword).
- **Two pieces.** `TouchLine` is a hanging line that swings; `TouchMesh` is furniture kit parts bent
  along those lines, in one mesh. `wall` keeps a line out of the chair. A jacket's sleeves also
  follow the edge of its back, or they end up through it.
- **What touches the chair follows its real outline.** `ChairCuts` cuts through the chair where
  the touch sits: `round` is a strap pulled tight round it, `at` and `peak` are its surface and its
  top edge, `level` a place to hook on. Straps go outside the chair, never through its sides.
- **A jacket is an empty jacket.** Square shoulders as wide as the chair, flat sleeves that stay by
  its sides. Narrow round shoulders or sleeves flung straight out read as a person slumped on it.
- **Cloth is soft.** A scarf is one wide piece of ribbed wool with folds that sag, its long end thrown over and gathered where it
  crosses. Several thin rounds read as rope, an even band as a bandage. On ChairGPT it stays off the face (`TOUCH_FIT`). A bag has a mouth, a hem, sides that bulge
  and something in it (`toteBagGeo` for the one people carry). Trim on a moulded shell lies on its real shape (`gamingForm`).
- **It is held on by something real**: a coat hook, a binder clip, a belt, a knot.
- **The front counts as much as the back.** The menu shows the chair from the front with nobody
  in it, so cloth has a finished edge, a lining and closed ends on every side.
- **It stays behind the backrest and off the road.** The balloon floats above the view ahead and
  under the lowest ceiling (6.1 in the Open Office).
- **`TOUCH_SLOTS` is the number sent online.** Add to the end; put `null` where one is retired.
- Look at a new one on all seven chairs, close up from the front, side and back, empty and with a
  rider, in both corners, on boost and braking. Standing
  still hides everything that goes wrong.

## The people

- **The cleaner** wears a sage work suit and brown boots, no cap. `holdMop(mesh, 'sweep' | 'carry' | 'stand', ...)` puts both
  hands on the handle; the strings (`layStrings`) lie on the floor and trail. Their bucket and sign stand by them (`cleanerKit`), and
  the mop flies off on its own when they are knocked over.

- **A sign is held, never floating.** `holdSign(fig, up)` closes both fists round the slat and solves the arms for it; a near
  figure pushes it up and down, harder as you pass, and hands and slat move as one. It is card, marker letters and parcel
  tape (`makeCheerSign`). `cheerWords` sets what they all say: GO!, or GO INTERN! when anybody in the race is the Intern.

- **Hair.** The cast's cuts (`HAIR_CUTS`) belong to the cast; everybody else wears one from `NPC_HAIR`. A cut is one solid shape,
  the same near and far, smooth and combed, with its shade in its vertices. Curls are wound locks, never beads. Take the
  colour from `HAIR_ON`, so it shows against the skin. A room shares a few cuts (`roomCut`), because each shape is a draw call.

One body for everyone: `BODY` holds the skeleton's lengths, `TORSO` the clothes over it. Racers,
rivals, staff and crowd all use it, so change a proportion there and nowhere else.

- **Proportions.** The legs are half the height. The torso is short, slim and narrows to the waist
  (`bodyTaper`), the shoulders slope, and the head is a little big (`BODY.headK`): the face is what people recognise.
- **The head is a round toy head with a hint of a chin.** `HEAD` holds the one shape everybody has, near and far: how the
  cheeks turn in, how far the chin comes forward, and where the drawn face sits on it. Change it there and the smooth heads, the
  crowd, the glasses and the beards follow. No nose and no pointed chin: tried, and it stops being our own look. What tells people
  apart is hair, brows, glasses, hats and how they pull a face.
- **Nothing dangles or hovers.** `SEAT_FIT` says where each chair wants the soles and the fists; `poseLegs`
  and `seatFit` work out every joint from that. A new chair needs a row there.
- **A resting arm goes round the body, never through it.** `seatFit` swings the elbow out until the forearm clears the
  jacket, and `up` in `SEAT_FIT` straightens a back that would otherwise slump against the backrest. Look at every chair
  from the front and the side, and check that hands stay still, after changing either.
- **The chest leaves room for the arms.** `taperAt` is the shape of every top seen from the front: widest at the shoulders, in
  right under them, a waist, out a little at the hem. Clothes, straps, collars and arms all measure from it, so change it there
  and look at every outfit. The shoulder joint (`bodyShX`, `shY`) sits inside the slope, never out at the jacket's edge. Look at
  the light bodies (lod 1 and 2) too: their coarse grid can lose a wrist or close the gap between the legs.
- **A raised arm goes round the clothes too.** `swingOut` runs last on every pose and turns the arm about the line from
  shoulder to wrist until the whole sleeve clears the clothes (`ud.clothAt`); the hand stays where it was put. A hand that reaches
  over to the other side takes its shoulder along (`across` in `Acting`). Don't fix a clipped arm in one scene, fix it there.
- **Folded arms are `foldArms(P)`**, never hand-typed angles: right over left, each hand on the other forearm. The
  numbers in `ARM_AT` are for people standing; a rider's shoulders hang differently, so `cross` swaps in `SIT_FOLD`.
  One arm never stays folded alone: when a pose moves only one, bring the other down.
- **The light bodies' arms are a mesh of their own** (`split` in `bodyShape`), finer than the rest. Joined to a long
  coat, a raised sleeve pulls the coat up like a wing.
- **No two people sit the same.** Anybody seated who isn't typing gets a pose from `SITS`, picked by where they sit
  (`sitAs('crowd' | 'meet' | 'rest', x, z)`). Only people at a keyboard keep the typing pose.
- **A hand is one mesh and a pose.** `HANDS` holds the poses (relax, open, talk, flat, rest, lap, fist, point, gun, thumb,
  cup, phone, type). `poseHands` picks one from what the arm is doing; name it with `h0` / `h1` in a pose when that guess is
  wrong. Never model a second hand. People far off get the light version of the same one.
- **Things are held, not stuck on.** A cup, phone or badge sits between the fingers and the thumb (`holdInHand`), and the
  thumb stays off anything the player has to read. Palms lie on armrests and thighs, never above them.
- **Limbs stay out of the seat.** While racing, heels reach out, dig in and pull back, no further than
  `LEG_BACK`. Never swing a shin back past the seat's front edge.
- **An outfit is a silhouette first, then cloth, then one detail.** Pick a trouser cut (`LEG_CUTS`: slim, straight,
  wide), a trim (`BODY_TRIMS`: rib, tailored, work, hoodie) and shoes that go with it, then one accent
  colour. Keep what marks a character out: the intern's cap, the AI engineer's glasses, the CEO's coat and shades.
- **The crowd is as well dressed as the cast, and never in the cast's clothes.** Each of `SPECTATORS` and `WOMEN_OUTFITS` is a
  complete outfit with its own cut, cloth and shoes, in softer colours. What marks a racer out stays theirs: pinstripes and
  a tie, the varsity jacket, the plaid overshirt, the gilet, the long coat, the denim jacket, the plum blazer, caps and
  beanies. Keep the number of rows and which of them have a skirt, or online worlds stop matching.
- **On High the people near you are finished like the racers** (`Finish`): a stand-in is built at lod 0, and the bodies further off
  get the outline of the real clothes (`good` in `farShape`). An outfit takes too long to make in one picture, so it is made in small
  steps (`bodySteps`, `hairSteps`) a few milliseconds at a time. Never build one in the middle of a race in one go.
- **Labels come from this world.** `MARKS` holds them: au chômage studios (always lower case), swivel,
  roulette, Atelier Flâner, and the shops on Level -3's street. Small on the chest, large on the back, never both loud. No real brands.
- **Players dress from `LOOKS`.** Each is a complete outfit from one brand that any character can wear; `dressed`
  puts it on them and keeps the face, hair, glasses and hat (`LOOK_KEEPS`), so people still know who it is. A brand
  keeps its own cut and cloth: au chômage studios is sailor stripes, varsity and wide denim, swivel is white-on-white space
  age and one bold colour, roulette is French workwear and boots, Atelier Flâner is soft and tonal, Vitésse is couture with no label.
  Draw on what French fashion is known for (a trench, a work jacket, bouclé, a scarf), never on one label's own design or
  logo. `ATELIER` holds three colours only clothes may use. A new look goes at the end of
  `LOOK_SLOTS` (online sends its position). A back print needs a jacket or gilet; a top can only take a front `print`.
- **The wardrobe draws itself.** The outfit tiles are photos of the real outfits (`LookPics`), so a new look needs no artwork.
- **Clothes have to survive the poses.** Arms are bound held out (`BODY.bindOut`), and anything that hangs (a coat's
  tails) is melted into the body before the arms are, or a raised arm pulls it out like a wing. A coat is cut in at the
  waist on women (`fem`) and falls straight on men. Check a new look on all seven characters, standing, in their `SHOW` poses and seated.
- **Clothes are made of cloth.** Up close (lod 0) every jacket, top, coat, skirt, sleeve and trouser leg is its own sheet
  (`garments`): an outside, a lining and a turned edge, with the body drawn in underneath. Never paint a hem or an opening
  on the body instead. `HANG` says how far each garment stands off and flares. It all stays one mesh, so it costs no draw call.
- **A hat is made the way the real one is.** The cap (`capGeo`) has six stitched panels, a button, a bowed brim with rows of
  stitching and a strap across the gap at the back. The beanie (`beanieGeo`) is ribbed, gathered at
  the top, with a flat turned-up cuff. It sits high on the brow so both eyes show. Look at headwear from the
  front, side and back before calling it done.
- **Every small thing is the thing itself.** Up close, ask whether anyone has ever seen one like it, from the front, side and
  back. Hair is combed (`hairMat`): strands run from the crown, the parting or into the bun, and it falls in locks. Shirts and jackets have
  folded collars (`collarGeo`, `COLLAR_OVER` says which jackets fold over); straps and lanyards go in under them. Glasses are frames with
  arms over the ears (`specsGeo`), shoes have a welt, seams, laces and a heel, boots an elastic side (`soleGeo`, `shoeMat`).
  Never paint one of these on a near figure. All of it is lod 0 only; give new geometry a `userData.lowPoly` so shadows stay cheap.
- **Every cloth is itself.** `FABRIC` says what each one is like: its weight, how fast it swings back, how it settles, how thick
  it is, how it creases. Denim hardly moves and stops dead, a wool coat makes one long slow swing, knitwear stretches and
  follows late, a gilet is quilted and bobs all at once, a tracksuit shivers in the wind. `fabricsOf` reads the cloth off an outfit's
  pattern and finish; set `outerCloth`, `topCloth` or `pantsCloth` where that guesses wrong. Tune the cloth in that table, never
  one garment or one scene, and never give two cloths the same numbers.
- **Cloth moves late and settles.** `Cloth` hangs the hems, tails, cuffs and trouser legs on small springs that follow the body.
  Keep `far` small enough that a leg never shows through, and check it walking, turning, stopping and on boost. Folds deepen
  where a joint bends (`vBend`), so never paint a fixed crease.
- **A long coat goes with the hips and the legs.** Over the hips it turns with them, not with the chest, and each front follows
  its own leg. Seen when somebody turns their shoulders or walks off: no trousers through the cloth.
- **People sit on the seat, not near it.** On the stands everybody is put on a cushion (`benchAt`), legs over the edge.
- Clothes are painted in `BODY_PAINT_GLSL`. Take every derivative at the top of `bodyPaint` and use
  `textureGrad` below it, or the cloth turns black on some graphics cards.
- Crowd (lod 1) and desk workers (lod 2) wear the same clothes on a coarser body with `farShoeGeo`; limbs
  have a least thickness there, so check that arms and legs survive after changing a width.

### Faces and body language

- **Faces up close are alive.** `FACES` holds each expression as numbers (brows, lids, mouth), so one melts
  into the next. Ask for one with `setFace(head, 'worry')`, and point the eyes by putting a world
  position in `head.userData.eyes`. Never swap a painted texture on a near face. The far crowd keeps `faceMat`.
- **The body goes first.** `raceSense` reads what is about to happen and `sensePose` leans into it: a crouch
  before a boost, a brace before a hit, relief after. Eyes lead, then the head, then the shoulders.
- **People notice the race.** `crowdNotice` turns, leans and steps everyone near you. The few nearest the camera
  are swapped for full figures (`StandIns`), which do the acting. Raise its limits only after checking a phone.
- **Every map has a mood.** `PLACES` sets how high people hop, how quickly they turn and what they do when idle.
  The Startup bounces, Headquarters stays composed, the Rooftop dances. A new map needs a row there.
- **People sitting down come alive too.** At desks, in meetings and in the seats they are baked into the
  furniture; the nearest few swap with a jointed figure in the same pose (`SitIns`). Build them with
  `makeSeated(cfg, undefined, sit)` and this works by itself. The swap must not show: compare before and after.
- **Everybody has a temper and a memory** (`TEMPERS`): warm, excitable, shy, grumpy or cool, by where they stand.
  It decides what they do as you pass, whether they ever jump, and how soon they like you (`s.like`, -1 to 1).
  Ride well past them lap after lap and they become fans; hit them and they hold it against you. Only the
  excitable ones jump. A frown is for people who mean it, so nobody works or waits with an angry face.
- New behaviour for the crowd takes its variety from `spotHash`, never `Math.random`, or online worlds differ.

- **Cheering is rare.** Arms in the air mean something just happened. Otherwise people film, point, chat, fold their arms or
  drink their coffee. `PLACES` sets each map's mix, and its `cheer` list says who takes the place of a cheering person. A new
  pose needs a row in `ARM_POSES` / `POSE_HANDS`; pick it by position (`spotHash`), never with a new `Math.random`,
  or online worlds stop matching.
- **Seven people, seven ways to race.** `RACER` holds how each character sits to it (lean, stride, how far into a bend, their
  face) and what they do when they pass somebody, are passed, are knocked, crash, or come in behind the winner. A new
  character needs a row. Friends stay friendly there and the Consultant never looks at you.
- Anything that repeats faster as they speed up adds up over time (`r._ph`), never `elapsed * speed`: that throws the legs
  about at every change of pace.

## Words on the maps

Few written jokes: about two or three on a whole map, never two in view at once. Humour comes from
what is there and what happens.

- A sign names a place, points the way or warns of something, as it would in a real building.
  If a wall needs something and there is nothing to say, use art or a wordless neon.
- Tell a joke with a prop. If the prop already tells it, the sign stays plain.
- Jokes that belong to the race stay: abilities, race events, what characters do and what the AI says.

## Effects and movement

- Dust, steam and flashes are soft round puffs (`puffGeo`, through `fxMesh`), never see-through
  balls, whose flat sides show. Kicked-up dust is only as bright as its room (`DUST_SHADE`).
- Boost and drift trails are warm honey for everyone. Teal trails would say "AI".
- **An ability is done with office things, not with light**: keys off a keyboard, coffee, coins, calendar pages, share certificates,
  sticky notes, loose slides. No beams, domes, shields or glowing trails, and no effect colour above 1 (only ChairGPT's puff and real
  sparks bloom). Around the chair there is the soft ring on the floor, a little coloured smoke, and the thing itself, lit by the room.
- An ability's `css` is its colour on cards, `tint` the same colour in the room, a little deeper: check it in a picture, since
  a pale green comes out teal. Hostile Takeover is `takeShares`, Series A Energy `fxCoin`, Mandatory Meeting `meetingPages`.
- **The floor and the furniture answer** (High only, `Crumbs`): a slide scrapes up what that floor is made of (`groundUnder`: cardboard,
  brick, carpet wool, grit, grass, water) and a knock throws off what that thing would lose (`SHED_KINDS`: leaves, clips and pens, packing
  peanuts). Real small things, lit by the room, low and short-lived, never across the lens and never touching the race. A new map
  needs its floors in `groundUnder`; a new plant, desk or box gets its bits by its kit name.
- Corner arrows (`chevronTexture`) glow honey in dark rooms and are terracotta with a cream edge
  in daylight (`daylit`), where a pale glow disappears. Strokes have round ends.
- Lane edges come from `laneLine`, which keeps them smooth inside tight bends. Don't offset
  waypoints by hand.
- People take steps that match how fast they move. Going from one action to another goes through
  `easePose`, so nobody snaps into a pose.
- A custom vertex shader that uses three's `project_vertex` must declare `float liftY = 0.0;`
  (the car park's hills need it). Without it the shader fails and the thing is silently missing.

## The drones

Every 30 seconds or so a small camera drone visits the race (`Drones`, `DRONE` holds the numbers).
It is one of three visits, never the same one twice running: a parcel dropped ahead of the leader, a
coffee dropped the same way, or three drones coming down the lane at head height.

- Our own drone: a cream shell, honey tips, four dark arms, a camera on a gimbal that looks at the racer. No real maker's name or shape.
- About 1.3 m from tip to tip. That is bigger than a real camera drone, so that it reads at racing speed.
- It is heard before it is seen, and it tells you what it will do by moving, not by text. Only a low drone that hits you gets a card at the top (`noteDrone`), like a rival's trap. The spot on the floor shows where the load will land.
- Forgiving: a parcel turns the chair round once and it rolls on the way it was going, a little slower. Nobody is thrown off the track. A low drone only makes the chair wobble.
- It hovers above and to one side of the chair it is after, clear of the rider's head. Under a doorway it has to pass below 5.4.
- None in After hours.
- Online, one machine decides (the one that drives the AI rivals) and tells the others when and where. The low flyby follows the room's clock alone.

## The start

- The countdown is quiet: one small number on a see-through round panel (`StartCount`), high in the middle,
  fading from one to the next. No bounce, no flash, no big type. The start's energy comes from the camera and
  the racers. The count after a pause is the same one.
- Everything it does follows from the seconds left, so a slow machine and an online start stay on the beat.
- The view starts at the head of the grid and swings round behind you (`gridShot`), still before GO. It
  passes between two chairs, so check it on both sides of the grid after changing the grid's spacing.

## The town outside

The After hours windows and the Rooftop look out on the same town: Paris, painted once in code and lit twice.

- **Four paintings**: the boulevard's fronts (`townFacades`), the roofs to the horizon (`townFar`), the iron tower and
  the white church on its hill (`townMarks`), and the kerb's trees (`townTrees`). Each keeps shade and light apart, so
  one painting does for night, sunrise and day. Add to these; don't paint a second town.
- **On the windows** (`hoursTown`) it is all in the glass: fronts 95 units off, a road 46 below, cars with lamps, wet
  reflections. Do texture lookups outside every `if`, and only the sums inside; a lookup with its own slopes
  (`texture2DGradEXT`) is for the corner of two streets and nowhere else, because it is several times slower.
- **On the Rooftop** the near blocks are real houses in one draw (`makeTownBlocks`), with steep zinc roofs and upright
  chimneys, and the rest is a ring that travels with the sky (`makeTownRing`).
- Things far off go towards the colour of the air. Nothing on the skyline is as dark or as sharp as the house opposite.
- **Clouds are heaps** (`skyCloud`): flat underneath, round on top, lit from the sun's side, with thin `skyWisps` above.
- The Eiffel Tower is drawn once, in metres from its real measurements (`paintEiffel`). It is left out of the window behind the After hours chair and character menu (`hoursPane(true)`), where it drew the eye away from what you are picking.

## The Rooftop party

The Rooftop is one open space, so `themeRooftop` splits it into places to be instead of rooms:
arrivals, the dance floor, the bar, the Applied AI Engineer's barbecue, garden games, the pool and hot tub,
the view at the tip, the awards and the helipad.

- The lap is a figure of eight, and no other circuit may be one. Bends stay at a radius of 16 or
  more, so a drift carries you through instead of a brake. It goes round the water tower under the
  bulbs, and the second time through the middle you jump over the first (`crossing`, `crossingPatch`).
  Keep the crossing and the landing empty (`nearCrossing`).
- Nothing goes within `TRACK_HALF + 2.6` of the middle of the lane, posts included.
- South of the crossing the lap turns the other way, so side 1 is the inside there. Tie things to a
  bend with `at(x, z)`, not to a waypoint number.
- Anything blown up or stuffed is round to the eye: balloons are smooth balls with a knot, the flamingo is
  one skin with fat lobes for feathers, a bean bag swells between its seams (no painted seam lines).
- What is fixed to a lid moves with the lid and sits on its outside (`GRILL_LID`).
- Climbers lie along the slats on real stems and hang through in places; they are never round bushes on top.
- The sun does the lighting. It sits low at the end of the main straight (`LIGHTING.rooftop.sunAt`,
  `sunsetSky`, `addSunDisc`), and the fog colour must match the bottom of the sky.
  Only the bulbs, the dance tiles, the DJ's screen and stage lamps, the bar's back wall, the grill's coals, the hot tub
  and the helicopter's and helipad's lamps glow.
- Plum lane, green lawn (`strip`), oak decking (`deck`) where people gather. Bare paving is for
  the start, the helipad and the plant corner.
- Everybody is placed (`who`, `knot`) and doing something. Nobody lines the road.
- The helicopter is a function of the clock (`heliAt`), never of random numbers or frames,
  because it moves the wind and everyone online has to feel the same gust.
- Hedges stay clear of anything worth seeing: add new places to `clear`.

## The information screens (results, pause, Abilities, Settings, leaderboard)

Never a dark sheet over the whole picture. The world stays in view and the information sits on
one solid thing in it.

- **One card** (`.screen.side` + `.card`), at the side, or along the bottom when held upright, with the screen's
  label taped over its top edge. One terracotta button, the thing most people want next. Yours is the cream row.
- **Results are a curtain call.** `Curtain` parks everyone on the finish line behind you: the winner gets
  `PODIUM_POSE`, the rest sulk. It frames you in whatever space the card leaves, so a layout change needs no
  camera numbers. A new map needs its first few waypoints clear; look at its results screen.
- **Pause is quick.** The HUD steps aside, the picture slides clear of the panel, Resume is the big button.
  On/off settings are switches (`.setRow`) under the line, places to go are tiles above it.
- **Settings is one card with four tabs**: Graphics, Controls, Game, Donate (`showSet`; never "Support", it reads as customer support). Tabs are separate cards,
  a choice inside a tab is a quieter chip or row (chips fill the same width as the tabs, and the picked one is tinted, not solid), and a change shows at once in the room behind. Each choice says what
  it does for you in one line. Asking for a donation stays a small row, never a banner. The Game tab
  explains how things work, one subject per chip (Driving, Hazards, Abilities, Modes): a name, then one or two plain
  sentences under it. A new hazard or mode gets a row there; abilities come from `ABILITIES`.
- **The leaderboard hangs on the cubicle's left wall.** `WallBoard` sizes the oak frame to `#boardFace` every
  frame, so lay the screen out in CSS and the board follows. Rows are paper, yours is a yellow note that
  never scrolls out of sight. Keep the desk under it in view: that end belongs to the season.
- **Faces are photos of the real models** (`Photos`: mark an element `data-chr` or `data-chair`). The screen is painted
  first and missing photos follow one a frame, so nothing waits for them.
- One short line per thing. No jokes in the results: the characters do that.

## The cubicle menus (chair, character, map)

All three menu steps happen in the same cubicle, one option at a time. `MenuStage` in
`index.html` runs it.

- **The desk monitor belongs to the Employee of the Month** and the desk's left end belongs
  to the season (the Christmas tree and tinsel today). Never use either for anything else.
  Its photo is rendered from the character model (`eotmPhoto`), never drawn by hand, and the
  monitor's post always reaches the desk, however high the screen sits. No jokes
  pinned up about the pick: the room is funny through what people and chairs do.
- **The room stands up to a close look.** Build its furniture inside `kitClose`, which turns the kit's round
  parts with more sides than a race needs. Paper on the board is a `pinnedSheet` with something real drawn on it
  (the calendar shows today), never a blank coloured card. A rug is a `braidRug`: rings of plait, a border, not a flat disc.
  Walls end in a skirting board and the ceiling is tiles in a grid.
- **Christmas things are the real things**: a fir has boughs with needles (`firTree`), its lights hang on a wire, a
  bauble has a cap and a loop, ribbon ends in a tied bow, and tinsel is a fringe of foil strips (`tinselGeo`).
- **Scrolling is never made to wait.** An entrance takes about a second, a new press cuts it
  short, and the name and stats change at once. Reduced motion skips entrances.
- **People show their outfit themselves.** Once settled they turn right round on their feet,
  and again every few fidgets (`SHOW`: pace, direction, how they hold themselves). Never spin
  a person like an object. Dragging turns them by hand and they come back round to face you.
- **On touch, quick is browse and slow is turn.** A quick swipe across the scene changes the
  option on every step; on the character step a slower drag turns the person.
- **All the buttons are one block that never moves**: arrows, then Back and Next, bottom right
  (bottom centre when held upright). Text grows upwards from it.
- **Nothing covers the pick.** `measure()` finds the space the text and buttons leave free
  and the camera frames the pick there, so a layout change needs no new camera numbers.
- **One light idea per map.** The room's light leans toward the map on the desk (`MOODS`).
  The music does not change.
- **A new option needs its own entry.** A chair: `RIDE` (how it rolls in).
  A character: `ARRIVE` (what they do on arrival) and `SHOW` (their outfit turn). A map: `MODEL_LOOK`,
  `MODEL_SETS` (its landmarks) and `MOODS`.
- A map model is built from the map's real plan and path, then baked. Keep the whole map
  step under about 400 draw calls.

## The corner by the window (before After hours)

After hours has its own place to pick a chair and a character: `buildNightCorner`, shown by `menuRoom('hours')` while
`hoursFlow` is on. Same two screens as everywhere else, no map step, and the last button starts the ride.

- **It is the ride's own world**: its rain and town on the glass, its fire doors, its music, its sleeping dog.
- **One lamp does the work.** The room stays low, but the person or chair you are picking must be easy to see.
- Give the panes a size through an instance's scale, not the geometry: the rain reads it from there.
- What a character uses on arriving (the side table, the coffee cups) belongs to `MenuStage`, so it is in every room.

## The break room (the online lobby)

Where people wait for each other. `buildBreakRoom` makes the room and `Lounge` runs it. The
people in it are the roster: there is no list of names anywhere else.

- **Everyone sits in their own chair, facing you**, under their name, in a half circle (short
  rows on a phone held upright). You are always the seat in the middle or at the front, with the
  paper-coloured name.
- **Things that happen in the room happen in the world.** People roll in through the door and
  out again, a spare chair gets knocked out of the way, a new chair is shown off with a spin.
  No "X joined" text, and no written jokes on the walls.
- **An empty seat is a plain stone-coloured chair.** An AI rival is `makeSeatScreen` on that chair, a
  monitor in a tie, so it is never taken for a friend. Its face is the only teal in the room.
- **The TV shows the next track** and nothing else. It is drawn from the track's own path, so a
  new map needs nothing here except its `MODEL_LOOK`.
- **Controls stay at the edges.** `Lounge.measure` fits the seats and the TV into the space the
  corner card and the dock leave, so a layout change needs no new camera numbers.
- It is after hours: warm lamps, a bright corridor behind the door, a blue rug, forest kitchen.
  Keep the wall behind the heads plain, and nothing tall on the rug.

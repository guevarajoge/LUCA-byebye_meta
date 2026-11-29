// B · Resonance. After Generative Design M_2_3_02 (Lissajous figures) and M_2_5_01/02 (connected Lissajous).
// Each of the 26 responses is one closed loop and one soft hum. The pointer walks a path of stops:
// META → already looking (4) → yes (7) → maybe (10) → a local alternative? The 5 "no"s stay at META.
// A loop is drawn by a pen moving left-right and up-down at two speeds (a pair from RATIOS); the hum uses the same
// two speeds, so each stop has its own shape and its own sound. META is white (one sameness); leaving gives each
// group its own colour; at the alternative the colours run across all the rings.
//
// Concept key: what each mark means.
// - Loop (figure): one survey response, 26 in all. Its stop is its answer; nothing else about it is shown.
// - White: Meta, where everyone starts. One colour, one sameness.
// - Amber, sea-green, violet: the three ways of leaving (already looking, yes, maybe if enough others did).
// - Three colours together: the local alternative, which doesn't exist yet.
// - Star: one organisation that was asked and did not reply. 60 = 85 asked − 25 organisations that answered.
//   Stars make no sound, and the light at the alternative never touches them.
// - Possible losses / possible gains: the group's poster words, above Meta and above the alternative. Losses
//   fade as you walk away; gains brighten with the light. Never tied to a figure or an answer group.
// - Holding at the alternative: joining. The 21 close up into one tight band, still in their own colours,
//   thin lines link them, the light grows and their hum swells. Let go and they drift apart again.
// - Quotes: the 13 survey quotes, one approved sentence each, surface one at a time along the walk by their
//   published tag (losses near Meta, loss and gain in the middle, gains near the alternative). Pole words with a
//   dotted underline show the quotes behind them. Each quote carries a small LOSS / GAIN / LOSS AND GAIN tag, leans
//   toward its pole (set left, right or centred) and lights up that pole's title. Never tied to a figure or an
//   answer group: the link is to the loss and gain words, not to the stops.
// - Light around the alternative: grows with how many of the 21 have arrived there. The space changes for
//   those who answered; the silent stay as they were.
// - Opening (funnel): 85 points = every organisation asked. 60 drift out to become stars, 25 gather at Meta.
//   One of the 25, picked at random each time, splits in two (one organisation answered twice), giving 26.
//   The random pick is on purpose: it must not show which two responses came from the same organisation.

const ANSWERS = [
  // stop: where along the way (0 = META, 1 = the alternative) this group stops; null = stays at META.
  { key: 'looking', label: 'already looking into it', n: 4, col: '#f0a04b', stop: 0.25 },
  { key: 'yes', label: 'yes', n: 7, col: '#4fc9a0', stop: 0.5 },
  { key: 'maybe', label: 'maybe, if enough others did', n: 10, col: '#a98bf5', stop: 0.75 },
  { key: 'no', label: 'no', n: 5, col: '#e8ecf2', stop: null }
];
// The group's poster ("The Meta exit"): what leaving could cost and what it could bring. Words only, no counts.
const LOSSES = ['audience & reach', 'ticket sales', 'contact with artists and partners', 'built online community'];
const GAINS = ['more independence', 'more control over communication', 'less money/time spent on ads', 'a more ethical or transparent platform'];
// The 13 permission-cleared survey quotes, one approved sentence each (user, 29 Nov), exactly as written;
// "…" marks where the rest was cut. Tags as published in the piece. Never tied to a figure or answer group.
const QUOTES = [
  { n: 1, tag: 'loss', text: "I think it would be a shame to lose the audience we've built up; if we no longer have those social media platforms, I wouldn't know how to build a new, loyal audience." },
  { n: 2, tag: 'gain', text: "If Facebook and Instagram disappeared tomorrow, we could create a new way to connect to each other, we would save time not trying to have visivility. …" },
  { n: 3, tag: 'loss', text: "As communicators, we need to be where people are. …" },
  { n: 4, tag: 'loss', text: "As an organisation operating in [four countries], it would be difficult for us to only use a platform that was local, considering the platforms the artists and partners we collaborate with use as well as our audiences. …" },
  { n: 5, tag: 'loss', text: "It bothers me that partners or similar institutions still rely on Meta, even more so: boosted their activity on its channels." },
  { n: 6, tag: 'both', text: "Lose: a lot of audience we built during the last years. …" },
  { n: 7, tag: 'loss', text: "We are staying on Instagram because we want to remain a voice for inclusion and connection, reaching people in our community who may not find us through other channels. …" },
  { n: 8, tag: 'loss', text: "Si plus Fb ou Ig : perte audience, perte partenaires et contact." },
  { n: 9, tag: 'both', text: "Lose: Reaching new audiences, speaking to younger audiences, a direct link to our international community of artists/partners/pros, general image of the organisation, a visibility for artists internationally (+for partners), a visibility for our photos and videos / Gain: more staff time for other communication actions that could be redirected to local communities, closer alignment with our values" },
  { n: 10, tag: 'both', text: "We would lose one of our most crucial communication channels … But we would also gain independence from a corporation with which we strongly disagree with regarding our core values (local, durable, ethical). …" },
  { n: 11, tag: 'gain', text: "J'aime encore travailler sur des supports web, pour du montage par ex. …" },
  { n: 12, tag: 'both', text: "We would gain more integrity and maybe lost some visibility for our events like launching books, but not so much for our daily frequentation (printing slots)" },
  { n: 13, tag: 'loss', text: "In the end the only reason why we stayed on Instagram/Facebook is the artist's visibility. …" }
];
// The quotes behind each pole word (approved by the user, 29 Nov). "ticket sales": no quote mentions it.
const WORD_QUOTES = {
  'audience & reach': [1, 3], 'ticket sales': [], 'contact with artists and partners': [4, 8, 13],
  'built online community': [7, 6], 'more independence': [10], 'more control over communication': [11],
  'less money/time spent on ads': [2], 'a more ethical or transparent platform': [12]
};
const STOPS = [0, 0.25, 0.5, 0.75, 1];
const STOP_NAMES = ['META', 'already looking into it', 'yes', 'maybe, if enough others did', 'A LOCAL ALTERNATIVE?'];
// META is an icy white. The three leaving groups sit apart on the colour wheel (amber, sea-green, violet),
// equally bright, so they stay distinct together. The alternative has no single colour: it is drawn as all three.
const META_COL = '#e8ecf2';
const MIX = ['#f0a04b', '#4fc9a0', '#a98bf5'];
const STOP_COLS = [META_COL, ...MIX, null];
// Speed pairs per stop. All are "friendly" pairs, and with one shared base every tone is a note of the same
// chord, so stops never clash. META 2:1 lies on its side like the Meta logo; looking 4:3 calm; yes 5:3 warm;
// maybe 6:5 a bit uncertain; the alternative 5:4 bright.
const RATIOS = [[2, 1], [4, 3], [5, 3], [6, 5], [5, 4]];

// All tunable numbers in one place. Press P on the page for sliders; "Copy values" gives a new block to paste here.
const PARAMS = {
  points: 110,      // points per loop (fewer = faster)
  alpha: 110,       // line opacity 0-255
  lineWidth: 0.8,
  glow: 1,          // 1 = overlapping lines add up to light on the way, 0 = plain
  glowBlur: 0,      // blurred glow around the lines (0 = off; very costly, use halo instead)
  halo: 5,          // cheap soft glow: a wide faint stroke under each line, this many times wider (0 = off)
  size: 0.08,       // figures away from the pointer, as a share of the window width
  active: 0.26,     // figures at the pointer's stop, as a share of the window height
  dim: 0.35,        // brightness and loudness of stops away from the pointer
  reach: 0.08,      // how close the pointer must come to a stop to bring its group there
  follow: 0.04,     // how fast a group walks
  crowd: 11,        // how many must have left before "maybe" follows
  sync: 0.03,       // how fast loops fall into step
  spread: 0.04,     // how far out of step loops drift on the way (small = parallel lines you can count)
  band: 0.25,       // size range within a group at its stop: small = a ribbon of parallel lines, like META
  rainbow: 1,       // 1 = colours run across the rings at the alternative, 0 = each keeps its group colour
  altBoost: 1.8,    // how much stronger the lines are at the alternative
  altWidth: 1.3,    // line width at the alternative, relative
  linkAlpha: 40,
  joinSpeed: 0.02,  // hold at the alternative: how fast the 21 draw together (and drift apart on release)
  joinBand: 0.12,   // size range of the 21 when fully joined: small = one tight band of colours
  joinSwell: 1.5,   // how much louder the 21 hum when joined
  pointer: 22,      // size of the moving pointer
  volume: 0.5,      // click once to start the sound, M to mute
  base: 110,        // Hz; a loop hums at base × each of its two speeds
  detune: 40,       // cents of wobble when a loop is out of step
  introTime: 15,    // seconds for the opening funnel (click or any key skips it)
  textScale: 1.2,   // size of all words on the canvas (1 = the original sizes)
  uiFadeTime: 3,    // seconds for the words and track to fade in after the opening
  cluster: 0.16,    // size of the opening cluster of 85, as a share of the smaller window side
  splitKick: 0.8,   // how far past their places the two halves of the split spring (in ring slots)
  bloom: 0.5,       // how much the space brightens around the alternative as the 21 arrive (0 = off)
  bloomSize: 0.55,  // size of that light, as a share of the window width
  poles: 0.7,       // brightness of the loss and gain words (0 = hidden)
  quotes: 0.85,     // brightness of the quotes along the walk (0 = hidden)
  starHover: 12     // px: how close the pointer must come to a star to name it
};
const SPECS = {
  points: [40, 400, 10], alpha: [10, 255, 5], lineWidth: [0.2, 3, 0.1], glow: [0, 1, 1], glowBlur: [0, 20, 1], halo: [0, 12, 0.5],
  size: [0.03, 0.2, 0.005], active: [0.1, 0.4, 0.01], dim: [0, 1, 0.05], reach: [0, 0.2, 0.01],
  follow: [0.005, 0.2, 0.005], crowd: [0, 26, 1], sync: [0, 0.2, 0.005], spread: [0, 1, 0.01], band: [0.05, 0.6, 0.01],
  rainbow: [0, 1, 1], altBoost: [1, 3, 0.1], altWidth: [1, 3, 0.1], linkAlpha: [0, 255, 5],
  joinSpeed: [0.005, 0.1, 0.005], joinBand: [0.02, 0.6, 0.01], joinSwell: [0, 4, 0.1],
  pointer: [6, 40, 1], volume: [0, 1, 0.05], base: [55, 330, 1], detune: [0, 200, 5],
  introTime: [2, 20, 0.5], uiFadeTime: [0, 8, 0.5], textScale: [0.8, 1.8, 0.05], cluster: [0.05, 0.4, 0.01], starHover: [4, 30, 1], splitKick: [0, 3, 0.1],
  bloom: [0, 1, 0.05], bloomSize: [0.2, 1, 0.05], poles: [0, 1, 0.05], quotes: [0, 1, 0.05],
};

let osc = [], tune = 0, tuneTarget = 0, metaC, altC, R, Ractive, panel, sky;
let quoteNow = null, quoteFrom = 0, quoteFade = 0, poleHits = [], poleHover = null; // quotes along the walk
let slowFor = 0; // ms spent below 25 fps
let uiIn = 0; // 0..1: the words and track fading in after the opening
let joined = 0; // 0..1: how far the 21 have drawn together while held at the alternative
let bloom = 0; // 0..1, follows how many of the 21 have arrived at the alternative
let stars = [], hoverStar = null, intro = 0, introStart = null; // intro: 0..1 through the opening funnel, 1 = done
let audio = null, muted = false, showFps = false;
const T = (n) => n * PARAMS.textScale; // scales a font size or a text spacing
const NARROW = 700; // below this width only the stop under the pointer gets its name

// Embedded in Leaving Together (resonance.html?embed, inside an iframe): the page tells the sketch when its section
// is on screen. The opening waits until then, and the sketch pauses (sound too) while it is scrolled away.
const EMBED = new URLSearchParams(location.search).has('embed');
let onScreen = !EMBED;
window.addEventListener('message', (e) => {
  if (e.origin !== location.origin || !EMBED) return;
  onScreen = e.data === 'visible';
  if (onScreen) { loop(); if (audio) audio.ac.resume(); } else { noLoop(); if (audio) audio.ac.suspend(); }
});

function setup() {
  // The quotes also live in the page as a list for screen readers (the canvas is not readable).
  const list = document.createElement('ul');
  list.className = 'sr-only'; list.setAttribute('aria-label', 'Quotes from the survey');
  for (const q of QUOTES) list.append(Object.assign(document.createElement('li'), { textContent: q.text }));
  document.body.append(list);
  pixelDensity(1); // normal resolution even on sharp screens: about 4x fewer pixels, hardly visible on soft lines
  createCanvas(windowWidth, windowHeight);
  metaC = createVector(0, 0); altC = createVector(0, 0);
  // The slider panel exists only on the Experimental page (tune-panel.js); the piece has none.
  panel = typeof tunePanel === 'function' ? tunePanel(PARAMS, SPECS) : { over: () => false };
  // Sizes are evenly spaced so the lines can be counted: across all 26 at META,
  // and within each group at its own stop (a narrow band, so they read as a ribbon of parallel lines).
  let i = 0;
  for (const a of ANSWERS) {
    for (let k = 0; k < a.n; k++) {
      osc.push({ a, s: 0, phase: 0, focus: 1, own: random(TWO_PI),
        sMeta: 0.78 + 0.22 * i / 25,
        kGroup: k / max(1, a.n - 1), // place within the group, 0..1 (size set by PARAMS.band)
        shade: 0.55 + 0.45 * ((i * 7) % 10) / 9 }); // like Saturn's rings: each line a slightly different brightness
      i++;
    }
  }
  // At the alternative the 21 are mixed, not in bands: ordered by their place within their own group.
  const leavers = osc.filter(o => o.a.stop !== null);
  leavers.sort((p, q) => (p.kGroup - q.kGroup) || (p.a.n - q.a.n));
  leavers.forEach((o, r) => { o.rank = r / (leavers.length - 1); o.sAlt = 0.4 + 0.6 * o.rank; });

  // 60 stars, the same sky every time. Positions are shares of the window, so they follow a resize.
  // Each also has a starting place in the opening cluster.
  randomSeed(7);
  for (let i = 0; i < 60; i++) {
    stars.push({ x: random(), y: random(0.9), a: random(40, 130), d: random(0.8, 2.2), c: clusterSpot() });
  }
  randomSeed();

  // Opening funnel: 25 dots, one per organisation that answered. A random one carries two responses.
  const order = shuffle([...osc.keys()]), twin = floor(random(25));
  const dots = Array.from({ length: 25 }, () => clusterSpot());
  let slot = 0;
  for (let d = 0; d < 25; d++) {
    const here = order.filter((oi, r) => (r < 25 ? r : twin) === d).map(oi => osc[oi]);
    here.forEach((o, j) => { o.dot = d; o.c0 = dots[d]; o.slot = slot++; o.twin = d === twin ? (j ? 1 : -1) : 0; });
  }
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { intro = 1; uiIn = 1; }
}

// The opening plays on every load (click or any key skips it); O replays it.
function replayIntro() {
  uiIn = 0;
  intro = 0; introStart = null; tune = tuneTarget = 0;
  for (const o of osc) { o.s = 0; o.grow = 0; }
}

// A random place in a unit disc, as [x, y]; scaled by PARAMS.cluster when drawn.
function clusterSpot() { const a = random(TWO_PI), r = sqrt(random()); return [cos(a) * r, sin(a) * r]; }

// Sizes and positions. The first and last stop sit far enough in that a large figure stays inside the window.
function layout() {
  R = min(width * PARAMS.size, height * 0.22);
  Ractive = min(height * PARAMS.active, width * 0.22);
  // On a short window the loss and gain words (drawn above the figures on wide screens) would run into the page's
  // text at the top: shrink the large figures just enough to keep them below it.
  if (width >= NARROW) {
    const top = (document.querySelector('.tag')?.getBoundingClientRect().bottom ?? 0) + 8;
    const poles = 16 + 3 * T(17) + 2; // title and two rows of words, as in drawPoles
    Ractive = max(R, min(Ractive, height * 0.48 - poles - top));
  }
  metaC.set(max(width * 0.1, Ractive + 24), height * 0.48);
  altC.set(width - metaC.x, height * 0.48);
}

function draw() {
  if (!sky || sky.width !== width || sky.height !== height) makeSky();
  image(sky, 0, 0);
  layout();
  if (!onScreen) return; // embedded and not yet scrolled into view: only the sky

  if (intro < 1) {
    if (introStart === null) introStart = millis();
    intro = min(1, (millis() - introStart) / (PARAMS.introTime * 1000));
    drawIntro();
    return;
  }
  drawBloom();
  drawStars(); // after the light, so the stars stay exactly as they were

  // Input: pointer position, or the arrow keys. Hold (mouse, touch or space) links the loops at the alternative.
  if ((mouseX > 0 || mouseY > 0) && !panel.over()) tuneTarget = constrain(mouseX / width, 0, 1);
  // Steps scale with frame time, so the keys move at the same speed on a slow machine.
  const step = deltaTime / 16.7;
  if (keyIsDown(RIGHT_ARROW)) tuneTarget = min(1, tuneTarget + 0.01 * step);
  if (keyIsDown(LEFT_ARROW)) tuneTarget = max(0, tuneTarget - 0.01 * step);
  tune = lerp(tune, tuneTarget, min(1, 0.05 * step));
  const holding = (mouseIsPressed && !panel.over()) || keyIsDown(' ');
  // Hold at the alternative and the 21 draw together; let go and they drift back apart.
  // How far along the path the pointer is: 0 at META's stop, 1 at the alternative's.
  const way = constrain(map(tune * width, metaC.x, altC.x, 0, 1), 0, 1);

  // Each group walks to its own stop once the pointer reaches it, and on to the alternative at the end.
  // "Maybe, if enough others did" stays at META until 11 others have left.
  const othersLeft = osc.filter(o => o.a.key !== 'maybe' && o.s > 0.1).length;
  const arrived = osc.filter(o => o.s > 0.97).length;
  bloom = lerp(bloom, arrived / 21, min(1, 0.02 * deltaTime / 16.7));
  // Motion runs on the clock, not on frames, so a slow machine shows the same speed (0.6 per second = the old 0.01 per frame at 60 fps).
  const t = millis() * 0.0006, step60 = min(4, deltaTime / 16.7);
  for (const o of osc) {
    let target = 0;
    if (o.a.stop !== null && way > o.a.stop - PARAMS.reach) target = o.a.stop;
    if (o.a.stop !== null && way > 1 - PARAMS.reach) target = 1;
    if (o.a.key === 'maybe' && othersLeft < PARAMS.crowd) target = 0;
    // Capped at 1: after a slow frame (busy machine, tab back from the background) a step must not overshoot.
    o.s = lerp(o.s, target, min(1, PARAMS.follow * deltaTime / 16.7));
    if (abs(o.s - target) < 0.01) o.s = target;
    // In step at META; out of step on the way; back in step at the alternative once enough have arrived.
    const goal = (o.s > 0.97 && arrived >= PARAMS.crowd) || o.s < 0.03 ? t : t + (o.own - PI) * PARAMS.spread;
    o.phase = lerp(o.phase, goal, min(1, PARAMS.sync * step60));
    // 0 = in step, 1 = as far out as the spread allows (drives the wobble you hear)
    o.off = min(1, abs(atan2(sin(o.phase - t), cos(o.phase - t))) / (PI * max(PARAMS.spread, 0.01)));
  }

  // The stop under the pointer is bright, loud and large; the rest dim, quiet and small.
  const here = nearestStop(way);
  for (const o of osc) o.focus = lerp(o.focus, nearestStop(o.s) === here ? 1 : PARAMS.dim, min(1, 0.08 * step60));

  for (const o of osc) drawLoop(o);
  const atAlt = way > 1 - PARAMS.reach && osc.some(o => o.s > 0.97);
  joined = lerp(joined, holding && atAlt ? 1 : 0, min(1, PARAMS.joinSpeed * deltaTime / 16.7));
  if (joined > 0.02) drawLinks();
  // After the opening, the words and the track fade in slowly instead of appearing all at once.
  uiIn = min(1, uiIn + deltaTime / (PARAMS.uiFadeTime * 1000));
  drawingContext.globalAlpha = uiIn;
  drawPoles(way);
  drawQuote(way);
  drawTrack(way);
  drawStopLabels(way);
  drawStatus(arrived);
  drawStarLabel();
  drawingContext.globalAlpha = 1;
  sound();
  // Safety net for slow machines: after a few seconds below 25 frames a second, switch the halo off.
  slowFor = frameRate() < 25 ? slowFor + deltaTime : 0;
  if (slowFor > 4000 && PARAMS.halo) { PARAMS.halo = 0; console.log('Resonance: slow machine, halo switched off'); }
}

function nearestStop(v) { return STOPS.reduce((b, s) => abs(s - v) < abs(b - v) ? s : b, 0); }

// Speeds for a position on the way. Between two stops the shape switches quickly halfway, so it is
// almost always one clean loop.
function ratioAt(s) {
  const seg = constrain(s * 4, 0, 4), k = min(floor(seg), 3);
  const f = constrain((seg - k - 0.4) / 0.2, 0, 1), m = f * f * (3 - 2 * f);
  return [lerp(RATIOS[k][0], RATIOS[k + 1][0], m), lerp(RATIOS[k][1], RATIOS[k + 1][1], m)];
}

// One person: one closed loop, drawn with the native canvas path (much faster than p5 vertex()).
function drawLoop(o) {
  const ctx = drawingContext;
  const toAlt = constrain(map(o.s, 0.85, 1, 0, 1), 0, 1); // 0 on the way, 1 at the alternative
  const left = constrain(o.s * 8, 0, 1);                   // 0 at META, 1 once on the way
  [o.fx, o.fy] = ratioAt(o.s);
  const c = p5.Vector.lerp(metaC, altC, o.s);
  const big = constrain(map(o.focus, PARAMS.dim, 1, 0, 1), 0, 1);
  const sGroup = 1 - PARAMS.band + PARAMS.band * o.kGroup;
  // Held at the alternative, the 21 close up from a wide spread into one tight band of colours.
  const sJoined = 1 - PARAMS.joinBand + PARAMS.joinBand * (o.rank ?? 1);
  const size = lerp(lerp(o.sMeta, sGroup, left), lerp(o.sAlt ?? 1, sJoined, joined), toAlt);
  let r = lerp(R, Ractive, big) * size;
  // Opening: the loop grows out of its dot (o.grow 0..1) while the dot slides into Meta's centre.
  if (o.grow !== undefined && o.grow < 1) { c.set(lerp(o.ix, c.x, o.grow), lerp(o.iy, c.y, o.grow)); r *= o.grow; }

  // White at META; the group's colour once it leaves; at the alternative, a colour from the run across the rings.
  let ink = lerpColor(color(META_COL), color(o.a.col), left);
  if (toAlt > 0 && o.rank !== undefined && PARAMS.rainbow) {
    const q = o.rank * 2;
    const run = q < 1 ? lerpColor(color(MIX[0]), color(MIX[1]), q) : lerpColor(color(MIX[1]), color(MIX[2]), q - 1);
    ink = lerpColor(ink, run, toAlt);
  }
  // At the alternative: stronger and a little more saturated, the most alive place on screen.
  if (toAlt > 0) {
    colorMode(HSB);
    ink = color(hue(ink), min(100, saturation(ink) * lerp(1, 1.25, toAlt)), brightness(ink));
    colorMode(RGB);
  }
  ink.setAlpha(min(255, PARAMS.alpha * o.focus * o.shade * lerp(1, PARAMS.altBoost, toAlt)));

  ctx.save();
  // Add up to light on the way; at the alternative each line keeps its own colour.
  ctx.globalCompositeOperation = PARAMS.glow && o.s < 0.9 ? 'lighter' : 'source-over';
  ctx.strokeStyle = ink.toString();
  if (PARAMS.glowBlur) { ctx.shadowBlur = PARAMS.glowBlur * o.focus; ctx.shadowColor = ctx.strokeStyle; }
  ctx.lineWidth = PARAMS.lineWidth * lerp(1, PARAMS.altWidth, toAlt);
  ctx.beginPath();
  for (let k = 0; k <= PARAMS.points; k++) {
    const a = (k / PARAMS.points) * TWO_PI;
    // On its side (the first speed moves up-down) so the loop lies horizontally, like the Meta logo.
    const x = c.x + Math.sin(a * o.fy) * r, y = c.y + Math.sin(a * o.fx + o.phase) * r;
    k ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  }
  // Cheap glow: the same path once more, wide and faint, underneath.
  // Only the group at the pointer's stop gets it; the dimmed groups would barely show it.
  if (PARAMS.halo && o.focus > 0.8) {
    ctx.save(); ctx.lineWidth *= PARAMS.halo; ctx.globalAlpha = 0.12 * o.focus; ctx.stroke(); ctx.restore();
  }
  ctx.stroke();
  ctx.restore();
}

// Hold: arrived loops resonate, linking nearby points across figures (M_2_5_01).
function drawLinks() {
  // Thin rungs between neighbouring rings at 48 points along the loop: the band reads as one woven ribbon.
  const [fx, fy] = RATIOS[4], K = 48;
  const ring = osc.filter(o => o.s > 0.97).sort((p, q) => p.rank - q.rank)
    .map(o => ({ o, r: Ractive * lerp(o.sAlt, 1 - PARAMS.joinBand + PARAMS.joinBand * o.rank, joined) }));
  const at = ({ o, r }, a) => [altC.x + sin(a * fy) * r, altC.y + sin(a * fx + o.phase) * r];
  // All rungs as one path, stroked once (much faster than one line() per rung).
  const ctx = drawingContext;
  ctx.save(); ctx.lineWidth = 0.6; ctx.strokeStyle = `rgba(174,229,212,${min(1, PARAMS.linkAlpha * joined * 2 / 255)})`;
  ctx.beginPath();
  for (let k = 0; k < K; k++) {
    const a = (k / K) * TWO_PI;
    for (let i = 1; i < ring.length; i++) { const [x1, y1] = at(ring[i - 1], a), [x2, y2] = at(ring[i], a); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); }
  }
  ctx.stroke(); ctx.restore();
}

// The track runs from META's stop to the alternative's, with a tick under each stop. The pointer is white at
// META, takes each stop's colour as it moves right, and becomes the three-colour dot at the alternative.
function drawTrack(way) {
  const y = height - 50, x = (v) => lerp(metaC.x, altC.x, v);
  noStroke(); fill(90, 88, 102);
  rect(x(0), y, x(1) - x(0), 1);
  for (const v of STOPS) rect(x(v) - 0.5, y - 6, 1, 12);
  const seg = constrain(way * 4, 0, 3), k = min(floor(seg), 2);
  if (way > 0.875) mixDot(x(way), y, PARAMS.pointer);
  else { fill(lerpColor(color(STOP_COLS[k]), color(STOP_COLS[k + 1]), seg - k)); circle(x(way), y, PARAMS.pointer); }
}

// A dot split into all three colours: the alternative.
function mixDot(x, y, d) {
  noStroke();
  MIX.forEach((c, i) => { fill(c); arc(x, y, d, d, -HALF_PI + i * TWO_PI / 3, -HALF_PI + (i + 1) * TWO_PI / 3, PIE); });
}

// Under each stop: its name, who stands there now, and its colour dot. On a narrow screen only the stop under
// the pointer gets its words, so they don't overlap; every stop keeps its dot.
function drawStopLabels(way) {
  const y = metaC.y + Ractive + 24;
  textFont('Space Grotesk'); noStroke(); textAlign(CENTER, TOP);
  STOPS.forEach((v, i) => {
    const x = lerp(metaC.x, altC.x, v);
    if (STOP_COLS[i]) { fill(STOP_COLS[i]); circle(x, y + T(48), 12); } else mixDot(x, y + T(48), 14);
    const near = nearestStop(way) === v;
    if (width < NARROW && !near) return;
    const n = osc.filter(o => abs(o.s - v) < 0.06).length;
    let note = `${n} here`;
    if (i === 0 && n === 5) note = '5 here · the "no"s stay';
    if (i === 3 && n === 0 && way > 0.6) note = `waits until ${PARAMS.crowd} others have left`;
    const lines = [[STOP_NAMES[i], T(near ? 15 : 12), near, 0], [note, T(12), false, T(20)]];
    // The alternative does not exist yet: say so, with today's counts (same wording as the live piece).
    if (i === 4 && near) lines.push(["doesn't exist yet · today: Mastodon 6 · Bluesky 1", T(12), false, T(64)]);
    for (const [s, size, bold, dy] of lines) {
      textSize(size); textStyle(bold ? BOLD : NORMAL);
      fill(dy === 0 ? (near ? color(230, 225, 215) : color(120, 117, 130)) : color(143, 138, 148));
      const half = textWidth(s) / 2 + 12;
      text(s, constrain(x, half, width - half), y + dy); // keep every line inside the window
    }
  });
  textStyle(NORMAL);
}

function drawStatus(arrived) {
  textFont('Space Grotesk'); textSize(T(12)); noStroke(); fill(143, 138, 148); textAlign(LEFT, CENTER);
  text(width < NARROW ? `${arrived} of 26 arrived · ~60 silent` : `${arrived} of 26 arrived · ~60 did not reply and make no sound`, 18, height - 22);
  textAlign(RIGHT, CENTER);
  if (showFps) text(`${frameRate().toFixed(0)} fps`, width - 18, height - 22);
  // The source, small, for viewers who skip or no longer see the opening. Wide screens only.
  else if (width >= 1100) { fill(110, 106, 120); text('85 asked · 26 responses · Bye Bye Meta survey for cultural workers, 14 Oct–20 Nov 2026', width - 18, height - 22); } // narrower: would collide with the status line
  // "click for sound" only near Meta, where the walk starts; it is gone once sound is on.
  if (!audio && tune * width < lerp(metaC.x, altC.x, 0.15)) { textAlign(CENTER, CENTER); fill(201, 195, 183); text('click for sound', width / 2, height - 80); }
}

// Sound: each person hums two soft sine tones at base × their two speeds, so the hum matches the loop.
// The stop under the pointer is loud, the rest quiet. Out-of-step loops wobble slightly.
function startAudio() {
  if (audio) return;
  const ac = new AudioContext(), master = ac.createGain();
  master.gain.value = 0; master.connect(ac.destination);
  const voices = osc.map((o, i) => [0, 1].map(() => {
    const v = ac.createOscillator(), g = ac.createGain(), pan = ac.createStereoPanner();
    v.type = 'sine'; g.gain.value = 0;
    pan.pan.value = (i / osc.length) * 1.6 - 0.8;
    v.connect(g).connect(pan).connect(master); v.start();
    return { v, g };
  }));
  audio = { ac, master, voices };
}

function sound() {
  if (!audio) return;
  const now = audio.ac.currentTime;
  audio.master.gain.setTargetAtTime(muted ? 0 : PARAMS.volume * 0.5, now, 0.1);
  osc.forEach((o, i) => {
    const cents = o.off * PARAMS.detune * Math.sin(o.own);
    const gain = o.focus / osc.length * 2 * (o.s > 0.97 ? 1 + PARAMS.joinSwell * joined : 1);
    audio.voices[i].forEach(({ v, g }, j) => {
      v.frequency.setTargetAtTime(PARAMS.base * (j ? o.fy : o.fx), now, 0.05);
      v.detune.setTargetAtTime(j ? -cents : cents, now, 0.05);
      g.gain.setTargetAtTime(gain, now, 0.1);
    });
  });
}

function mousePressed() { if (!panel.over()) { if (intro < 1) skipIntro(); startAudio(); } }
function keyPressed() {
  if (intro < 1 && key !== 'p' && key !== 'P') skipIntro();
  else if (key === 'o' || key === 'O') { replayIntro(); return; }
  if (key === 'm' || key === 'M') muted = !muted;
  else if (key === 'f' || key === 'F') showFps = !showFps;
  else if (key !== 'p' && key !== 'P') startAudio();
}

// Two poles of words above the ends of the walk: what leaving could cost (above Meta) and what it could bring
// (above the alternative). Losses fade as you walk away from Meta; gains brighten with the light.
// On a narrow screen only the pole nearer the pointer shows, below the stop dots, one item per line.
// Where the loss and gain words sit this frame ({ x0, x1, y1 } per side), so the quote can keep clear of them.
let poleBox = {};
function drawPoles(way) {
  poleHits = []; poleHover = null; poleBox = {};
  if (!PARAMS.poles) return;
  const narrow = width < NARROW;
  const pole = (x, title, items, a, side) => {
    const lines = narrow ? items.map(w => [w]) : [items.slice(0, 2), items.slice(2)];
    const lh = T(narrow ? 15 : 17), size = T(narrow ? 11 : 12);
    // Above the figure; on a narrow screen below the stop dots, where there is room.
    let y = narrow ? metaC.y + Ractive + 24 + T(92) : metaC.y - Ractive - 16 - (lines.length + 1) * lh - 2;
    // Measure the words even while they are invisible, so the quote never lands where they will appear.
    textFont('Space Grotesk'); textSize(size);
    let x0 = Infinity, x1 = -Infinity;
    for (const words of lines) {
      const w = words.reduce((t, wd) => t + textWidth(wd), 0) + size * 1.3 * (words.length - 1);
      const cx = constrain(x - w / 2, 12, width - w - 12); x0 = min(x0, cx); x1 = max(x1, cx + w);
    }
    poleBox[side] = { x0, x1, y1: y + (lines.length + 1) * lh + 2 };
    if (a < 0.01) return;
    textFont('Space Grotesk'); noStroke(); textAlign(LEFT, TOP);
    textSize(T(10)); const t = title.toUpperCase(), tw = textWidth(t);
    // The title lights up while a quote of its kind is showing ("loss and gain" lights both).
    const lit = quoteNow && (quoteNow.tag === side || quoteNow.tag === 'both') ? quoteFade * uiIn : 0;
    const tc = lerpColor(color(143, 138, 148), color(243, 237, 223), lit);
    fill(red(tc), green(tc), blue(tc), 255 * max(a, 0.85 * lit)); text(t, constrain(x - tw / 2, 12, width - tw - 12), y); y += lh + 2;
    textSize(size);
    for (const words of lines) {
      // Words separated by a centred dot with a fixed gap (spaces at the ends of a string are not measured).
      const gap = size * 1.3, w = words.reduce((t, wd) => t + textWidth(wd), 0) + gap * (words.length - 1);
      let cx = constrain(x - w / 2, 12, width - w - 12);
      words.forEach((word, k) => {
        const ww = textWidth(word), has = WORD_QUOTES[word].length > 0;
        const over = has && a > 0.15 && mouseX > cx - 3 && mouseX < cx + ww + 3 && mouseY > y - 3 && mouseY < y + lh;
        if (over) poleHover = word;
        if (has) poleHits.push({ word, x: cx + ww / 2, y: y + lh / 2 });
        // A word with quotes behind it gets a faint dotted underline, brighter when pointed at.
        fill(over ? color(243, 237, 223) : color(201, 195, 183)); drawingContext.globalAlpha = a * uiIn;
        text(word, cx, y);
        if (has) { // one dotted line per word
          const g = drawingContext; g.save(); g.setLineDash([1.5, 2.5]); g.lineWidth = 1;
          g.strokeStyle = `rgba(201,195,183,${(over ? 200 : 70) / 255})`;
          g.beginPath(); g.moveTo(cx, y + size + 2.5); g.lineTo(cx + ww, y + size + 2.5); g.stroke(); g.restore();
        }
        drawingContext.globalAlpha = uiIn;
        cx += ww;
        if (k < words.length - 1) { fill(201, 195, 183, 255 * a); textAlign(CENTER, TOP); text('·', cx + gap / 2, y); textAlign(LEFT, TOP); cx += gap; }
      });
      y += lh;
    }
  };
  const loss = PARAMS.poles * lerp(1, 0.25, way), gain = PARAMS.poles * lerp(0.15, 1, bloom);
  if (!narrow || way < 0.5) pole(metaC.x, 'possible losses', LOSSES, loss, 'loss');
  if (!narrow || way >= 0.5) pole(altC.x, 'possible gains', GAINS, gain, 'gain');
}

// Quotes along the walk: one at a time, from the tag that belongs where the pointer is (losses near Meta,
// "loss and gain" in the middle, gains near the alternative). Pointing at a pole word shows the quote behind
// it instead. Each stays long enough to read, then fades and the next one comes. Hidden while joining.
const WALK_QUOTES = ['loss', 'both', 'gain'].flatMap(t => QUOTES.filter(q => q.tag === t));
function drawQuote(way) {
  if (!PARAMS.quotes) return;
  const now = millis() / 1000;
  // The walk is cut into 13 stretches, one quote each, in tag order (7 loss near Meta, 4 loss and gain, 2 gain
  // near the alternative): the quote under the pointer shows, and changes as soon as the pointer moves on.
  let want = null;
  if (poleHover) { const ns = WORD_QUOTES[poleHover]; want = QUOTES[ns[floor(now / 4) % ns.length] - 1]; }
  else if (joined < 0.3) want = WALK_QUOTES[min(WALK_QUOTES.length - 1, floor(way * WALK_QUOTES.length))];
  // A very quick fade, so the change feels immediate but does not flicker.
  if (want !== quoteNow) {
    quoteFade = max(0, quoteFade - deltaTime / 120);
    if (quoteFade === 0) { quoteNow = want; quoteFrom = now; }
  } else quoteFade = min(1, quoteFade + deltaTime / 200);
  if (!quoteNow || quoteFade < 0.01) return;
  // In the free band at the top centre, between the two poles; on a phone, under the page text.
  // On a wide screen it fits into the free gap between the loss and gain words (measured in drawPoles); if that gap is
  // too narrow, it moves below them instead.
  const narrow = width < NARROW, top = document.querySelector('.tag')?.getBoundingClientRect().bottom ?? 60;
  let w = width - 40, x = 20, y = top + 24;
  if (!narrow) {
    const L = poleBox.loss, G = poleBox.gain, left = L ? L.x1 + 24 : 40, right = G ? G.x0 - 24 : width - 40;
    w = min(380, right - left); x = (left + right) / 2 - w / 2; y = top + 30;
    if (w < 220) { w = min(380, width * 0.29); x = width / 2 - w / 2; y = max(L ? L.y1 : 0, G ? G.y1 : 0, top) + 16; }
  }
  // A small tag says what kind of quote it is, in the pole titles' caps, and the quote leans toward its pole:
  // loss quotes set to the left, gain quotes to the right, "loss and gain" centred. Never tied to a figure.
  const lean = { loss: LEFT, gain: RIGHT, both: CENTER }[quoteNow.tag];
  const tagText = { loss: 'LOSS', gain: 'GAIN', both: 'LOSS AND GAIN' }[quoteNow.tag];
  const ax = lean === LEFT ? x : lean === RIGHT ? x + w : x + w / 2;
  textFont('Space Grotesk'); textSize(T(10)); noStroke(); textAlign(lean, TOP);
  fill(143, 138, 148, 255 * quoteFade * PARAMS.quotes); text(tagText, ax, y);
  y += T(16);
  const size = T(quoteNow.text.length > 220 ? 11 : 14);
  textFont('IBM Plex Serif'); textStyle(ITALIC); textSize(size); textLeading(size * 1.45); textAlign(lean, TOP);
  fill(243, 237, 223, 255 * quoteFade * PARAMS.quotes);
  text('“' + quoteNow.text + '”', x, y, w);
  textStyle(NORMAL);
}

// As the 21 arrive at the alternative, the space around it slowly lights up in its three colours.
// The stars are drawn on top, untouched: the ~60 who did not reply stay out of it.
let bloomLayer = null, bloomDrawn = -1;
function drawBloom() {
  const level = PARAMS.bloom * bloom * (1 + joined);
  if (level < 0.005) return;
  // Painted into its own layer only when it has visibly changed; otherwise the last painting is reused.
  if (!bloomLayer || bloomLayer.width !== width || bloomLayer.height !== height) {
    bloomLayer = createGraphics(width, height); bloomLayer.pixelDensity(1); bloomDrawn = -1;
  }
  if (abs(level - bloomDrawn) > 0.01) {
    const g = bloomLayer.drawingContext, r = width * PARAMS.bloomSize * lerp(0.6, 1, bloom);
    bloomLayer.clear(); g.save(); g.globalCompositeOperation = 'lighter';
    MIX.forEach((hex, i) => {
      const a = -HALF_PI + i * TWO_PI / 3, x = altC.x + cos(a) * r * 0.12, y = altC.y + sin(a) * r * 0.12;
      const c = color(hex), grd = g.createRadialGradient(x, y, 0, x, y, r);
      grd.addColorStop(0, `rgba(${red(c)},${green(c)},${blue(c)},${0.16 * level})`);
      grd.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = grd; g.fillRect(0, 0, width, height);
    });
    g.restore(); bloomDrawn = level;
  }
  blendMode(ADD); image(bloomLayer, 0, 0); blendMode(BLEND);
}

// The opening funnel (once, about 15 s; click or any key skips; reduced motion skips it):
// 0–15%   85 points appear in one cluster: every organisation asked.
// 15–50%  60 drift out and dim into stars; 25 gather in a ring around Meta.
// 50–58%  the others dim; the one dot that will split swells and glows.
// 58–66%  it splits in two (one organisation answered twice): 26, with a ring of light.
// 72–100% the 26 slide into Meta's centre and grow into its white loops.
function drawIntro() {
  const p = intro, ease = (a, b) => { const f = constrain((p - a) / (b - a), 0, 1); return f * f * (3 - 2 * f); };
  const k = min(width, height) * PARAMS.cluster, cx = width / 2, cy = height * 0.45;
  const appear = ease(0, 0.15), out = ease(0.15, 0.5), grow = ease(0.72, 1);
  // The split gets its own moment: the others dim while the one dot swells and glows, then it divides,
  // the halves spring a little past their places, and a faint ring of light spreads from the spot.
  const hush = ease(0.5, 0.58) * (1 - ease(0.66, 0.72)), split = ease(0.58, 0.66);
  const spring = sin(split * PI) * PARAMS.splitKick;
  noStroke();
  for (const s of stars) {
    fill(220, 225, 240, appear * lerp(200, s.a, out));
    circle(lerp(cx + s.c[0] * k, s.x * width, out), lerp(cy + s.c[1] * k, s.y * height, out), lerp(3.5, s.d, out));
  }
  const ringR = Ractive * 0.9;
  for (const o of osc) {
    const ang = (lerp(o.dot / 25, o.slot / 26, split) + o.twin * spring / 26) * TWO_PI - HALF_PI;
    o.ix = lerp(cx + o.c0[0] * k, metaC.x + cos(ang) * ringR, out);
    o.iy = lerp(cy + o.c0[1] * k, metaC.y + sin(ang) * ringR, out);
    o.grow = grow;
    const dx = lerp(o.ix, metaC.x, grow), dy = lerp(o.iy, metaC.y, grow);
    const lit = o.twin ? 1 : 1 - 0.65 * hush, swell = o.twin ? 1 + 1.2 * hush * (1 - split) : 1;
    if (o.twin && hush > 0) { fill(232, 236, 242, 60 * hush); circle(dx, dy, 22 * swell); }
    fill(232, 236, 242, appear * 230 * lit * (1 - grow));
    circle(dx, dy, 3.5 * swell);
    if (grow > 0) drawLoop(o);
  }
  // The ring of light from the split.
  const flash = ease(0.58, 0.74);
  if (flash > 0 && flash < 1) {
    const a = (osc.find(o => o.twin).dot / 25) * TWO_PI - HALF_PI;
    noFill(); stroke(232, 236, 242, 150 * (1 - flash)); strokeWeight(1);
    circle(metaC.x + cos(a) * ringR, metaC.y + sin(a) * ringR, 8 + 60 * flash); noStroke();
  }
  // One short caption at a time, under Meta's place, so the funnel can be read without the page text.
  const y = metaC.y + Ractive + 24;
  textFont('Space Grotesk'); textAlign(CENTER, TOP); textSize(T(15));
  const cap = (s, a, b) => {
    const v = min(ease(a, a + 0.07), 1 - ease(b - 0.07, b)); // soft in and out, one caption at a time
    // On a narrow screen each part of the caption gets its own line.
    if (v > 0) { fill(230, 225, 215, 255 * v); text(width < NARROW ? s.split(' · ').join('\n') : s, width / 2, y); }
  };
  // Each caption fades out fully before the next fades in, so they never overlap.
  cap('85 organisations were asked', 0.02, 0.3);
  cap('about 60 did not reply · each is a star', 0.31, 0.63);
  cap('25 answered · one answered twice · 26 responses', 0.64, 0.9);
  textSize(T(12)); fill(143, 138, 148, 200 * ease(0, 0.05) * (1 - ease(0.92, 1))); text('click or press a key to skip', width / 2, height - 30);
  if (p >= 1) skipIntro();
}

function skipIntro() { intro = 1; for (const o of osc) o.grow = 1; }

// 60 dim stars for the organisations that did not reply: there, but silent. Hovering one names it.
function drawStars() {
  noStroke();
  let near = null, best = PARAMS.starHover;
  hoverStar = null;
  for (const s of stars) {
    const x = s.x * width, y = s.y * height;
    fill(220, 225, 240, s.a); circle(x, y, s.d);
    const d = dist(mouseX, mouseY, x, y);
    if (d < best && !panel.over()) { best = d; near = [x, y]; }
  }
  hoverStar = near;
}

// The hovered star's name, drawn last so nothing covers it, on a dark plate so it reads over the labels.
function drawStarLabel() {
  if (!hoverStar) return;
  const [x, y] = hoverStar, s = 'one of about 60 organisations that did not reply';
  noFill(); stroke(220, 225, 240, 160); strokeWeight(1); circle(x, y, 14); noStroke();
  textFont('Space Grotesk'); textSize(T(12));
  const w = textWidth(s) + 16, right = x > width / 2;
  const bx = constrain(right ? x - 12 - w : x + 12, 4, width - w - 4);
  fill(6, 7, 14, 230); rect(bx, y - T(12), w, T(24), 4);
  fill(201, 195, 183); textAlign(LEFT, CENTER); text(s, bx + 8, y);
}

// Deep space, drawn once per window size: a dark gradient with two faint glows. The stars are drawn on top.
function makeSky() {
  sky = createGraphics(width, height); sky.pixelDensity(1);
  const g = sky.drawingContext;
  sky.background(6, 7, 14);
  const glow = (x, y, r, c) => {
    const grd = g.createRadialGradient(x, y, 0, x, y, r);
    grd.addColorStop(0, c); grd.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grd; g.fillRect(0, 0, width, height);
  };
  glow(width * 0.25, height * 0.35, width * 0.6, 'rgba(40, 34, 80, 0.35)');
  glow(width * 0.85, height * 0.7, width * 0.5, 'rgba(20, 48, 72, 0.3)');
}

function windowResized() { resizeCanvas(windowWidth, windowHeight); }

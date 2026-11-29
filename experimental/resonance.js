// B · Resonance. After Generative Design M_2_3_02 (Lissajous figures) and M_2_5_01/02 (connected Lissajous).
// Quick and dirty study: each of the 26 responses is an oscillator.
// Meta vibrates at 3:2, the alternative at 5:4. Between the two, the ratio is not whole and the figure never closes:
// an unsettled scribble. Moving the pointer right retunes the room; who follows depends on the answer.

const ANSWERS = [
  // stop: where along the way (0 = Meta, 1 = the alternative) this group stops; null = stays at Meta.
  { key: 'looking', label: 'already looking into it', n: 4, col: '#f0a04b', stop: 0.25 },
  { key: 'yes', label: 'yes', n: 7, col: '#4fc9a0', stop: 0.5 },
  { key: 'maybe', label: 'maybe, if enough others did', n: 10, col: '#a98bf5', stop: 0.75 },
  { key: 'no', label: 'no', n: 5, col: '#e8ecf2', stop: null }
];
// Stops on the path, left to right. The pointer walks along them.
const STOPS = [0, 0.25, 0.5, 0.75, 1];
// Meta is white: one sameness. Leaving gives each group its own colour; the alternative holds all of them.
// Colour of each stop, for its dot and for the pointer. The alternative has no single colour (drawn as all three).
// Meta an icy moon; the three leaving groups spread around the colour wheel so they stay apart when together:
// amber, sea-green, violet, equally bright.
const META_COL = '#e8ecf2';
// Each stop has its own pair of speeds: one clean loop and one hum. All pairs are "friendly" ones,
// and with a shared base every tone is a note of the same chord, so stops never clash.
// META 1:2 a sideways figure-eight like the Meta logo · looking 4:3 calm · yes 5:3 warm · maybe 6:5 uncertain · alternative 5:4 bright.
const RATIOS = [[2, 1], [4, 3], [5, 3], [6, 5], [5, 4]];
const STOP_COLS = [META_COL, '#f0a04b', '#4fc9a0', '#a98bf5', null];
const MIX = ['#f0a04b', '#4fc9a0', '#a98bf5'];
let sky, stopFocus = [1, 0, 0, 0, 0];
// All tunable numbers in one place. Press P on the page for sliders; "Copy values" gives a new block to paste here.
const PARAMS = {
  metaFx: 2, metaFy: 1,      // Meta's frequency ratio
  altFx: 5, altFy: 4,        // the alternative's frequency ratio
  points: 160,               // points per turn
  maxTurns: 5,               // extra turns while unsettled (more = denser scribble)
  swell: 0.25,               // how much an unsettled figure grows
  alpha: 110,                // line opacity 0-255
  lineWidth: 0.8,
  follow: 0.04,              // how fast oscillators follow the tuning
  crowd: 11,                 // how many must cross before "maybe" follows
  sync: 0.03,                // how fast phases fall into step
  linkDist: 0.35,            // hold links: distance as a share of the radius
  linkAlpha: 40,
  hueMeta: 15, hueAlt: 175,  // colour follows the ratio: Meta's chord one hue, the alternative another
  sat: 70, light: 62,
  glowBlur: 6,               // soft glow around the rings (0 = off, costs frame rate)
  planet: 0.13,              // planet size as a share of its rings
  glow: 1,                   // 1 = overlapping lines add up to light, 0 = plain
  pointer: 22,               // size of the moving pointer
  active: 0.26,              // size of the figures at the pointer's stop, as a share of the window height
  size: 0.08,                // figure size as a share of the window width
  dim: 0.35,
  rainbow: 1,                // 1 = colours run across the rings at the alternative, 0 = each keeps its group colour
  altBoost: 1.8,             // how much stronger the lines are at the alternative
  altWidth: 1.3,             // line width at the alternative, relative                  // brightness and loudness of groups away from the pointer's stop
  reach: 0.08,               // how close the pointer must be to a stop to bring that group there
  volume: 0.5,               // sound: click once to start, M to mute
  base: 110,                 // Hz; each figure sounds base*fx and base*fy, so you hear the ratio
  detune: 40                 // cents of beating when a voice is out of step
};
let audio = null, muted = false, Ractive = 0;
let osc = [], tune = 0, tuneTarget = 0, metaC, altC, R, panel;

function setup() {
  createCanvas(windowWidth, windowHeight);
  layout();
  inks();
  panel = tunePanel(PARAMS, {
    metaFx: [1, 9, 1], metaFy: [1, 9, 1], altFx: [1, 9, 1], altFy: [1, 9, 1],
    points: [40, 400, 10], maxTurns: [0, 12, 0.5], swell: [0, 1, 0.05],
    alpha: [10, 255, 5], lineWidth: [0.2, 3, 0.1],
    follow: [0.005, 0.2, 0.005], crowd: [0, 26, 1], sync: [0, 0.2, 0.005],
    linkDist: [0.05, 1, 0.05], linkAlpha: [0, 255, 5],
    hueMeta: [0, 360, 1], hueAlt: [0, 360, 1], sat: [0, 100, 1], light: [20, 90, 1],
    glow: [0, 1, 1], glowBlur: [0, 20, 1], planet: [0, 0.4, 0.01], pointer: [6, 40, 1], active: [0.1, 0.4, 0.01], size: [0.03, 0.2, 0.005], dim: [0, 1, 0.05], rainbow: [0, 1, 1], altBoost: [1, 3, 0.1], altWidth: [1, 3, 0.1], reach: [0, 0.2, 0.01], volume: [0, 1, 0.05], base: [55, 330, 1], detune: [0, 200, 5]
  }, (key) => key === 'alpha' && inks());
  // Sizes are evenly spaced so the lines can be counted: across all 26 at Meta,
  // within the group at its own stop, and across the 21 who leave at the alternative.
  let i = 0, j = 0;
  for (const a of ANSWERS) {
    for (let k = 0; k < a.n; k++) {
      const leaver = a.stop !== null;
      osc.push({ a, i, s: 0, phase: 0, own: random(TWO_PI),
        sMeta: 0.78 + 0.22 * i / 25,
        sGroup: 0.45 + 0.55 * k / max(1, a.n - 1),
        sAlt: leaver ? 0.4 + 0.6 * j / 20 : 1, shade: 0.55 + 0.45 * ((i * 7) % 10) / 9 });
      i++; if (leaver) j++;
    }
  }
  // At the alternative the groups are mixed, not in bands: order the 21 by their place within their own group,
  // so amber, green and violet lines alternate from the smallest ring to the largest.
  const leavers = osc.filter(o => o.a.stop !== null);
  leavers.sort((p, q) => (p.sGroup - q.sGroup) || (p.a.n - q.a.n));
  leavers.forEach((o, r) => { o.rank = r / (leavers.length - 1); o.sAlt = 0.4 + 0.6 * o.rank; });
}

function inks() {
  for (const a of ANSWERS) { a.ink = color(a.col); a.ink.setAlpha(PARAMS.alpha); a.css = a.ink.toString(); }
}

function layout() {
  metaC = createVector(width * 0.1, height * 0.48);
  altC = createVector(width * 0.9, height * 0.48);
  R = min(width * PARAMS.size, height * 0.22);
}

function draw() {
  if (!sky || sky.width !== width || sky.height !== height) makeSky();
  image(sky, 0, 0);
  if ((mouseX > 0 || mouseY > 0) && !panel.over()) tuneTarget = constrain(mouseX / width, 0, 1);
  if (keyIsDown(RIGHT_ARROW)) tuneTarget = min(1, tuneTarget + 0.01);
  if (keyIsDown(LEFT_ARROW)) tuneTarget = max(0, tuneTarget - 0.01);
  tune = lerp(tune, tuneTarget, 0.05);
  const holding = (mouseIsPressed && !panel.over()) || keyIsDown(32);

  R = min(width * PARAMS.size, height * 0.22);
  Ractive = height * PARAMS.active;
  // First and last stop sit far enough in that a large figure stays inside the window.
  metaC.x = max(width * 0.1, Ractive + 24); altC.x = width - metaC.x;
  // The pointer runs from Meta (left stop) to the alternative (right stop).
  const way = constrain(map(tune, 0.1, 0.9, 0, 1), 0, 1);
  const crossed = osc.filter(o => o.s > 0.97).length;
  const left = osc.filter(o => o.a.key !== 'maybe' && o.s > 0.1).length; // others who have left Meta
  const t = frameCount * 0.01;
  for (const o of osc) {
    // Each group walks to its own stop once the pointer reaches it, and on to the alternative at the end.
    let target = 0;
    if (o.a.stop !== null && way > o.a.stop - PARAMS.reach) target = o.a.stop;
    if (o.a.stop !== null && way > 1 - PARAMS.reach) target = 1;
    // "Maybe, if enough others did": stays at Meta until 11 others have left.
    if (o.a.key === 'maybe' && left < PARAMS.crowd) target = 0;
    o.s = lerp(o.s, target, PARAMS.follow * deltaTime / 16.7);
    if (abs(o.s - target) < 0.01) o.s = target;
    // Meta's oscillators move in lockstep. At the alternative they only fall into step once enough arrive.
    const atAlt = o.s > 0.97;
    const goal = atAlt && crossed >= PARAMS.crowd ? t : (o.s < 0.03 ? t : t + o.own);
    o.phase = lerp(o.phase, goal, PARAMS.sync);
  }

  // Which stop is the pointer at? Groups standing there are bright and loud, the rest dim and quiet.
  const here = STOPS.reduce((b, v) => abs(v - way) < abs(b - way) ? v : b, 0);
  for (const o of osc) {
    const at = STOPS.reduce((b, v) => abs(v - o.s) < abs(b - o.s) ? v : b, 0);
    o.focus = lerp(o.focus ?? 1, at === here ? 1 : PARAMS.dim, 0.08);
  }

  // Planets: one at each stop, behind its rings. Bright where the pointer is.
  STOPS.forEach((v, i) => { stopFocus[i] = lerp(stopFocus[i], v === here ? 1 : PARAMS.dim, 0.08); });
  // (Planet spheres removed: they read as pearls. planet() is kept below in case we want them back.)

  // Draw each oscillator as a Lissajous figure. Non-integer ratios run several turns and never close.
  noFill(); strokeWeight(0.8);
  drawingContext.globalCompositeOperation = PARAMS.glow ? 'lighter' : 'source-over';
  for (const o of osc) {
    // Meta's shape everywhere on the way; the alternative has its own shape. Only the last stretch morphs.
    const toAlt = constrain(map(o.s, 0.85, 1, 0, 1), 0, 1);
    const [fx, fy] = ratioAt(o.s);
    o.fx = fx; o.fy = fy;
    const c = p5.Vector.lerp(metaC, altC, o.s);
    const left = constrain(o.s * 8, 0, 1); // 0 at Meta, 1 once on the way
    o.size = lerp(lerp(o.sMeta, o.sGroup, left), o.sAlt, toAlt);
    // The stop under the pointer is drawn large, always at the same size; the rest small.
    const big = constrain(map(o.focus, PARAMS.dim, 1, 0, 1), 0, 1);
    const r = lerp(R, Ractive, big) * o.size;
    const turns = 1; // one closed line per person, so they can be counted
    // Native canvas path: much faster than p5 vertex() for thousands of points.
    const ctx = drawingContext;
    ctx.save();
    // Add-up-to-light only on the way; at the alternative each line keeps its own colour.
    ctx.globalCompositeOperation = PARAMS.glow && o.s < 0.9 ? 'lighter' : 'source-over';
    // How far out of step this voice is, 0..1. Drives both the beating you hear and how pale it looks.
    o.off = Math.abs(Math.atan2(Math.sin(o.phase - t), Math.cos(o.phase - t))) / Math.PI;
    // White at Meta; the group's own colour once it leaves.
    // Like Saturn's rings: each line a slightly different brightness, with a soft glow.
    let ink = lerpColor(color(META_COL), color(o.a.col), left);
    // Option 4: at the alternative the colours run smoothly across the rings, amber → green → violet,
    // like light on Saturn's rings: one whole made of different parts. PARAMS.rainbow 0 = keep group colours.
    if (toAlt > 0 && o.rank !== undefined && PARAMS.rainbow) {
      const q = o.rank * 2, m = q < 1 ? lerpColor(color(MIX[0]), color(MIX[1]), q) : lerpColor(color(MIX[1]), color(MIX[2]), q - 1);
      ink = lerpColor(ink, m, toAlt);
    } ink.setAlpha(min(255, PARAMS.alpha * o.focus * o.shade * lerp(1, PARAMS.altBoost, toAlt)));
    ctx.strokeStyle = ink.toString();
    // At the alternative: stronger, more saturated colour, the most alive place on screen.
    if (toAlt > 0) { colorMode(HSB); const sat = min(100, saturation(ink) * lerp(1, 1.25, toAlt));
      const ink2 = color(hue(ink), sat, brightness(ink), alpha(ink)); colorMode(RGB); ctx.strokeStyle = ink2.toString(); }
    if (PARAMS.glowBlur) { ctx.shadowBlur = PARAMS.glowBlur * o.focus; ctx.shadowColor = ctx.strokeStyle; }
    ctx.lineWidth = PARAMS.lineWidth * lerp(1, PARAMS.altWidth, toAlt);
    ctx.beginPath();
    for (let k = 0; k <= PARAMS.points * turns; k++) {
      const a = (k / PARAMS.points) * TWO_PI;
      // Turned on its side (x and y swapped) so the loop lies horizontally, like the Meta logo.
      const y = c.y + Math.sin(a * fx + o.phase) * r, x = c.x + Math.sin(a * fy) * r;
      k ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  }
  drawingContext.globalCompositeOperation = 'source-over';
  sound();

  // Hold: arrived oscillators resonate, linking nearby points across figures (M_2_5_01).
  if (holding) {
    const pts = [];
    for (const o of osc) if (o.s > 0.97) for (let k = 0; k < 24; k++) {
      const a = (k / 24) * TWO_PI;
      const c = altC, r = Ractive * o.size;
      pts.push([c.x + sin(a * PARAMS.altFy) * r, c.y + sin(a * PARAMS.altFx + o.phase) * r]);
    }
    const md = Ractive * PARAMS.linkDist;
    strokeWeight(0.5); stroke(174, 229, 212, PARAMS.linkAlpha);
    for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
      const dx = pts[i][0] - pts[j][0], dy = pts[i][1] - pts[j][1];
      if (dx * dx + dy * dy < md * md) line(pts[i][0], pts[i][1], pts[j][0], pts[j][1]);
    }
  }

  // Tuning bar: where the room is tuned between 3:2 and 5:4.
  noStroke(); fill(90, 88, 102); rect(18, height - 50, width - 36, 1);
  // Pointer: white at Meta, taking each stop's colour as it moves right.
  const seg = constrain(way * 4, 0, 3), k = min(floor(seg), 2);
  const px = 18 + tune * (width - 36), py = height - 50;
  if (way > 0.875) mixDot(px, py, PARAMS.pointer);
  else { fill(lerpColor(color(STOP_COLS[k]), color(STOP_COLS[k + 1]), seg - k)); circle(px, py, PARAMS.pointer); }
  stopLabels(way);
  labels(crossed);
}

// A dot split into all three colours: the alternative.
function mixDot(x, y, d) {
  noStroke();
  MIX.forEach((c, i) => { fill(c); arc(x, y, d, d, -HALF_PI + i * TWO_PI / 3, -HALF_PI + (i + 1) * TWO_PI / 3, PIE); });
}

// A clear label under each stop: who stands there right now.
function stopLabels(way) {
  const names = ['META', 'already looking into it', 'yes', 'maybe, if enough others did', 'A LOCAL ALTERNATIVE?'];
  const y = metaC.y + Ractive + 24;
  textFont('Space Grotesk'); noStroke(); textAlign(CENTER, TOP);
  STOPS.forEach((v, i) => {
    const x = lerp(metaC.x, altC.x, v);
    const n = osc.filter(o => abs(o.s - v) < 0.06).length;
    const near = abs(v - way) < 0.125;
    fill(near ? 230 : 120, near ? 225 : 117, near ? 215 : 130);
    textSize(near ? 15 : 12); textStyle(near ? BOLD : NORMAL);
    text(names[i], x, y);
    textSize(12); textStyle(NORMAL); fill(143, 138, 148);
    let note = `${n} here`;
    if (i === 0 && n === 5) note = '5 here · the "no"s stay';
    if (i === 3 && n === 0 && way > 0.6) note = `waits until ${PARAMS.crowd} others have left`;
    text(note, x, y + 20);
    if (STOP_COLS[i]) { fill(STOP_COLS[i]); circle(x, y + 48, 12); } else mixDot(x, y + 48, 14);
    // The alternative does not exist yet: say so, with today's counts (same wording as the live piece).
    if (i === 4) { fill(143, 138, 148); text("doesn't exist yet · today: Mastodon 6 · Bluesky 1", x, y + 64); }
    // A tick on the track under each stop.
    fill(90, 88, 102); rect(18 + lerp(0.1, 0.9, v) * (width - 36) - 0.5, height - 56, 1, 12);
  });
}

function labels(crossed) {
  textFont('Space Grotesk'); textSize(12); noStroke();
  fill(143, 138, 148); textAlign(LEFT, CENTER);
  const near = (v) => dist(mouseX, mouseY, v.x, v.y) < R;
  text(near(metaC) && tune < 0.3 ? `META ${PARAMS.metaFx}:${PARAMS.metaFy} · INSTAGRAM 25 · FACEBOOK 23` :
       near(altC) && tune > 0.7 ? `A LOCAL ALTERNATIVE? ${PARAMS.altFx}:${PARAMS.altFy} · TODAY: MASTODON 6 · BLUESKY 1` :
       `${crossed} of 26 in tune elsewhere · ~60 did not answer and make no sound`, 18, height - 22);
  if (!audio) { textAlign(CENTER, CENTER); fill(201, 195, 183); text('click for sound', width / 2, 40); }
}

// Sound: each response is two sine voices at base*fx and base*fy, the same ratio as its figure.
// At Meta everyone plays one clean fifth (3:2); in between the ratios slide and beat; at the alternative a major third (5:4).
function startAudio() {
  if (audio) return;
  const ac = new AudioContext(), master = ac.createGain();
  master.gain.value = 0; master.connect(ac.destination);
  const voices = osc.map((o, i) => [0, 1].map(() => {
    const v = ac.createOscillator(), g = ac.createGain();
    v.type = 'sine'; g.gain.value = 1 / osc.length;
    const pan = ac.createStereoPanner(); pan.pan.value = (i / osc.length) * 1.6 - 0.8;
    v.connect(g).connect(pan).connect(master); v.start();
    v.g = g;
    return v;
  }));
  audio = { ac, master, voices };
}
function sound() {
  if (!audio) return;
  const now = audio.ac.currentTime;
  audio.master.gain.setTargetAtTime(muted ? 0 : PARAMS.volume * 0.5, now, 0.1);
  osc.forEach((o, i) => {
    const fx = o.fx ?? PARAMS.metaFx, fy = o.fy ?? PARAMS.metaFy;
    const cents = (o.off || 0) * PARAMS.detune * Math.sin(o.own);
    const [vx, vy] = audio.voices[i];
    vx.frequency.setTargetAtTime(PARAMS.base * fx, now, 0.05);
    vy.frequency.setTargetAtTime(PARAMS.base * fy, now, 0.05);
    vx.detune.setTargetAtTime(cents, now, 0.05);
    vy.detune.setTargetAtTime(-cents, now, 0.05);
    const g = (o.focus ?? 1) / osc.length * 2;
    vx.g.gain.setTargetAtTime(g, now, 0.1); vy.g.gain.setTargetAtTime(g, now, 0.1);
  });
}
function mousePressed() { if (!panel.over()) startAudio(); }
function keyPressed() { if (key === 'm' || key === 'M') muted = !muted; else startAudio(); }

// Deep space, drawn once: a dark gradient with two faint glows, and ~60 dim stars
// for the organisations that did not answer: there, but silent.
// Speeds for a position on the way. Between two stops the shape switches quickly halfway, so it is
// almost always one clean loop.
function ratioAt(s) {
  const seg = constrain(s * 4, 0, 4), k = min(floor(seg), 3);
  const f = constrain((seg - k - 0.4) / 0.2, 0, 1), m = f * f * (3 - 2 * f);
  return [lerp(RATIOS[k][0], RATIOS[k + 1][0], m), lerp(RATIOS[k][1], RATIOS[k + 1][1], m)];
}

function makeSky() {
  sky = createGraphics(width, height);
  const g = sky.drawingContext;
  sky.background(6, 7, 14);
  const glow = (x, y, r, c) => {
    const grd = g.createRadialGradient(x, y, 0, x, y, r);
    grd.addColorStop(0, c); grd.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grd; g.fillRect(0, 0, width, height);
  };
  glow(width * 0.25, height * 0.35, width * 0.6, 'rgba(40, 34, 80, 0.35)');
  glow(width * 0.85, height * 0.7, width * 0.5, 'rgba(20, 48, 72, 0.3)');
  sky.noStroke();
  randomSeed(7);
  for (let i = 0; i < 59; i++) {
    sky.fill(220, 225, 240, random(40, 130));
    sky.circle(random(width), random(height * 0.9), random(0.8, 2.2));
  }
  randomSeed();
}

// A small lit sphere: highlight top left, dark edge, soft halo.
function planet(x, y, r, col, focus) {
  const g = drawingContext;
  g.save();
  if (!col) { // the alternative: all colours in one planet
    const grd = g.createLinearGradient(x - r, y - r, x + r, y + r);
    MIX.forEach((c, i) => grd.addColorStop(i / (MIX.length - 1), c));
    g.fillStyle = grd; col = MIX[1];
  } else g.fillStyle = col;
  g.globalAlpha = 0.25 + 0.75 * focus;
  g.shadowBlur = r * 1.5; g.shadowColor = col;
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  g.shadowBlur = 0;
  const shade = g.createRadialGradient(x - r * 0.4, y - r * 0.4, r * 0.1, x, y, r);
  shade.addColorStop(0, 'rgba(255,255,255,0.45)');
  shade.addColorStop(0.5, 'rgba(0,0,0,0)');
  shade.addColorStop(1, 'rgba(0,0,12,0.6)');
  g.fillStyle = shade; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  g.restore();
}

function windowResized() { resizeCanvas(windowWidth, windowHeight); layout(); }

// A · Weather. After Generative Design M_1_5_02 / M_1_5_03 (noise-driven agents leaving trails).
// Quick and dirty study: 26 streams of particles live in a noise current around Meta.
// Holding bends the field toward a second, calmer centre. Who follows depends on the answer.

const ANSWERS = [
  // key, count, colour, threshold of "pull" at which the stream lets go (Infinity = never)
  { key: 'looking', label: 'already looking into it', n: 4, col: '#ff9e78', at: 0.12 },
  { key: 'yes', label: 'yes', n: 7, col: '#aee5d4', at: 0.3 },
  { key: 'maybe', label: 'maybe, if enough others did', n: 10, col: '#f3eddf', at: Infinity }, // follows the crowd
  { key: 'no', label: 'no', n: 5, col: '#8a7fa3', at: Infinity }
];
const PER_STREAM = 150;
let streams = [], particles = [], dust = [];
let pull = 0, holding = false, zoff = 0;
let meta, alt;

function setup() {
  createCanvas(windowWidth, windowHeight);
  layout();
  for (const a of ANSWERS) { a.ink = color(a.col); a.ink.setAlpha(a.key === 'no' ? 50 : 70); }
  let id = 0;
  for (const a of ANSWERS) for (let i = 0; i < a.n; i++) {
    const s = { a, id: id++, left: 0, seed: random(1000), home: meta };
    streams.push(s);
    for (let k = 0; k < PER_STREAM; k++) particles.push(spawn(s, meta));
  }
  // About 60 organisations that never answered: drifting dust with no trail.
  for (let i = 0; i < 59; i++) dust.push({ x: random(width), y: random(height), s: random(1000) });
  background(17, 18, 24);
}

function layout() {
  meta = createVector(width * 0.3, height * 0.55);
  alt = createVector(width * 0.74, height * 0.5);
}

function spawn(s, c) {
  const r = random(min(width, height) * 0.28);
  const t = random(TWO_PI);
  const p = { s, x: c.x + cos(t) * r, y: c.y + sin(t) * r, life: random(60, 260) };
  p.px = p.x; p.py = p.y;
  return p;
}

function draw() {
  // Fade instead of clear: trails build up like long exposures.
  noStroke(); fill(17, 18, 24, 18); rect(0, 0, width, height);

  holding = mouseIsPressed || keyIsDown(32);
  pull = constrain(pull + (holding ? 0.004 : -0.0025), 0, 1);

  const gone = streams.filter(s => s.left > 0.5).length;
  for (const s of streams) {
    let target = 0;
    if (s.a.at !== Infinity && pull > s.a.at) target = 1;
    // "Maybe, if enough others did": lets go once 11 streams (the yes + looking) have crossed.
    if (s.a.key === 'maybe' && gone >= 11 && pull > 0.55 + (s.seed % 0.3)) target = 1;
    s.left = lerp(s.left, target, 0.01);
    s.home = p5.Vector.lerp(meta, alt, s.left);
  }

  zoff += 0.003;
  const sc = 0.0028;
  for (const p of particles) {
    const home = p.s.home;
    // Meta's field is turbulent; the alternative's is calm and nearly empty.
    const turb = lerp(1, 0.35, p.s.left);
    const ang = noise(p.x * sc, p.y * sc, zoff + p.s.seed * 0.001) * TWO_PI * 2.2 * turb;
    let vx = cos(ang) * 1.6, vy = sin(ang) * 1.6;
    const dx = home.x - p.x, dy = home.y - p.y, d = sqrt(dx * dx + dy * dy) + 1;
    const g = map(d, 0, width * 0.4, 0.05, 2.4, true);
    vx += dx / d * g; vy += dy / d * g;
    // Stir: a swirl around the pointer.
    const mx = p.x - mouseX, my = p.y - mouseY, md = mx * mx + my * my;
    if (md < 12000) { const f = (1 - md / 12000) * 4; vx += -my / 60 * f; vy += mx / 60 * f; }
    p.px = p.x; p.py = p.y;
    p.x += vx; p.y += vy;
    if (--p.life < 0 || p.x < -20 || p.x > width + 20 || p.y < -20 || p.y > height + 20) {
      Object.assign(p, spawn(p.s, home)); continue;
    }
    stroke(p.s.a.ink); strokeWeight(0.9);
    line(p.px, p.py, p.x, p.y);
  }

  noStroke(); fill(143, 138, 148, 120);
  for (const q of dust) {
    q.x += (noise(q.s, zoff) - 0.5) * 0.6; q.y += (noise(q.s + 50, zoff) - 0.5) * 0.6;
    circle(q.x, q.y, 1.6);
  }

  labels(gone);
}

function labels(gone) {
  // Only on approach: counts appear when the pointer comes near a centre.
  textFont('Space Grotesk'); textSize(12); noStroke();
  const near = (v) => dist(mouseX, mouseY, v.x, v.y) < 140;
  fill(17, 18, 24, 200); rect(0, height - 34, width, 34);
  fill(143, 138, 148); textAlign(LEFT, CENTER);
  text(near(meta) ? 'META · INSTAGRAM 25 · FACEBOOK 23' :
       near(alt) ? 'A LOCAL ALTERNATIVE? · TODAY: MASTODON 6 · BLUESKY 1' :
       `${gone} of 26 streams have crossed · 5 never will · grey dust: ~60 who did not answer`, 18, height - 17);
  textAlign(RIGHT, CENTER);
  let x = width - 18;
  for (const a of [...ANSWERS].reverse()) {
    const t = `${a.label} ${a.n}`;
    fill(a.col); text(t, x, height - 17); x -= textWidth(t) + 18;
  }
}

function windowResized() { resizeCanvas(windowWidth, windowHeight); layout(); background(17, 18, 24); }

// B · Resonance. After Generative Design M_2_3_02 (Lissajous figures) and M_2_5_01/02 (connected Lissajous).
// Quick and dirty study: each of the 26 responses is an oscillator.
// Meta vibrates at 3:2, the alternative at 5:4. Between the two, the ratio is not whole and the figure never closes:
// an unsettled scribble. Moving the pointer right retunes the room; who follows depends on the answer.

const ANSWERS = [
  { key: 'looking', label: 'already looking into it', n: 4, col: '#ff9e78', from: 0.05, to: 0.4 },
  { key: 'yes', label: 'yes', n: 7, col: '#aee5d4', from: 0.2, to: 0.6 },
  { key: 'maybe', label: 'maybe, if enough others did', n: 10, col: '#f3eddf', from: 0.55, to: 0.95 },
  { key: 'no', label: 'no', n: 5, col: '#8a7fa3', from: 2, to: 3 }
];
// All tunable numbers in one place. Press P on the page for sliders; "Copy values" gives a new block to paste here.
const PARAMS = {
  metaFx: 3, metaFy: 2,      // Meta's frequency ratio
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
  linkAlpha: 40
};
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
    linkDist: [0.05, 1, 0.05], linkAlpha: [0, 255, 5]
  }, (key) => key === 'alpha' && inks());
  let i = 0;
  for (const a of ANSWERS) {
    for (let k = 0; k < a.n; k++) osc.push({ a, i: i++, s: 0, phase: 0, own: random(TWO_PI), size: random(0.78, 1) });
  }
}

function inks() {
  for (const a of ANSWERS) { a.ink = color(a.col); a.ink.setAlpha(PARAMS.alpha); a.css = a.ink.toString(); }
}

function layout() {
  metaC = createVector(width * 0.28, height * 0.52);
  altC = createVector(width * 0.72, height * 0.52);
  R = min(width * 0.2, height * 0.32);
}

function draw() {
  background(17, 18, 24);
  if ((mouseX > 0 || mouseY > 0) && !panel.over()) tuneTarget = constrain(mouseX / width, 0, 1);
  if (keyIsDown(RIGHT_ARROW)) tuneTarget = min(1, tuneTarget + 0.01);
  if (keyIsDown(LEFT_ARROW)) tuneTarget = max(0, tuneTarget - 0.01);
  tune = lerp(tune, tuneTarget, 0.05);
  const holding = (mouseIsPressed && !panel.over()) || keyIsDown(32);

  const crossed = osc.filter(o => o.s > 0.97).length;
  const t = frameCount * 0.01;
  for (const o of osc) {
    let target = constrain(map(tune, o.a.from, o.a.to, 0, 1), 0, 1);
    // "Maybe, if enough others did": stays put until the 11 yes + looking oscillators have crossed.
    if (o.a.key === 'maybe' && crossed < PARAMS.crowd) target = 0;
    // "No": strains a little with the room, then snaps back.
    if (o.a.key === 'no') target = tune * 0.12;
    o.s = lerp(o.s, target, PARAMS.follow * deltaTime / 16.7);
    if (abs(o.s - target) < 0.01) o.s = target;
    // Meta's oscillators move in lockstep. At the alternative they only fall into step once enough arrive.
    const atAlt = o.s > 0.97;
    const goal = atAlt && crossed >= PARAMS.crowd ? t : (o.s < 0.03 ? t : t + o.own);
    o.phase = lerp(o.phase, goal, PARAMS.sync);
  }

  // Draw each oscillator as a Lissajous figure. Non-integer ratios run several turns and never close.
  noFill(); strokeWeight(0.8);
  for (const o of osc) {
    const fx = lerp(PARAMS.metaFx, PARAMS.altFx, o.s), fy = lerp(PARAMS.metaFy, PARAMS.altFy, o.s);
    const c = p5.Vector.lerp(metaC, altC, o.s);
    const unsettled = 4 * o.s * (1 - o.s);
    const turns = 1 + unsettled * PARAMS.maxTurns;
    const r = R * o.size * (1 + unsettled * PARAMS.swell);
    // Native canvas path: much faster than p5 vertex() for thousands of points.
    const ctx = drawingContext;
    ctx.save();
    ctx.strokeStyle = o.a.css; ctx.lineWidth = PARAMS.lineWidth;
    ctx.beginPath();
    for (let k = 0; k <= PARAMS.points * turns; k++) {
      const a = (k / PARAMS.points) * TWO_PI;
      const x = c.x + Math.sin(a * fx + o.phase) * r, y = c.y + Math.sin(a * fy) * r;
      k ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  }

  // Hold: arrived oscillators resonate, linking nearby points across figures (M_2_5_01).
  if (holding) {
    const pts = [];
    for (const o of osc) if (o.s > 0.97) for (let k = 0; k < 24; k++) {
      const a = (k / 24) * TWO_PI;
      const c = altC, r = R * o.size;
      pts.push([c.x + sin(a * PARAMS.altFx + o.phase) * r, c.y + sin(a * PARAMS.altFy) * r]);
    }
    const md = R * PARAMS.linkDist;
    strokeWeight(0.5); stroke(174, 229, 212, PARAMS.linkAlpha);
    for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
      const dx = pts[i][0] - pts[j][0], dy = pts[i][1] - pts[j][1];
      if (dx * dx + dy * dy < md * md) line(pts[i][0], pts[i][1], pts[j][0], pts[j][1]);
    }
  }

  // Tuning bar: where the room is tuned between 3:2 and 5:4.
  noStroke(); fill(90, 88, 102); rect(18, height - 50, width - 36, 1);
  fill('#ff9e78'); circle(18 + tune * (width - 36), height - 50, 7);
  labels(crossed);
}

function labels(crossed) {
  textFont('Space Grotesk'); textSize(12); noStroke();
  fill(143, 138, 148); textAlign(LEFT, CENTER);
  const near = (v) => dist(mouseX, mouseY, v.x, v.y) < R;
  text(near(metaC) && tune < 0.3 ? `META ${PARAMS.metaFx}:${PARAMS.metaFy} · INSTAGRAM 25 · FACEBOOK 23` :
       near(altC) && tune > 0.7 ? `A LOCAL ALTERNATIVE? ${PARAMS.altFx}:${PARAMS.altFy} · TODAY: MASTODON 6 · BLUESKY 1` :
       `${crossed} of 26 in tune elsewhere · ~60 did not answer and make no sound`, 18, height - 22);
  textAlign(RIGHT, CENTER);
  let x = width - 18;
  for (const a of [...ANSWERS].reverse()) {
    const s = `${a.label} ${a.n}`;
    fill(a.col); text(s, x, height - 22); x -= textWidth(s) + 18;
  }
}

function windowResized() { resizeCanvas(windowWidth, windowHeight); layout(); }

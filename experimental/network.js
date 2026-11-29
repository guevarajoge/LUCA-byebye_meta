// C · Network. After Generative Design M_6_1_01 / M_6_1_03 (nodes, springs, repulsion).
// Quick and dirty study: 26 response marks hang on springs to the channels each one uses.
// Holding loosens the springs to Meta (Instagram, Facebook). What still holds a mark is what it already has.
// Per-response links come from a gitignored local file; without it the sketch falls back to an aggregate approximation.

const ANSWERS = {
  looking: { label: 'already looking into it', col: '#ff9e78', at: 0.12 },
  yes: { label: 'yes', col: '#aee5d4', at: 0.3 },
  maybe: { label: 'maybe, if enough others did', col: '#f3eddf', at: Infinity },
  no: { label: 'no', col: '#8a7fa3', at: Infinity }
};
const HUBS = [
  { key: 'instagram', label: 'INSTAGRAM 25', fx: 0.16, fy: 0.42, meta: true },
  { key: 'facebook', label: 'FACEBOOK 23', fx: 0.16, fy: 0.62, meta: true },
  { key: 'newsletter', label: 'NEWSLETTERS 23', fx: 0.5, fy: 0.16 },
  { key: 'listings', label: 'LISTINGS 22', fx: 0.5, fy: 0.86 },
  { key: 'print', label: 'PRINT 20', fx: 0.62, fy: 0.5 },
  { key: 'mastodon', label: 'MASTODON 6', fx: 0.86, fy: 0.4 },
  { key: 'bluesky', label: 'BLUESKY 1', fx: 0.86, fy: 0.6 }
];
let nodes = [], hubs = {}, links = [], silent = [], cut = 0, dragged = null, aggregate = false, ghost;

function setup() {
  createCanvas(windowWidth, windowHeight);
  let data = window.RESPONSES;
  if (!Array.isArray(data)) {
    aggregate = true;
    const counts = { instagram: 25, facebook: 23, newsletter: 23, listings: 22, print: 20, mastodon: 6, bluesky: 1 };
    const answers = [].concat(Array(4).fill('looking'), Array(7).fill('yes'), Array(10).fill('maybe'), Array(5).fill('no'));
    data = answers.map(a => ({ a, c: Object.keys(counts).filter(k => random() < counts[k] / 26) }));
  }
  for (const h of HUBS) hubs[h.key] = Object.assign({ x: h.fx * width, y: h.fy * height, vx: 0, vy: 0, hub: true }, h);
  ghost = { x: width * 0.74, y: height * 0.5 };
  data.forEach((r, i) => {
    const n = { a: r.a, x: width * 0.3 + random(-60, 60), y: height * 0.5 + random(-60, 60), vx: 0, vy: 0, loose: 0, seed: random() };
    nodes.push(n);
    for (const k of r.c) links.push({ n, h: hubs[k], meta: !!hubs[k].meta });
  });
  for (let i = 0; i < 59; i++) {
    const t = random(TWO_PI);
    silent.push({ t, r: random(0.44, 0.5), s: random(1000) });
  }
}

function draw() {
  background(17, 18, 24);
  const holding = (mouseIsPressed && !dragged) || keyIsDown(32);
  cut = constrain(cut + (holding ? 0.005 : -0.003), 0, 1);

  const loosened = nodes.filter(n => n.loose > 0.5).length;
  for (const n of nodes) {
    const A = ANSWERS[n.a];
    let target = A.at !== Infinity && cut > A.at ? 1 : 0;
    if (n.a === 'maybe' && loosened >= 11 && cut > 0.5 + n.seed * 0.4) target = 1;
    n.loose = lerp(n.loose, target, 0.03);
  }

  // Springs.
  const L = min(width, height) * 0.16;
  for (const l of links) {
    const k = l.meta ? 0.012 * (1 - l.n.loose) : 0.004;
    spring(l.n, l.h, L, k);
  }
  // The ghost alternative: pulls loosened marks, harder the more of them there are ("together").
  for (const n of nodes) if (n.loose > 0.5) spring(n, ghost, L * 0.6, 0.0004 * loosened, true);
  // Repulsion between marks.
  for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
    const a = nodes[i], b = nodes[j];
    let dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy + 0.1;
    if (d2 > 40000) continue;
    const f = 60 / d2;
    a.vx -= dx * f; a.vy -= dy * f; b.vx += dx * f; b.vy += dy * f;
  }
  // Integrate. Marks with no spring left drift on noise: unattached, not gone.
  for (const n of nodes) {
    if (n === dragged) { n.x = mouseX; n.y = mouseY; n.vx = n.vy = 0; continue; }
    n.vx += (noise(n.seed * 99, frameCount * 0.005) - 0.5) * 0.15;
    n.vy += (noise(n.seed * 99 + 7, frameCount * 0.005) - 0.5) * 0.15;
    n.vx *= 0.9; n.vy *= 0.9; n.x += n.vx; n.y += n.vy;
    n.x = constrain(n.x, 10, width - 10); n.y = constrain(n.y, 60, height - 50);
  }
  for (const h of Object.values(hubs)) {
    if (h === dragged) { h.x = mouseX; h.y = mouseY; continue; }
    h.x = lerp(h.x, h.fx * width, 0.02); h.y = lerp(h.y, h.fy * height, 0.02);
  }

  // Draw silent ring.
  noStroke(); fill(143, 138, 148, 90);
  for (const s of silent) {
    const t = s.t + noise(s.s, frameCount * 0.002) * 0.3;
    circle(width / 2 + cos(t) * width * s.r, height / 2 + sin(t) * height * s.r, 3);
  }
  // Ghost hub.
  noFill(); stroke(174, 229, 212, 40 + loosened * 6); strokeWeight(1);
  drawingContext.setLineDash([3, 5]);
  circle(ghost.x, ghost.y, L * 1.4);
  drawingContext.setLineDash([]);
  // Links.
  for (const l of links) {
    const al = l.meta ? 120 * (1 - l.n.loose) + 8 : 55;
    stroke(l.meta ? color(100, 91, 120, al) : color(201, 195, 183, al));
    strokeWeight(l.meta ? 1.3 * (1 - l.n.loose) + 0.3 : 0.7);
    line(l.n.x, l.n.y, l.h.x, l.h.y);
  }
  // Hubs.
  textFont('Space Grotesk'); textSize(11); textAlign(CENTER, TOP);
  for (const h of Object.values(hubs)) {
    noStroke(); fill(h.meta ? '#645b78' : h.key === 'mastodon' || h.key === 'bluesky' ? '#2f6b5c' : '#5a5866');
    square(h.x - 6, h.y - 6, 12);
    fill(201, 195, 183); text(h.label, h.x, h.y + 10);
  }
  fill(174, 229, 212, 120); text('A LOCAL ALTERNATIVE?', ghost.x, ghost.y - L * 0.72 - 16);
  // Marks.
  let hover = null;
  for (const n of nodes) {
    noStroke(); fill(ANSWERS[n.a].col);
    circle(n.x, n.y, 11);
    if (dist(mouseX, mouseY, n.x, n.y) < 9) hover = n;
  }
  // Bar.
  textSize(12); textAlign(LEFT, CENTER); fill(143, 138, 148);
  text(hover ? `one response: ${ANSWERS[hover.a].label}` :
       `${loosened} of 26 loosened from Meta · grey ring: ~60 who did not answer` + (aggregate ? ' · AGGREGATE APPROXIMATION' : ''), 18, height - 22);
  legend();
}

// Legend, top left: what a dot, a colour, a square and a line mean.
function legend() {
  const x = 18, lh = 18;
  let y = 24;
  textFont('Space Grotesk'); textAlign(LEFT, CENTER);
  textSize(12); noStroke(); fill(201, 195, 183);
  text('WOULD YOU LEAVE META? · one dot = one response', x, y); y += lh + 4;
  const what = {
    looking: 'leaves first',
    yes: 'leaves next',
    maybe: 'leaves once 11 others have',
    no: 'stays'
  };
  textSize(11);
  for (const k of ['looking', 'yes', 'maybe', 'no']) {
    fill(ANSWERS[k].col); circle(x + 5, y, 10);
    text(`${ANSWERS[k].label} · ${nodes.filter(n => n.a === k).length}`, x + 18, y);
    fill(143, 138, 148); text(what[k], x + 220, y);
    y += lh;
  }
  y += 6;
  fill('#5a5866'); square(x, y - 5, 10);
  fill(143, 138, 148); text('channel they use · number = how many use it', x + 18, y); y += lh;
  stroke(100, 91, 120, 200); strokeWeight(1.3); line(x, y, x + 10, y);
  noStroke(); text('tie to Meta (Instagram, Facebook)', x + 18, y); y += lh;
  stroke(201, 195, 183, 120); strokeWeight(0.7); line(x, y, x + 10, y);
  noStroke(); text('tie to another channel', x + 18, y); y += lh + 6;
  fill(201, 195, 183); text('hold the mouse or space to cut the ties to Meta · drag a dot or square', x, y);
}

function spring(n, h, rest, k, oneWay) {
  const dx = h.x - n.x, dy = h.y - n.y, d = sqrt(dx * dx + dy * dy) + 0.01;
  const f = (d - rest) * k;
  n.vx += dx / d * f; n.vy += dy / d * f;
}

function mousePressed() {
  dragged = [...nodes, ...Object.values(hubs)].find(n => dist(mouseX, mouseY, n.x, n.y) < 12) || null;
}
function mouseReleased() { dragged = null; }
function windowResized() { resizeCanvas(windowWidth, windowHeight); ghost = { x: width * 0.74, y: height * 0.5 }; }

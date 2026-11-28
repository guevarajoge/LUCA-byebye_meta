const groups = [
  { label: 'Yes', count: 7, color: '#aee5d4', shape: 'circle', destination: 1, distance: 0.45 },
  { label: 'Maybe, if enough others did', count: 10, color: '#ff9e78', shape: 'diamond', destination: 0.53, distance: 0.78 },
  { label: 'We are already looking into it', count: 4, color: '#c6a6fa', shape: 'ring', destination: 1, distance: 1.48 },
  { label: 'No', count: 5, color: '#eee3b6', shape: 'square', destination: 0, distance: 0.56 }
];

const field = document.querySelector('#field');
const hold = document.querySelector('#hold');
const legend = document.querySelector('#response-key');
const quote = document.querySelector('#quote');
// Each answer is tagged by what it names: a loss, a gain, or both.
const quotes = [
  { tag: 'Loss', text: "I think it would be a shame to lose the audience we've built up; if we no longer have those social media platforms, I wouldn't know how to build a new, loyal audience." },
  { tag: 'Gain', text: "If Facebook and Instagram disappeared tomorrow, we could create a new way to connect to each other, we would save time not trying to have visivility. Maybe we could spend more time figuring how to get to our artistic and cultural point. And we could certainly be more ethical." },
  { tag: 'Loss', text: "As communicators, we need to be where people are. People are on META. As long as they are there, so will we. We are open to being on other more responsible social media as well. But leaving META now when a lot of people use it seems not smart." },
  { tag: 'Loss', text: "As an organisation operating in [four countries], it would be difficult for us to only use a platform that was local, considering the platforms the artists and partners we collaborate with use as well as our audiences. Perhaps, rather than an alternative it would be an addition." },
  { tag: 'Loss', text: "It bothers me that partners or similar institutions still rely on Meta, even more so: boosted their activity on its channels." },
  { tag: 'Loss and gain', text: "Lose: a lot of audience we built during the last years. 'Gain' (between brackets because I am convinced that time will have to be used for other (digital) platforms): more time to also put in direct communication to our peer audience (flyering, afficheren...)" },
  { tag: 'Loss', text: "We are staying on Instagram because we want to remain a voice for inclusion and connection, reaching people in our community who may not find us through other channels. We also want to bring our Facebook and Instagram followers along as we explore new spaces, online and offline, so everyone feels welcome to join us." },
  { tag: 'Loss', text: "Si plus Fb ou Ig : perte audience, perte partenaires et contact." },
  { tag: 'Loss and gain', text: "Lose: Reaching new audiences, speaking to younger audiences, a direct link to our international community of artists/partners/pros, general image of the organisation, a visibility for artists internationally (+for partners), a visibility for our photos and videos / Gain: more staff time for other communication actions that could be redirected to local communities, closer alignment with our values" },
  { tag: 'Loss and gain', text: "We would lose one of our most crucial communication channels where we stay informed about what's happening at the museums: openings or extension of exhibition, closure of opening of museums ([named museums]), museums' news & updates are also regularly updated and published in clear and concise ways. Besides losing touch with our network, this would also endanger our connection with our audience (locals in Brussels, people visiting Brussels from Flanders/Wallonia/foreign countries), and lastly, our communication to all our direct audiences (museums, partner institutions, and museum visitors, and everyone else) and our own visibility. But we would also gain independence from a corporation with which we strongly disagree with regarding our core values (local, durable, ethical). We are looking forward to re-imagining new communication channels where we can reach our audiences in a more impactful way that is ethical and more meaningful." },
  { tag: 'Gain', text: "J'aime encore travailler sur des supports web, pour du montage par ex. Ne plus faire de réseaux me permettrait de travailler d'avantage sur notre site internet, soigner les pages spectacle par ex.Ce serait aussi le retour a plus de print." },
  { tag: 'Loss and gain', text: "We would gain more integrity and maybe lost some visibility for our events like launching books, but not so much for our daily frequentation (printing slots)" },
  { tag: 'Loss', text: "I previously took part to the GT Bye Bye Meta when I was working at [an institution]. At [that institution] we were considering leaving all the Platforms. We stopped using TikTok for exemple. In the end the only reason why we stayed on Instagram/Facebook is the artist's visibility. Many of them do not have a website and have an Instagram acount. If institutions such as [two named institutions] close their Instagram acounts with more than 20k followers, that would mean way less visibility for artists. But we are super open to work on other Platforms as we perfectly know Meta is problematic." }
];
const quotePosition = document.querySelector('#quote-position');
const conclusions = document.querySelector('#conclusions');
let quoteIndex = 0;
let advancedDuringHold = false;

function showQuote(index) {
  quoteIndex = (index + quotes.length) % quotes.length;
  quote.textContent = `“${quotes[quoteIndex].text}”`;
  quotePosition.textContent = `${quoteIndex + 1} / ${quotes.length} · ${quotes[quoteIndex].tag}`;
}

document.querySelector('#previous-quote').addEventListener('click', () => showQuote(quoteIndex - 1));
document.querySelector('#next-quote').addEventListener('click', () => showQuote(quoteIndex + 1));
showQuote(0);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

const symbols = { circle: '●', diamond: '◆', ring: '○', square: '■' };

for (const group of groups) {
  const item = document.createElement('li');
  const count = document.createElement('span');
  count.style.setProperty('--mark-color', group.color);
  count.textContent = group.count;
  const symbol = document.createElement('span');
  symbol.setAttribute('aria-hidden', 'true');
  symbol.style.setProperty('--mark-color', group.color);
  symbol.textContent = symbols[group.shape];
  item.append(symbol, count, group.label);
  legend.append(item);
}

// Aggregate counts from the 26 submissions. Respondents could choose several
// channels, so the counts overlap. They are not linked to individual marks.
const RESPONSES = 26;
const channels = [
  // Approved cross-tab: all 10 'maybe, if enough others did' responses use newsletters.
  { label: 'Newsletters', count: 23, end: [0, 0.13], note: 'including all 10 that would leave if enough others did' },
  { label: 'Cultural listings', count: 22, end: [0, 0.44] },
  { label: 'Print', count: 20, end: [0, 0.76] }
];
const channelButtons = document.querySelector('#channel-buttons');
const channelStatus = document.querySelector('#channel-status');
const channelHint = `Select one to see how many of the ${RESPONSES} responses use it. Respondents could choose more than one.`;
let selectedChannel = null;

function selectChannel(channel) {
  selectedChannel = selectedChannel === channel ? null : channel;
  for (const button of channelButtons.children) {
    button.setAttribute('aria-pressed', button.dataset.label === selectedChannel?.label);
  }
  channelStatus.textContent = selectedChannel
    ? `${selectedChannel.label}: ${selectedChannel.count} of ${RESPONSES} responses already use this channel${selectedChannel.note ? `, ${selectedChannel.note}` : ''}.`
    : channelHint;
}

for (const channel of channels) {
  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.label = channel.label;
  button.setAttribute('aria-pressed', 'false');
  button.textContent = `${channel.label} · ${channel.count}`;
  button.addEventListener('click', () => selectChannel(channel));
  channelButtons.append(button);
}
channelStatus.textContent = channelHint;

let pointer = null;
let keyboard = false;
let toggled = false;
let active = false;

function updateHold() {
  const held = pointer !== null || keyboard || toggled;
  if (held && !active) advancedDuringHold = false;
  active = held;
  hold.setAttribute('aria-pressed', active);
}

hold.addEventListener('pointerdown', (event) => {
  if (event.button !== 0 || pointer !== null) return;
  pointer = event.pointerId;
  hold.setPointerCapture(pointer);
  updateHold();
});

function releasePointer(event) {
  if (event.pointerId !== pointer) return;
  pointer = null;
  updateHold();
}

for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  hold.addEventListener(type, releasePointer);
}

for (const type of ['keydown', 'keyup']) {
  hold.addEventListener(type, (event) => {
    if (event.key !== ' ' && event.key !== 'Enter') return;
    event.preventDefault();
    keyboard = type === 'keydown';
    updateHold();
  });
}

// Assistive technology can activate the button without holding a key.
hold.addEventListener('click', (event) => {
  if (event.detail !== 0) return;
  toggled = !toggled;
  updateHold();
});

function resetHold() {
  pointer = null;
  keyboard = false;
  toggled = false;
  updateHold();
}

hold.addEventListener('blur', resetHold);
window.addEventListener('blur', resetHold);

// Experimental layers. Neither adds data: the agents and the growth are
// visual interpretations, built on the same 26 marks and aggregate counts.
const layers = { trails: true, growth: true };
const resetRequests = [];
for (const [id, key] of [['#toggle-trails', 'trails'], ['#toggle-growth', 'growth']]) {
  const button = document.querySelector(id);
  button.addEventListener('click', () => {
    layers[key] = !layers[key];
    button.setAttribute('aria-pressed', layers[key]);
  });
}
document.querySelector('#reset-growth').addEventListener('click', () => resetRequests.push(true));

if (typeof p5 === 'function') {
  new p5((p) => {
    const marks = [];
    let openness = 0;
    let clock = 0;
    let shownChannel = null;
    let routeVisibility = 0;
    let trails = null;
    let trailsWereOn = true;
    // Canvas text can only be sized in px, so read 1rem from the page.
    // It follows the visitor's browser text size (16px by default).
    let rem = 16;
    const readRem = () => {
      const root = getComputedStyle(document.documentElement);
      // --text-scale in the CSS enlarges all text, including these labels.
      rem = (parseFloat(root.fontSize) || 16) * (parseFloat(root.getPropertyValue('--text-scale')) || 1);
    };

    // Habit trails, after Generative Design M.1.5 (noise agents).
    // Each mark carries a small swarm that wanders in a Perlin noise field
    // but is pulled back to its mark, so the swarms wear grooves where the
    // marks keep circling. Agents per mark is a visual choice, not data.
    const AGENTS_PER_MARK = 14;
    const agents = [];

    // Growing space, after Generative Design P.2.2.4 (limited aggregation).
    // Seven seeds, one per response that uses Mastodon (6) or Bluesky (1).
    // While the viewer holds, new particles attach to the nearest existing
    // one. Positions are stored in field units, so the growth survives resizes.
    const MAX_PARTICLES = 1600;
    // Slow enough that the space is built over several holds, not one.
    const GROWTH_PER_SECOND = 55;
    const GROWTH_RADIUS = 1.25;
    const STEP = 0.034;
    const growthColors = { mastodon: '#aee5d4', bluesky: '#8fb8ff' };
    let growth = [];
    let growthBudget = 0;

    function seedGrowth() {
      growth = [];
      for (let index = 0; index < 7; index++) {
        const angle = index * 2.39996 + 0.4;
        const radius = 0.12 + 0.05 * (index % 3);
        growth.push({
          x: Math.cos(angle) * radius,
          y: Math.sin(angle) * radius * 0.8,
          parent: -1,
          kind: index === 6 ? 'bluesky' : 'mastodon',
          depth: 0
        });
      }
    }

    function grow(count) {
      for (let attempt = 0; attempt < count && growth.length < MAX_PARTICLES; attempt++) {
        const angle = p.random(p.TWO_PI);
        const radius = GROWTH_RADIUS * Math.sqrt(p.random());
        const tx = Math.cos(angle) * radius;
        const ty = Math.sin(angle) * radius * 0.8;
        let nearest = 0;
        let best = Infinity;
        for (let index = 0; index < growth.length; index++) {
          const dx = growth[index].x - tx;
          const dy = growth[index].y - ty;
          const distance = dx * dx + dy * dy;
          if (distance < best) { best = distance; nearest = index; }
        }
        const anchor = growth[nearest];
        const length = Math.sqrt(best) || 1;
        growth.push({
          x: anchor.x + (tx - anchor.x) / length * STEP,
          y: anchor.y + (ty - anchor.y) / length * STEP,
          parent: nearest,
          kind: anchor.kind,
          depth: anchor.depth + 1
        });
      }
    }

    function makeTrails() {
      trails = p.createGraphics(p.width, p.height);
      trails.pixelDensity(p.pixelDensity());
      trails.clear();
      for (const agent of agents) agent.x = null;
    }

    p.setup = () => {
      readRem();
      p.createCanvas(field.clientWidth, field.clientHeight).parent(field);
      p.pixelDensity(Math.min(window.devicePixelRatio, 2));
      p.textFont('monospace');
      p.randomSeed(27);
      p.noiseSeed(27);

      for (const group of groups) {
        for (let index = 0; index < group.count; index++) {
          const number = marks.length;
          const mark = {
            group,
            initialAngle: number * 2.39996,
            initialRadius: 0.24 + 0.64 * Math.sqrt((number + 1) / 26),
            targetAngle: p.TWO_PI * index / group.count + p.random(-0.16, 0.16),
            phase: p.random(p.TWO_PI),
            x: 0,
            y: 0
          };
          marks.push(mark);
          for (let a = 0; a < AGENTS_PER_MARK; a++) {
            agents.push({ mark, x: null, y: null, vx: 0, vy: 0, seed: p.random(1000) });
          }
        }
      }
      seedGrowth();
      makeTrails();
      hold.disabled = false;
    };

    function updateTrails(dt, unit, oldX, centerY) {
      if (!layers.trails) { trailsWereOn = false; return; }
      if (!trailsWereOn) { trails.clear(); trailsWereOn = true; }
      // Fade slowly by erasing a little of the transparent layer each frame,
      // so paths that are walked again and again stay visible in their colour.
      trails.erase(10);
      trails.rect(0, 0, trails.width, trails.height);
      trails.noErase();
      if (reducedMotion.matches) return;

      const scale = 0.011;
      for (const agent of agents) {
        const { mark } = agent;
        if (agent.x === null) {
          agent.x = mark.x + p.random(-12, 12);
          agent.y = mark.y + p.random(-12, 12);
        }
        // Near Meta the noise is stronger, so habits there churn in place.
        const nearMeta = Math.max(0, 1 - p.dist(agent.x, agent.y, oldX, centerY) / (unit * 2.2));
        const strength = 1.6 + 2.4 * nearMeta;
        const angle = p.noise(agent.x * scale, agent.y * scale, clock * 0.15 + agent.seed * 0.001) * p.TWO_PI * strength;
        const speed = 38 + 22 * openness;
        agent.vx += (Math.cos(angle) * speed - agent.vx) * Math.min(1, dt * 3);
        agent.vy += (Math.sin(angle) * speed - agent.vy) * Math.min(1, dt * 3);
        // Spring back to the agent's own mark: the habit.
        agent.vx += (mark.x - agent.x) * 2.2 * dt * 2.5;
        agent.vy += (mark.y - agent.y) * 2.2 * dt * 2.5;
        const px = agent.x;
        const py = agent.y;
        agent.x += agent.vx * dt;
        agent.y += agent.vy * dt;
        const ink = p.color(mark.group.color);
        ink.setAlpha(mark.group.shape === 'diamond' ? 70 : 55);
        trails.stroke(ink);
        trails.strokeWeight(mark.group.shape === 'diamond' ? 1.2 : 1);
        trails.line(px, py, agent.x, agent.y);
      }
    }

    function drawGrowth(x, y, unit) {
      if (!layers.growth || growth.length <= 7 && openness < 0.02) return;
      // The growth stays after release, dimmed, as the space that was made.
      const visibility = Math.max(openness, 0.6);
      p.strokeCap(p.ROUND);
      for (let index = 7; index < growth.length; index++) {
        const particle = growth[index];
        const parent = growth[particle.parent];
        const ink = p.color(growthColors[particle.kind]);
        ink.setAlpha((80 + 150 * Math.exp(-particle.depth / 40)) * visibility);
        p.stroke(ink);
        p.strokeWeight(Math.max(0.8, 2.6 - particle.depth * 0.03));
        p.line(x + parent.x * unit, y + parent.y * unit, x + particle.x * unit, y + particle.y * unit);
      }
      p.noStroke();
      for (let index = 0; index < 7; index++) {
        const seed = growth[index];
        const ink = p.color(growthColors[seed.kind]);
        ink.setAlpha(255 * visibility);
        p.fill(ink);
        p.circle(x + seed.x * unit, y + seed.y * unit, 5);
      }
    }

    p.draw = () => {
      const dt = Math.min(p.deltaTime / 1000, 0.05);
      if (!reducedMotion.matches) clock += dt;
      const target = active ? 1 : 0;
      openness = reducedMotion.matches ? target : p.lerp(openness, target, 1 - Math.exp(-4.6 * dt));
      if (active && openness > 0.72 && !advancedDuringHold) {
        advancedDuringHold = true;
        showQuote(quoteIndex + 1);
        conclusions.hidden = false;
      }
      while (resetRequests.length) { resetRequests.pop(); seedGrowth(); }
      if (active && layers.growth) {
        growthBudget += GROWTH_PER_SECOND * dt;
        const count = Math.floor(growthBudget);
        growthBudget -= count;
        grow(count);
      }

      const unit = Math.min(p.width * 0.14, p.height * 0.33, 115);
      const oldX = p.lerp(p.width * 0.5, p.width * 0.22, openness);
      const nextX = p.width * 0.78;
      const centerY = p.height * 0.45;

      // Work out where every mark is first, so the agents can follow them.
      for (const mark of marks) {
        const { group } = mark;
        const initialAngle = mark.initialAngle + 0.07 * clock;
        const targetAngle = mark.targetAngle + (group.shape === 'ring' ? 0.18 : 0.035) * clock;
        const spread = p.lerp(mark.initialRadius, group.distance, openness) * unit;
        const drift = Math.sin(clock * 0.8 + mark.phase) * 2;
        const baseX = p.lerp(oldX, nextX, group.destination * openness);
        mark.x = baseX + p.lerp(Math.cos(initialAngle), Math.cos(targetAngle), openness) * spread + drift;
        mark.y = centerY + p.lerp(Math.sin(initialAngle), Math.sin(targetAngle), openness) * spread * 0.8;
      }

      updateTrails(dt, unit, oldX, centerY);
      p.background('#111218');
      if (layers.trails) p.image(trails, 0, 0, p.width, p.height);

      drawField(oldX, centerY, unit, '#645b78', 1, 'META', 'INSTAGRAM 25 · FACEBOOK 23');
      drawGrowth(nextX, centerY, unit);
      drawField(nextX, centerY, unit, '#aee5d4', openness, 'LOCAL ALTERNATIVE', 'MASTODON 6 · BLUESKY 1');

      // Fade the current route out before switching, and while the hold opens the field.
      if (shownChannel !== selectedChannel && routeVisibility < 0.02) shownChannel = selectedChannel;
      const routeTarget = shownChannel && shownChannel === selectedChannel ? 1 - openness : 0;
      routeVisibility = reducedMotion.matches ? routeTarget : p.lerp(routeVisibility, routeTarget, 1 - Math.exp(-6 * dt));
      if (reducedMotion.matches) shownChannel = selectedChannel;
      if (shownChannel) drawRoute(oldX, centerY, shownChannel, routeVisibility);

      for (const mark of marks) {
        if (mark.group.shape === 'diamond' && openness > 0.03) {
          drawTether(oldX, centerY, mark.x, mark.y, openness);
        }
        drawMark(mark.x, mark.y, mark.group);
      }
    };

    function drawField(x, y, radius, color, visibility, label, platforms) {
      if (visibility < 0.02) return;
      const ink = p.color(color);
      p.noFill();
      p.strokeWeight(1);
      for (let ring = 1; ring <= 5; ring++) {
        ink.setAlpha((74 - ring * 7) * visibility);
        p.stroke(ink);
        const diameter = radius * ring * 0.61 + Math.sin(clock + ring) * 3;
        p.ellipse(x, y, diameter, diameter * 0.8);
      }
      p.noStroke();
      ink.setAlpha(255 * visibility);
      p.fill(ink);
      p.circle(x, y, 4);
      p.textAlign(p.CENTER, p.CENTER);
      const small = p.width < 540;
      // Keep every line inside the canvas. On narrow screens the two fields sit
      // close together, so a platform line wider than half the canvas is split
      // in two (one platform per line) and the labels never overlap.
      const place = (line, lineY) => {
        const half = p.textWidth(line) / 2 + 6;
        p.text(line, p.constrain(x, half, p.width - half), lineY);
      };
      // Responses that use each platform, out of 26.
      p.textSize((small ? 0.6875 : 0.8125) * rem);
      const lines = p.textWidth(platforms) > p.width * 0.45 ? platforms.split(' · ') : [platforms];
      let lineY = p.height - 1.125 * rem;
      for (const line of lines.reverse()) {
        place(line, lineY);
        lineY -= rem;
      }
      p.textSize((small ? 0.75 : 0.875) * rem);
      place(label, lineY - (small ? 0 : 0.25) * rem);
    }

    function drawRoute(originX, originY, channel, visibility) {
      if (visibility < 0.02) return;
      const endX = channel.end[0] * p.width;
      const endY = channel.end[1] * p.height;
      const bendX = (originX + endX) / 2;
      const point = (t, a, b, c, d) => {
        const u = 1 - t;
        return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d;
      };
      // The line grows outward from the field as it appears.
      const steps = 48;
      p.noFill();
      p.stroke(243, 237, 223, 150 * visibility);
      p.strokeWeight(1 + 5 * channel.count / RESPONSES);
      p.beginShape();
      for (let step = 0; step <= steps; step++) {
        const t = visibility * step / steps;
        p.vertex(point(t, originX, bendX, bendX, endX), point(t, originY, originY, endY, endY));
      }
      p.endShape();
      p.noStroke();
      p.fill(243, 237, 223, 255 * visibility);
      // Put the label on the side of the line facing away from the field, so the curve never crosses it.
      const above = endY <= originY;
      p.textAlign(p.LEFT, above ? p.BOTTOM : p.TOP);
      p.textSize((p.width < 540 ? 0.75 : 0.875) * rem);
      const labelY = above ? endY - 8 : endY + 8;
      p.text(`${channel.label.toUpperCase()} · ${channel.count} OF ${RESPONSES}`, 12, labelY);
      if (channel.note) {
        p.textSize((p.width < 540 ? 0.6875 : 0.8125) * rem);
        p.text('INCL. ALL 10 “MAYBE” RESPONSES', 12, above ? labelY - rem : labelY + rem);
      }
    }

    function drawTether(originX, originY, x, y, visibility) {
      p.noFill();
      p.stroke(255, 158, 120, 100 * visibility);
      p.strokeWeight(1);
      const middle = (originX + x) / 2;
      p.bezier(originX, originY, middle, originY, middle, y, x, y);
    }

    function drawMark(x, y, group) {
      p.push();
      p.translate(x, y);
      p.fill(group.color);
      p.noStroke();
      if (group.shape === 'ring') {
        p.noFill();
        p.stroke(group.color);
        p.strokeWeight(2);
        p.circle(0, 0, 10);
      } else if (group.shape === 'circle') {
        p.circle(0, 0, 9);
      } else {
        p.rectMode(p.CENTER);
        if (group.shape === 'diamond') p.rotate(p.QUARTER_PI);
        p.square(0, 0, 8);
      }
      p.pop();
    }

    new ResizeObserver(() => {
      readRem();
      if (marks.length) {
        p.resizeCanvas(field.clientWidth, field.clientHeight);
        makeTrails();
      }
    }).observe(field);
  });
} else {
  document.querySelector('#instructions').textContent = 'The sketch could not load. The response counts are listed below.';
}

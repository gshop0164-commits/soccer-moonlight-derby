// Moonlight Derby — derby: loop, kickoff, set pieces, goals, full time.
import { GROUND, VIOLET, LIME, DERBY_LEN, TUNE, VW, VH, shotQuery } from './setup.js';
import { Reins } from './reins.js';
import { newSphere, rollSphere, strikeSphere, passSphere, gapBetween } from './sphere.js';
import { makeSide, nearestMan, walk, keep, mind, nick, openMan } from './side.js';
import { Chime } from './chime.js';
import { paintNight, paintGround, paintMan, paintSphere, paintBoard, paintShout, paintCover, paintFinal } from './moon.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const reins = new Reins(canvas);
const chime = new Chime();

function fit() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = VW * dpr;
  canvas.height = VH * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', fit);
fit();

const g = {
  stage: 'title', // title | play | goal | setpiece | done
  clock: DERBY_LEN,
  tally: { violet: 0, lime: 0 },
  goalT: 0,
  scorer: null,
  buzz: 0,
  t: 0,
  bits: [],
  shape: 'balanced',
  setpiece: null, // { kind: 'throw'|'corner'|'goalkick', team, taker }
  setpieceLabel: '',
};

let violet = makeSide(VIOLET);
let lime = makeSide(LIME);
let ball = newSphere();
let star = violet[3];

function kickoff(team) {
  violet = makeSide(VIOLET);
  lime = makeSide(LIME);
  ball = newSphere();
  ball.x = GROUND.x + GROUND.w / 2;
  ball.y = GROUND.y + GROUND.h / 2;
  const fw = team === 'lime' ? lime[4] : violet[4];
  const mf = team === 'lime' ? lime[3] : violet[3];
  ball.touch = fw;
  star = mf;
  if (team === 'lime') {
    lime[4].x = ball.x + 24; lime[4].y = ball.y;
    lime[3].x = ball.x - 40; lime[3].y = ball.y + 30;
  } else {
    violet[4].x = ball.x - 24; violet[4].y = ball.y;
    violet[3].x = ball.x + 40; violet[3].y = ball.y - 30;
  }
}

function start() {
  g.stage = 'play';
  g.clock = DERBY_LEN;
  g.tally = { violet: 0, lime: 0 };
  g.buzz = 0;
  g.bits = [];
  g.setpiece = null;
  kickoff('violet');
  chime.wake();
  chime.peep(false);
  report();
}

function report() {
  statusEl.textContent = `${VIOLET.name} ${g.tally.violet}, ${LIME.name} ${g.tally.lime}, ${Math.ceil(g.clock)} seconds left, ${g.shape} shape.`;
}

function goal(team) {
  if (team === 'violet') g.tally.violet += 1;
  else g.tally.lime += 1;
  g.stage = 'goal';
  g.goalT = TUNE.party;
  g.scorer = team;
  g.buzz = 1;
  g.bits = Array.from({ length: 90 }, () => ({
    x: 120 + Math.random() * 720, y: 90 + Math.random() * 120,
    vx: (Math.random() - 0.5) * 2.4, vy: 1 + Math.random() * 2.2,
    color: ['#ffd166', '#7c4dff', '#aeea00', '#eafcff'][Math.floor(Math.random() * 4)],
    size: 4 + Math.random() * 5,
  }));
  chime.swell();
  chime.peep(false);
  report();
}

function whistle() {
  g.stage = 'done';
  chime.peep(true);
  report();
}

// Place a set piece: who takes it, where the ball sits, what it is called.
function awardSetPiece(kind, team, bx, by) {
  const side = team === 'violet' ? violet : lime;
  const foes = team === 'violet' ? lime : violet;
  let taker;
  let label;
  if (kind === 'goalkick') {
    taker = side[0];
    ball.x = GROUND.x + (team === 'violet' ? 60 : GROUND.w - 60);
    ball.y = GROUND.y + GROUND.h / 2;
    label = `${team === 'violet' ? VIOLET.name : LIME.name} — goal kick, press X to play out`;
  } else if (kind === 'corner') {
    taker = side[4];
    const cornerX = ball.x > GROUND.x + GROUND.w / 2 ? GROUND.x + GROUND.w - 16 : GROUND.x + 16;
    const cornerY = by > GROUND.y + GROUND.h / 2 ? GROUND.y + GROUND.h - 16 : GROUND.y + 16;
    ball.x = cornerX;
    ball.y = cornerY;
    label = `${team === 'violet' ? VIOLET.name : LIME.name} — corner, press X to cross it in`;
  } else {
    taker = side[1];
    ball.x = Math.max(GROUND.x + 20, Math.min(GROUND.x + GROUND.w - 20, bx));
    ball.y = by <= GROUND.y + 20 ? GROUND.y + 16 : GROUND.y + GROUND.h - 16;
    label = `${team === 'violet' ? VIOLET.name : LIME.name} — throw-in, press X to play in`;
  }
  ball.vx = 0;
  ball.vy = 0;
  ball.vz = 0;
  ball.z = 0;
  taker.x = ball.x + (team === 'violet' ? -22 : 22);
  taker.y = ball.y;
  keep(taker);
  // Everyone else returns to shape while the taker sets up.
  for (const m of [...side, ...foes]) {
    if (m !== taker && m.job !== 'GK') {
      m.x = m.hx;
      m.y = m.hy;
    }
  }
  star = taker;
  g.setpiece = { kind, team, taker };
  g.setpieceLabel = label;
  g.stage = 'setpiece';
  chime.tap();
}

function takeSetPiece() {
  const sp = g.setpiece;
  if (!sp) return;
  const side = sp.team === 'violet' ? violet : lime;
  if (sp.kind === 'corner') {
    // Cross toward the penalty spot: the striker runs in.
    const target = { x: GROUND.x + (sp.team === 'violet' ? GROUND.w - 120 : 120), y: GROUND.y + GROUND.h / 2 };
    strikeSphere(ball, sp.taker, Math.atan2(target.y - sp.taker.y, target.x - sp.taker.x), TUNE.passSpd + 2, 2.4);
  } else {
    const mate = openMan(sp.taker, side, sp.taker.x + (sp.team === 'violet' ? 200 : -200), sp.taker.y);
    if (mate) passSphere(ball, sp.taker, mate);
    else passSphere(ball, sp.taker, side[3]);
  }
  ball.touch = sp.taker;
  g.setpiece = null;
  g.stage = 'play';
  chime.tap();
}

function spread(all) {
  for (let i = 0; i < all.length; i++) {
    for (let j = i + 1; j < all.length; j++) {
      const a = all[i];
      const b = all[j];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const d = Math.hypot(dx, dy);
      if (d > 0.01 && d < 32) {
        const push = (32 - d) / 2;
        const nx = dx / d;
        const ny = dy / d;
        a.x -= nx * push; a.y -= ny * push;
        b.x += nx * push; b.y += ny * push;
        keep(a);
        keep(b);
      }
    }
  }
}

function driveStar(dt) {
  const mv = reins.vec();
  const dashing = reins.dash && star.stamina > 5 && (mv.x !== 0 || mv.y !== 0);
  const speed = dashing ? TUNE.dash : TUNE.walk;
  star.stamina = Math.max(0, Math.min(100, star.stamina + (dashing ? -TUNE.drain : TUNE.regen)));
  if (mv.x !== 0 || mv.y !== 0) {
    star.x += mv.x * speed * dt;
    star.y += mv.y * speed * dt;
    star.face = mv.x !== 0 ? Math.sign(mv.x) : star.face;
  }
  keep(star);
  const bd = gapBetween(star.x, star.y, ball.x, ball.y);
  const bs = Math.hypot(ball.vx, ball.vy);
  if (bd < TUNE.trap && bs < 7) {
    ball.x = star.x + star.face * 20;
    ball.y = star.y + 2;
    ball.vx = 0;
    ball.vy = 0;
    ball.touch = star;
    star.onBall = true;
  } else {
    star.onBall = false;
  }
  if (!star.onBall) return;
  if (reins.shoot) {
    const goalX = GROUND.x + GROUND.w;
    const cy = GROUND.y + GROUND.h / 2;
    const aim = reins.mouse.x > GROUND.x && reins.mouse.x < GROUND.x + GROUND.w
      ? { x: reins.mouse.x, y: reins.mouse.y }
      : { x: goalX, y: cy + (reins.mouse.y - cy) * 0.4 };
    strikeSphere(ball, star, Math.atan2(aim.y - star.y, aim.x - star.x), TUNE.shotSpd, 2.2);
    chime.thump();
    star.onBall = false;
    return;
  }
  if (reins.pass) {
    const mate = openMan(star, violet, reins.mouse.x, reins.mouse.y);
    if (mate) { passSphere(ball, star, mate); chime.tap(); }
    star.onBall = false;
    return;
  }
  if (reins.click) {
    passSphere(ball, star, { x: reins.mouse.x, y: reins.mouse.y });
    chime.tap();
    star.onBall = false;
  }
}

function pickStar() {
  const field = violet.filter((m) => m.job !== 'GK');
  const { who } = nearestMan(field, ball);
  if (who) star = who;
}

function handleOut(ev) {
  // Who touched it last decides who gets the restart.
  const last = ball.touch;
  const lastClub = last ? last.club : VIOLET;
  if (ev.out === 'side') {
    const awarded = lastClub === VIOLET ? 'lime' : 'violet';
    awardSetPiece('throw', awarded, ev.x, ev.y);
    return;
  }
  // Out over the goal line: corner if a defender touched it last, goal kick if an attacker did.
  const defendingLeft = ev.end === 'left';
  const defendingClub = defendingLeft ? VIOLET : LIME;
  const attackingClub = defendingLeft ? LIME : VIOLET;
  if (lastClub === defendingClub) {
    awardSetPiece('corner', attackingClub, ev.x, ev.y);
  } else {
    awardSetPiece('goalkick', defendingClub, ev.x, ev.y);
  }
}

function tick(dt) {
  g.t += dt / 60;
  if (g.buzz > 0) g.buzz = Math.max(0, g.buzz - 0.004 * dt);
  for (const b of g.bits) {
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (b.y > 620) b.y = 80;
  }
  if (reins.shapeDef) { g.shape = 'defensive'; report(); }
  if (reins.shapeBal) { g.shape = 'balanced'; report(); }
  if (reins.shapeAtt) { g.shape = 'attacking'; report(); }
  if (g.stage === 'title') {
    if (reins.go || reins.click) start();
    return;
  }
  if (g.stage === 'done') {
    if (reins.again) start();
    return;
  }
  if (g.stage === 'goal') {
    g.goalT -= dt / 60;
    rollSphere(ball, dt);
    if (g.goalT <= 0) {
      g.stage = 'play';
      kickoff(g.scorer === 'violet' ? 'lime' : 'violet');
    }
    return;
  }
  if (g.stage === 'setpiece') {
    if (reins.pass || reins.click) takeSetPiece();
    return;
  }
  g.clock -= dt / 60;
  if (g.clock <= 0) { g.clock = 0; whistle(); return; }
  pickStar();
  driveStar(dt);
  for (const m of violet) if (m !== star) mind(m, ball, violet, g.shape, dt);
  for (const m of lime) mind(m, ball, lime, g.shape, dt);
  spread([...violet, ...lime]);
  for (const m of [...violet, ...lime]) {
    if (m !== star && Math.hypot(ball.vx, ball.vy) < 6) nick(m, ball);
  }
  const ev = rollSphere(ball, dt);
  if (!ev) return;
  if (ev.goal) goal(ev.goal);
  else if (ev.out) handleOut(ev);
}

function show() {
  ctx.clearRect(0, 0, VW, VH);
  paintNight(ctx, g.t, g.buzz);
  paintGround(ctx);
  for (const b of g.bits) {
    ctx.fillStyle = b.color;
    ctx.fillRect(b.x, b.y, b.size, b.size * 0.6);
  }
  for (const m of [...lime, ...violet]) paintMan(ctx, m, m === star && (g.stage === 'play' || g.stage === 'setpiece'), g.t);
  paintSphere(ctx, ball);
  paintBoard(ctx, g);
  if (g.stage === 'title') paintCover(ctx);
  if (g.stage === 'goal') {
    const name = g.scorer === 'violet' ? VIOLET.name : LIME.name;
    paintShout(ctx, 'GOAL!', `${name} scores — ${g.tally.violet} : ${g.tally.lime}`, '#ffd166');
  }
  if (g.stage === 'done') paintFinal(ctx, g);
}

function applyShot() {
  const shot = shotQuery();
  if (shot === 'start') { g.stage = 'title'; return; }
  if (shot === 'play') {
    start();
    g.clock = 67;
    g.tally = { violet: 1, lime: 0 };
    g.shape = 'attacking';
    ball.x = 560; ball.y = 300; ball.vx = 3; ball.vy = 1;
    violet[0].x = 70; violet[0].y = 340;
    violet[1].x = 300; violet[1].y = 200;
    violet[2].x = 300; violet[2].y = 480;
    violet[3].x = 440; violet[3].y = 360;
    violet[4].x = 620; violet[4].y = 330;
    lime[0].x = 890; lime[0].y = 340;
    lime[1].x = 700; lime[1].y = 220;
    lime[2].x = 700; lime[2].y = 470;
    lime[3].x = 480; lime[3].y = 250;
    lime[4].x = 380; lime[4].y = 380;
    return;
  }
  if (shot === 'goal') {
    start();
    g.tally = { violet: 2, lime: 0 };
    g.stage = 'goal';
    g.goalT = 99;
    g.scorer = 'violet';
    g.buzz = 1;
    ball.x = GROUND.x + GROUND.w - 8; ball.y = GROUND.y + GROUND.h / 2;
    violet[4].x = 700; violet[4].y = 300;
    lime[0].x = GROUND.x + 60; lime[0].y = GROUND.y + GROUND.h / 2;
    g.bits = Array.from({ length: 90 }, () => ({
      x: 120 + Math.random() * 720, y: 90 + Math.random() * 120,
      vx: (Math.random() - 0.5) * 2.4, vy: 1 + Math.random() * 2.2,
      color: ['#ffd166', '#7c4dff', '#aeea00', '#eafcff'][Math.floor(Math.random() * 4)],
      size: 4 + Math.random() * 5,
    }));
    return;
  }
  if (shot === 'end') {
    start();
    g.clock = 0;
    g.tally = { violet: 2, lime: 1 };
    g.stage = 'done';
  }
  if (shot === 'setpiece') {
    start();
    g.clock = 54;
    g.tally = { violet: 1, lime: 1 };
    ball.touch = lime[1];
    awardSetPiece('corner', 'violet', GROUND.x + GROUND.w - 30, GROUND.y + 40);
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min((now - last) / 16.667, 3);
  last = now;
  tick(dt);
  show();
  reins.clear();
  requestAnimationFrame(frame);
}

applyShot();
window.__soccer = { g, get violet() { return violet; }, get lime() { return lime; }, get ball() { return ball; } };
requestAnimationFrame(frame);

// Moonlight Derby — side: squads, formation shapes, set-piece takers, steals.
import { ELEVEN, GROUND, TUNE, SHAPES } from './setup.js';
import { gapBetween } from './sphere.js';

export function makeMan(club, slot, i) {
  const s = ELEVEN[i];
  const px = club.dir === 1 ? GROUND.x + s.fx * GROUND.w : GROUND.x + GROUND.w - s.fx * GROUND.w;
  const py = GROUND.y + s.fy * GROUND.h;
  return {
    club, slot, i, job: s.job, num: i + 1,
    x: px, y: py, hx: px, hy: py,
    pace: s.pace, stamina: 100, face: club.dir,
    onBall: false,
  };
}

export function makeSide(club) {
  return ELEVEN.map((s, i) => makeMan(club, s.job, i));
}

export function nearestMan(men, ball) {
  let best = null;
  let bd = Infinity;
  for (const m of men) {
    const d = gapBetween(m.x, m.y, ball.x, ball.y);
    if (d < bd) { bd = d; best = m; }
  }
  return { who: best, far: bd };
}

export function walk(m, tx, ty, speed, dt) {
  const dx = tx - m.x;
  const dy = ty - m.y;
  const d = Math.hypot(dx, dy);
  if (d < 2) return;
  const s = Math.min(speed, d / Math.max(dt, 0.001));
  m.x += (dx / d) * s * dt;
  m.y += (dy / d) * s * dt;
  if (Math.abs(dx) > 0.5) m.face = Math.sign(dx);
}

export function keep(m) {
  m.x = Math.max(GROUND.x + TUNE.pr, Math.min(GROUND.x + GROUND.w - TUNE.pr, m.x));
  m.y = Math.max(GROUND.y + TUNE.pr, Math.min(GROUND.y + GROUND.h - TUNE.pr, m.y));
}

export function shapeShift(m, shape) {
  const shift = (SHAPES[shape] && SHAPES[shape][m.job]) || 0;
  return m.hx + shift * m.club.dir;
}

export function mind(m, ball, mine, shape, dt) {
  const { who: hunter, far } = nearestMan(mine, ball);
  const fast = Math.hypot(ball.vx, ball.vy);
  if (m.job === 'GK') {
    const cy = GROUND.y + GROUND.h / 2;
    if (fast < 3 && gapBetween(m.x, m.y, ball.x, ball.y) < 120) walk(m, ball.x, ball.y, m.pace * 1.15, dt);
    else walk(m, m.hx, cy + (ball.y - cy) * 0.35, m.pace, dt);
    keep(m);
    return;
  }
  if (hunter === m && far < TUNE.hunt) {
    walk(m, ball.x, ball.y, m.pace * 1.05, dt);
  } else {
    const pull = 0.32;
    const ax = shapeShift(m, shape) + (ball.x - shapeShift(m, shape)) * pull;
    const ay = m.hy + (ball.y - m.hy) * pull;
    walk(m, ax, ay, m.pace * 0.9, dt);
  }
  keep(m);
}

export function nick(m, ball) {
  if (gapBetween(m.x, m.y, ball.x, ball.y) > TUNE.nick) return false;
  if (Math.hypot(ball.vx, ball.vy) > 6) return false;
  const a = Math.atan2(ball.y - m.y, ball.x - m.x);
  ball.vx = Math.cos(a) * 5;
  ball.vy = Math.sin(a) * 5;
  ball.touch = m;
  return true;
}

export function openMan(m, mates, ax, ay) {
  let best = null;
  let top = -Infinity;
  for (const o of mates) {
    if (o === m) continue;
    const dx = o.x - m.x;
    const dy = o.y - m.y;
    const d = Math.hypot(dx, dy);
    if (d < 30) continue;
    const gx = ax - m.x;
    const gy = ay - m.y;
    const gl = Math.hypot(gx, gy) || 1;
    const align = (dx * gx + dy * gy) / (d * gl);
    const fwd = m.club.dir === 1 ? dx : -dx;
    const score = align * 2 + Math.min(fwd, 200) / 200 + (o.job === 'FW' ? 0.4 : 0);
    if (score > top) { top = score; best = o; }
  }
  return best;
}

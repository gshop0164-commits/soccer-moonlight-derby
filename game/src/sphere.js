// Moonlight Derby — sphere: the ball, its roll, goals, and out-of-bounds.
import { GROUND, TUNE } from './setup.js';

export function newSphere() {
  return { x: 480, y: 340, vx: 0, vy: 0, z: 0, vz: 0, spin: 0, touch: null };
}

export function strikeSphere(ball, from, angle, power, lift) {
  ball.vx = Math.cos(angle) * power;
  ball.vy = Math.sin(angle) * power;
  ball.vz = lift;
  ball.x = from.x + Math.cos(angle) * (TUNE.pr + TUNE.br + 1);
  ball.y = from.y + Math.sin(angle) * (TUNE.pr + TUNE.br + 1);
}

export function passSphere(ball, from, mate) {
  const a = Math.atan2(mate.y - from.y, mate.x - from.x);
  strikeSphere(ball, from, a, TUNE.passSpd, 0);
}

// Returns an event: {goal:'violet'|'lime'} | {out:'side'|'goal', x, y} | null.
export function rollSphere(ball, dt) {
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  ball.vx *= Math.pow(TUNE.drag, dt);
  ball.vy *= Math.pow(TUNE.drag, dt);
  const sp = Math.hypot(ball.vx, ball.vy);
  if (sp > TUNE.maxSpd) {
    ball.vx = (ball.vx / sp) * TUNE.maxSpd;
    ball.vy = (ball.vy / sp) * TUNE.maxSpd;
  }
  if (ball.z > 0 || ball.vz !== 0) {
    ball.z += ball.vz * dt;
    ball.vz -= 0.22 * dt;
    if (ball.z <= 0) { ball.z = 0; ball.vz = 0; }
  }
  ball.spin += sp * 0.02 * dt;

  const { x, y, w, h, net, mouth } = GROUND;
  const cy = y + h / 2;
  const open = Math.abs(ball.y - cy) < mouth - 4;
  if (ball.x < x - net && open && ball.vx < 0) return { goal: 'lime' };
  if (ball.x > x + w + net && open && ball.vx > 0) return { goal: 'violet' };
  // Out over the goal line (not a goal): the net keeps it only inside the mouth.
  if (ball.x < x - TUNE.br && !open) return { out: 'goal', x: x + TUNE.br, y: ball.y, end: 'left' };
  if (ball.x > x + w + TUNE.br && !open) return { out: 'goal', x: x + w - TUNE.br, y: ball.y, end: 'right' };
  // Out over the touchline: a throw-in.
  if (ball.y < y - TUNE.br) return { out: 'side', x: ball.x, y: y + TUNE.br, end: 'top' };
  if (ball.y > y + h + TUNE.br) return { out: 'side', x: ball.x, y: y + h - TUNE.br, end: 'bottom' };
  // Inside the goal mouth the net holds the ball.
  if (ball.x < x - net + 4 && open) { ball.x = x - net + 4; ball.vx = Math.abs(ball.vx) * 0.2; }
  if (ball.x > x + w + net - 4 && open) { ball.x = x + w + net - 4; ball.vx = -Math.abs(ball.vx) * 0.2; }
  return null;
}

export function gapBetween(ax, ay, bx, by) { return Math.hypot(ax - bx, ay - by); }

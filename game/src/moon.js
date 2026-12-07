// Moonlight Derby — rendering: moon, silver pitch, stands, HUD, set pieces.
import { GROUND, VIOLET, LIME, TUNE, VW, VH } from './setup.js';

function clockStr(s) {
  const v = Math.max(0, Math.ceil(s));
  return `${Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')}`;
}

export function paintNight(ctx, t, buzz) {
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND.y);
  sky.addColorStop(0, '#04061a');
  sky.addColorStop(0.6, '#101a3d');
  sky.addColorStop(1, '#2c4a7a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VW, GROUND.y);
  ctx.fillStyle = '#070b1d';
  ctx.fillRect(0, GROUND.y + GROUND.h, VW, VH - (GROUND.y + GROUND.h));
  // Moon and stars.
  ctx.fillStyle = '#f4f1de';
  ctx.beginPath();
  ctx.arc(880, 34, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9d4b8';
  ctx.beginPath();
  ctx.arc(874, 30, 4, 0, Math.PI * 2);
  ctx.arc(886, 40, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  for (let i = 0; i < 26; i++) {
    const sx = (i * 173) % 820 + 20;
    const sy = (i * 47) % 60 + 6;
    ctx.fillRect(sx, sy, 2, 2);
  }
  const jump = buzz > 0 ? Math.sin(t * 0.35) * 3 * buzz : 0;
  for (let i = 0; i < 200; i++) {
    const top = i < 120;
    const x = 10 + ((i * 53) % 940);
    const y = top ? 10 + ((i * 29) % 48) : GROUND.y + GROUND.h + 6 + ((i * 17) % 22);
    ctx.fillStyle = ['#eafcff', '#7c4dff', '#aeea00', '#ffd166', '#f4f1de'][i % 5];
    ctx.fillRect(x, y + (top && buzz > 0 ? jump * ((i % 3) - 1) : 0), 5, 5);
  }
}

export function paintGround(ctx) {
  const { x, y, w, h, net, mouth } = GROUND;
  const cy = y + h / 2;
  for (let i = 0; i < 12; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#2a6b4f' : '#245c44';
    ctx.fillRect(x + (i * w) / 12, y, w / 12 + 1, h);
  }
  // Moonlight wash.
  ctx.fillStyle = 'rgba(180,200,255,0.07)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(255,255,255,0.92)';
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, w, h);
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + w / 2, cy, 74, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(x + w / 2, cy, 5, 0, Math.PI * 2);
  ctx.fill();
  for (const dir of [1, -1]) {
    ctx.strokeRect(dir === 1 ? x : x + w - 132, cy - 118, 132, 236);
    ctx.strokeRect(dir === 1 ? x : x + w - 52, cy - 62, 52, 124);
    ctx.beginPath();
    ctx.arc(dir === 1 ? x + 132 : x + w - 132, cy, 62, dir === 1 ? -Math.PI / 3 : Math.PI - Math.PI / 3, dir === 1 ? Math.PI / 3 : Math.PI + Math.PI / 3);
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(dir === 1 ? x + 92 : x + w - 92, cy, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Corner arcs.
  for (const [cx, cy2] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) {
    ctx.beginPath();
    ctx.arc(cx, cy2, 14, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (const dir of [1, -1]) {
    const gx = dir === 1 ? x - net : x + w;
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    ctx.fillRect(gx, cy - mouth, net, mouth * 2);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 4;
    ctx.strokeRect(gx, cy - mouth, net, mouth * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.4)';
    ctx.lineWidth = 1;
    for (let i = 1; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(gx + (net * i) / 4, cy - mouth);
      ctx.lineTo(gx + (net * i) / 4, cy + mouth);
      ctx.stroke();
    }
  }
}

export function paintMan(ctx, m, active, t) {
  const r = TUNE.pr;
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(m.x + 2, m.y + r * 0.75, r * 0.9, r * 0.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = m.club.kit;
  ctx.beginPath();
  ctx.arc(m.x, m.y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = m.club.trim;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(m.x, m.y);
  ctx.lineTo(m.x + m.face * (r + 4), m.y);
  ctx.stroke();
  ctx.fillStyle = m.club === LIME ? '#101828' : '#fff';
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(m.num), m.x, m.y + 0.5);
  if (active) {
    const pulse = 3 + Math.sin(t * 0.15) * 1.5;
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(m.x, m.y, r + pulse, 0, Math.PI * 2);
    ctx.stroke();
    const bw = 34;
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(m.x - bw / 2, m.y - r - 14, bw, 6);
    ctx.fillStyle = m.stamina > 30 ? '#7CFC98' : '#ff5d5d';
    ctx.fillRect(m.x - bw / 2 + 1, m.y - r - 13, (bw - 2) * (m.stamina / 100), 4);
  }
}

export function paintSphere(ctx, ball) {
  const lift = ball.z || 0;
  const sh = Math.max(0.4, 1 - lift / 90);
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(ball.x, ball.y + 6, 9 * sh, 4 * sh, 0, 0, Math.PI * 2);
  ctx.fill();
  const by = ball.y - lift;
  ctx.fillStyle = '#f8f9fa';
  ctx.beginPath();
  ctx.arc(ball.x, by, TUNE.br, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#7c4dff';
  ctx.beginPath();
  ctx.arc(ball.x, by, 3.2, 0, Math.PI * 2);
  ctx.fill();
  const a = ball.spin;
  for (let i = 0; i < 3; i++) {
    const ang = a + (i * Math.PI * 2) / 3;
    ctx.fillRect(ball.x + Math.cos(ang) * 6 - 1.5, by + Math.sin(ang) * 6 - 1.5, 3, 3);
  }
}

export function paintBoard(ctx, g) {
  ctx.fillStyle = 'rgba(7,11,29,0.92)';
  ctx.fillRect(0, 56, VW, 20);
  ctx.fillStyle = '#101828';
  box(ctx, 250, 6, 460, 44, 10);
  ctx.fill();
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 2;
  box(ctx, 250, 6, 460, 44, 10);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = VIOLET.kit;
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillText(VIOLET.short, 300, 29);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText(`${g.tally.violet}  —  ${g.tally.lime}`, 480, 29);
  ctx.fillStyle = LIME.kit;
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillText(LIME.short, 660, 29);
  ctx.fillStyle = '#eafcff';
  ctx.font = '13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Clock ${clockStr(g.clock)}`, 24, 30);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText(g.shape === 'defensive' ? 'Formation: DEFENSIVE (1)' : g.shape === 'attacking' ? 'Formation: ATTACKING (3)' : 'Formation: BALANCED (2)', 936, 30);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#c9d4f2';
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText('WASD move · Space shoot · X pass · Shift sprint · 1/2/3 formation', 480, 624);
  if (g.stage === 'goal') {
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillText('GOAL!', 480, 66);
  }
  if (g.stage === 'setpiece') {
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText(g.setpieceLabel, 480, 66);
  }
}

export function paintShout(ctx, big, small, color) {
  ctx.fillStyle = 'rgba(5,7,20,0.55)';
  ctx.fillRect(0, 250, VW, 130);
  ctx.fillStyle = color || '#ffd166';
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(big, 480, 300);
  if (small) {
    ctx.fillStyle = '#fff';
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillText(small, 480, 348);
  }
}

export function paintCover(ctx) {
  ctx.fillStyle = 'rgba(5,7,20,0.72)';
  ctx.fillRect(0, 0, VW, VH);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 58px system-ui, sans-serif';
  ctx.fillText('MOONLIGHT DERBY', 480, 220);
  ctx.fillStyle = '#fff';
  ctx.font = '22px system-ui, sans-serif';
  ctx.fillText('Moonlight Violet vs Lime Lightning — 5v5 under the moon', 480, 268);
  ctx.font = '17px system-ui, sans-serif';
  ctx.fillStyle = '#eafcff';
  ctx.fillText('WASD / arrows — move    Space — shoot (aim with mouse)', 480, 320);
  ctx.fillText('X — pass    Click — pass toward the mouse    Shift — sprint', 480, 348);
  ctx.fillText('1 / 2 / 3 — defensive / balanced / attacking shape', 480, 376);
  ctx.fillText('Out of bounds means a real throw-in, corner, or goal kick', 480, 404);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText('Press Enter or click to kick off', 480, 462);
}

export function paintFinal(ctx, g) {
  ctx.fillStyle = 'rgba(5,7,20,0.78)';
  ctx.fillRect(0, 0, VW, VH);
  ctx.textAlign = 'center';
  const win = g.tally.violet > g.tally.lime ? VIOLET.name : g.tally.lime > g.tally.violet ? LIME.name : 'Nobody — it is a draw';
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 52px system-ui, sans-serif';
  ctx.fillText('FULL TIME', 480, 220);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 40px system-ui, sans-serif';
  ctx.fillText(`${VIOLET.short} ${g.tally.violet} — ${g.tally.lime} ${LIME.short}`, 480, 290);
  ctx.font = '22px system-ui, sans-serif';
  ctx.fillText(`${win} takes the derby.`, 480, 340);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText('Press R to play again', 480, 400);
}

export function box(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

import { SKILLS, WORLD } from '../data/catalog.js';
import { getBodyNodes } from '../core/engine.js';

const TAU = Math.PI * 2;
const circle = (ctx, x, y, r, fill, stroke, width = 1) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); } };

export function resizeCanvas(canvas) {
  const rect = canvas.getBoundingClientRect(); const dpr = Math.min(devicePixelRatio || 1, 2);
  const w = Math.round(rect.width * dpr), h = Math.round(rect.height * dpr);
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  return { width: rect.width, height: rect.height, dpr };
}

export function renderGame(ctx, game, viewport, reducedMotion = false) {
  const { width, height, dpr } = viewport; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#080d18'; ctx.fillRect(0, 0, width, height);
  const scale = Math.max(width / 1000, height / 700); const shake = reducedMotion ? 0 : game.screenShake;
  const camX = game.player.x - width / (2 * scale) + (Math.random() - 0.5) * shake; const camY = game.player.y - height / (2 * scale) + (Math.random() - 0.5) * shake;
  ctx.save(); ctx.scale(scale, scale); ctx.translate(-camX, -camY);
  drawGrid(ctx, camX, camY, width / scale, height / scale);
  for (const e of game.effects) drawEffect(ctx, e);
  for (const item of game.pickups) drawPickup(ctx, item, game.elapsed);
  for (const pr of game.projectiles) { circle(ctx, pr.x, pr.y, pr.radius + 4, '#b7f34a22'); circle(ctx, pr.x, pr.y, pr.radius, '#b7f34a'); }
  for (const pr of game.enemyProjectiles) { circle(ctx, pr.x, pr.y, pr.radius + 4, '#ff657733'); circle(ctx, pr.x, pr.y, pr.radius, '#ff6577'); }
  for (const e of game.enemies) drawEnemy(ctx, e, game.elapsed);
  drawSnake(ctx, game);
  for (const text of game.damageTexts) { ctx.globalAlpha = Math.min(1, text.life * 2); ctx.fillStyle = text.color; ctx.font = `${text.crit ? '800 20px' : '700 15px'} system-ui`; ctx.textAlign = 'center'; ctx.fillText(`${text.crit ? 'CRIT ' : ''}${text.value}`, text.x, text.y); ctx.globalAlpha = 1; }
  ctx.restore();
  const vignette = ctx.createRadialGradient(width / 2, height / 2, height * .15, width / 2, height / 2, height * .8); vignette.addColorStop(0, 'transparent'); vignette.addColorStop(1, '#02040bcc'); ctx.fillStyle = vignette; ctx.fillRect(0, 0, width, height);
}

function drawGrid(ctx, x, y, w, h) {
  ctx.strokeStyle = '#53d9ff0c'; ctx.lineWidth = 1; const size = 60;
  for (let gx = Math.floor(x / size) * size; gx < x + w + size; gx += size) { ctx.beginPath(); ctx.moveTo(gx, y); ctx.lineTo(gx, y + h); ctx.stroke(); }
  for (let gy = Math.floor(y / size) * size; gy < y + h + size; gy += size) { ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(x + w, gy); ctx.stroke(); }
  ctx.strokeStyle = '#b7f34a22'; ctx.lineWidth = 5; ctx.strokeRect(0, 0, WORLD.width, WORLD.height);
}

function drawSnake(ctx, game) {
  const p = game.player; const nodes = getBodyNodes(p);
  for (let i = nodes.length - 1; i >= 1; i--) { const t = 1 - i / nodes.length; circle(ctx, nodes[i].x, nodes[i].y, 8 + t * 6, `${characterColor(p.id)}${p.flash ? '88' : 'dd'}`, '#f6f1d522', 2); }
  ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.angle); ctx.beginPath(); ctx.moveTo(21, 0); ctx.lineTo(-14, -14); ctx.lineTo(-10, 0); ctx.lineTo(-14, 14); ctx.closePath(); ctx.fillStyle = p.flash ? '#fff' : characterColor(p.id); ctx.fill(); circle(ctx, 8, -5, 2.5, '#080d18'); ctx.restore();
  if (p.shieldCharges) circle(ctx, p.x, p.y, 30, '#53d9ff18', '#53d9ff', 2);
  if (p.skills.orbitBlades) { const count = p.stats.blades || 1; const radius = 62 + (p.stats.orbitRadius || 0); for (let i = 0; i < count; i++) { const a = game.elapsed * (2.2 + (p.stats.orbitSpeed || 0)) + i * TAU / count; ctx.save(); ctx.translate(p.x + Math.cos(a) * radius, p.y + Math.sin(a) * radius); ctx.rotate(a + Math.PI / 2); ctx.fillStyle = '#f6f1d5'; ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(6, 10); ctx.lineTo(0, 6); ctx.lineTo(-6, 10); ctx.closePath(); ctx.fill(); ctx.restore(); } }
}

const characterColor = id => ({ vanguard: '#b7f34a', swift: '#53d9ff', arcanist: '#c98cff' }[id] || '#b7f34a');

function drawEnemy(ctx, e, time) {
  ctx.save(); ctx.translate(e.x, e.y); const pulse = 1 + Math.sin(time * 5 + e.uid) * .05; ctx.scale(pulse, pulse); ctx.rotate(time * (e.boss ? .2 : .5));
  const sides = e.boss ? 10 : e.id === 'swarm' ? 3 : e.id === 'tank' ? 8 : 6; ctx.beginPath(); for (let i = 0; i < sides; i++) { const a = i * TAU / sides; const r = e.radius * (i % 2 ? .75 : 1); const px = Math.cos(a) * r, py = Math.sin(a) * r; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.closePath(); ctx.fillStyle = e.flash ? '#fff' : e.color; ctx.globalAlpha = e.dead ? Math.max(0, e.deathLife * 3) : 1; ctx.fill(); ctx.strokeStyle = e.elite || e.boss ? '#fff0a8' : '#080d18'; ctx.lineWidth = e.elite || e.boss ? 4 : 2; ctx.stroke(); circle(ctx, 0, 0, e.radius * .3, '#080d18'); ctx.restore();
  if (e.hp < e.maxHp || e.boss) { const w = e.radius * 2.2; ctx.fillStyle = '#1b2434'; ctx.fillRect(e.x - w / 2, e.y - e.radius - 13, w, 5); ctx.fillStyle = e.boss ? '#ff6577' : '#b7f34a'; ctx.fillRect(e.x - w / 2, e.y - e.radius - 13, w * Math.max(0, e.hp / e.maxHp), 5); }
}

function drawPickup(ctx, item, time) { ctx.save(); ctx.translate(item.x, item.y); ctx.rotate(time); const colors = { xp: '#53d9ff', heal: '#b7f34a', magnet: '#c98cff', boost: '#fff0a8', chest: '#f5c45d' }; ctx.fillStyle = colors[item.type]; ctx.beginPath(); ctx.moveTo(0, -item.radius); ctx.lineTo(item.radius * .7, 0); ctx.lineTo(0, item.radius); ctx.lineTo(-item.radius * .7, 0); ctx.closePath(); ctx.fill(); ctx.restore(); }

function drawEffect(ctx, e) {
  const alpha = Math.min(1, e.life * 3);
  if (e.type === 'frost') { circle(ctx, e.x, e.y, e.radius, `rgba(83,217,255,${.08 * alpha})`, `rgba(83,217,255,${.22 * alpha})`); }
  else if (e.type === 'nova') circle(ctx, e.x, e.y, e.radius * (1 - e.life / .45), null, `rgba(183,243,74,${alpha})`, 6);
  else if (e.type === 'lightning') { ctx.strokeStyle = `rgba(201,140,255,${alpha})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.lineTo(e.x2, e.y2); ctx.stroke(); }
  else if (e.type.includes('Warning') || e.type === 'warning') { circle(ctx, e.x, e.y, e.radius, '#ff65770d', `rgba(255,101,119,${alpha})`, 4); if (e.dx) { ctx.strokeStyle = `rgba(255,101,119,${alpha})`; ctx.setLineDash([12, 10]); ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.lineTo(e.x + e.dx * 400, e.y + e.dy * 400); ctx.stroke(); ctx.setLineDash([]); } }
}

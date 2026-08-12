import { CHARACTERS, DIFFICULTIES, DROPS, ENEMIES, SKILLS, WAVES, WORLD } from '../data/catalog.js';
import { angleDiff, circleHit, clamp, distanceSq, normalize, seededRandom } from './math.js';

const FIXED_STEP = 1 / 60;
const XP_FOR_LEVEL = level => 24 + level * 18 + level * level * 3;
const copy = value => JSON.parse(JSON.stringify(value));

export function createPlayer(characterId = 'vanguard') {
  const c = CHARACTERS[characterId] || CHARACTERS.vanguard;
  return {
    id: characterId, x: WORLD.width / 2, y: WORLD.height / 2, radius: 16, angle: 0,
    hp: c.maxHp, maxHp: c.maxHp, speed: c.speed, damage: c.damage, armor: c.armor,
    crit: c.crit, critDamage: 1.75, pickup: c.pickup, cooldown: c.cooldown, segments: 8,
    history: [], invulnerable: 0, flash: 0, xp: 0, level: 1, nextXp: XP_FOR_LEVEL(1),
    passive: c.passive, passiveTimer: 0, skills: { forwardShot: 1 }, shieldCharges: 0, dashCooldown: 0, dashMax: 5, dashTimer: 0,
    stats: { projectileDamage: c.damage, projectileCooldown: c.cooldown, projectileSpeed: 480, projectileCount: 1, pierce: 0, splits: 0, splitDamage: 0.65, splitAngle: 0.32, regen: 0, haste: 0 }
  };
}

export function createGame(options = {}) {
  const seed = options.seed ?? Date.now();
  const game = {
    status: 'playing', pauseReason: null, elapsed: options.startTime || 0, accumulator: 0, score: 0, kills: 0,
    characterId: options.characterId || 'vanguard', difficultyId: options.difficultyId || 'normal',
    player: createPlayer(options.characterId), direction: { x: 1, y: 0 }, input: { x: 1, y: 0 },
    enemies: [], projectiles: [], enemyProjectiles: [], pickups: [], effects: [], damageTexts: [],
    rng: seededRandom(seed), spawnTimer: 0, attackTimer: 0, novaTimer: 0, frostTimer: 0,
    shieldTimer: 0, pendingLevels: 0, upgradeChoices: [], midBossSpawned: false, finalBossSpawned: false,
    bossDefeated: false, screenShake: 0, magnetTimer: 0, boostTimer: 0, debugTimeScale: options.timeScale || 1,
    eventLog: [], lastId: 0, qaPreset: options.qaPreset || null
  };
  if (options.qaPreset === 'upgrade') { game.status = 'upgrade'; game.pauseReason = 'upgrade'; game.pendingLevels = 1; game.player.level = 2; game.upgradeChoices = ['dash', 'orbitBlades', 'chainLightning']; }
  if (options.qaPreset === 'boss') { game.elapsed = WORLD.midBossTime - .2; Object.assign(game.player.skills, { dash: 1, orbitBlades: 3, chainLightning: 3, frostTrail: 2, blastNova: 2, shield: 2 }); Object.assign(game.player.stats, { blades: 3, orbitDamage: 80, chainTargets: 4, chainDamage: 65, frostSlow: .45, frostDuration: 2, novaDamage: 180, novaCooldown: 2.4, shieldCooldown: 7, shieldCharges: 2 }); game.player.stats.projectileDamage = 80; game.player.maxHp = game.player.hp = 600; }
  if (options.qaPreset === 'final') { game.elapsed = WORLD.finalBossTime; game.midBossSpawned = true; game.finalBossSpawned = true; game.player.skills = { forwardShot: 5, dash: 2, orbitBlades: 5, chainLightning: 5, shield: 3 }; Object.assign(game.player.stats, { projectileDamage: 1800, projectileCooldown: .12, projectileCount: 3, pierce: 5, blades: 5, orbitDamage: 900, chainTargets: 6, chainDamage: 500, shieldCooldown: 3, shieldCharges: 3 }); game.player.maxHp = game.player.hp = 1500; const boss = spawnEnemy(game, 'finalBoss', { x: game.player.x + 300, y: game.player.y }); boss.hp = boss.maxHp = 5000; }
  if (options.qaPreset === 'defeat') { game.player.hp = 4; game.player.passiveTimer = 99; spawnEnemy(game, 'tank', { x: game.player.x + 10, y: game.player.y }); }
  return game;
}

export function setDirection(game, x, y) {
  if (!x && !y) return false;
  const n = normalize(x, y);
  if (n.x * game.direction.x + n.y * game.direction.y < -0.55) return false;
  game.input = n;
  return true;
}

export function triggerDash(game) {
  const p = game.player;
  if (game.status !== 'playing' || p.dashCooldown > 0 || !p.skills.dash) return false;
  p.dashTimer = 0.22 + (p.stats.dashDuration || 0);
  p.dashCooldown = Math.max(1.4, p.dashMax + (p.stats.dashCooldown || 0));
  p.invulnerable = Math.max(p.invulnerable, p.dashTimer);
  game.eventLog.push('dash');
  return true;
}

export function togglePause(game) {
  if (game.status === 'playing') { game.status = 'paused'; game.pauseReason = 'manual'; return true; }
  if (game.status === 'paused' && game.pauseReason === 'manual') { game.status = 'playing'; game.pauseReason = null; return true; }
  return false;
}

export function advance(game, realDelta) {
  if (game.status !== 'playing') return;
  game.accumulator += Math.min(realDelta, 0.25) * game.debugTimeScale;
  while (game.accumulator + 1e-10 >= FIXED_STEP) {
    update(game, FIXED_STEP);
    game.accumulator -= FIXED_STEP;
    if (game.status !== 'playing') break;
  }
}

function update(game, dt) {
  const p = game.player;
  game.elapsed += dt;
  p.invulnerable = Math.max(0, p.invulnerable - dt);
  p.flash = Math.max(0, p.flash - dt);
  p.dashCooldown = Math.max(0, p.dashCooldown - dt);
  p.passiveTimer = Math.max(0, p.passiveTimer - dt);
  game.magnetTimer = Math.max(0, game.magnetTimer - dt);
  game.boostTimer = Math.max(0, game.boostTimer - dt);
  game.screenShake = Math.max(0, game.screenShake - dt * 12);
  game.damageTexts.forEach(t => { t.life -= dt; t.y -= 24 * dt; });
  game.damageTexts = game.damageTexts.filter(t => t.life > 0);
  game.effects.forEach(e => { e.life -= dt; if (e.type === 'frost') e.age += dt; if (e.fire && e.life <= 0 && !e.fired) { addEnemyProjectile(game, e.owner, e.fire, e.owner.damage); e.fired = true; } });
  game.effects = game.effects.filter(e => e.life > 0);

  const turn = angleDiff(p.angle, Math.atan2(game.input.y, game.input.x));
  p.angle += clamp(turn, -4.8 * dt, 4.8 * dt);
  game.direction = { x: Math.cos(p.angle), y: Math.sin(p.angle) };
  const dashMult = p.dashTimer > 0 ? 3.25 : 1;
  p.dashTimer = Math.max(0, p.dashTimer - dt);
  const boost = game.boostTimer > 0 ? 1.25 : 1;
  p.x += game.direction.x * p.speed * boost * dashMult * dt;
  p.y += game.direction.y * p.speed * boost * dashMult * dt;
  p.history.unshift({ x: p.x, y: p.y });
  const spacing = 9; const maxHistory = (p.segments + 2) * spacing;
  if (p.history.length > maxHistory) p.history.length = maxHistory;
  if (p.x < p.radius || p.x > WORLD.width - p.radius || p.y < p.radius || p.y > WORLD.height - p.radius) {
    p.x = clamp(p.x, p.radius, WORLD.width - p.radius); p.y = clamp(p.y, p.radius, WORLD.height - p.radius); hurtPlayer(game, 20);
  }
  if (p.stats.regen && p.hp > 0) p.hp = Math.min(p.maxHp, p.hp + p.stats.regen * dt);

  updateSkills(game, dt); updateSpawning(game, dt); updateEnemies(game, dt); updateProjectiles(game, dt); updatePickups(game, dt);
  if (p.hp <= 0) { p.hp = 0; game.status = 'defeat'; game.pauseReason = null; game.eventLog.push('defeat'); }
}

function updateSkills(game, dt) {
  const p = game.player;
  if (p.skills.forwardShot) {
    game.attackTimer -= dt;
    if (game.attackTimer <= 0) {
      const count = p.stats.projectileCount + (p.stats.splits || 0);
      for (let i = 0; i < count; i++) {
        const offset = (i - (count - 1) / 2) * (p.stats.splitAngle || 0.25);
        addProjectile(game, p.angle + offset, p.stats.projectileDamage * (i === (count - 1) / 2 ? 1 : p.stats.splitDamage), p.stats.pierce);
      }
      game.attackTimer = Math.max(0.14, p.stats.projectileCooldown * (1 - p.stats.haste));
      game.eventLog.push('shot');
    }
  }
  if (p.skills.orbitBlades) {
    const count = p.stats.blades || 1; const radius = 62 + (p.stats.orbitRadius || 0);
    for (let i = 0; i < count; i++) {
      const angle = game.elapsed * (2.2 + (p.stats.orbitSpeed || 0)) + i * Math.PI * 2 / count;
      const blade = { x: p.x + Math.cos(angle) * radius, y: p.y + Math.sin(angle) * radius, radius: 13 };
      for (const enemy of game.enemies) if (!enemy.dead && circleHit(blade, enemy) && (enemy.bladeHit || 0) <= 0) { damageEnemy(game, enemy, p.stats.orbitDamage || 14); enemy.bladeHit = 0.24; }
    }
  }
  if (p.skills.frostTrail) {
    game.frostTimer -= dt;
    if (game.frostTimer <= 0) { game.effects.push({ type: 'frost', x: p.x, y: p.y, radius: 36 + (p.stats.frostRadius || 0), slow: p.stats.frostSlow, damage: p.stats.frostDamage || 0, life: p.stats.frostDuration, age: 0 }); game.frostTimer = 0.18; }
  }
  if (p.skills.blastNova) {
    game.novaTimer -= dt;
    if (game.novaTimer <= 0) {
      const radius = 145 + (p.stats.novaRadius || 0); game.effects.push({ type: 'nova', x: p.x, y: p.y, radius, life: 0.45 });
      game.enemies.forEach(e => { if (!e.dead && distanceSq(p, e) < (radius + e.radius) ** 2) damageEnemy(game, e, p.stats.novaDamage); });
      game.novaTimer = Math.max(1.5, p.stats.novaCooldown); game.eventLog.push('nova');
    }
  }
  if (p.skills.shield) {
    game.shieldTimer -= dt;
    if (game.shieldTimer <= 0 && p.shieldCharges < (p.stats.shieldCharges || 1)) { p.shieldCharges++; game.shieldTimer = Math.max(4, p.stats.shieldCooldown); game.eventLog.push('shield'); }
  }
}

function currentWave(time) { let wave = WAVES[0]; for (const w of WAVES) if (time >= w.at) wave = w; return wave; }
export function getWaveAt(time) { return currentWave(time); }

function updateSpawning(game, dt) {
  if (!game.midBossSpawned && game.elapsed >= WORLD.midBossTime) { spawnEnemy(game, 'midBoss'); game.midBossSpawned = true; }
  if (!game.finalBossSpawned && game.elapsed >= WORLD.finalBossTime) { spawnEnemy(game, 'finalBoss'); game.finalBossSpawned = true; }
  if (game.enemies.some(e => e.id === 'midBoss' && !e.dead) || game.enemies.some(e => e.id === 'finalBoss' && !e.dead)) return;
  const wave = currentWave(game.elapsed); const difficulty = DIFFICULTIES[game.difficultyId];
  game.spawnTimer -= dt;
  if (game.spawnTimer <= 0) {
    for (let i = 0; i < wave.batch; i++) spawnEnemy(game, wave.pool[Math.floor(game.rng() * wave.pool.length)]);
    game.spawnTimer = wave.interval / difficulty.spawn;
  }
}

export function spawnEnemy(game, id, position) {
  const base = ENEMIES[id]; const diff = DIFFICULTIES[game.difficultyId]; const edge = Math.floor(game.rng() * 4);
  const pos = position || (edge < 2 ? { x: edge ? WORLD.width - 30 : 30, y: 40 + game.rng() * (WORLD.height - 80) } : { x: 40 + game.rng() * (WORLD.width - 80), y: edge === 2 ? 30 : WORLD.height - 30 });
  const scale = 1 + Math.min(game.elapsed / 720, 0.45);
  const enemy = { ...copy(base), ...pos, maxHp: base.hp * diff.hp * scale, hp: base.hp * diff.hp * scale, damage: base.damage * diff.damage, speed: base.speed * (1 + Math.min(game.elapsed / 1200, 0.22)), phase: 1, state: 'move', timer: 1.2 + game.rng(), shootTimer: 1.4, bladeHit: 0, poison: 0, poisonTimer: 0, rewarded: false, dead: false, uid: ++game.lastId };
  if (id === 'elite') { enemy.affix = ['swift', 'volatile', 'armored'][Math.floor(game.rng() * 3)]; if (enemy.affix === 'swift') enemy.speed *= 1.45; if (enemy.affix === 'armored') { enemy.hp *= 1.45; enemy.maxHp *= 1.45; } }
  game.enemies.push(enemy); game.eventLog.push(`spawn:${id}`); return enemy;
}

function updateEnemies(game, dt) {
  const p = game.player;
  for (const e of game.enemies) {
    if (e.dead) continue;
    e.bladeHit = Math.max(0, (e.bladeHit || 0) - dt); e.timer -= dt; e.shootTimer -= dt;
    if (e.poison > 0) { e.poisonTimer -= dt; if (e.poisonTimer <= 0) { damageEnemy(game, e, p.stats.poisonDamage || 4, false); e.poisonTimer = 0.5; e.poison -= 0.5; } }
    let slow = 1;
    for (const zone of game.effects) if (zone.type === 'frost' && distanceSq(e, zone) < (e.radius + zone.radius) ** 2) { slow = 1 - zone.slow; if (zone.damage && zone.age < dt * 1.5) damageEnemy(game, e, zone.damage); }
    const toward = normalize(p.x - e.x, p.y - e.y); const dist = Math.hypot(p.x - e.x, p.y - e.y);
    if (e.id === 'dasher' || e.id === 'midBoss') updateDasher(game, e, toward, dt, slow);
    else if (e.id === 'shooter') updateShooter(game, e, toward, dist, dt, slow);
    else if (e.id === 'finalBoss') updateFinalBoss(game, e, toward, dt, slow);
    else { e.x += toward.x * e.speed * slow * dt; e.y += toward.y * e.speed * slow * dt; }
    if (circleHit(p, e)) {
      if (p.dashTimer > 0 && (p.stats.dashDamage || 0) && !e.dashHit) { damageEnemy(game, e, p.stats.dashDamage); e.dashHit = true; }
      else { hurtPlayer(game, e.damage); if (p.skills.poisonBite) applyPoison(p, e); }
    } else e.dashHit = false;
    if (e.boss && e.hp / e.maxHp < 0.5) e.phase = 2;
  }
  game.enemies = game.enemies.filter(e => !e.dead || (e.deathLife -= dt) > 0);
}

function updateDasher(game, e, toward, dt, slow) {
  if (e.state === 'move') { e.x += toward.x * e.speed * slow * dt; e.y += toward.y * e.speed * slow * dt; if (e.timer <= 0) { e.state = 'warn'; e.timer = e.boss ? 0.8 : 0.65; e.dashDir = toward; game.effects.push({ type: 'warning', x: e.x, y: e.y, dx: toward.x, dy: toward.y, radius: e.boss ? 70 : 35, life: e.timer }); } }
  else if (e.state === 'warn') { if (e.timer <= 0) { e.state = 'dash'; e.timer = e.boss ? 0.85 : 0.55; } }
  else { e.x += e.dashDir.x * e.speed * (e.boss ? 5 : 6) * dt; e.y += e.dashDir.y * e.speed * (e.boss ? 5 : 6) * dt; if (e.timer <= 0) { e.state = 'move'; e.timer = e.boss && e.phase === 2 ? 0.7 : 1.8; if (e.id === 'midBoss' && e.phase === 2) for (let i = 0; i < 3; i++) spawnEnemy(game, 'swarm', { x: e.x + i * 24, y: e.y }); } }
}

function updateShooter(game, e, toward, dist, dt, slow) {
  const sign = dist < 240 ? -1 : dist > 360 ? 1 : 0; e.x += toward.x * e.speed * sign * slow * dt; e.y += toward.y * e.speed * sign * slow * dt;
  if (e.shootTimer <= 0) { game.effects.push({ type: 'shotWarning', x: e.x, y: e.y, radius: e.radius + 10, life: 0.45, fire: { x: toward.x, y: toward.y }, owner: e }); e.shootTimer = 2.2; }
}

function updateFinalBoss(game, e, toward, dt) {
  e.x += toward.x * e.speed * dt * (e.state === 'move' ? 1 : 0.2); e.y += toward.y * e.speed * dt * (e.state === 'move' ? 1 : 0.2);
  if (e.timer <= 0) {
    if (e.state === 'move') { e.state = 'warn'; e.timer = 1; game.effects.push({ type: 'bossWarning', x: e.x, y: e.y, radius: e.phase === 2 ? 260 : 210, life: 1 }); }
    else { const shots = e.phase === 2 ? 16 : 10; for (let i = 0; i < shots; i++) addEnemyProjectile(game, e, { x: Math.cos(i * Math.PI * 2 / shots), y: Math.sin(i * Math.PI * 2 / shots) }, e.damage * 0.55); e.state = 'move'; e.timer = e.phase === 2 ? 1.35 : 2.2; if (e.phase === 2) spawnEnemy(game, 'dasher', { x: e.x + 80, y: e.y }); }
  }
}

function addProjectile(game, angle, damage, pierce = 0) { const p = game.player; game.projectiles.push({ x: p.x + Math.cos(angle) * 24, y: p.y + Math.sin(angle) * 24, vx: Math.cos(angle) * p.stats.projectileSpeed, vy: Math.sin(angle) * p.stats.projectileSpeed, radius: 6, damage, pierce, life: 2 }); }
function addEnemyProjectile(game, owner, dir, damage) { game.enemyProjectiles.push({ x: owner.x, y: owner.y, vx: dir.x * 245, vy: dir.y * 245, radius: 8, damage, life: 4 }); }

function updateProjectiles(game, dt) {
  for (const pr of game.projectiles) {
    pr.x += pr.vx * dt; pr.y += pr.vy * dt; pr.life -= dt;
    for (const e of game.enemies) if (!e.dead && !pr.hit?.has(e.uid) && circleHit(pr, e)) { pr.hit ||= new Set(); pr.hit.add(e.uid); damageEnemy(game, e, pr.damage); if (game.player.skills.poisonBite) applyPoison(game.player, e); if (game.player.skills.chainLightning) chainFrom(game, e); if (pr.pierce-- <= 0) { pr.life = 0; break; } }
  }
  for (const pr of game.enemyProjectiles) { pr.x += pr.vx * dt; pr.y += pr.vy * dt; pr.life -= dt; if (circleHit(pr, game.player)) { hurtPlayer(game, pr.damage); pr.life = 0; } }
  game.projectiles = game.projectiles.filter(p => p.life > 0 && p.x > -30 && p.y > -30 && p.x < WORLD.width + 30 && p.y < WORLD.height + 30);
  game.enemyProjectiles = game.enemyProjectiles.filter(p => p.life > 0);
}

function chainFrom(game, source) {
  const range = 175 + (game.player.stats.chainRange || 0); let current = source; const used = new Set([source.uid]);
  for (let i = 0; i < game.player.stats.chainTargets; i++) {
    let target = null; let best = range * range;
    for (const e of game.enemies) { const d = distanceSq(current, e); if (!e.dead && !used.has(e.uid) && d < best) { best = d; target = e; } }
    if (!target) break; damageEnemy(game, target, game.player.stats.chainDamage); game.effects.push({ type: 'lightning', x: current.x, y: current.y, x2: target.x, y2: target.y, life: 0.18 }); used.add(target.uid); current = target;
  }
}

function applyPoison(player, enemy) { enemy.poison = Math.max(enemy.poison, player.stats.poisonDuration || 3); enemy.poisonTimer = 0.1; }

function hurtPlayer(game, amount) {
  const p = game.player; if (p.invulnerable > 0) return false;
  if (p.shieldCharges > 0) { p.shieldCharges--; p.invulnerable = 0.45; game.eventLog.push('block'); return false; }
  let passiveScale = 1; if (p.passive === 'bulwark' && p.passiveTimer <= 0) { passiveScale = .5; p.passiveTimer = 8; game.eventLog.push('bulwark'); }
  const dealt = Math.max(1, amount * passiveScale * (1 - p.armor)); p.hp -= dealt; p.invulnerable = 0.8; p.flash = 0.2; game.screenShake = 7; game.damageTexts.push({ x: p.x, y: p.y - 22, value: Math.round(dealt), color: '#ff6577', life: 0.8 }); game.eventLog.push('hurt'); return true;
}

export function damageEnemy(game, enemy, amount, canCrit = true) {
  if (enemy.dead) return 0; const crit = canCrit && game.rng() < game.player.crit; const arcane = game.player.passive === 'overcharge' ? 1.12 : 1; const dealt = amount * arcane * (crit ? game.player.critDamage : 1) * (game.boostTimer > 0 ? 1.2 : 1);
  enemy.hp -= dealt; enemy.flash = 0.12; game.damageTexts.push({ x: enemy.x, y: enemy.y - enemy.radius, value: Math.round(dealt), color: crit ? '#fff0a8' : '#f6f1d5', crit, life: 0.7 });
  if (enemy.hp <= 0) killEnemy(game, enemy); return dealt;
}

function killEnemy(game, enemy) {
  if (enemy.rewarded) return; enemy.rewarded = true; enemy.dead = true; enemy.deathLife = 0.35; game.kills++; game.score += Math.round(enemy.score * DIFFICULTIES[game.difficultyId].score);
  game.pickups.push({ type: 'xp', x: enemy.x, y: enemy.y, radius: 7, value: enemy.xp, claimed: false });
  if (enemy.split) for (let i = 0; i < 2; i++) spawnEnemy(game, 'swarm', { x: enemy.x + (i ? 18 : -18), y: enemy.y + 8 });
  rollDrop(game, enemy); game.eventLog.push(`kill:${enemy.id}`);
  if (enemy.id === 'midBoss') game.pickups.push({ type: 'chest', x: enemy.x, y: enemy.y, radius: 16, value: 1, claimed: false });
  if (enemy.id === 'finalBoss') { game.bossDefeated = true; game.status = 'victory'; game.score += Math.max(0, Math.round((720 - game.elapsed) * 10)); game.eventLog.push('victory'); }
}

function rollDrop(game, enemy) {
  if (enemy.elite) { game.pickups.push({ type: 'chest', x: enemy.x + 15, y: enemy.y, radius: 16, value: 1, claimed: false }); return; }
  const roll = game.rng(); if (roll < DROPS.heal.chance) game.pickups.push({ type: 'heal', x: enemy.x, y: enemy.y, radius: 10, value: DROPS.heal.amount, claimed: false });
  else if (roll < DROPS.heal.chance + DROPS.magnet.chance) game.pickups.push({ type: 'magnet', x: enemy.x, y: enemy.y, radius: 10, value: DROPS.magnet.duration, claimed: false });
  else if (roll < DROPS.heal.chance + DROPS.magnet.chance + DROPS.boost.chance) game.pickups.push({ type: 'boost', x: enemy.x, y: enemy.y, radius: 10, value: DROPS.boost.duration, claimed: false });
}

function updatePickups(game, dt) {
  const p = game.player; const range = game.magnetTimer > 0 ? 5000 : p.pickup;
  for (const item of game.pickups) {
    if (item.claimed) continue; const d2 = distanceSq(item, p);
    if (d2 < range * range) { const n = normalize(p.x - item.x, p.y - item.y); const speed = d2 < 80 ** 2 ? 520 : 260; item.x += n.x * speed * dt; item.y += n.y * speed * dt; }
    if (circleHit(item, p)) claimPickup(game, item);
  }
  game.pickups = game.pickups.filter(i => !i.claimed);
}

function claimPickup(game, item) {
  if (item.claimed) return false; item.claimed = true; const p = game.player;
  if (item.type === 'xp') gainXp(game, item.value); else if (item.type === 'heal') p.hp = Math.min(p.maxHp, p.hp + item.value * DIFFICULTIES[game.difficultyId].heal); else if (item.type === 'magnet') game.magnetTimer = item.value; else if (item.type === 'boost') game.boostTimer = item.value; else if (item.type === 'chest') { game.score += 500; gainXp(game, p.nextXp * 0.4); }
  game.eventLog.push(`pickup:${item.type}`); return true;
}

export function gainXp(game, amount) {
  const p = game.player; p.xp += amount * (p.passive === 'collector' ? 1.2 : 1);
  while (p.xp >= p.nextXp) { p.xp -= p.nextXp; p.level++; p.nextXp = XP_FOR_LEVEL(p.level); game.pendingLevels++; }
  if (game.pendingLevels && game.status === 'playing') openUpgrade(game);
}

function eligibleSkills(game) {
  const learned = game.player.skills;
  return Object.values(SKILLS).filter(s => (learned[s.id] || 0) < s.max && s.requires.every(r => learned[r]));
}

export function rollUpgrades(game, count = 3) {
  const pool = eligibleSkills(game).slice(); const result = [];
  while (pool.length && result.length < count) { const i = Math.floor(game.rng() * pool.length); result.push(pool.splice(i, 1)[0].id); }
  while (result.length < count) result.push(['healReward', 'scoreReward', 'speedReward'][result.length]);
  return result;
}

function openUpgrade(game) { game.status = 'upgrade'; game.pauseReason = 'upgrade'; game.upgradeChoices = rollUpgrades(game); game.eventLog.push('levelup'); }

export function chooseUpgrade(game, id) {
  if (game.status !== 'upgrade' || !game.upgradeChoices.includes(id)) return false; const p = game.player;
  if (SKILLS[id]) {
    const skill = SKILLS[id]; const level = p.skills[id] || 0; if (level >= skill.max) return false; p.skills[id] = level + 1; applyEffect(p, skill.effects[level]);
  } else if (id === 'healReward') p.hp = Math.min(p.maxHp, p.hp + p.maxHp * 0.35); else if (id === 'scoreReward') game.score += 800; else if (id === 'speedReward') p.speed += 12;
  game.pendingLevels--; game.upgradeChoices = [];
  if (game.pendingLevels > 0) openUpgrade(game); else { game.status = 'playing'; game.pauseReason = null; }
  game.eventLog.push(`upgrade:${id}`); return true;
}

function applyEffect(p, effect) {
  for (const [key, value] of Object.entries(effect)) {
    if (key === 'unlock' || key === 'dash') continue;
    if (key === 'maxHp') { p.maxHp += value; p.hp += value; }
    else if (['pickup', 'speed', 'armor', 'crit', 'critDamage', 'segments'].includes(key)) p[key] = (p[key] || 0) + value;
    else p.stats[key] = (p.stats[key] || 0) + value;
  }
}

export function getBodyNodes(player) {
  const nodes = [{ x: player.x, y: player.y }]; const spacing = 9;
  for (let i = 1; i <= player.segments; i++) nodes.push(player.history[Math.min(i * spacing, player.history.length - 1)] || nodes[nodes.length - 1]);
  return nodes;
}

export function snapshot(game) {
  const p = game.player; const boss = game.enemies.find(e => e.boss && !e.dead);
  return { status: game.status, pauseReason: game.pauseReason, elapsed: game.elapsed, score: game.score, kills: game.kills, hp: p.hp, maxHp: p.maxHp, level: p.level, xp: p.xp, nextXp: p.nextXp, skills: { ...p.skills }, dashCooldown: p.dashCooldown, dashMax: p.dashMax, shieldCharges: p.shieldCharges, upgradeChoices: [...game.upgradeChoices], boss: boss ? { id: boss.id, hp: boss.hp, maxHp: boss.maxHp, phase: boss.phase } : null };
}

export const testApi = { FIXED_STEP, hurtPlayer, claimPickup, killEnemy, applyEffect, XP_FOR_LEVEL };

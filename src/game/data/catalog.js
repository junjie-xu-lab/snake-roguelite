export const WORLD = { width: 1800, height: 1100, finalBossTime: 540, midBossTime: 270 };

export const CHARACTERS = {
  vanguard: { id: 'vanguard', color: '#b7f34a', maxHp: 150, speed: 205, damage: 15, cooldown: 0.72, pickup: 120, armor: 0.22, crit: 0.05, passive: 'bulwark' },
  swift: { id: 'swift', color: '#53d9ff', maxHp: 90, speed: 265, damage: 12, cooldown: 0.62, pickup: 175, armor: 0.04, crit: 0.12, passive: 'collector' },
  arcanist: { id: 'arcanist', color: '#c98cff', maxHp: 110, speed: 225, damage: 18, cooldown: 0.56, pickup: 135, armor: 0.08, crit: 0.08, passive: 'overcharge' }
};

export const DIFFICULTIES = {
  easy: { id: 'easy', hp: 0.82, damage: 0.72, spawn: 0.78, heal: 1.35, score: 0.8 },
  normal: { id: 'normal', hp: 1, damage: 1, spawn: 1, heal: 1, score: 1 },
  hard: { id: 'hard', hp: 1.3, damage: 1.26, spawn: 1.35, heal: 0.65, score: 1.5 }
};

const skill = (id, rarity, max, effects, requires = []) => ({ id, rarity, max, effects, requires });
export const SKILLS = {
  orbitBlades: skill('orbitBlades', 'uncommon', 5, [
    { blades: 1, orbitDamage: 14 }, { blades: 1, orbitDamage: 7 }, { orbitRadius: 24, orbitDamage: 8 }, { blades: 1, orbitDamage: 9 }, { blades: 1, orbitDamage: 18, orbitSpeed: 0.8 }
  ]),
  forwardShot: skill('forwardShot', 'common', 5, [
    { unlock: 1 }, { projectileDamage: 7 }, { projectileCooldown: -0.1 }, { projectileSpeed: 120 }, { projectileCount: 1 }
  ]),
  chainLightning: skill('chainLightning', 'epic', 5, [
    { chainTargets: 2, chainDamage: 18 }, { chainTargets: 1 }, { chainDamage: 10 }, { chainRange: 70 }, { chainTargets: 2, chainDamage: 16 }
  ]),
  frostTrail: skill('frostTrail', 'uncommon', 5, [
    { frostSlow: 0.25, frostDuration: 1.2 }, { frostSlow: 0.1 }, { frostRadius: 16 }, { frostDuration: 0.8 }, { frostSlow: 0.15, frostDamage: 8 }
  ]),
  blastNova: skill('blastNova', 'rare', 5, [
    { novaDamage: 24, novaCooldown: 6 }, { novaDamage: 15 }, { novaRadius: 40 }, { novaCooldown: -1.2 }, { novaDamage: 35, novaRadius: 55 }
  ]),
  poisonBite: skill('poisonBite', 'uncommon', 5, [
    { poisonDamage: 5, poisonDuration: 3 }, { poisonDamage: 3 }, { poisonDuration: 2 }, { poisonDamage: 5 }, { poisonSpread: 1 }
  ]),
  shield: skill('shield', 'rare', 5, [
    { shieldCooldown: 14 }, { shieldCooldown: -2 }, { shieldCharges: 1 }, { shieldCooldown: -2 }, { shieldCharges: 1 }
  ]),
  magnet: skill('magnet', 'common', 5, [{ pickup: 45 }, { pickup: 45 }, { pickup: 55 }, { pickup: 60 }, { pickup: 90 }]),
  dash: skill('dash', 'common', 5, [{ dash: 1 }, { dashCooldown: -0.8 }, { dashDuration: 0.08 }, { dashCooldown: -0.8 }, { dashDamage: 35 }]),
  regeneration: skill('regeneration', 'uncommon', 5, [{ regen: 0.6 }, { regen: 0.6 }, { regen: 0.8 }, { regen: 1 }, { regen: 1.5 }]),
  criticalFocus: skill('criticalFocus', 'common', 5, [{ crit: 0.06 }, { crit: 0.06 }, { critDamage: 0.25 }, { crit: 0.08 }, { crit: 0.1, critDamage: 0.35 }]),
  splitShot: skill('splitShot', 'rare', 5, [{ splits: 1 }, { splitDamage: 0.1 }, { splits: 1 }, { splitAngle: 0.12 }, { splits: 2, splitDamage: 0.2 }], ['forwardShot']),
  piercing: skill('piercing', 'common', 5, [{ pierce: 1 }, { pierce: 1 }, { projectileDamage: 6 }, { pierce: 1 }, { pierce: 2 }], ['forwardShot']),
  haste: skill('haste', 'common', 5, [{ speed: 16, haste: 0.04 }, { speed: 18 }, { haste: 0.06 }, { speed: 22 }, { speed: 28, haste: 0.1 }]),
  growth: skill('growth', 'uncommon', 5, [{ segments: 2, maxHp: 8 }, { segments: 2, damage: 2 }, { segments: 3, maxHp: 10 }, { segments: 3, armor: 0.03 }, { segments: 5, damage: 8 }])
};

export const ENEMIES = {
  chaser: { id: 'chaser', color: '#ff6577', radius: 17, hp: 34, speed: 92, damage: 14, xp: 9, score: 90 },
  dasher: { id: 'dasher', color: '#ff9f52', radius: 18, hp: 45, speed: 70, damage: 20, xp: 13, score: 140, dash: true },
  shooter: { id: 'shooter', color: '#d87cff', radius: 18, hp: 42, speed: 62, damage: 12, xp: 14, score: 150, shoot: true },
  tank: { id: 'tank', color: '#ff5265', radius: 28, hp: 130, speed: 43, damage: 26, xp: 22, score: 230 },
  swarm: { id: 'swarm', color: '#ff7b92', radius: 10, hp: 14, speed: 142, damage: 8, xp: 4, score: 45 },
  splitter: { id: 'splitter', color: '#f5c45d', radius: 21, hp: 58, speed: 76, damage: 15, xp: 16, score: 175, split: true },
  elite: { id: 'elite', color: '#fff0a8', radius: 27, hp: 230, speed: 88, damage: 24, xp: 65, score: 700, elite: true },
  midBoss: { id: 'midBoss', color: '#ff765e', radius: 58, hp: 1600, speed: 62, damage: 28, xp: 200, score: 4000, boss: true },
  finalBoss: { id: 'finalBoss', color: '#ff405d', radius: 76, hp: 4200, speed: 54, damage: 34, xp: 0, score: 12000, boss: true }
};

export const WAVES = [
  { at: 0, pool: ['chaser', 'swarm'], interval: 1.35, batch: 1 },
  { at: 120, pool: ['chaser', 'dasher', 'shooter', 'swarm'], interval: 1.0, batch: 2 },
  { at: 210, pool: ['chaser', 'dasher', 'shooter', 'tank', 'splitter', 'elite'], interval: 0.82, batch: 2 },
  { at: 300, pool: ['dasher', 'shooter', 'tank', 'swarm', 'splitter'], interval: 0.62, batch: 3 },
  { at: 450, pool: ['dasher', 'shooter', 'tank', 'splitter', 'elite'], interval: 0.48, batch: 3 }
];

export const DROPS = {
  heal: { chance: 0.035, amount: 22 }, magnet: { chance: 0.018, duration: 5 }, boost: { chance: 0.025, duration: 7 }, chest: { eliteOnly: true }
};

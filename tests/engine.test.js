import { describe, expect, it } from 'vitest';
import { advance, chooseUpgrade, createGame, damageEnemy, gainXp, getBodyNodes, getWaveAt, rollUpgrades, setDirection, spawnEnemy, testApi, togglePause, triggerDash } from '../src/game/core/engine.js';
import { SKILLS, WORLD } from '../src/game/data/catalog.js';

const run = (game, seconds, frame = 1 / 60) => { for (let t = 0; t < seconds - 1e-8; t += frame) advance(game, Math.min(frame, seconds - t)); };

describe('fixed-step movement and controls', () => {
  it('moves the same distance at different render frame rates', () => {
    const a=createGame({seed:1}), b=createGame({seed:1}); run(a,1,1/30); run(b,1,1/144);
    expect(a.player.x).toBeCloseTo(b.player.x,5); expect(a.player.y).toBeCloseTo(b.player.y,5);
  });
  it('rejects an immediate reverse but accepts a perpendicular turn', () => {
    const g=createGame(); expect(setDirection(g,-1,0)).toBe(false); expect(setDirection(g,0,1)).toBe(true);
  });
  it('records stable body-follow history and spaced body nodes', () => {
    const g=createGame(); run(g,1); const nodes=getBodyNodes(g.player); expect(nodes).toHaveLength(g.player.segments+1); expect(nodes[0].x).toBeGreaterThan(nodes.at(-1).x);
  });
  it('stops every timer and movement while paused', () => {
    const g=createGame(); togglePause(g); const before={x:g.player.x,time:g.elapsed,spawn:g.spawnTimer}; run(g,3); expect({x:g.player.x,time:g.elapsed,spawn:g.spawnTimer}).toEqual(before);
  });
});

describe('damage, collision and active ability', () => {
  it('uses invulnerability frames and shield charges', () => {
    const g=createGame(); expect(testApi.hurtPlayer(g,20)).toBe(true); const hp=g.player.hp; expect(testApi.hurtPlayer(g,20)).toBe(false); expect(g.player.hp).toBe(hp);
    g.player.invulnerable=0; g.player.shieldCharges=1; expect(testApi.hurtPlayer(g,99)).toBe(false); expect(g.player.shieldCharges).toBe(0);
  });
  it('only allows dash when learned, ready and playing', () => {
    const g=createGame(); expect(triggerDash(g)).toBe(false); g.player.skills.dash=1; expect(triggerDash(g)).toBe(true); expect(triggerDash(g)).toBe(false); expect(g.player.invulnerable).toBeGreaterThan(0);
  });
});

describe('experience and upgrades', () => {
  it('crosses thresholds, pauses, and offers three unique valid choices', () => {
    const g=createGame({seed:5}); gainXp(g,g.player.nextXp+5); expect(g.player.level).toBe(2); expect(g.status).toBe('upgrade'); expect(new Set(g.upgradeChoices).size).toBe(3);
  });
  it('never offers a max-level skill or unmet prerequisite', () => {
    const g=createGame({seed:7}); g.player.skills.orbitBlades=SKILLS.orbitBlades.max; const offers=rollUpgrades(g); expect(offers).not.toContain('orbitBlades'); delete g.player.skills.forwardShot; const locked=Array.from({length:8},()=>rollUpgrades(g)).flat(); expect(locked).not.toContain('splitShot'); expect(locked).not.toContain('piercing');
  });
  it('gives every character a functional starting attack and distinct passive', () => {
    const v=createGame({characterId:'vanguard'}), s=createGame({characterId:'swift'}), a=createGame({characterId:'arcanist'}); expect(v.player.skills.forwardShot).toBe(1); expect(s.player.skills.forwardShot).toBe(1); expect(a.player.skills.forwardShot).toBe(1); testApi.hurtPlayer(v,100); expect(v.player.hp).toBeGreaterThan(150-100*(1-v.player.armor)); gainXp(s,10); expect(s.player.xp).toBe(12); const e=spawnEnemy(a,'tank',{x:100,y:100}); const hp=e.hp; damageEnemy(a,e,10,false); expect(hp-e.hp).toBeCloseTo(11.2,5);
  });
  it('each implemented skill has five real effects and applying upgrades changes state', () => {
    expect(Object.keys(SKILLS).length).toBeGreaterThanOrEqual(12); for(const skill of Object.values(SKILLS)){expect(skill.max).toBe(5);expect(skill.effects).toHaveLength(5);expect(skill.effects.every(e=>Object.keys(e).length>0)).toBe(true);}
    const g=createGame({seed:3}); g.status='upgrade';g.pendingLevels=1;g.upgradeChoices=['magnet','haste','growth'];const before=g.player.pickup;chooseUpgrade(g,'magnet');expect(g.player.pickup).toBeGreaterThan(before);
  });
  it('implements piercing, split, slow, poison, shield and area stats', () => {
    const g=createGame(); for(const id of ['forwardShot','piercing','splitShot','frostTrail','poisonBite','shield','blastNova']){g.status='upgrade';g.pendingLevels=1;g.upgradeChoices=[id];chooseUpgrade(g,id);}
    expect(g.player.stats.pierce).toBe(1);expect(g.player.stats.splits).toBe(1);expect(g.player.stats.frostSlow).toBeGreaterThan(0);expect(g.player.stats.poisonDamage).toBeGreaterThan(0);expect(g.player.stats.shieldCooldown).toBeGreaterThan(0);expect(g.player.stats.novaDamage).toBeGreaterThan(0);
  });
});

describe('waves, enemies, bosses, drops and endings', () => {
  it('uses progressively different data-driven wave compositions', () => {
    expect(getWaveAt(0).pool).toEqual(['chaser','swarm']); expect(getWaveAt(220).pool).toContain('elite'); expect(getWaveAt(500).interval).toBeLessThan(getWaveAt(0).interval);
  });
  it('switches boss phase below half health', () => {
    const g=createGame({seed:1}); const boss=spawnEnemy(g,'finalBoss',{x:g.player.x+400,y:g.player.y}); damageEnemy(g,boss,boss.maxHp*.6,false); run(g,.05); expect(boss.phase).toBe(2);
  });
  it('settles a defeated enemy reward once and splitter produces children', () => {
    const g=createGame({seed:2}); const e=spawnEnemy(g,'splitter',{x:100,y:100}); testApi.killEnemy(g,e); const score=g.score,kills=g.kills,pickups=g.pickups.length; testApi.killEnemy(g,e); expect(g.score).toBe(score);expect(g.kills).toBe(kills);expect(g.pickups.length).toBe(pickups);expect(g.enemies.filter(x=>x.id==='swarm')).toHaveLength(2);
  });
  it('marks victory only after final boss dies and defeat at zero health', () => {
    const g=createGame(); const boss=spawnEnemy(g,'finalBoss',{x:100,y:100}); damageEnemy(g,boss,boss.maxHp+1,false);expect(g.status).toBe('victory');const d=createGame();testApi.hurtPlayer(d,9999);run(d,.02);expect(d.status).toBe('defeat');
  });
  it('spawns both bosses on the timeline', () => {
    const g=createGame({startTime:WORLD.midBossTime-.02,seed:2});run(g,.05);expect(g.enemies.some(e=>e.id==='midBoss')).toBe(true);const f=createGame({startTime:WORLD.finalBossTime-.02,seed:2});f.midBossSpawned=true;run(f,.05);expect(f.enemies.some(e=>e.id==='finalBoss')).toBe(true);
  });
});

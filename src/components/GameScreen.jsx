import { useEffect, useMemo, useRef } from 'react';
import { SKILLS } from '../game/data/catalog.js';
import { useGame } from '../hooks/useGame.js';
import { Icon } from './Icon.jsx';
import { Joystick } from './Joystick.jsx';
import { Modal } from './Modal.jsx';

const fmt = seconds => `${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(Math.floor(seconds%60)).padStart(2,'0')}`;

export function GameScreen({ t, characterId, difficultyId, onFinish, onMenu, onEvent, reducedMotion, tutorial, onTutorialDone, language, setLanguage, sound, setSound }) {
  const stableEvent = useMemo(()=>onEvent,[onEvent]);
  const { canvasRef, hud, restart, steer, dash, pause, upgrade, setOverlayPaused } = useGame({ characterId, difficultyId, onEvent: stableEvent, reducedMotion });
  useEffect(()=>setOverlayPaused(tutorial),[tutorial,setOverlayPaused]);
  if (!hud) return null;
  const skillName = id => t.skillsData[id]?.[0] || id;
  return <main className="game-screen">
    <canvas ref={canvasRef} className="game-canvas" aria-label={`${t.hp}: ${Math.ceil(hud.hp)}. ${t.level}: ${hud.level}. ${t.time}: ${fmt(hud.elapsed)}.`}/>
    <header className="hud hud--top">
      <div className="level-dial"><span>{t.level}</span><strong>{hud.level}</strong></div>
      <div className="vitals"><div className="hud-label"><span>{t.hp}</span><b>{Math.ceil(hud.hp)} / {hud.maxHp}</b></div><div className="bar"><i style={{width:`${Math.max(0,hud.hp/hud.maxHp*100)}%`}}/></div><div className="hud-label hud-label--small"><span>{t.xp}</span><b>{Math.floor(hud.xp)} / {hud.nextXp}</b></div><div className="bar bar--xp"><i style={{width:`${hud.xp/hud.nextXp*100}%`}}/></div></div>
      <div className="hud-stat"><span>{t.time}</span><strong>{fmt(hud.elapsed)}</strong></div><div className="hud-stat"><span>{t.kills}</span><strong>{hud.kills}</strong></div><div className="hud-stat"><span>{t.score}</span><strong>{hud.score.toLocaleString()}</strong></div>
      <button className="hud-button" onClick={pause} aria-label={t.pauseLabel}><Icon name="pause"/></button>
    </header>
    <div className="game-tools"><button onClick={()=>setSound(!sound)} aria-label={t.sound}>{sound?'SFX':'MUTE'}</button><button onClick={()=>setLanguage(language==='en'?'zh':'en')} aria-label={t.language}>{language==='en'?'中文':'EN'}</button></div>
    {hud.boss?<div className="boss-hud" role="status"><div><span>{t.danger}</span><strong>{hud.boss.id==='midBoss'?'BROOD CHARGER':'THE NULL SERPENT'}</strong><em>{t.phase} {hud.boss.phase}</em></div><div className="bar bar--boss"><i style={{width:`${Math.max(0,hud.boss.hp/hud.boss.maxHp*100)}%`}}/></div></div>:null}
    <aside className="skill-rail" aria-label={t.skills}>{Object.entries(hud.skills).map(([id,lvl])=><div className="skill-chip" key={id} title={skillName(id)}><span>{skillName(id).slice(0,2).toUpperCase()}</span><b>{lvl}</b></div>)}</aside>
    <div className="mobile-controls"><Joystick onMove={steer} label={t.joystickLabel}/><button className={`dash-button ${hud.dashCooldown<=0&&hud.skills.dash?'is-ready':''}`} onClick={dash} disabled={!hud.skills.dash}><span>{t.dash}</span><strong>{hud.skills.dash?(hud.dashCooldown>0?hud.dashCooldown.toFixed(1):t.ready):'—'}</strong></button></div>
    <div className="dash-hud"><button onClick={dash} disabled={!hud.skills.dash}><span>{t.dash}</span><strong>{hud.skills.dash?(hud.dashCooldown>0?hud.dashCooldown.toFixed(1):t.ready):'LOCKED'}</strong><small>SPACE</small></button></div>
    {tutorial?<Modal title={t.tutorialTitle}><p className="modal-copy">{t.tutorialText}</p><button className="primary-button" onClick={onTutorialDone}>{t.gotIt}</button></Modal>:null}
    {hud.status==='upgrade'&&!tutorial?<Modal title={t.levelUp} wide><p className="modal-kicker">{t.chooseUpgrade}</p><div className="upgrade-grid">{hud.upgradeChoices.map(id=>{const level=hud.skills[id]||0; const rarity=SKILLS[id]?.rarity||'common'; return <button className={`upgrade-card rarity--${rarity}`} key={id} onClick={()=>upgrade(id)}><span className="upgrade-card__icon">{skillName(id).slice(0,2).toUpperCase()}</span><small>{SKILLS[id]?t.rarity[rarity]:t.new}</small><h3>{skillName(id)}</h3><p>{t.skillsData[id]?.[1]}</p><footer>{SKILLS[id]?`LV ${level} → ${level+1}`:t.new}</footer></button>})}</div></Modal>:null}
    {hud.status==='paused'&&hud.pauseReason==='manual'?<Modal title={t.pause}><div className="pause-actions"><button className="primary-button" onClick={pause}>{t.continue}</button><button className="secondary-button" onClick={restart}>{t.restart}</button><button className="text-button" onClick={onMenu}>{t.mainMenu}</button></div></Modal>:null}
    {(hud.status==='victory'||hud.status==='defeat')?<ResultModal t={t} hud={hud} onRestart={restart} onMenu={()=>{onFinish(hud);onMenu();}} onRecord={()=>onFinish(hud)}/>:null}
  </main>;
}

function ResultModal({t,hud,onRestart,onMenu,onRecord}) {
  const recorded = useRef(false);
  useEffect(()=>{if(!recorded.current){recorded.current=true;onRecord();}},[onRecord]);
  const victory=hud.status==='victory'; return <Modal title={victory?t.victory:t.defeat}><p className="result-mark">{victory?'◆':'×'}</p><p className="modal-copy">{victory?t.victoryText:t.defeatText}</p><div className="result-stats"><span><small>{t.score}</small><strong>{hud.score.toLocaleString()}</strong></span><span><small>{t.survival}</small><strong>{fmt(hud.elapsed)}</strong></span><span><small>{t.kills}</small><strong>{hud.kills}</strong></span></div><div className="pause-actions"><button className="primary-button" onClick={onRestart}>{t.restart}</button><button className="text-button" onClick={onMenu}>{t.mainMenu}</button></div></Modal>;
}

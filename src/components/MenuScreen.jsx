import { CHARACTERS, DIFFICULTIES } from '../game/data/catalog.js';
import { Icon } from './Icon.jsx';

export function MenuScreen({ t, characterId, difficultyId, setCharacterId, setDifficultyId, onPlay, onOpen, onInstall, canInstall, language, setLanguage }) {
  return <main className="menu-screen">
    <div className="menu-screen__ambient" aria-hidden="true" />
    <header className="topbar"><div className="wordmark"><span className="wordmark__glyph">S</span><span>{t.title}</span></div><div className="topbar__tools"><button className="text-button" onClick={()=>setLanguage(language==='en'?'zh':'en')} aria-label={t.language}>{language==='en'?'中文':'EN'}</button><button className="icon-button" onClick={()=>onOpen('settings')} aria-label={t.settings}><Icon name="gear"/></button></div></header>
    <section className="hero">
      <div className="hero__copy"><p className="hero__index">01 — SELECT</p><h1>SNAKE<br/><span>ROGUELITE</span></h1><p className="hero__tagline">{t.tagline}</p><p className="hero__lede">A short-session survival game where every level mutates the way you fight.</p></div>
      <div className="hero__specimen" aria-hidden="true"><div className={`specimen specimen--${characterId}`}><i/><i/><i/><i/><i/><i/><b/></div><span className="specimen__orbit specimen__orbit--a"/><span className="specimen__orbit specimen__orbit--b"/></div>
    </section>
    <section className="loadout" aria-labelledby="character-title">
      <div className="section-heading"><div><span>02</span><h2 id="character-title">{t.character}</h2></div><div className="rule"/></div>
      <div className="character-list">{Object.values(CHARACTERS).map((c,index)=><button key={c.id} className={`character-row ${characterId===c.id?'is-selected':''}`} onClick={()=>setCharacterId(c.id)} aria-pressed={characterId===c.id}><span className="character-row__number">0{index+1}</span><span className="character-row__swatch" style={{'--swatch':c.color}}/><span><strong>{t[c.id]}</strong><small>{t[`${c.id}Desc`]}</small></span><span className="character-row__stats"><i style={{width:`${c.maxHp/1.5}%`}}/><i style={{width:`${c.speed/3}%`}}/><i style={{width:`${c.damage*4}%`}}/></span></button>)}</div>
    </section>
    <section className="launch-panel">
      <div className="difficulty" aria-label={t.difficulty}><span>{t.difficulty}</span>{Object.values(DIFFICULTIES).map(d=><button key={d.id} className={difficultyId===d.id?'is-selected':''} onClick={()=>setDifficultyId(d.id)} aria-pressed={difficultyId===d.id}>{t[d.id]}{d.id==='normal'?<small>{t.recommended}</small>:null}</button>)}</div>
      <button className="play-button" onClick={onPlay}><Icon name="play" size={28}/><span>{t.play}</span><em>ENTER THE ARENA</em></button>
      <nav className="utility-nav" aria-label="Game information"><button onClick={()=>onOpen('runs')}><Icon name="trophy"/>{t.bestRuns}</button><button onClick={()=>onOpen('help')}><Icon name="help"/>{t.help}</button><button onClick={()=>onOpen('settings')}><Icon name="gear"/>{t.settings}</button><button onClick={onInstall}><Icon name="download"/>{canInstall?t.install:t.installing}</button></nav>
    </section>
    <footer className="menu-footer"><span>v1.0.0</span><span>NO ACCOUNT · NO TRACKING · OFFLINE READY</span></footer>
  </main>;
}

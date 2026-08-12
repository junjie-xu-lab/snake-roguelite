import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { GameAudio } from './game/audio/audio.js';
import { loadSave, saveGame } from './game/core/storage.js';
import { translations, detectLanguage } from './i18n/translations.js';
import { GameScreen } from './components/GameScreen.jsx';
import { MenuScreen } from './components/MenuScreen.jsx';
import { Modal } from './components/Modal.jsx';

export default function App() {
  const [save,setSave] = useState(()=>loadSave()); const [language,setLanguageState]=useState(()=>loadSave().language||detectLanguage());
  const [screen,setScreen]=useState('menu'); const [panel,setPanel]=useState(null); const [characterId,setCharacterId]=useState('vanguard'); const [difficultyId,setDifficultyId]=useState('normal'); const [tutorial,setTutorial]=useState(false); const [installPrompt,setInstallPrompt]=useState(null);
  const audioRef=useRef(new GameAudio(save.sound)); const t=translations[language];
  const setLanguage=lang=>{setLanguageState(lang);setSave(s=>({...s,language:lang}));};
  useEffect(()=>{document.documentElement.lang=language==='zh'?'zh-CN':'en';document.title=t.title;saveGame(save);audioRef.current.setEnabled(save.sound);},[language,save,t.title]);
  useEffect(()=>{const h=e=>{e.preventDefault();setInstallPrompt(e);};addEventListener('beforeinstallprompt',h);return()=>removeEventListener('beforeinstallprompt',h);},[]);
  const onEvent=useCallback(name=>audioRef.current.event(name),[]);
  const start=()=>{audioRef.current.unlock();setTutorial(!save.tutorialDone);setScreen('game');};
  const finish=useCallback(hud=>setSave(s=>{const key=`${characterId}:${difficultyId}`;const best=Math.max(s.bestScores[key]||0,hud.score);return {...s,bestScores:{...s.bestScores,[key]:best},longestSurvival:Math.max(s.longestSurvival,hud.elapsed),wins:s.wins+(hud.status==='victory'?1:0),bestBuild:Object.entries(hud.skills).sort((a,b)=>b[1]-a[1]).slice(0,6).map(([id,lvl])=>({id,lvl}))};}),[characterId,difficultyId]);
  const install=async()=>{if(installPrompt){await installPrompt.prompt();setInstallPrompt(null);}else setPanel('install');};
  const updateSetting=(key,value)=>setSave(s=>({...s,[key]:value}));
  const reducedMotion=useMemo(()=>!save.shake||matchMedia('(prefers-reduced-motion: reduce)').matches,[save.shake]);
  return <div className="app-shell" onPointerDown={()=>audioRef.current.unlock()}>
    {screen==='menu'?<MenuScreen {...{t,characterId,difficultyId,setCharacterId,setDifficultyId,language,setLanguage}} onPlay={start} onOpen={setPanel} onInstall={install} canInstall={!!installPrompt}/>:<GameScreen {...{t,characterId,difficultyId,onEvent,reducedMotion,tutorial,language,setLanguage}} sound={save.sound} setSound={value=>updateSetting('sound',value)} onTutorialDone={()=>{setTutorial(false);setSave(s=>({...s,tutorialDone:true}));}} onFinish={finish} onMenu={()=>setScreen('menu')}/>} 
    {panel==='settings'?<Modal title={t.settings} onClose={()=>setPanel(null)}><div className="settings-list"><label><span>{t.sound}</span><input type="checkbox" checked={save.sound} onChange={e=>updateSetting('sound',e.target.checked)}/></label><label><span>{t.shake}</span><input type="checkbox" checked={save.shake} onChange={e=>updateSetting('shake',e.target.checked)}/></label><label><span>{t.language}</span><select value={language} onChange={e=>setLanguage(e.target.value)}><option value="en">English</option><option value="zh">简体中文</option></select></label></div></Modal>:null}
    {panel==='help'?<Modal title={t.help} onClose={()=>setPanel(null)}><div className="help-copy"><p>{t.controls}</p><p>{t.objective}</p><p>{t.mobileHelp}</p><p>{t.offline}</p></div></Modal>:null}
    {panel==='runs'?<Modal title={t.bestRuns} onClose={()=>setPanel(null)}><div className="best-summary"><span><small>{t.longest}</small><strong>{Math.floor(save.longestSurvival/60)}m {Math.floor(save.longestSurvival%60)}s</strong></span><span><small>{t.wins}</small><strong>{save.wins}</strong></span></div>{Object.keys(save.bestScores).length?<ol className="run-list">{Object.entries(save.bestScores).sort((a,b)=>b[1]-a[1]).map(([key,score])=><li key={key}><span>{key.replace(':',' · ')}</span><strong>{score.toLocaleString()}</strong></li>)}</ol>:<p className="modal-copy">{t.noRuns}</p>}</Modal>:null}
    {panel==='install'?<Modal title={t.install} onClose={()=>setPanel(null)}><p className="modal-copy">{t.installing}. {t.offline}</p></Modal>:null}
  </div>;
}

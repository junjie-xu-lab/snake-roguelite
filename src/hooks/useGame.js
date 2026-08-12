import { useCallback, useEffect, useRef, useState } from 'react';
import { advance, chooseUpgrade, createGame, setDirection, snapshot, togglePause, triggerDash } from '../game/core/engine.js';
import { renderGame, resizeCanvas } from '../game/render/renderer.js';

export function useGame({ characterId, difficultyId, onEvent, reducedMotion }) {
  const canvasRef = useRef(null); const gameRef = useRef(null); const eventIndex = useRef(0);
  const [hud, setHud] = useState(null);
  const start = useCallback(() => { const qaPreset = import.meta.env.DEV ? new URLSearchParams(location.search).get('qa') : null; gameRef.current = createGame({ characterId, difficultyId, qaPreset }); eventIndex.current = 0; setHud(snapshot(gameRef.current)); }, [characterId, difficultyId]);
  useEffect(() => { start(); }, [start]);

  useEffect(() => {
    let raf; let last = performance.now(); let hudTimer = 0;
    const frame = now => {
      const game = gameRef.current; const canvas = canvasRef.current;
      if (game && canvas) {
        const delta = Math.min(.1, (now - last) / 1000); last = now; advance(game, delta);
        const viewport = resizeCanvas(canvas); renderGame(canvas.getContext('2d'), game, viewport, reducedMotion);
        hudTimer += delta; if (hudTimer > .08 || game.status !== hud?.status) { setHud(snapshot(game)); hudTimer = 0; }
        if (game.eventLog.length > eventIndex.current) { for (const e of game.eventLog.slice(eventIndex.current)) onEvent?.(e, game); eventIndex.current = game.eventLog.length; }
      } else last = now;
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame); return () => cancelAnimationFrame(raf);
  }, [hud?.status, onEvent, reducedMotion]);

  useEffect(() => {
    const down = e => {
      const g = gameRef.current; if (!g) return;
      const key = e.key.toLowerCase(); const dirs = { arrowup: [0,-1], w:[0,-1], arrowdown:[0,1], s:[0,1], arrowleft:[-1,0], a:[-1,0], arrowright:[1,0], d:[1,0] };
      if (dirs[key]) { e.preventDefault(); setDirection(g, ...dirs[key]); }
      else if (e.code === 'Space') { e.preventDefault(); triggerDash(g); }
      else if (key === 'escape' || key === 'p') { e.preventDefault(); togglePause(g); setHud(snapshot(g)); }
    };
    addEventListener('keydown', down); return () => removeEventListener('keydown', down);
  }, []);

  return {
    canvasRef, gameRef, hud, restart: start,
    steer: useCallback((x,y) => gameRef.current && setDirection(gameRef.current, x, y), []),
    dash: useCallback(() => { const g = gameRef.current; if (g) { triggerDash(g); setHud(snapshot(g)); } }, []),
    pause: useCallback(() => { const g = gameRef.current; if (g) { togglePause(g); setHud(snapshot(g)); } }, []),
    upgrade: useCallback(id => { const g = gameRef.current; if (g) { chooseUpgrade(g, id); setHud(snapshot(g)); } }, []),
    setOverlayPaused: useCallback(paused => { const g = gameRef.current; if (!g) return; if (paused && g.status === 'playing') { g.status = 'paused'; g.pauseReason = 'overlay'; } else if (!paused && g.status === 'paused' && g.pauseReason === 'overlay') { g.status = 'playing'; g.pauseReason = null; } setHud(snapshot(g)); }, [])
  };
}

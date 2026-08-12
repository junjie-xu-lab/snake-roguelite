import { useRef, useState } from 'react';
export function Joystick({ onMove, label }) {
  const ref = useRef(null); const [nub, setNub] = useState({x:0,y:0});
  const move = e => { e.preventDefault(); const r = ref.current.getBoundingClientRect(); const x = e.clientX - (r.left+r.width/2), y = e.clientY-(r.top+r.height/2); const d = Math.hypot(x,y) || 1, m = Math.min(38,d); setNub({x:x/d*m,y:y/d*m}); onMove(x/d,y/d); };
  const end = e => { e.preventDefault(); setNub({x:0,y:0}); };
  return <div ref={ref} className="joystick" role="application" aria-label={label} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);move(e);}} onPointerMove={e=>e.currentTarget.hasPointerCapture(e.pointerId)&&move(e)} onPointerUp={end} onPointerCancel={end}><div className="joystick__ring"/><div className="joystick__nub" style={{transform:`translate(${nub.x}px,${nub.y}px)`}}/></div>;
}

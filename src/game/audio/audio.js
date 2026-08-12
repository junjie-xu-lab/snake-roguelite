export class GameAudio {
  constructor(enabled = true) { this.enabled = enabled; this.ctx = null; }
  setEnabled(enabled) { this.enabled = enabled; }
  unlock() { if (!this.enabled) return; this.ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (this.ctx.state === 'suspended') this.ctx.resume(); }
  tone(freq, duration = .07, type = 'sine', volume = .035, slide = 0) {
    if (!this.enabled) return; this.unlock(); const now = this.ctx.currentTime; const osc = this.ctx.createOscillator(); const gain = this.ctx.createGain(); osc.type = type; osc.frequency.setValueAtTime(freq, now); if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), now + duration); gain.gain.setValueAtTime(volume, now); gain.gain.exponentialRampToValueAtTime(.0001, now + duration); osc.connect(gain).connect(this.ctx.destination); osc.start(now); osc.stop(now + duration);
  }
  event(name) {
    if (name === 'shot') this.tone(280, .035, 'square', .018, -50); else if (name === 'hurt') this.tone(95, .16, 'sawtooth', .06, -35); else if (name === 'levelup') { this.tone(440,.1,'sine',.05,220); setTimeout(()=>this.tone(660,.16,'sine',.04,240),90); } else if (name === 'dash') this.tone(180,.12,'triangle',.05,500); else if (name === 'nova') this.tone(120,.3,'sine',.06,360); else if (name === 'victory') { this.tone(392,.25,'triangle',.05,190); setTimeout(()=>this.tone(587,.5,'triangle',.05,240),180); } else if (name === 'defeat') this.tone(170,.5,'sawtooth',.045,-90); else if (name.startsWith('pickup')) this.tone(720,.055,'sine',.025,180); else if (name.startsWith('kill')) this.tone(150,.04,'square',.015,-40);
  }
}

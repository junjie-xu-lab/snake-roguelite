export const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
export const distanceSq = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
export const normalize = (x, y) => { const d = Math.hypot(x, y) || 1; return { x: x / d, y: y / d }; };
export const angleDiff = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
export const seededRandom = (seed = 1) => () => ((seed = Math.imul(48271, seed) | 0) >>> 0) / 4294967296;
export const circleHit = (a, b) => distanceSq(a, b) <= (a.radius + b.radius) ** 2;

export const SCHEMA_VERSION = 1;
export const defaults = () => ({ schemaVersion: SCHEMA_VERSION, language: null, sound: true, shake: true, tutorialDone: false, bestScores: {}, longestSurvival: 0, wins: 0, bestBuild: [] });

export function loadSave(storage = globalThis.localStorage) {
  try {
    const raw = storage?.getItem('snake-roguelite-save');
    if (!raw) return defaults();
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return defaults();
    return { ...defaults(), ...parsed, schemaVersion: SCHEMA_VERSION, bestScores: parsed.bestScores && typeof parsed.bestScores === 'object' ? parsed.bestScores : {} };
  } catch { return defaults(); }
}

export function saveGame(data, storage = globalThis.localStorage) {
  try { storage?.setItem('snake-roguelite-save', JSON.stringify({ ...defaults(), ...data, schemaVersion: SCHEMA_VERSION })); } catch { /* storage is optional */ }
}

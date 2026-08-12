import { describe, expect, it } from 'vitest';
import { defaults, loadSave, saveGame, SCHEMA_VERSION } from '../src/game/core/storage.js';

const memory = value => ({ value, getItem(){return this.value;}, setItem(_k,v){this.value=v;} });
describe('versioned storage',()=>{
  it('falls back safely for corrupt data',()=>expect(loadSave(memory('{bad'))).toEqual(defaults()));
  it('migrates partial old data without losing valid values',()=>{const loaded=loadSave(memory(JSON.stringify({schemaVersion:0,language:'zh',wins:4})));expect(loaded.schemaVersion).toBe(SCHEMA_VERSION);expect(loaded.language).toBe('zh');expect(loaded.wins).toBe(4);expect(loaded.bestScores).toEqual({});});
  it('writes a complete current schema',()=>{const store=memory(null);saveGame({sound:false},store);const data=JSON.parse(store.value);expect(data.schemaVersion).toBe(SCHEMA_VERSION);expect(data.sound).toBe(false);expect(data.wins).toBe(0);});
});

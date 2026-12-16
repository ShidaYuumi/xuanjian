import water from './water/index.js';
import fire from './fire/index.js';

export const groups = [water, fire];
export const defaultDao = groups[0].daos[0];

const daoGroups = new Map();
const spellEffects = new Map();
for (const group of groups) {
  for (const dao of group.daos) {
    if (daoGroups.has(dao.name)) throw new Error(`Duplicate scene dao: ${dao.name}`);
    daoGroups.set(dao.name, group);
  }
  for (const [spell, animate] of Object.entries(group.effects)) {
    if (spellEffects.has(spell)) throw new Error(`Duplicate spell effect: ${spell}`);
    spellEffects.set(spell, { group, animate });
  }
}

export function groupForDao(name) {
  return daoGroups.get(name);
}

export function effectForSpell(name) {
  const effect = spellEffects.get(name);
  if (!effect) throw new Error(`Unknown spell effect: ${name}`);
  return effect;
}

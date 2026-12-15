import { daoDesigns as yinYangDaos, spellDesigns as yinYangSpells } from './catalogs/yinYang.js';
import metal from './catalogs/metal.js';
import wood from './catalogs/wood.js';
import water from './catalogs/water.js';
import fire from './catalogs/fire.js';
import earth from './catalogs/earth.js';
import qi from './catalogs/qi.js';
import thunder from './catalogs/thunder.js';
import ancient from './catalogs/ancient.js';
import independent from './catalogs/independent.js';

// Keep the public lookup independent of the physical catalog file layout.
export const daoDesigns = { ...yinYangDaos };
export const spellDesigns = { ...yinYangSpells };
for (const { name, dao, spells } of [
  ...metal,
  ...wood,
  ...water,
  ...fire,
  ...earth,
  ...qi,
  ...thunder,
  ...ancient,
  ...independent,
]) {
  if (Object.hasOwn(daoDesigns, name)) throw new Error(`Duplicate dao design: ${name}`);
  daoDesigns[name] = dao;
  spellDesigns[name] = spells;
}

export function getModelDesign(dao, spell = null) {
  const daoName = typeof dao === 'string' ? dao : dao?.name;
  if (!Object.hasOwn(daoDesigns, daoName)) return null;
  if (spell === null) return daoDesigns[daoName];
  const spellName = typeof spell === 'string' ? spell : spell?.name;
  return Object.hasOwn(spellDesigns[daoName], spellName) ? spellDesigns[daoName][spellName] : null;
}

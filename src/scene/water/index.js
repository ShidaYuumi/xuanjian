import { allDao } from '../../data.js';
import { withPerformance } from '../core/spells.js';
import { inscriptions, directions } from './copy.js';
import { waterLandscapes, waterMountains } from './landscapes.js';
import { createScenery } from './scenery.js';
import { waterEffects, waterCameraMoves } from './effects.js';

const daos = allDao.filter(dao => dao.group === '五德' && dao.subGroup === '水')
  .map(dao => withPerformance(dao, inscriptions, directions));

export { daos as waterDaos };

const stormBySpell = {
  长云暗: 1, 清夕雨: 0.9, 如重浊: 0.92, 佞无晨: 0.84, 诸合还: 0.78, 参玄臟: 0.52,
  照夭胎: 0.56, 天下覆: 0.74, 雾回阴: 0.56,
  宿穷冬: 0.44, 谿谷会: 0.4, 广浚湖: 0.57, 谶在兹: 0.68, 合黎渊: 0.45, 妖渎河: 0.28,
  丑癸藏: 0.65, 洗劫露: 0.28, 洞泉声: 0.37,
};

function updateEnvironment({ dao, spell, state, narrow, entry, storm, env, uniforms: u, moon }) {
  env.fishing = spell === '溪上翁';
  env.abyss = spell === '入坎窞';
  env.lifted = env.fishing ? state.lift : 0;
  env.moonlight = 1 - storm * 0.96 - (spell === '恨江去' ? state.power * 0.7 : 0);
  if (spell === '照夭胎') {
    moon.y += 11 * entry;
    moon.x += (narrow ? 4 : 8) * entry;
  }
  if (spell === '广浚湖' || spell === '合黎渊') moon.x -= (narrow ? 12 : 10) * entry;
  const tide = spell === '天下覆' ? state.power : dao === '合水' ? 1 - (spell === '广准圣' ? state.power : 0) : 0;
  u.uSea.value = spell === '浩瀚海' ? state.power : tide * 0.68;
  u.uStill.value = env.fishing ? state.power * (1 - state.lift * 0.4)
    : spell === '广准圣' || spell === '合黎渊' || spell === '佞无晨' ? state.power : 0;
  u.uFrost.value = spell === '宿穷冬' ? state.lift : 0;
  u.uTide.value = tide;
  u.uAbyss.value = env.abyss ? state.power : 0;
}

function waterShot(spell, { elapsed, state, effect, camera, pointer, ease }) {
  if (!['溪上翁', '入坎窞', '浩瀚海', '恨江去'].includes(spell)) return false;
  const fishing = spell === '溪上翁';
  const narrow = camera.aspect < 0.85;
  const entry = ease(elapsed / (fishing ? 5.2 : 4));
  const abyss = spell === '入坎窞' ? ease((elapsed - 0.95) / 4.7) : 0;
  const surge = spell === '浩瀚海' ? state.power * Math.sin(elapsed * 2.29 - 1.2) : 0;
  const rise = (effect?.rise ?? 0) * entry;
  camera.position.set(pointer.x * (narrow ? 0.18 : 0.65) + abyss * 1.5,
    3.5 + pointer.y * 0.16 + abyss * 10 + surge * 0.43 + rise,
    (narrow ? 21 : 18) - entry * (fishing ? 4.5 : 1.5) - abyss * 12 - rise * 0.45);
  const tilt = spell === '入坎窞' ? -12.5 * abyss : spell === '恨江去' ? 6.5 : fishing ? 3.3 : effect?.tilt ?? 2.3;
  camera.lookAt(pointer.x * 0.16, -0.15 + entry * tilt, -28);
  return true;
}

export default {
  key: 'water',
  label: '水德',
  daos,
  landscapes: waterLandscapes,
  createScenery,
  effects: waterEffects,
  cameraMoves: waterCameraMoves,
  layoutEffect(effect, group) { group.position.z = -10; },
  entryDuration: spell => spell === '溪上翁' ? 5.2 : 4,
  shot: waterShot,
  bloomStrength: (spell, state) => spell === '溪上翁' ? 0.28 + state.lift * 0.1 : 0.28,
  canvasFilter: (spell, state) => spell === '佞无晨' ? `grayscale(${state.power})` : '',
  storm: (dao, spell, state) => (stormBySpell[spell] ?? 0) * state.power,
  updateEnvironment,
  mountains: waterMountains,
  rimColor: '#d4e9d9',
};

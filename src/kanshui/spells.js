import { allDao } from '../data.js';

export const kanshui = allDao.find(dao => dao.name === '坎水');

const directions = [
  ['溪上翁', '一线离水，钓起心头一念。', '无形钓 · 欲念丝', '月影与金色欲念为艺术演绎，取意于无形垂钓、远勾心念。'],
  ['入坎窞', '两险相叠，幽渊不知几千丈。', '山川起 · 重渊开', '以山陵升起、水面开渊呈现两险相叠。'],
  ['浩瀚海', '以天地气，化浩瀚江海。', '江河气 · 天地潮', '以层叠涌来的巨浪表现法力浩瀚、控水之能。'],
  ['长云暗', '天光尽敛，身入重云。', '阴云合 · 风雪隐', '以压低的云层、横卷的风雪和隐没的孤舟表现藏匿与障目。'],
  ['恨江去', '一江自天来，映尽千山影。', '天际江 · 千山影', '以蜿蜒的天河与流动山影呈现江水转圜、聚散不定。'],
  ['位从险', '从重险中杀出，求道不悔不言。', '双陵起 · 飞瀑索', '以两陵逼近、飞瀑成索和穿行的水光呈现险境。'],
];

export const spells = directions.map(([name, verse, motif, interpretation], index) => ({
  ...kanshui.spells.find(spell => spell.name === name),
  index, verse, motif, interpretation,
}));

export const clamp01 = value => Math.max(0, Math.min(1, value));
export const ease = value => {
  const t = clamp01(value);
  return t * t * (3 - 2 * t);
};

export function spellProgress(seconds) {
  const elapsed = Math.max(0, seconds);
  return {
    power: ease((elapsed - 0.45) / 3.8),
    reveal: ease(elapsed / 1.1),
    lift: ease((elapsed - 2) / 3),
    progress: clamp01(elapsed / 8),
    phase: elapsed < 2 ? '起势' : elapsed < 6 ? '显化' : '余韵',
  };
}

export function random(seed) {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
}

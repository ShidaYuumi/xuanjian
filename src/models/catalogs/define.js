import { allDao } from '../../data.js';

export const materialNames = {
  gold: '鎏金',
  darkGold: '黯金',
  jade: '青玉',
  ivory: '素白',
  ink: '玄黑',
  violet: '紫晶',
  silver: '冷银',
  sun: '日金',
  moon: '月白',
  moonLight: '月辉',
  fire: '赤焰',
  water: '碧水',
  sand: '赭土',
};

// Explicit composition, never inferred from a name/category at render time.
export const s = (type, material = 'gold', x = 0, y = 0, scale = 1, options = {}) => ({
  type,
  material,
  position: [x, y, 0],
  scale,
  ...options,
});

const sources = new Map(allDao.map((dao) => [dao.name, dao]));
const stableName = (name) => Array.from(name, (c) => c.codePointAt(0).toString(16)).join('-');

export function defineDao(name, slug, title, recipe, entries) {
  const source = sources.get(name);
  if (!source) throw new Error(`Unknown source dao: ${name}`);
  const make = (kind, entryName, entryTitle, parts, text, quote, note) => {
    if (quote && !text.includes(quote))
      throw new Error(`Unmatched model evidence: ${name}/${entryName}`);
    const tentative = kind === 'spell' && (!text || (!quote && text.length < 45));
    const id = kind === 'dao' ? `dao-${slug}` : `spell-${slug}-${stableName(entryName)}`;
    return {
      id,
      kind,
      modelKey: id,
      title: entryTitle,
      recipe: parts,
      motifs: entryTitle.split('·').map((value) => value.trim()),
      materials: [...new Set(parts.map((part) => materialNames[part.material]))],
      evidence: text
        ? `${kind === 'dao' ? '项目道统摘要' : '原始 JSON'} · ${name}${kind === 'spell' ? `／${entryName}` : ''}：“${quote || text}”`
        : `原始 JSON · ${name}／${entryName}：仅录名称，暂无具体介绍。`,
      sourceQuote: quote || text,
      status: tentative ? 'tentative' : 'interpreted',
      interpretation:
        note ||
        (tentative
          ? '资料不足，采用名称与所属道统的暂拟意象；器形、数量、材质均为设计推演，待补充记载后修订。'
          : '依据上述记载组合主体与辅助意象；缩比、材质、装饰和定格姿态为艺术推演，不视作原著既定形制。'),
      motion: '主体采用观想定格；水纹、焰带或轨环若存在则轻缓运动，可手动旋转近观。',
    };
  };
  const spells = {};
  for (const [spellName, spellTitle, parts, quote, note] of entries) {
    const spell = source.spells.find((item) => item.name === spellName);
    if (!spell || Object.hasOwn(spells, spellName))
      throw new Error(`Invalid spell recipe: ${name}/${spellName}`);
    spells[spellName] = make('spell', spellName, spellTitle, parts, spell.description, quote, note);
  }
  return { name, dao: make('dao', name, title, recipe, source.description), spells };
}

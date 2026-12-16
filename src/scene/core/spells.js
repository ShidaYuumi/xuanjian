export function withPerformance(dao, inscriptions, directions) {
  const spells = dao.spells.filter(spell => spell.relation?.other !== spell.name).map((spell, index) => {
    const [verse, motif, interpretation] = directions[spell.name];
    return { ...spell, index, verse, motif, interpretation };
  });
  return { ...dao, inscription: inscriptions[dao.name], spells };
}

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

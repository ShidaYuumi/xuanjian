import { nature } from '../components/nature.js';
import { artifacts } from '../components/artifacts.js';
import { beings } from '../components/beings.js';
import { phenomena } from '../components/phenomena.js';

const basic = {
  orb: (w, p, m) => w.orb(0.5, [0, 0, 0], m, p),
  avatar: (w, p, m) => w.avatar(p, m),
  book: (w, p, m) => w.book(p, m),
  gate: (w, p, m) => w.gate(p, 1, m),
  throne: (w, p, m) => w.throne(p, m),
  flame: (w, p, m) => w.flame(p, m),
  halo: (w, p, m) => w.halo(0.7, [0, 0, 0], m, p),
  orbit: (w, p, m) => w.orbit(p, 0.7, m, 0.8),
  pool: (w, p, m) => w.pool(p, m),
  ribbon: (w, p, m) => w.ribbon(p, m),
  sword: (w, p, m) => w.blade(p, [0, 0, 0], m),
};
const repeated = (type, count) => (w, p, m, options) => {
  const n = options.count || count;
  for (let i = 0; i < n; i++) {
    const angle = (i / n) * Math.PI * 2;
    const g = w.group(p, [Math.cos(angle) * 0.6, Math.sin(angle) * 0.45, -0.12]);
    g.scale.setScalar(0.38);
    components[type](w, g, m, {});
  }
};

// Named parts form the only dependency shared across catalog recipes.
export const components = {
  ...basic,
  ...nature,
  ...artifacts,
  ...beings,
  ...phenomena,
  tablets: repeated('tablet', 6),
  avatars: repeated('avatar', 4),
  heads: repeated('mask', 7),
  palaces: repeated('palace', 4),
  tools(w, p, m) {
    for (const [i, type] of ['sword', 'tablet', 'vessel'].entries()) {
      const g = w.group(p, [(i - 1) * 0.5, Math.abs(i - 1) * 0.3, 0]);
      g.scale.setScalar(0.45);
      components[type](w, g, m, {});
    }
  },
};

export function buildRecipe(w, recipe) {
  if (!Array.isArray(recipe) || !recipe.length) throw new Error('Model recipe must contain parts');
  for (const part of recipe) {
    if (!Object.hasOwn(components, part.type)) throw new Error(`Unknown model part: ${part.type}`);
    const group = w.group(w.root, part.position);
    group.name = part.type;
    group.scale.setScalar(part.scale ?? 1);
    if (part.rotation) group.rotation.set(...part.rotation);
    components[part.type](w, group, part.material, part);
  }
}

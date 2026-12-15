import * as THREE from 'three';
import { createWorkshop } from './core/workshop.js';
import { yinYangBuilders } from './builders/yinYang.js';
import { buildRecipe } from './core/recipe.js';
import { compactThumbnail } from './core/compact.js';

const motion = new WeakMap();

// Public API shared by the atlas, independent viewer and GLB export.
export function createModel(design, { detail = 'high' } = {}) {
  if (!design) return null;
  if (!['high', 'low'].includes(detail)) throw new Error(`Unknown model detail: ${detail}`);
  const builder = Object.hasOwn(yinYangBuilders, design.modelKey)
    ? yinYangBuilders[design.modelKey]
    : null;
  if (!builder && !design.recipe) return null;
  const w = createWorkshop(detail);
  try {
    if (builder) builder(w);
    else buildRecipe(w, design.recipe);
    if (detail === 'low') {
      w.root = compactThumbnail(w.root);
      w.actions.length = 0;
    }
    const bounds = new THREE.Box3().setFromObject(w.root);
    const size = bounds.getSize(new THREE.Vector3());
    const longest = Math.max(size.x, size.y, size.z);
    if (!Number.isFinite(longest) || longest <= 0) throw new Error(`Empty model: ${design.id}`);
    w.root.position.sub(bounds.getCenter(new THREE.Vector3()));
    const normalizer = new THREE.Group();
    normalizer.add(w.root);
    normalizer.scale.setScalar(2 / longest);
    const asset = new THREE.Group();
    asset.name = design.id;
    asset.userData = { designId: design.id, modelKey: design.modelKey, detail };
    asset.add(normalizer);
    motion.set(asset, w.actions);
    return asset;
  } catch (error) {
    disposeModel(w.root);
    throw error;
  }
}

export function updateModel(asset, seconds) {
  motion.get(asset)?.forEach((update) => update(seconds));
}

export function disposeModel(root) {
  if (!root) return;
  const geometries = new Set(),
    materials = new Set(),
    textures = new Set();
  root.traverse((object) => {
    if (object.geometry) geometries.add(object.geometry);
    for (const material of object.material
      ? Array.isArray(object.material)
        ? object.material
        : [object.material]
      : []) {
      materials.add(material);
      for (const value of Object.values(material)) if (value?.isTexture) textures.add(value);
    }
    motion.delete(object);
  });
  textures.forEach((texture) => texture.dispose());
  materials.forEach((material) => material.dispose());
  geometries.forEach((geometry) => geometry.dispose());
  root.removeFromParent();
}

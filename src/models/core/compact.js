import { BufferAttribute, Group, Mesh } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Atlas thumbnails are rest-pose assets: one draw per opaque material instead
// of one draw per feather, glyph stroke or roof. Hero/viewer keep articulated nodes.
export function compactThumbnail(root) {
  root.updateMatrixWorld(true);
  const batches = new Map();
  const originals = new Set();
  const originalMaterials = new Set();
  root.traverse((object) => {
    if (!object.isMesh) return;
    originals.add(object.geometry);
    originalMaterials.add(object.material);
    const geometry = object.geometry.clone().applyMatrix4(object.matrixWorld);
    geometry.clearGroups();
    if (!geometry.index) {
      const count = geometry.attributes.position.count;
      geometry.setIndex(
        new BufferAttribute(
          Uint32Array.from({ length: count }, (_, i) => i),
          1
        )
      );
    }
    const key = JSON.stringify({ ...object.material.toJSON(), uuid: undefined });
    if (!batches.has(key)) batches.set(key, { material: object.material, geometries: [] });
    batches.get(key).geometries.push(geometry);
  });
  const compact = new Group();
  const retainedMaterials = new Set();
  for (const { material, geometries } of batches.values()) {
    const merged = mergeGeometries(geometries);
    if (!merged) throw new Error('Thumbnail geometry attributes are incompatible');
    compact.add(new Mesh(merged, material));
    retainedMaterials.add(material);
    geometries.forEach((geometry) => geometry.dispose());
  }
  originals.forEach((geometry) => geometry.dispose());
  originalMaterials.forEach((material) => {
    if (!retainedMaterials.has(material)) material.dispose();
  });
  root.clear();
  return compact;
}

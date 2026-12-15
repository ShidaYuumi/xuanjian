import { MeshStandardMaterial } from 'three';

export const materialPresets = {
  gold: { color: '#c5a260', metalness: 0.72, roughness: 0.32 },
  darkGold: { color: '#685339', metalness: 0.65, roughness: 0.48 },
  jade: { color: '#79bfa7', metalness: 0.12, roughness: 0.3 },
  ivory: { color: '#eee9d6', metalness: 0.1, roughness: 0.4 },
  ink: { color: '#182b34', metalness: 0.48, roughness: 0.33 },
  violet: { color: '#51436d', metalness: 0.25, roughness: 0.38 },
  silver: { color: '#a8c8dc', metalness: 0.62, roughness: 0.27 },
  sun: { color: '#f2c775', emissive: '#d69331', emissiveIntensity: 0.55, roughness: 0.35 },
  moon: { color: '#d4e9ed', emissive: '#739eac', emissiveIntensity: 0.32, roughness: 0.28 },
  moonLight: { color: '#d4e9ed', emissive: '#739eac', emissiveIntensity: 0.32, roughness: 0.28, transparent: true, opacity: 0.2 },
  fire: { color: '#cd583a', emissive: '#b52e19', emissiveIntensity: 0.6, roughness: 0.45 },
  water: { color: '#498b9f', metalness: 0.4, roughness: 0.2 },
  sand: { color: '#9e5542', roughness: 0.95 },
};

// Lazy, instance-local ownership: creating one model never allocates unused materials.
export function createMaterialCache() {
  const cache = new Map();
  return (name) => {
    if (!Object.hasOwn(materialPresets, name)) throw new Error(`Unknown material: ${name}`);
    if (!cache.has(name)) cache.set(name, new MeshStandardMaterial(materialPresets[name]));
    return cache.get(name);
  };
}

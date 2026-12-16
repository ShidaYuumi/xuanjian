import * as THREE from 'three';
import { disposeObjects } from './core/primitives.js';
import { effectForSpell } from './registry.js';

export function createSpellEffect(scene, name, pixelRatio, world) {
  const group = new THREE.Group();
  group.name = name;
  scene.add(group);
  try {
    const { group: owner, animate: build } = effectForSpell(name);
    const animate = build(group, pixelRatio, world);
    const effect = { group, update: animate, ...owner.cameraMoves?.[name], dispose: () => disposeObjects(group) };
    owner.layoutEffect?.(effect, group, animate);
    return effect;
  } catch (error) {
    disposeObjects(group);
    throw error;
  }
}

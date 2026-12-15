import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { Box3, Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { kanshui, spells, spellProgress } from '../src/kanshui/spells.js';
import { mountainGeometry, disposeObjects } from '../src/kanshui/world.js';

test('all six performances link to the existing Kanshui records', () => {
  assert.equal(spells.length, 6);
  assert.equal(new Set(spells.map(spell => spell.index)).size, 6);
  for (const spell of spells) {
    assert.ok(kanshui.spells.some(record => record.name === spell.name && record.description === spell.description));
    assert.ok(spell.verse && spell.interpretation);
  }
  assert.match(spells[0].interpretation, /艺术演绎/);
});

test('the performance moves from entrance to a stable, bounded aftermath', () => {
  assert.deepEqual(spellProgress(-10), { power: 0, reveal: 0, lift: 0, progress: 0, phase: '起势' });
  assert.equal(spellProgress(3).phase, '显化');
  assert.deepEqual(spellProgress(8), { power: 1, reveal: 1, lift: 1, progress: 1, phase: '余韵' });
  for (let time = 0; time < 30; time += 0.1) {
    const current = spellProgress(time), next = spellProgress(time + 0.1);
    for (const key of ['power', 'reveal', 'lift', 'progress']) {
      assert.ok(Number.isFinite(current[key]) && current[key] >= 0 && current[key] <= 1);
      assert.ok(next[key] >= current[key]);
    }
  }
});

test('procedural mountains have finite geometry, matching radial seams, and valid normals', () => {
  for (const seed of [1, 42, 118, 237]) {
    const geometry = mountainGeometry(seed, 7, 20, 6);
    const positions = geometry.getAttribute('position');
    assert.ok(positions.array.every(Number.isFinite));
    assert.ok(geometry.getAttribute('normal').array.every(Number.isFinite));
    for (let row = 0; row <= 40; row++) {
      for (const get of ['getX', 'getY', 'getZ']) assert.equal(positions[get](row * 57), positions[get](row * 57 + 56));
    }
    assert.ok([...geometry.index.array].every(index => index < positions.count));
    geometry.dispose();
  }
});

test('the Sculta boat GLB loads with all parts and the correct upright axis', async () => {
  const file = await readFile(new URL('../public/models/kanshui-boat.glb', import.meta.url));
  const gltf = await new GLTFLoader().parseAsync(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength), '');
  const size = new Box3().setFromObject(gltf.scene).getSize(new Vector3());
  const names = new Set();
  gltf.scene.traverse(object => { if (object.isMesh) names.add(object.name); });
  for (const name of ['hat', 'hand', 'cloak', 'mantle', 'oar', 'lantern_post']) assert.ok(names.has(name), name);
  const lamp = gltf.scene.getObjectByName('lantern_post');
  const hand = gltf.scene.getObjectByName('hand');
  const center = mesh => new Box3().setFromObject(mesh).getCenter(new Vector3());
  assert.ok(center(lamp).x < -1 && center(hand).x > 0.9, 'lamp and line must be at opposite ends of the boat');
  assert.ok(size.x > 3.7 && size.x < 4.1);
  assert.ok(size.y > 1.4 && size.y < 1.7);
  assert.ok(size.z < 1.2);
  disposeObjects(gltf.scene);
});

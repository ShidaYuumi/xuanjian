import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { Box3, Scene, Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { allDao } from '../src/data.js';
import { waterDaos, spellProgress } from '../src/kanshui/spells.js';
import { mountainGeometry, disposeObjects } from '../src/kanshui/world.js';
import { createSpellEffect } from '../src/kanshui/effects.js';
import { cavern, hangingBoughs, moonBridge, ridge, snowPavilion } from '../src/kanshui/landmarks.js';
import { compactThumbnail } from '../src/models/core/compact.js';

test('the five water traditions preserve all 24 archive records in order', () => {
  assert.deepEqual(waterDaos.map(dao => dao.name), ['坎水', '府水', '合水', '牝水', '渌水']);
  assert.deepEqual(waterDaos.map(dao => dao.spells.length), [6, 4, 5, 4, 5]);
  for (const dao of waterDaos) {
    const source = allDao.find(record => record.id === dao.id);
    assert.equal(dao.inscription.length, 2);
    for (const [i, spell] of dao.spells.entries()) {
      const { index, verse, motif, interpretation, ...record } = spell;
      assert.equal(index, i);
      assert.deepEqual(record, source.spells[i]);
      assert.ok(verse && motif && interpretation);
    }
  }
  assert.match(waterDaos[0].spells[0].interpretation, /艺术演绎/);
});

test('new water performances animate at both aspect ratios and release their resources on switch', async () => {
  const file = await readFile(new URL('../public/models/water-spirit.glb', import.meta.url));
  const { scene: figure } = await new GLTFLoader().parseAsync(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength), '');
  const size = new Box3().setFromObject(figure).getSize(new Vector3());
  assert.ok(size.y > 2 && size.y < 2.1 && size.z < 1.2);
  const scene = new Scene();
  const world = { addSpirit: (_, mesh) => mesh.geometry.copy(figure.getObjectByName('skirt').geometry) };
  for (const { name } of waterDaos.slice(1).flatMap(dao => dao.spells)) {
    const effect = createSpellEffect(scene, name, 1, world);
    const resources = new Set();
    for (const time of [0, 1.5, 3, 8, 90]) {
      effect.update(time, spellProgress(time), { aspect: time === 8 ? 0.45 : 1.6 });
      scene.updateMatrixWorld(true);
      effect.group.traverse(node => {
        assert.ok(node.matrixWorld.elements.every(Number.isFinite), name);
        if (!node.geometry) return;
        for (const attribute of Object.values(node.geometry.attributes)) {
          assert.ok(attribute.array.every(Number.isFinite), name);
        }
        if (node.isInstancedMesh) {
          assert.ok(node.instanceMatrix.array.every(Number.isFinite), name);
          resources.add(node);
        }
        resources.add(node.material);
        resources.add(node.geometry);
      });
    }
    assert.ok(resources.size > 0, name);
    for (const resource of resources) resource.addEventListener('dispose', () => assert.ok(resources.delete(resource), name));
    effect.dispose();
    assert.equal(scene.children.length, 0, name);
    assert.equal(resources.size, 0, name);
  }
  disposeObjects(figure);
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

test('the sea junk keeps its sails above the waterline after batching and the scenery has finite bounds', async () => {
  const file = await readFile(new URL('../public/models/sea-junk.glb', import.meta.url));
  const { scene } = await new GLTFLoader().parseAsync(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength), '');
  const ship = compactThumbnail(scene);
  const byMaterial = name => new Box3().setFromObject(ship.children.find(part => part.material.name === name));
  const hull = byMaterial('lacquer'), sails = byMaterial('vermilion');
  assert.ok(hull.min.y < 0 && hull.max.y > 0);
  assert.ok(sails.min.y > 0 && sails.max.y > 6 && sails.min.x < 0 && sails.max.x > 0);
  for (const item of [ship, ridge(0), ridge(1), snowPavilion(), cavern(), moonBridge(), hangingBoughs(true)]) {
    const size = new Box3().setFromObject(item).getSize(new Vector3());
    assert.ok(size.toArray().every(n => Number.isFinite(n) && n > 0));
    disposeObjects(item);
  }
});

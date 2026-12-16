import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { Box3, Scene, Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { allDao } from '../src/data.js';
import { waterDaos } from '../src/scene/water/index.js';
import { fireDaos } from '../src/scene/fire/index.js';
import { groups, groupForDao } from '../src/scene/registry.js';
import { spellProgress } from '../src/scene/core/spells.js';
import { mountainGeometry, disposeObjects } from '../src/scene/core/primitives.js';
import { createSpellEffect } from '../src/scene/effects.js';
import { cavern, hangingBoughs, moonBridge, ridge, snowPavilion } from '../src/scene/core/landmarks.js';
import { compactThumbnail } from '../src/models/core/compact.js';

test('scene registry resolves every registered group and dao', () => {
  assert.deepEqual(groups.map(group => group.key), ['water', 'fire']);
  for (const group of groups) {
    assert.equal(group.label, `${group.daos[0].subGroup}德`);
    assert.ok(group.daos.length > 0);
    for (const dao of group.daos) assert.equal(groupForDao(dao.name), group);
  }
});

test('27 water performances cover all 30 names without duplicating aliases or two aspects', () => {
  assert.deepEqual(waterDaos.map(dao => dao.name), ['坎水', '府水', '合水', '牝水', '渌水']);
  assert.deepEqual(waterDaos.map(dao => dao.spells.length), [6, 4, 6, 5, 6]);
  const pairs = { 入坎窞: '据岭中', 浩瀚海: '泾龙王', 广浚湖: '养命蛟' };
  for (const dao of waterDaos) {
    const source = allDao.find(record => record.id === dao.id);
    assert.equal(dao.inscription.length, 2);
    const names = dao.spells.flatMap(({ name, relation }) => [name, relation?.other].filter(Boolean));
    assert.deepEqual(names, source.spells.map(s => s.name));
    for (const [i, spell] of dao.spells.entries()) {
      const { index, verse, motif, interpretation, ...record } = spell;
      assert.equal(index, i);
      assert.deepEqual(record, source.spells.find(s => s.name === spell.name));
      assert.equal(spell.relation?.other, pairs[spell.name]);
      assert.ok(verse && motif && interpretation);
    }
  }
  const byName = name => waterDaos.flatMap(dao => dao.spells).find(s => s.name === name);
  assert.equal(byName('入坎窞').relation.kind, '异名');
  assert.equal(byName('浩瀚海').relation.kind, '一体两面');
  assert.equal(byName('广浚湖').relation.status, '已被夺');
  assert.equal(byName('天下覆').relation.status, '已失');
  assert.equal(byName('如重浊').relation.status, undefined);
  assert.match(byName('雾回阴').relation.note, /疑为诸合还的下位神通/);
  assert.match(waterDaos[0].spells[0].interpretation, /艺术演绎/);
});

test('佞无晨 suspends the droplets while 雾回阴 keeps carrying spray across the sea', () => {
  for (const name of ['佞无晨', '雾回阴']) {
    const effect = createSpellEffect(new Scene(), name, 1, { addSpirit() {} });
    const positions = t => {
      effect.update(t, spellProgress(t), { aspect: 1.6 });
      return effect.group.children.find(child => child.isPoints).geometry.getAttribute('position').array.slice();
    };
    const still = positions(8);
    assert.notDeepEqual(positions(1.5), still);
    assert.deepEqual(positions(8), still);
    if (name === '佞无晨') assert.deepEqual(positions(9), still);
    else assert.notDeepEqual(positions(9), still);
    effect.dispose();
  }
});

test('all 23 fire performances follow the archive, including the two pairs with shared descriptions', () => {
  assert.deepEqual(fireDaos.map(dao => dao.name), ['离火', '真火', '并火', '牡火', '灴火']);
  assert.deepEqual(fireDaos.map(dao => dao.spells.length), [6, 3, 5, 4, 5]);
  for (const dao of fireDaos) {
    const source = allDao.find(d => d.id === dao.id);
    assert.equal(dao.inscription.length, 2);
    for (const [i, { index, verse, motif, interpretation, ...record }] of dao.spells.entries()) {
      assert.equal(index, i);
      assert.deepEqual(record, source.spells[i]);
      assert.ok(verse && motif && interpretation);
      if (!record.description) assert.match(interpretation, /暂拟/);
    }
  }
});

test('water and fire performances animate at both aspect ratios and release their resources on switch', async () => {
  const file = await readFile(new URL('../public/models/water-spirit.glb', import.meta.url));
  const { scene: figure } = await new GLTFLoader().parseAsync(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength), '');
  const size = new Box3().setFromObject(figure).getSize(new Vector3());
  assert.ok(size.y > 2 && size.y < 2.1 && size.z < 1.2);
  const scene = new Scene();
  const world = {
    addSpirit: (_, mesh) => mesh.geometry.copy(figure.getObjectByName('skirt').geometry),
    addBarge() {},
    bargeWake() {},
  };
  for (const { name } of [...waterDaos.slice(1), ...fireDaos].flatMap(dao => dao.spells)) {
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

test('天下熯 disperses one body before revealing two, including when opened paused', () => {
  const bodies = [];
  const effect = createSpellEffect(new Scene(), '天下熯', 1, { addSpirit: (_, body) => bodies.push(body) });
  function play(time) {
    effect.update(time, spellProgress(time), { aspect: 0.46 });
    return bodies.map(body => body.material.uniforms.amount.value);
  }
  assert.deepEqual(play(8), [0, 1, 1]);
  assert.deepEqual(play(1.7), [1, 0, 0]);
  assert.deepEqual(play(4), [0, 0, 0]);
  assert.deepEqual(play(8), [0, 1, 1]);
  assert.ok(bodies[1].position.x < 0 && bodies[2].position.x > 0);
  effect.dispose();
});

test('照夭胎 dissolves one body and restores it inside the shell at a different location', () => {
  const scene = new Scene();
  const effect = createSpellEffect(scene, '照夭胎', 1, { addSpirit() {} });
  const body = scene.getObjectByName('元胎法身'), shell = scene.getObjectByName('元胎');
  const play = t => effect.update(t, spellProgress(t), { aspect: 1.6 });
  play(2.5);
  const first = body.position.clone();
  assert.ok(shell.material.uniforms.uPower.value > 0.9);
  play(3.96);
  assert.equal(body.material.uniforms.uPower.value, 0);
  assert.equal(shell.material.uniforms.uPower.value, 0);
  play(8);
  assert.ok(body.position.distanceTo(first) > 4);
  assert.equal(body.position.x, shell.position.x);
  assert.equal(body.material.uniforms.uPower.value, 1);
  assert.equal(shell.material.uniforms.uPower.value, 1);
  effect.dispose();
});

test('天下覆 lifts the gilded hull, turns it over and leaves it awash even when the final frame is requested directly', async () => {
  const file = await readFile(new URL('../public/models/royal-barge.glb', import.meta.url));
  const { scene: model } = await new GLTFLoader().parseAsync(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength), '');
  const scene = new Scene(), hull = model.getObjectByName('hull'), roof = model.getObjectByName('roof');
  const effect = createSpellEffect(scene, '天下覆', 1, {
    addBarge: (_, vessel) => vessel.add(model),
    bargeWake: position => assert.ok(position.toArray().every(Number.isFinite)),
  });
  function play(t) {
    effect.update(t, spellProgress(t), { aspect: 0.46 });
    scene.updateMatrixWorld(true);
    const top = new Box3().setFromObject(roof), base = new Box3().setFromObject(hull);
    return { roof: top.getCenter(new Vector3()).y, hull: base.getCenter(new Vector3()).y, low: top.min.y };
  }
  const paused = play(8), first = play(1.5), crest = play(4.1), last = play(8);
  assert.ok(first.roof > first.hull);
  assert.ok(crest.hull > first.hull + 3);
  assert.ok(last.hull > last.roof && last.low < 0 && last.hull > 0);
  assert.deepEqual(last, paused);
  effect.dispose();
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

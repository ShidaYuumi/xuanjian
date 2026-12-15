import test from 'node:test';
import assert from 'node:assert/strict';
import { allDao as daos } from '../src/data.js';
import { components } from '../src/models/core/recipe.js';
import { materialPresets } from '../src/models/core/materials.js';
import { Box3, Vector3 } from 'three';
import { daoDesigns, spellDesigns, getModelDesign } from '../src/models/modelCatalog.js';
import { createModel, updateModel, disposeModel } from '../src/models/createModel.js';

const designs = [
  ...Object.values(daoDesigns),
  ...Object.values(spellDesigns).flatMap(Object.values),
];

test('all 55 daos and 248 spells have independent, traceable designs', () => {
  assert.equal(Object.keys(daoDesigns).length, 55);
  assert.equal(designs.length, 303);
  assert.equal(new Set(designs.map((design) => design.id)).size, designs.length);
  assert.equal(new Set(designs.map((design) => design.modelKey)).size, designs.length);
  for (const dao of daos) {
    const design = getModelDesign(dao.name);
    assert.ok(design, dao.name);
    assert.equal(Object.keys(spellDesigns[dao.name]).length, dao.spells.length);
    for (const spell of dao.spells) {
      const entry = getModelDesign(dao, spell);
      assert.ok(entry, spell.name);
      assert.ok(entry.evidence.includes(spell.name));
      assert.ok(entry.interpretation);
      if (entry.sourceQuote) assert.ok(spell.description.includes(entry.sourceQuote));
      if (!spell.description) assert.equal(entry.status, 'tentative');
    }
  }
  assert.equal(getModelDesign('未收录道统'), null);
  assert.equal(getModelDesign('太阴', '谒天门'), null);
  assert.equal(getModelDesign('太阴', '夜光府'), null);
  assert.equal(getModelDesign('constructor'), null);
});

test('all 606 asset variants have finite geometry and normalized bounds; detail levels preserve identity', () => {
  for (const design of designs) {
    const counts = [];
    for (const detail of ['low', 'high']) {
      const model = createModel(design, { detail });
      assert.ok(model, design.id);
      assert.equal(model.name, design.id);
      const size = new Box3().setFromObject(model).getSize(new Vector3());
      assert.ok(Math.abs(Math.max(size.x, size.y, size.z) - 2) < 1e-6, design.id);
      let vertices = 0;
      model.traverse((object) => {
        if (!object.geometry) return;
        const position = object.geometry.getAttribute('position');
        assert.ok(position.array.every(Number.isFinite), design.id);
        vertices += position.count;
      });
      if (detail === 'low') {
        let draws = 0;
        model.traverse((object) => {
          if (object.isMesh) draws++;
        });
        assert.ok(draws <= 16, `${design.id}: thumbnail draw-call budget exceeded (${draws})`);
      }
      for (const time of [0, 1, 5, 30]) updateModel(model, time);
      model.updateMatrixWorld(true);
      model.traverse((object) =>
        assert.ok(object.matrixWorld.elements.every(Number.isFinite), design.id)
      );
      counts.push(vertices);
      disposeModel(model);
    }
    assert.ok(counts[1] > counts[0], `${design.id}: high detail must exceed low detail`);
  }
});

test('recipes use registered parts, valid transforms and owned materials', () => {
  const recipes = designs.filter(design => design.recipe).map(design => JSON.stringify(design.recipe));
  assert.equal(new Set(recipes).size, recipes.length, 'each new model needs its own composition');
  for (const design of designs)
    for (const part of design.recipe || []) {
      assert.ok(Object.hasOwn(components, part.type), `${design.id}: ${part.type}`);
      assert.ok(Object.hasOwn(materialPresets, part.material), `${design.id}: ${part.material}`);
      assert.ok(part.scale > 0 && Number.isFinite(part.scale));
      assert.equal(part.position.length, 3);
      assert.ok(part.position.every(Number.isFinite));
      if (part.rotation)
        assert.ok(part.rotation.length === 3 && part.rotation.every(Number.isFinite));
    }
  assert.equal(createModel(null), null);
  assert.throws(() => createModel(designs[0], { detail: 'unknown' }), /Unknown model detail/);
  assert.throws(() => createModel({ id: 'bad', recipe: [{ type: 'typo' }] }), /Unknown model part/);
});

test('asset resources are instance-owned and shared resources are disposed exactly once', () => {
  for (const design of designs) {
    const a = createModel(design),
      b = createModel(design);
    const resources = new Set();
    a.traverse((object) => {
      if (object.geometry) resources.add(object.geometry);
      if (object.material) resources.add(object.material);
    });
    const disposals = new Map([...resources].map((resource) => [resource, 0]));
    for (const resource of resources)
      resource.addEventListener('dispose', () =>
        disposals.set(resource, disposals.get(resource) + 1)
      );
    b.traverse((object) => {
      assert.ok(!resources.has(object.geometry));
      assert.ok(!resources.has(object.material));
    });
    disposeModel(a);
    for (const count of disposals.values()) assert.equal(count, 1, design.id);
    updateModel(b, 1);
    disposeModel(b);
  }
});

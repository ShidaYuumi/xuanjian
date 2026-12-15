import * as THREE from 'three';
import { createMaterialCache } from './materials.js';
import { addLegacyParts } from './workshopParts.js';

const TAU = Math.PI * 2;

export function createWorkshop(detail) {
  const high = detail === 'high';
  const root = new THREE.Group();
  const actions = [];
  const geometries = new Map();
  const material = createMaterialCache();
  function group(parent = root, position = [0, 0, 0]) {
    const g = new THREE.Group();
    g.position.set(...position);
    parent.add(g);
    return g;
  }
  function mesh(geometry, mat, parent = root, position = [0, 0, 0]) {
    const object = new THREE.Mesh(geometry, material(mat));
    object.position.set(...position);
    parent.add(object);
    return object;
  }
  function cached(key, create) {
    if (!geometries.has(key)) geometries.set(key, create());
    return geometries.get(key);
  }
  function box(size, pos, mat = 'gold', parent = root) {
    const object = mesh(
      cached('box', () => new THREE.BoxGeometry(1, 1, 1)),
      mat,
      parent,
      pos
    );
    object.scale.set(...size);
    return object;
  }
  function orb(radius, pos, mat = 'moon', parent = root) {
    const object = mesh(
      cached('sphere', () => new THREE.SphereGeometry(1, high ? 40 : 12, high ? 24 : 8)),
      mat,
      parent,
      pos
    );
    object.scale.setScalar(radius);
    return object;
  }
  function cylinder(top, bottom, height, pos, mat = 'gold', parent = root) {
    return mesh(
      cached(
        `c:${top}:${bottom}:${height}`,
        () => new THREE.CylinderGeometry(top, bottom, height, high ? 40 : 12)
      ),
      mat,
      parent,
      pos
    );
  }
  function ring(radius, tube, pos = [0, 0, 0], mat = 'gold', parent = root, arc = TAU) {
    return mesh(
      cached(
        `r:${radius}:${tube}:${arc}`,
        () => new THREE.TorusGeometry(radius, tube, high ? 8 : 4, high ? 96 : 24, arc)
      ),
      mat,
      parent,
      pos
    );
  }
  function path(points, radius, mat = 'gold', parent = root, closed = false) {
    const curve = new THREE.CatmullRomCurve3(
      points.map((point) => new THREE.Vector3(...point)),
      closed
    );
    return mesh(
      new THREE.TubeGeometry(curve, high ? 64 : 16, radius, high ? 8 : 4, closed),
      mat,
      parent
    );
  }
  function rod(a, b, width, mat = 'gold', parent = root) {
    const start = new THREE.Vector3(...a),
      end = new THREE.Vector3(...b);
    const object = cylinder(
      width,
      width,
      start.distanceTo(end),
      start.clone().lerp(end, 0.5).toArray(),
      mat,
      parent
    );
    object.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), end.sub(start).normalize());
    return object;
  }
  function lathe(profile, pos, mat, parent = root) {
    return mesh(
      new THREE.LatheGeometry(
        profile.map((point) => new THREE.Vector2(...point)),
        high ? 48 : 16
      ),
      mat,
      parent,
      pos
    );
  }
  function halo(radius, pos, mat = 'gold', parent = root) {
    const g = group(parent, pos);
    ring(radius, 0.012, [0, 0, 0], mat, g);
    if (high) ring(radius - 0.045, 0.005, [0, 0, 0], mat, g);
    const count = high ? 32 : 8;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * TAU;
      const tick = box(
        [0.011, i % 4 ? 0.035 : 0.075, 0.015],
        [Math.sin(a) * radius, Math.cos(a) * radius, 0],
        mat,
        g
      );
      tick.rotation.z = -a;
    }
    return g;
  }
  function runes(width, height, pos, parent = root, mat = 'gold') {
    if (!high) return;
    // Abstract engraving, not fabricated quotations.
    for (let col = 0; col < 4; col++)
      for (let row = 0; row < 6; row++) {
        const x = pos[0] + (col / 3 - 0.5) * width,
          y = pos[1] + (row / 5 - 0.5) * height;
        box([0.035, 0.006, 0.006], [x, y, pos[2]], mat, parent);
        box([0.006, 0.03, 0.006], [x + (row % 2 ? 0.008 : -0.008), y, pos[2]], mat, parent);
      }
  }
  const workshop = {
    root,
    actions,
    high,
    group,
    mesh,
    box,
    orb,
    cylinder,
    ring,
    path,
    rod,
    lathe,
    halo,
    runes,
  };
  return Object.assign(workshop, addLegacyParts(workshop));
}

import { BufferGeometry, Float32BufferAttribute, Shape, ExtrudeGeometry } from 'three';

const TAU = Math.PI * 2;

export const nature = {
  mountain(w, p, m) {
    // Layered irregular rock facets; the same deterministic ridge in both detail levels.
    const vertices = [];
    const sides = 7;
    const point = (level, i) => {
      const angle = (i / sides) * TAU;
      const radius = [0.48, 0.39, 0.24, 0.045][level] * (1 + Math.sin(i * 3.1) * 0.16);
      return [
        Math.cos(angle) * radius + level * 0.045,
        [-0.65, -0.28, 0.17, 0.62][level],
        Math.sin(angle) * radius * 0.72,
      ];
    };
    for (let level = 0; level < 3; level++)
      for (let i = 0; i < sides; i++) {
        const a = point(level, i),
          b = point(level, (i + 1) % sides),
          c = point(level + 1, i),
          d = point(level + 1, (i + 1) % sides);
        vertices.push(...a, ...c, ...b, ...b, ...c, ...d);
      }
    for (let i = 0; i < sides; i++)
      vertices.push(0, -0.65, 0, ...point(0, i), ...point(0, (i + 1) % sides));
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new Float32BufferAttribute(vertices, 3));
    geometry.setAttribute(
      'uv',
      new Float32BufferAttribute(new Float32Array((vertices.length / 3) * 2), 2)
    );
    geometry.computeVertexNormals();
    w.mesh(geometry, m, p);
    for (let i = 0; i < (w.high ? 7 : 3); i++) {
      const a = i * 2.4;
      w.path(
        [
          [Math.cos(a) * 0.4, -0.55, Math.sin(a) * 0.28],
          [Math.cos(a) * 0.22, 0.05, Math.sin(a) * 0.16],
          [0, 0.58, 0],
        ],
        0.012,
        'darkGold',
        p
      );
    }
  },
  mountains(w, p, m) {
    for (let i = 0; i < 5; i++) {
      const g = w.group(p, [(i - 2) * 0.3, Math.sin(i * 2) * 0.15, Math.cos(i) * 0.15]);
      g.scale.setScalar(i === 2 ? 1 : 0.65);
      nature.mountain(w, g, m);
    }
  },
  gorge(w, p, m) {
    for (const side of [-1, 1]) {
      const g = w.group(p, [side * 0.52, 0, 0]);
      g.scale.set(0.7, 1, 0.85);
      nature.mountain(w, g, m);
    }
  },
  terraces(w, p, m) {
    for (let i = 0; i < 5; i++)
      w.box([1.5 - i * 0.17, 0.13, 0.9 - i * 0.1], [(i % 2) * 0.12, i * 0.13 - 0.4, 0], m, p);
  },
  tree(w, p, m) {
    w.path(
      [
        [0, -0.65, 0],
        [-0.07, -0.1, 0.03],
        [0.05, 0.6, 0],
      ],
      0.045,
      'darkGold',
      p
    );
    for (let i = 0; i < 5; i++) {
      const side = i % 2 ? 1 : -1,
        y = i * 0.19 - 0.35;
      w.rod([0, y, 0], [side * 0.35, y + 0.2, 0], 0.015, 'darkGold', p);
      const canopy = w.group(p, [side * 0.28, y + 0.22, 0]);
      canopy.scale.setScalar(0.4);
      canopy.rotation.z = side * -0.85;
      nature.leaf(w, canopy, m);
      if (w.high)
        w.path(
          [
            [side * 0.13, y + 0.17, 0.08],
            [side * 0.29, y + 0.24, 0.1],
            [side * 0.44, y + 0.24, 0.06],
          ],
          0.006,
          'gold',
          p
        );
    }
  },
  forest(w, p, m) {
    for (let i = 0; i < 5; i++) {
      const g = w.group(p, [(i - 2) * 0.3, Math.cos(i) * 0.15, (i % 2) * -0.25]);
      g.scale.setScalar(i === 2 ? 0.85 : 0.65);
      nature.tree(w, g, m);
    }
  },
  leaf(w, p, m) {
    const shape = new Shape();
    shape.moveTo(0, -0.6);
    shape.bezierCurveTo(-0.48, -0.15, -0.32, 0.25, 0, 0.62);
    shape.bezierCurveTo(0.32, 0.25, 0.48, -0.15, 0, -0.6);
    const geometry = new ExtrudeGeometry(shape, {
      depth: 0.025,
      bevelEnabled: true,
      bevelSize: 0.018,
      bevelThickness: 0.01,
      bevelSegments: 1,
      steps: 1,
      curveSegments: w.high ? 12 : 4,
    });
    w.mesh(geometry, m, p);
    w.rod([0, -0.65, 0.09], [0, 0.57, 0.09], 0.012, 'gold', p);
    for (let i = 0; i < (w.high ? 5 : 2); i++)
      for (const side of [-1, 1])
        w.rod([0, i * 0.18 - 0.4, 0.09], [side * 0.23, i * 0.18 - 0.25, 0.09], 0.006, 'silver', p);
  },
  sprout(w, p, m) {
    w.path(
      [
        [0, -0.6, 0],
        [0, 0, 0],
        [0.05, 0.55, 0],
      ],
      0.025,
      'gold',
      p
    );
    for (const side of [-1, 1]) {
      const g = w.group(p, [side * 0.22, 0.05, 0]);
      g.scale.setScalar(0.5);
      g.rotation.z = side * -0.7;
      nature.leaf(w, g, m);
    }
    w.orb(0.08, [0.05, 0.56, 0], m, p);
  },
  reeds(w, p, m) {
    for (let i = 0; i < 7; i++) {
      const x = (i - 3) * 0.17,
        y = 0.2 + Math.sin(i * 3) * 0.15;
      w.path(
        [
          [x, -0.6, 0],
          [x + 0.1, 0, 0.05],
          [x * 0.9, y, 0],
        ],
        0.012,
        m,
        p
      );
      const seed = w.orb(0.07, [x * 0.9, y, 0], m, p);
      seed.scale.y *= 2;
    }
  },
  roots(w, p, m) {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      w.path(
        [
          [0, 0.3, 0],
          [Math.cos(a) * 0.3, -0.05, Math.sin(a) * 0.15],
          [Math.cos(a) * 0.65, -0.35, Math.sin(a) * 0.3],
        ],
        0.018,
        m,
        p
      );
    }
  },
  thorns(w, p, m) {
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU;
      w.rod(
        [Math.cos(a) * 0.65, Math.sin(a) * 0.65, 0],
        [Math.cos(a) * 0.85, Math.sin(a) * 0.85, 0.1],
        0.012,
        m,
        p
      );
    }
  },
  cloud(w, p, m) {
    for (let i = 0; i < 5; i++) {
      const puff = w.orb(0.23, [(i - 2) * 0.24, Math.sin(i * 1.7) * 0.08, 0], m, p);
      puff.scale.y *= 0.6;
    }
    if (w.high)
      w.path(
        [
          [-0.6, -0.13, 0.1],
          [-0.25, -0.19, 0.2],
          [0.2, -0.12, 0.2],
          [0.58, -0.15, 0.1],
        ],
        0.013,
        'silver',
        p
      );
  },
  rain(w, p, m) {
    const count = w.high ? 18 : 7;
    for (let i = 0; i < count; i++) {
      const x = Math.sin(i * 2.4) * 0.6,
        y = (i % 5) * 0.25 - 0.55;
      w.rod([x, y, Math.cos(i) * 0.15], [x - 0.035, y + 0.13, Math.cos(i) * 0.15], 0.009, m, p);
    }
  },
  dew(w, p, m) {
    w.lathe(
      [
        [0, -0.48],
        [0.24, -0.33],
        [0.27, -0.1],
        [0.18, 0.17],
        [0.04, 0.44],
        [0, 0.58],
      ],
      [0, 0, 0],
      m,
      p
    );
    if (w.high)
      w.path(
        [
          [-0.14, -0.23, 0.2],
          [-0.16, 0, 0.15],
          [-0.04, 0.32, 0.08],
        ],
        0.01,
        'ivory',
        p
      );
  },
  waterCocoon(w, p, m) {
    const layers = w.high ? 36 : 14;
    const section = t => [(0.49 - 0.082 * Math.cos(t)) * Math.sin(t), 0.66 * Math.cos(t)];
    w.lathe(Array.from({ length: layers + 1 }, (_, i) => section(Math.PI * (1 - i / layers))), [0, 0, 0], m, p);
    const threadCount = w.high ? 8 : 4;
    for (let i = 0; i < threadCount; i++) {
      const points = Array.from({ length: 21 }, (_, j) => {
        const t = j * Math.PI / 20, [r, y] = section(t), angle = TAU * i / threadCount + 1.47 * t;
        return [Math.cos(angle) * r, y, Math.sin(angle) * r];
      });
      w.path(points, 0.006, i % 4 ? 'silver' : 'gold', p);
    }
  },
  breakingWave(w, p, m) {
    const count = w.high ? 11 : 5;
    for (let i = 0; i < count; i++) {
      const f = i / (count - 1), z = f * 0.7 - 0.35, x = f * 0.39;
      const crest = 0.49 + 0.18 * Math.sin(4 * f);
      w.path([
        [-0.86, -0.52, z], [0.24, -0.46, z], [0.66 + x, -0.15, z],
        [0.54 + x, 0.35, z], [0.03 + x, crest, z], [-0.42 + x, crest - 0.12, z], [-0.57 + x, crest - 0.35, z],
      ], w.high ? 0.053 : 0.1, i % 4 ? m : 'jade', p);
      w.orb(0.055, [-0.57 + x, crest - 0.35, z], 'moon', p);
      if (w.high) w.orb(0.019, [-0.65 + x, crest - 0.32 + 0.18 * Math.sin(i), z], 'silver', p);
    }
  },
  wave(w, p, m) {
    for (let i = 0; i < 4; i++)
      w.path(
        [
          [-0.75, -0.4 + i * 0.16, -i * 0.08],
          [-0.35, -0.2 + i * 0.16, 0.1],
          [0.1, -0.4 + i * 0.16, 0.18],
          [0.6, -0.08 + i * 0.16, 0.1],
          [0.55, 0.18 + i * 0.16, 0],
        ],
        0.035,
        m,
        p
      );
  },
  river(w, p, m) {
    for (let i = 0; i < 3; i++)
      w.path(
        [
          [-0.6, -0.6, i * 0.05],
          [0.25, -0.32, 0.1 + i * 0.05],
          [-0.25, 0.15, 0.05 + i * 0.05],
          [0.6, 0.6, i * 0.05],
        ],
        0.04,
        m,
        p
      );
  },
  waterfall(w, p, m) {
    for (let i = 0; i < 5; i++) {
      const x = (i - 2) * 0.15;
      w.path(
        [
          [x, 0.65, 0],
          [x + 0.05, 0.1, 0.05],
          [x, -0.55, 0.2],
          [x + 0.12, -0.6, 0.35],
        ],
        0.018,
        m,
        p
      );
    }
  },
  crystal(w, p, m) {
    const top = w.cylinder(0, 0.23, 0.6, [0, 0.2, 0], m, p);
    top.scale.z = 0.65;
    const bottom = w.cylinder(0.23, 0, 0.4, [0, -0.3, 0], m, p);
    bottom.scale.z = 0.65;
    if (w.high)
      w.path(
        [
          [0, 0.5, 0],
          [0.23, -0.1, 0],
          [0, -0.5, 0],
          [-0.23, -0.1, 0],
          [0, 0.5, 0],
        ],
        0.009,
        'silver',
        p
      );
  },
  crystals(w, p, m) {
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU,
        g = w.group(p, [Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0]);
      g.scale.setScalar(0.45);
      g.rotation.z = -a;
      nature.crystal(w, g, m);
    }
  },
};

import * as THREE from 'three';

// Higher-level reusable forms retained for the original Yin-Yang assets.
export function addLegacyParts(w) {
  const {
    root,
    high,
    actions,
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
  } = w;
  function roof(width, y, depth, parent = root, mat = 'ink') {
    const shape = new THREE.Shape();
    shape.moveTo(-width / 2, 0.08);
    shape.quadraticCurveTo(-width * 0.3, 0.03, 0, 0.3);
    shape.quadraticCurveTo(width * 0.3, 0.03, width / 2, 0.08);
    shape.lineTo(width / 2, 0);
    shape.quadraticCurveTo(0, 0.09, -width / 2, 0);
    shape.closePath();
    mesh(
      new THREE.ExtrudeGeometry(shape, {
        depth,
        bevelEnabled: true,
        bevelSize: 0.01,
        bevelThickness: 0.01,
        bevelSegments: 1,
        steps: 1,
        curveSegments: high ? 12 : 4,
      }),
      mat,
      parent,
      [0, y, -depth / 2]
    );
    path(
      [
        [-width / 2, y + 0.08, depth / 2],
        [-width * 0.25, y + 0.12, depth / 2],
        [0, y + 0.3, depth / 2],
        [width * 0.25, y + 0.12, depth / 2],
        [width / 2, y + 0.08, depth / 2],
      ],
      0.012,
      'gold',
      parent
    );
  }
  function gate(parent = root, size = 1, mat = 'ivory', roofMat = 'ink') {
    const g = group(parent);
    g.scale.setScalar(size);
    box([1.3, 0.12, 0.66], [0, -0.65, 0], mat, g);
    for (const side of [-1, 1]) {
      box([0.13, 1.1, 0.2], [side * 0.46, -0.05, 0], mat, g);
      for (const y of [-0.55, 0.38]) box([0.19, 0.06, 0.27], [side * 0.46, y, 0], 'gold', g);
      runes(0.05, 0.65, [side * 0.46, -0.02, 0.106], g);
    }
    box([1.14, 0.1, 0.26], [0, 0.48, 0], 'gold', g);
    roof(1.5, 0.53, 0.62, g, roofMat);
    roof(1.12, 0.78, 0.45, g, roofMat);
    box([0.63, 0.89, 0.025], [0, -0.1, -0.12], 'moonLight', g);
    return g;
  }
  function book(parent = root, coverMat = 'ink') {
    const g = group(parent);
    for (const side of [-1, 1]) {
      const leaf = group(g, [side * 0.29, 0, 0]);
      leaf.rotation.y = side * 0.17;
      box([0.58, 0.9, 0.075], [0, 0, 0], coverMat, leaf);
      box([0.53, 0.84, 0.07], [0, 0.015, 0.06], 'ivory', leaf);
      for (let i = 0; i < (high ? 7 : 2); i++)
        box([0.51, 0.006, 0.006], [0, -0.39, 0.035 + i * 0.01], 'gold', leaf);
      runes(0.37, 0.61, [0, 0.02, 0.099], leaf, 'darkGold');
      for (const y of [-0.43, 0.43]) box([0.57, 0.026, 0.013], [0, y, 0.11], 'gold', leaf);
    }
    cylinder(0.04, 0.04, 0.96, [0, 0, 0], 'gold', g);
    return g;
  }
  function avatar(parent = root, mat = 'jade') {
    const g = group(parent);
    orb(0.115, [0, 0.5, 0], mat, g);
    lathe(
      [
        [0.24, -0.55],
        [0.22, -0.4],
        [0.12, 0.05],
        [0.2, 0.27],
        [0.07, 0.36],
      ],
      [0, 0, 0],
      mat,
      g
    );
    for (const side of [-1, 1]) {
      const arm = cylinder(0.075, 0.13, 0.45, [side * 0.23, 0.05, 0], mat, g);
      arm.rotation.z = side * 0.4;
      path(
        [
          [side * 0.05, 0.3, 0.06],
          [side * 0.09, 0, 0.13],
          [side * 0.17, -0.5, 0.17],
        ],
        0.012,
        'gold',
        g
      );
    }
    ring(0.14, 0.018, [0, 0.53, -0.055], 'gold', g);
    return g;
  }
  function flame(parent = root, mat = 'fire', phase = 0) {
    const g = group(parent);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + phase;
      path(
        Array.from({ length: 9 }, (_, j) => {
          const t = j / 8,
            r = Math.sin(t * Math.PI) * 0.27;
          return [Math.cos(a + t * 2) * r, t * 1.15 - 0.55, Math.sin(a + t * 2) * r];
        }),
        i % 2 ? 0.022 : 0.04,
        mat,
        g
      );
    }
    actions.push((t) => {
      g.rotation.y = Math.sin(t * 0.4 + phase) * 0.18;
    });
    return g;
  }
  function orbit(parent, radius, mat, tilt = 0) {
    const g = group(parent);
    g.rotation.x = tilt;
    ring(radius, 0.009, [0, 0, 0], mat, g);
    orb(0.045, [radius, 0, 0], mat, g);
    actions.push((t) => {
      g.rotation.z = t * 0.12;
    });
    return g;
  }
  function ribbon(parent, mat, phase = 0, radius = 0.6) {
    return path(
      Array.from({ length: 25 }, (_, i) => {
        const t = i / 24,
          a = t * Math.PI * 2 * 1.25 + phase;
        return [
          Math.cos(a) * radius * (0.65 + t * 0.35),
          (t - 0.5) * 1.5,
          Math.sin(a) * radius * 0.65,
        ];
      }),
      0.025,
      mat,
      parent
    );
  }
  function blade(parent, pos = [0, 0, 0], mat = 'silver', size = 1) {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0.7);
    shape.lineTo(0.085, 0.12);
    shape.lineTo(0.05, -0.13);
    shape.lineTo(-0.05, -0.13);
    shape.lineTo(-0.085, 0.12);
    shape.closePath();
    const g = group(parent, pos);
    g.scale.setScalar(size);
    mesh(
      new THREE.ExtrudeGeometry(shape, {
        depth: 0.035,
        bevelEnabled: true,
        bevelThickness: 0.012,
        bevelSize: 0.012,
        bevelSegments: 1,
        steps: 1,
      }),
      mat,
      g
    );
    box([0.24, 0.045, 0.09], [0, -0.13, 0], 'gold', g);
    cylinder(0.025, 0.025, 0.23, [0, -0.27, 0], 'ink', g);
    return g;
  }
  function throne(parent = root, baseMat = 'ink') {
    const g = group(parent);
    for (let i = 0; i < 4; i++)
      box(
        [1.2 - i * 0.16, 0.08, 0.85 - i * 0.09],
        [0, -0.6 + i * 0.08, 0.12],
        i % 2 ? 'gold' : baseMat,
        g
      );
    box([0.65, 0.1, 0.48], [0, -0.12, 0], 'gold', g);
    box([0.64, 0.93, 0.09], [0, 0.28, -0.25], baseMat, g);
    for (const side of [-1, 1]) {
      rod([side * 0.3, -0.35, -0.23], [side * 0.3, 0.8, -0.23], 0.025, 'gold', g);
      box([0.08, 0.4, 0.09], [side * 0.3, -0.1, 0.2], 'gold', g);
      box([0.1, 0.07, 0.52], [side * 0.3, 0.1, 0], 'gold', g);
      orb(0.055, [side * 0.3, 0.82, -0.23], 'sun', g);
    }
    halo(0.22, [0, 0.4, -0.19], 'gold', g);
    runes(0.36, 0.3, [0, 0.02, -0.198], g);
    return g;
  }
  function pool(parent, mat = 'water') {
    const disk = cylinder(0.72, 0.78, 0.08, [0, -0.58, 0], 'ink', parent);
    cylinder(0.7, 0.7, 0.014, [0, -0.53, 0], mat, parent);
    for (let i = 0; i < 3; i++) {
      const r = ring(0.26 + i * 0.18, 0.008, [0, -0.513, 0], 'silver', parent);
      r.rotation.x = Math.PI / 2;
      actions.push((t) => {
        r.scale.setScalar(1 + Math.sin(t * 0.6 + i) * 0.035);
      });
    }
    return disk;
  }
  return { roof, gate, book, avatar, flame, orbit, ribbon, blade, throne, pool };
}

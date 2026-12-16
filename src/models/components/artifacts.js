export const artifacts = {
  tablet(w, p, m) {
    w.box([0.54, 0.9, 0.07], [0, 0, 0], m, p);
    for (const side of [-1, 1]) w.box([0.035, 0.94, 0.09], [side * 0.28, 0, 0], 'gold', p);
    w.runes(0.34, 0.64, [0, 0, 0.041], p, m === 'gold' ? 'ink' : 'gold');
  },
  scroll(w, p, m) {
    w.box([0.8, 0.86, 0.025], [0, 0, 0], m, p);
    for (const side of [-1, 1]) w.cylinder(0.06, 0.06, 1, [side * 0.45, 0, 0], 'darkGold', p);
    w.runes(0.56, 0.64, [0, 0, 0.02], p, m === 'gold' ? 'ink' : 'gold');
  },
  casket(w, p, m) {
    w.box([1, 0.55, 0.55], [0, -0.12, 0], m, p);
    w.box([1.06, 0.08, 0.61], [0, 0.21, 0], 'darkGold', p);
    w.box([0.14, 0.2, 0.04], [0, 0.03, 0.3], 'gold', p);
    for (const side of [-1, 1]) w.box([0.025, 0.58, 0.58], [side * 0.36, -0.1, 0], 'gold', p);
    w.runes(0.22, 0.22, [-0.18, -0.12, 0.281], p);
  },
  vessel(w, p, m) {
    w.lathe(
      [
        [0.2, -0.6],
        [0.18, -0.48],
        [0.4, -0.3],
        [0.42, 0.05],
        [0.29, 0.3],
        [0.35, 0.36],
      ],
      [0, 0, 0],
      m,
      p
    );
    for (const side of [-1, 1]) w.ring(0.14, 0.025, [side * 0.4, 0.05, 0], 'gold', p);
    for (let i = 0; i < 3; i++)
      w.cylinder(
        0.03,
        0.04,
        0.24,
        [Math.cos(i * 2.094) * 0.24, -0.57, Math.sin(i * 2.094) * 0.24],
        'gold',
        p
      );
  },
  well(w, p, m) {
    const rim = w.ring(0.45, 0.09, [0, -0.25, 0], m, p);
    rim.rotation.x = Math.PI / 2;
    w.cylinder(0.36, 0.32, 0.16, [0, -0.36, 0], 'ink', p);
    w.path(
      [
        [0, -0.3, 0],
        [0.15, 0, 0],
        [0, 0.25, 0],
        [0.07, 0.42, 0],
      ],
      0.03,
      'silver',
      p
    );
  },
  altar(w, p, m) {
    for (let i = 0; i < 3; i++)
      w.box([1.2 - i * 0.22, 0.13, 0.8 - i * 0.12], [0, i * 0.13 - 0.4, 0], m, p);
    for (const side of [-1, 1]) w.cylinder(0.035, 0.07, 0.35, [side * 0.38, 0.02, 0], 'gold', p);
  },
  palace(w, p, m) {
    const roofMat = m === 'ivory' ? 'fire' : 'ink';
    w.gate(p, 0.85, m, roofMat);
    for (const side of [-1, 1]) {
      const sideHall = w.group(p, [side * 0.57, -0.3, -0.2]);
      w.gate(sideHall, 0.38, m, roofMat);
    }
  },
  ruins(w, p, m) {
    for (let i = 0; i < 4; i++) {
      const block = w.box([0.16, 0.45 + i * 0.1, 0.2], [(i - 1.5) * 0.3, -0.2, 0], m, p);
      block.rotation.z = (i % 2 ? 1 : -1) * 0.4;
    }
    w.box([1.3, 0.1, 0.6], [0, -0.6, 0], m, p);
    w.roof(0.8, 0.2, 0.3, p);
  },
  pillar(w, p, m) {
    w.box([0.27, 1.2, 0.27], [0, 0, 0], m, p);
    for (const y of [-0.6, 0.6]) w.box([0.48, 0.09, 0.48], [0, y, 0], 'gold', p);
    w.runes(0.15, 0.8, [0, 0, 0.14], p);
  },
  pillars(w, p, m) {
    for (let i = 0; i < 4; i++) {
      const g = w.group(p, [(i - 1.5) * 0.35, 0, Math.abs(i - 1.5) * 0.1]);
      g.scale.setScalar(0.55);
      artifacts.pillar(w, g, m);
    }
  },
  roof(w, p, m) {
    w.roof(1.4, 0, 0.5, p, m);
  },
  stairs(w, p, m) {
    for (let i = 0; i < 7; i++) w.box([0.65, 0.09, 0.27], [0, i * 0.15 - 0.45, -i * 0.18], m, p);
  },
  bridge(w, p, m) {
    w.box([1.35, 0.06, 0.24], [0, 0, 0], m, p);
    for (const side of [-1, 1])
      w.rod([-0.65, 0.15, side * 0.14], [0.65, 0.15, side * 0.14], 0.01, 'gold', p);
  },
  banner(w, p, m) {
    w.rod([-0.25, -0.7, 0], [-0.25, 0.7, 0], 0.022, 'gold', p);
    w.box([0.6, 0.75, 0.025], [0.08, 0.2, 0], m, p);
    w.runes(0.4, 0.5, [0.08, 0.2, 0.018], p);
  },
  shield(w, p, m) {
    const mesh = w.orb(0.5, [0, 0, 0], m, p);
    mesh.scale.set(0.5, 0.66, 0.13);
    w.halo(0.43, [0, 0, 0.1], 'gold', p);
  },
  mirror(w, p, m) {
    const disk = w.cylinder(0.5, 0.5, 0.06, [0, 0, 0], m, p);
    disk.rotation.x = Math.PI / 2;
    w.halo(0.54, [0, 0, 0.04], 'gold', p);
  },
  bell(w, p, m) {
    w.lathe(
      [
        [0.32, -0.4],
        [0.34, -0.25],
        [0.21, 0.25],
        [0.08, 0.4],
      ],
      [0, 0, 0],
      m,
      p
    );
    w.ring(0.09, 0.02, [0, 0.47, 0], 'gold', p);
    w.orb(0.06, [0, -0.32, 0], 'gold', p);
  },
  chimes(w, p, m) {
    w.rod([-0.7, 0.6, 0], [0.7, 0.6, 0], 0.025, 'darkGold', p);
    for (let i = 0; i < 5; i++) {
      const g = w.group(p, [(i - 2) * 0.28, 0.1 - Math.abs(i - 2) * 0.08, 0]);
      g.scale.setScalar(0.4);
      artifacts.bell(w, g, m);
      w.rod([g.position.x, 0.6, 0], [g.position.x, g.position.y + 0.18, 0], 0.008, 'gold', p);
    }
  },
  drum(w, p, m) {
    const d = w.cylinder(0.38, 0.38, 0.4, [0, 0, 0], m, p);
    d.rotation.x = Math.PI / 2;
    for (const z of [-0.22, 0.22]) {
      const face = w.cylinder(0.35, 0.35, 0.02, [0, 0, z], 'ivory', p);
      face.rotation.x = Math.PI / 2;
      w.ring(0.37, 0.025, [0, 0, z], 'gold', p);
    }
  },
  pipes(w, p, m) {
    for (let i = 0; i < 5; i++)
      w.cylinder(0.045, 0.045, 0.65 + Math.sin(i) * 0.2, [(i - 2) * 0.16, 0, 0], m, p);
    w.box([0.82, 0.07, 0.15], [0, -0.22, 0], 'darkGold', p);
  },
  crown(w, p, m) {
    const band = w.ring(0.4, 0.055, [0, 0, 0], m, p);
    band.rotation.x = Math.PI / 2;
    w.box([0.95, 0.055, 0.52], [0, 0.32, 0], m, p);
    for (let i = 0; i < 6; i++) {
      w.rod([(i - 2.5) * 0.14, 0.3, 0.28], [(i - 2.5) * 0.14, -0.2, 0.28], 0.008, 'gold', p);
      w.orb(0.025, [(i - 2.5) * 0.14, -0.2, 0.28], 'moon', p);
    }
  },
  table(w, p, m) {
    w.box([1.2, 0.08, 0.6], [0, 0, 0], m, p);
    for (const x of [-0.5, 0.5])
      for (const z of [-0.22, 0.22]) w.box([0.07, 0.5, 0.07], [x, -0.25, z], m, p);
    w.cylinder(0.14, 0.12, 0.08, [0, 0.1, 0], 'gold', p);
  },
  lantern(w, p, m) {
    w.cylinder(0.3, 0.3, 0.6, [0, 0, 0], m, p);
    for (const y of [-0.35, 0.35]) w.cylinder(0.36, 0.36, 0.05, [0, y, 0], 'darkGold', p);
    w.ring(0.12, 0.015, [0, 0.48, 0], 'gold', p);
  },
  barge(w, p, m) {
    for (const side of [-1, 1]) {
      const z = side * 0.15;
      w.path([[-0.82, 0.16, 0], [-0.56, -0.08, z], [0, -0.13, z], [0.56, -0.08, z], [0.82, 0.24, 0]], 0.081, m, p);
      w.box([0.56, 0.19, 0.016], [0, 0.14, z], 'sun', p);
      if (w.high) for (let i = -3; i <= 3; i++) w.box([0.021, 0.27, 0.03], [i * 0.086, 0.14, z], 'ink', p);
      w.orb(0.051, [side * 0.43, 0.26, 0], 'fire', p);
    }
    w.box([0.6, 0.28, 0.28], [0, 0.14, 0], 'darkGold', p);
    w.roof(1.1, 0.23, 0.45, p);
  },
  boat(w, p, m) {
    w.path(
      [
        [-0.8, 0.15, 0],
        [-0.55, -0.2, 0.13],
        [0.5, -0.2, 0.13],
        [0.8, 0.15, 0],
      ],
      0.09,
      m,
      p
    );
    w.box([1, 0.04, 0.4], [0, -0.15, 0], m, p);
    w.rod([0, -0.1, 0], [0, 0.7, 0], 0.02, 'gold', p);
    w.box([0.5, 0.5, 0.015], [0.26, 0.4, 0], 'ivory', p);
  },
  balance(w, p, m) {
    w.rod([0, -0.6, 0], [0, 0.55, 0], 0.025, m, p);
    w.rod([-0.65, 0.4, 0], [0.65, 0.4, 0], 0.02, m, p);
    for (const side of [-1, 1]) {
      w.rod([side * 0.55, 0.4, 0], [side * 0.55, -0.05, 0], 0.008, 'gold', p);
      w.cylinder(0.22, 0.08, 0.13, [side * 0.55, -0.12, 0], m, p);
    }
  },
  hook(w, p, m) {
    w.path(
      [
        [-0.65, -0.5, 0],
        [-0.2, 0.65, 0],
        [0.65, 0.6, 0],
      ],
      0.018,
      'darkGold',
      p
    );
    w.rod([0.65, 0.6, 0], [0.65, -0.3, 0], 0.005, 'silver', p);
    w.path(
      [
        [0.65, -0.3, 0],
        [0.58, -0.47, 0],
        [0.45, -0.42, 0],
        [0.48, -0.31, 0],
      ],
      0.016,
      m,
      p
    );
  },
};

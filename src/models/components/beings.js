export const beings = {
  wings(w, p, m) {
    for (const side of [-1, 1])
      for (let i = 0; i < 5; i++) {
        const feather = w.orb(0.2, [side * (0.25 + i * 0.12), 0.25 - i * 0.13, 0], m, p);
        feather.scale.set(0.075, 0.36 - i * 0.025, 0.06);
        feather.rotation.z = side * -0.7;
        if (w.high)
          w.rod(
            [side * (0.2 + i * 0.12), 0.5 - i * 0.13, 0.06],
            [side * (0.4 + i * 0.12), 0.05 - i * 0.13, 0.06],
            0.005,
            'gold',
            p
          );
      }
  },
  bird(w, p, m) {
    const body = w.orb(0.24, [0, 0, 0], m, p);
    body.scale.y *= 1.5;
    w.orb(0.14, [0, 0.39, 0], m, p);
    const beak = w.cylinder(0, 0.055, 0.17, [0, 0.39, 0.15], 'gold', p);
    beak.rotation.x = Math.PI / 2;
    beings.wings(w, p, m);
    for (const side of [-1, 1])
      w.rod([side * 0.1, -0.28, 0], [side * 0.12, -0.55, 0.06], 0.018, 'gold', p);
    w.path(
      [
        [0, -0.25, -0.05],
        [0.1, -0.55, -0.2],
        [0, -0.72, -0.1],
      ],
      0.04,
      m,
      p
    );
  },
  owl(w, p, m) {
    beings.bird(w, p, m);
    for (const side of [-1, 1]) {
      w.orb(0.075, [side * 0.095, 0.42, 0.115], 'sun', p);
      w.orb(0.025, [side * 0.095, 0.42, 0.18], 'ink', p);
    }
  },
  feather(w, p, m) {
    const mesh = w.orb(0.4, [0, 0, 0], m, p);
    mesh.scale.set(0.17, 0.65, 0.06);
    w.rod([0, -0.75, 0.05], [0, 0.6, 0.05], 0.012, 'gold', p);
  },
  mask(w, p, m) {
    const face = w.orb(0.4, [0, 0, 0], m, p);
    face.scale.set(0.35, 0.48, 0.16);
    for (const side of [-1, 1]) {
      const eye = w.orb(0.07, [side * 0.15, 0.1, 0.16], 'moon', p);
      eye.scale.y *= 0.45;
      w.rod([side * 0.08, 0.19, 0.16], [side * 0.26, 0.22, 0.12], 0.014, 'darkGold', p);
    }
    w.rod([0, 0.12, 0.18], [0, -0.1, 0.22], 0.025, m, p);
    w.rod([-0.11, -0.24, 0.17], [0.11, -0.24, 0.17], 0.009, 'darkGold', p);
    if (w.high) w.runes(0.13, 0.12, [0, 0.3, 0.15], p);
  },
  horns(w, p, m) {
    for (const side of [-1, 1])
      w.path(
        [
          [side * 0.25, 0.2, 0],
          [side * 0.5, 0.5, 0],
          [side * 0.4, 0.8, -0.05],
          [side * 0.22, 0.7, 0.02],
        ],
        0.04,
        m,
        p
      );
  },
  goat(w, p, m) {
    beings.mask(w, p, m);
    beings.horns(w, p, 'gold');
    w.path(
      [
        [0, -0.3, 0.1],
        [0, -0.55, 0.15],
        [0, -0.7, 0],
      ],
      0.04,
      m,
      p
    );
    for (const side of [-1, 1]) {
      const ear = w.orb(0.12, [side * 0.4, 0.1, 0], m, p);
      ear.scale.set(0.2, 0.07, 0.06);
    }
  },
  tiger(w, p, m) {
    beings.mask(w, p, m);
    for (const side of [-1, 1]) {
      w.orb(0.13, [side * 0.29, 0.37, 0], m, p);
      w.orb(0.05, [side * 0.15, 0.1, 0.2], 'fire', p);
      w.rod([side * 0.15, -0.13, 0.16], [side * 0.14, -0.36, 0.19], 0.025, 'ivory', p);
      for (let i = 0; i < 3; i++)
        w.rod(
          [side * 0.22, 0.2 - i * 0.12, 0.17],
          [side * 0.32, 0.16 - i * 0.12, 0.11],
          0.014,
          'gold',
          p
        );
    }
  },
  hand(w, p, m) {
    w.box([0.34, 0.4, 0.12], [0, -0.15, 0], m, p);
    for (let i = 0; i < 4; i++)
      w.rod(
        [(i - 1.5) * 0.09, 0, 0],
        [(i - 1.5) * 0.14, 0.45 - Math.abs(i - 1.5) * 0.07, 0],
        0.035,
        m,
        p
      );
    w.rod([-0.13, -0.2, 0], [-0.36, 0.1, 0], 0.04, m, p);
    w.runes(0.2, 0.2, [0, -0.15, 0.065], p);
  },
  claw(w, p, m) {
    for (let i = 0; i < 3; i++)
      w.path(
        [
          [(i - 1) * 0.18, -0.5, 0],
          [(i - 1) * 0.25, 0.1, 0],
          [(i - 1) * 0.18, 0.5, 0.1],
        ],
        0.035,
        m,
        p
      );
  },
  armor(w, p, m) {
    w.avatar(p, m);
    for (const side of [-1, 1]) {
      w.box([0.25, 0.12, 0.28], [side * 0.19, 0.26, 0], 'gold', p);
      for (let i = 0; i < 3; i++)
        w.box([0.17, 0.06, 0.12], [side * 0.12, -0.05 - i * 0.12, 0.14], m, p);
    }
    w.runes(0.14, 0.24, [0, 0.02, 0.17], p);
  },
  bones(w, p, m) {
    for (let i = 0; i < 4; i++) {
      const x = (i - 1.5) * 0.22;
      w.rod([x, -0.3, 0], [x + 0.1, 0.25, 0], 0.025, m, p);
      w.orb(0.05, [x, -0.3, 0], m, p);
      w.orb(0.05, [x + 0.1, 0.25, 0], m, p);
    }
  },
  fish(w, p, m) {
    const b = w.orb(0.4, [0, 0, 0], m, p);
    b.scale.set(0.55, 0.25, 0.17);
    const tail = w.cylinder(0, 0.23, 0.3, [-0.58, 0, 0], m, p);
    tail.rotation.z = Math.PI / 2;
    tail.scale.z = 0.25;
    w.orb(0.035, [0.35, 0.09, 0.15], 'moon', p);
    if (w.high)
      for (let i = 0; i < 5; i++) {
        const r = w.ring(0.12, 0.008, [(i - 2) * 0.14, 0, 0.12], 'silver', p, Math.PI);
        r.rotation.z = -Math.PI / 2;
      }
  },
  serpent(w, p, m) {
    w.path(
      [
        [-0.5, -0.5, 0],
        [0.3, -0.35, 0.1],
        [-0.25, 0, 0.05],
        [0.35, 0.3, 0.1],
        [0.3, 0.55, 0],
      ],
      0.065,
      m,
      p
    );
    w.orb(0.12, [0.3, 0.55, 0], m, p);
    w.orb(0.022, [0.26, 0.6, 0.1], 'sun', p);
  },
  shell(w, p, m) {
    const b = w.orb(0.4, [0, 0, 0], m, p);
    b.scale.set(0.5, 0.35, 0.25);
    for (let i = 0; i < 3; i++) w.ring(0.12 + i * 0.1, 0.012, [0, 0, 0.2 - i * 0.03], 'gold', p);
  },
  swarm(w, p, m) {
    for (let i = 0; i < (w.high ? 9 : 5); i++) {
      const a = i * 2.4,
        g = w.group(p, [Math.cos(a) * 0.55, Math.sin(a) * 0.5, (i % 3) * 0.08]);
      g.scale.setScalar(0.19);
      beings.wings(w, g, m);
      w.orb(0.13, [0, 0, 0], 'darkGold', g);
    }
  },
};

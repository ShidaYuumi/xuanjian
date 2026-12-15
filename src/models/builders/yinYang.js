const TAU = Math.PI * 2;

export const yinYangBuilders = {
  solarWheel(w) {
    const { root, orb, halo, blade, high, group, actions } = w;
    const sun = group();
    orb(0.47, [0, 0, 0], 'sun', sun);
    halo(0.61, [0, 0, 0], 'gold', sun);
    halo(0.7, [0, 0, -0.04], 'darkGold', sun);
    for (let i = 0; i < (high ? 24 : 12); i++) {
      const a = (i / (high ? 24 : 12)) * TAU;
      const ray = blade(
        sun,
        [Math.sin(a) * 0.69, Math.cos(a) * 0.69, 0],
        i % 2 ? 'gold' : 'sun',
        0.26
      );
      ray.rotation.z = -a;
    }
    actions.push((t) => {
      sun.rotation.z = t * 0.035;
    });
    root.rotation.y = -0.12;
  },
  lunarArchive(w) {
    const { orb, ring, halo, book, group, orbit } = w;
    orb(0.48, [0, 0.18, -0.14], 'moon');
    halo(0.72, [0, 0.12, -0.19], 'silver');
    ring(0.57, 0.045, [0, 0.16, -0.05], 'ivory', undefined, Math.PI * 1.45).rotation.z = 0.6;
    const g = group(undefined, [0, -0.43, 0.25]);
    book(g).scale.setScalar(0.53);
    orbit(w.root, 0.84, 'silver', 0.9);
  },
  twilightFlow(w) {
    w.orb(0.24, [0, 0.4, 0], 'sun');
    w.orb(0.16, [0, -0.43, 0], 'ink');
    const flow = w.group();
    w.ribbon(flow, 'gold', 0);
    w.ribbon(flow, 'silver', Math.PI);
    w.halo(0.68, [0, 0, -0.3], 'darkGold');
    w.actions.push((t) => {
      flow.rotation.y = Math.sin(t * 0.3) * 0.3;
    });
  },
  coldFlame(w) {
    w.pool(w.root);
    w.flame(w.root, 'moon');
    w.flame(w.root, 'fire', Math.PI).scale.setScalar(0.54);
    const orbit = w.orbit(w.root, 0.62, 'silver', 0.9);
    orbit.rotation.y = 0.25;
  },
  hiddenSanctuary(w) {
    const hall = w.gate();
    hall.scale.setScalar(0.72);
    w.halo(0.93, [0, 0.06, -0.24], 'silver');
    for (const side of [-1, 1]) {
      const g = w.group(undefined, [side * 0.58, -0.25, 0.1]);
      w.rod([0, -0.32, 0], [0, 0.4, 0], 0.018, 'silver', g);
      for (let i = 0; i < 3; i++)
        w.cylinder(0, 0.17 - i * 0.035, 0.28, [0, 0.02 + i * 0.14, 0], 'jade', g);
    }
    w.pool(w.root, 'silver');
  },
  imperialCourt(w) {
    w.throne().scale.setScalar(0.84);
    for (const side of [-1, 1]) {
      const hall = w.group(undefined, [side * 0.67, -0.03, -0.28]);
      w.gate(hall, 0.48);
    }
    w.halo(0.8, [0, 0.25, -0.55], 'gold');
    w.orb(0.16, [0, 0.86, -0.15], 'sun');
  },
  lunarBook(w) {
    const b = w.book();
    b.rotation.x = -0.12;
    w.halo(0.79, [0, 0, -0.2], 'silver');
    w.orb(0.105, [0, 0.66, 0], 'moon');
    for (const side of [-1, 1]) {
      const page = w.group(undefined, [side * 0.72, 0.07, 0]);
      page.rotation.z = side * -0.15;
      w.box([0.2, 0.51, 0.015], [0, 0, 0], 'ivory', page);
      w.runes(0.12, 0.36, [0, 0, 0.012], page, 'darkGold');
      w.actions.push((t) => {
        page.position.y = 0.07 + Math.sin(t * 0.6 + side) * 0.045;
      });
    }
  },
  moonAvatar(w) {
    w.avatar();
    const wheels = w.group();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      w.halo(0.13, [Math.sin(a) * 0.7, Math.cos(a) * 0.7, -0.16], 'silver', wheels);
      w.orb(0.08, [Math.sin(a) * 0.7, Math.cos(a) * 0.7, -0.16], 'moon', wheels);
    }
    w.halo(0.7, [0, 0, -0.18], 'silver');
    w.actions.push((t) => {
      wheels.rotation.z = t * 0.06;
    });
  },
  autumnLake(w) {
    w.pool(w.root);
    w.orb(0.3, [0, 0.42, -0.12], 'moon');
    const reflection = w.orb(0.28, [0, -0.515, 0.13], 'moon');
    reflection.scale.y *= 0.07;
    for (const side of [-1, 1])
      w.path(
        [
          [side * 0.6, -0.5, 0],
          [side * 0.5, -0.2, -0.1],
          [side * 0.3, 0.05, -0.16],
        ],
        0.012,
        'silver'
      );
  },
  moonPalace(w) {
    w.orb(0.4, [0, 0.42, -0.25], 'moon');
    const palace = w.gate();
    palace.scale.setScalar(0.65);
    palace.position.y = -0.26;
    for (const side of [-1, 1]) {
      const g = w.gate(undefined, 0.34);
      g.position.set(side * 0.61, -0.4, -0.12);
    }
    w.halo(0.83, [0, 0.05, -0.35], 'silver');
    for (let i = 0; i < 7; i++) {
      const a = (i / 6) * Math.PI;
      w.orb(0.022, [Math.cos(a) * 0.79, Math.sin(a) * 0.75 + 0.12, 0], 'moon');
    }
  },
  ashAvatar(w) {
    const figure = w.avatar(undefined, 'ivory');
    figure.rotation.y = -0.28;
    for (let i = 0; i < (w.high ? 38 : 12); i++) {
      const a = i * 2.4,
        r = 0.18 + (i % 7) * 0.06;
      const chip = w.box(
        [0.04, 0.05, 0.04],
        [Math.cos(a) * r + 0.25, (i / 38) * 1.2 - 0.5, Math.sin(a) * r],
        i % 3 ? 'ivory' : 'darkGold'
      );
      chip.rotation.set(a, a * 0.7, a * 0.4);
      const y = chip.position.y;
      w.actions.push((t) => {
        chip.position.y = y + Math.sin(t * 0.6 + i) * 0.07;
      });
    }
    w.path(
      [
        [-0.55, -0.6, 0],
        [-0.38, 0, -0.12],
        [-0.3, 0.5, -0.1],
      ],
      0.016,
      'silver'
    );
  },
  waterFireVessel(w) {
    w.lathe(
      [
        [0.12, -0.6],
        [0.3, -0.5],
        [0.32, -0.32],
        [0.21, -0.23],
        [0.28, -0.18],
      ],
      [0, 0, 0],
      'silver'
    );
    w.flame(undefined, 'moon').position.y = 0.16;
    const inner = w.flame(undefined, 'fire');
    inner.scale.setScalar(0.5);
    inner.position.y = 0.13;
    w.ribbon(w.root, 'water', 0, 0.45);
    w.orbit(w.root, 0.61, 'silver', 1.1);
  },
  adaptiveTalisman(w) {
    w.box([0.48, 0.85, 0.08], [0, 0, 0], 'jade');
    for (const side of [-1, 1]) w.box([0.022, 0.89, 0.1], [side * 0.25, 0, 0], 'gold');
    w.runes(0.32, 0.6, [0, 0, 0.045], undefined, 'darkGold');
    w.halo(0.74, [0, 0, -0.12], 'silver');
    const hot = w.flame(undefined, 'fire');
    hot.scale.setScalar(0.37);
    hot.position.x = -0.55;
    w.orb(0.16, [0.58, 0.1, 0], 'water');
    w.path(
      [
        [-0.51, -0.2, 0],
        [-0.4, -0.5, 0],
        [0.35, -0.52, 0],
        [0.58, -0.17, 0],
      ],
      0.018,
      'silver'
    );
  },
  hiddenRobe(w) {
    const robe = w.avatar(undefined, 'ink');
    w.lathe(
      [
        [0.13, -0.5],
        [0.09, -0.05],
        [0.12, 0.27],
        [0.04, 0.31],
      ],
      [0, 0, 0.075],
      'ink',
      robe
    );
    w.halo(0.77, [0, 0, -0.24], 'silver');
    w.path(
      [
        [-0.37, 0.35, 0.04],
        [-0.52, -0.02, 0.1],
        [-0.33, -0.57, 0.18],
      ],
      0.015,
      'silver'
    );
    w.path(
      [
        [0.37, 0.35, 0.04],
        [0.52, -0.02, 0.1],
        [0.33, -0.57, 0.18],
      ],
      0.015,
      'silver'
    );
    w.actions.push((t) => {
      robe.rotation.y = Math.sin(t * 0.3) * 0.07;
    });
  },
  sealedSanctuary(w) {
    yinYangBuilders.hiddenSanctuary(w);
    for (const side of [-1, 1]) {
      const wall = w.box([0.13, 0.6, 0.12], [side * 0.24, -0.12, -0.03], 'darkGold');
      wall.rotation.z = side * 0.35;
    }
    const boundary = w.orbit(w.root, 0.93, 'silver', 0.7);
    boundary.rotation.y = 0.65;
  },
  splitSunPin(w) {
    for (const side of [-1, 1]) {
      w.rod([side * 0.06, -0.7, 0], [side * 0.3, 0.45, 0], 0.024, 'gold');
      w.orb(0.22, [side * 0.35, 0.46, 0], side < 0 ? 'sun' : 'moon');
      w.halo(0.29, [side * 0.35, 0.46, 0], 'gold');
    }
    w.path(
      [
        [-0.58, 0.26, 0],
        [-0.35, 0, 0.18],
        [0.35, 0, 0.18],
        [0.58, 0.26, 0],
      ],
      0.016,
      'gold'
    );
    w.halo(0.13, [0, -0.27, 0.02], 'gold');
  },
  threeSunFlow(w) {
    const flow = w.group();
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * TAU;
      w.orb(0.14, [Math.cos(a) * 0.5, 0.45, Math.sin(a) * 0.5], i === 1 ? 'moon' : 'sun', flow);
      w.path(
        [
          [Math.cos(a) * 0.5, 0.45, Math.sin(a) * 0.5],
          [Math.cos(a + 0.8) * 0.32, -0.05, Math.sin(a + 0.8) * 0.32],
          [0, -0.56, 0],
        ],
        0.035,
        i === 1 ? 'silver' : 'gold',
        flow
      );
    }
    w.orb(0.13, [0, -0.56, 0], 'sun');
    w.halo(0.6, [0, 0.05, -0.2], 'darkGold');
    w.actions.push((t) => {
      flow.rotation.y = t * 0.13;
    });
  },
  divineEye(w) {
    for (const side of [-1, 1]) {
      const eye = w.group(undefined, [side * 0.57, 0, 0]);
      eye.scale.setScalar(0.6);
      for (const lid of [-1, 1])
        w.path(
          [
            [-0.83, 0, 0],
            [-0.4, lid * 0.34, 0.09],
            [0, lid * 0.4, 0.13],
            [0.4, lid * 0.34, 0.09],
            [0.83, 0, 0],
          ],
          0.032,
          'gold',
          eye
        );
      w.orb(0.3, [0, 0, 0], 'ink', eye);
      w.halo(0.24, [0, 0, 0.2], 'gold', eye);
      const pupil = w.orb(0.11, [0, 0, 0.28], 'sun', eye);
      for (let i = 0; i < 3; i++) {
        const lens = w.halo(0.14 + i * 0.035, [0, 0, -0.2 - i * 0.16], 'silver', eye);
        lens.rotation.y = i * 0.2;
      }
      w.actions.push((t) => {
        pupil.position.x = Math.sin(t * 0.3) * 0.05;
      });
    }
  },
  shadowPassage(w) {
    const arch = w.halo(0.7, [0, 0, 0], 'gold');
    arch.rotation.y = 0.5;
    const figure = w.avatar();
    figure.scale.setScalar(0.65);
    figure.position.x = -0.2;
    const shadow = w.avatar(undefined, 'ink');
    shadow.scale.setScalar(0.65);
    shadow.position.set(0.33, 0, -0.2);
    w.ribbon(w.root, 'silver', 1, 0.63);
    w.actions.push((t) => {
      figure.position.z = Math.sin(t * 0.5) * 0.12;
      shadow.position.z = -0.2 - Math.sin(t * 0.5) * 0.12;
    });
  },
  sixfoldHeart(w) {
    w.orb(0.27, [0, 0, 0], 'sun');
    w.halo(0.41, [0, 0, 0], 'gold');
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU,
        x = Math.sin(a),
        y = Math.cos(a);
      w.rod([x * 0.35, y * 0.35, 0], [x * 0.7, y * 0.7, 0], 0.013, 'gold');
      const tablet = w.group(undefined, [x * 0.72, y * 0.72, 0]);
      tablet.rotation.z = -a;
      w.box([0.16, 0.23, 0.035], [0, 0, 0], 'ivory', tablet);
      w.runes(0.08, 0.15, [0, 0, 0.024], tablet, 'darkGold');
    }
    w.orbit(w.root, 0.59, 'silver', 1);
  },
  celestialGate(w) {
    w.gate();
    for (const side of [-1, 1]) {
      w.rod([side * 0.91, -0.64, 0], [side * 0.91, 0.67, 0], 0.018, 'gold');
      w.orb(0.045, [side * 0.91, 0.71, 0], 'sun');
      const banner = w.box([0.22, 0.61, 0.018], [side * 0.78, 0.27, 0], 'violet');
      w.runes(0.11, 0.42, [side * 0.78, 0.27, 0.013]);
      w.actions.push((t) => {
        banner.rotation.y = Math.sin(t * 0.6 + side) * 0.12;
      });
      const guard = w.avatar(undefined, 'gold');
      guard.scale.setScalar(0.3);
      guard.position.set(side * 0.65, -0.41, 0.32);
    }
  },
  imperialThrone(w) {
    w.throne();
    for (const side of [-1, 1]) {
      w.cylinder(0.065, 0.095, 1.2, [side * 0.7, 0, -0.38], 'ink');
      for (let i = 0; i < 4; i++) {
        const r = w.ring(0.08, 0.012, [side * 0.7, -0.4 + i * 0.28, -0.38], 'gold');
        r.rotation.x = Math.PI / 2;
      }
    }
    w.roof(1.8, 0.73, 0.8);
    w.halo(0.4, [0, 0.4, -0.5], 'gold');
  },
  goldenAvatar(w) {
    w.avatar(undefined, 'ivory');
    for (const side of [-1, 1]) {
      w.box([0.2, 0.08, 0.25], [side * 0.18, 0.26, 0], 'gold');
      const s = w.blade(w.root, [side * 0.65, -0.05, 0], 'ink', 0.58);
      s.rotation.z = side * 0.9;
    }
    w.halo(0.72, [0, 0, -0.2], 'gold');
    w.runes(0.13, 0.29, [0, -0.1, 0.167]);
  },
  desertSunset(w) {
    w.cylinder(0.86, 0.76, 0.12, [0, -0.57, 0], 'sand');
    const sun = w.orb(0.36, [0, 0.35, -0.36], 'fire');
    sun.scale.z *= 0.4;
    w.halo(0.43, [0, 0.35, -0.36], 'darkGold');
    for (let i = 0; i < 7; i++) {
      const a = i * 2.4;
      const ruin = w.blade(
        w.root,
        [Math.cos(a) * 0.59, -0.4, Math.sin(a) * 0.38],
        i % 2 ? 'ink' : 'silver',
        0.3 + (i % 3) * 0.1
      );
      ruin.rotation.z = Math.sin(a) * 0.6;
    }
    w.path(
      [
        [-0.92, -0.05, 0.1],
        [-0.4, 0.02, 0.2],
        [0.2, 0.04, 0.28],
        [0.91, 0.18, 0.15],
      ],
      0.013,
      'fire'
    );
  },
};

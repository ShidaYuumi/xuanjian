const TAU = Math.PI * 2;
export const phenomena = {
  heart(w, p, m) {
    w.path(
      [
        [0, -0.5, 0],
        [-0.4, 0, 0],
        [-0.3, 0.35, 0],
        [0, 0.2, 0],
        [0.3, 0.35, 0],
        [0.4, 0, 0],
        [0, -0.5, 0],
      ],
      0.08,
      m,
      p
    );
    w.orb(0.13, [0, -0.05, 0], m, p);
  },
  eye(w, p, m) {
    for (const side of [-1, 1])
      w.path(
        [
          [-0.6, 0, 0],
          [0, side * 0.28, 0.1],
          [0.6, 0, 0],
        ],
        0.025,
        m,
        p
      );
    w.orb(0.16, [0, 0, 0.04], 'ink', p);
    w.orb(0.055, [0, 0, 0.2], 'sun', p);
  },
  diamond(w, p, m) {
    w.path(
      [
        [0, 0.7, 0],
        [0.5, 0, 0],
        [0, -0.7, 0],
        [-0.5, 0, 0],
      ],
      0.02,
      m,
      p,
      true
    );
  },
  grid(w, p, m) {
    for (let i = 0; i < 5; i++) {
      const v = (i - 2) * 0.25;
      w.rod([-0.6, v, 0], [0.6, v, 0], 0.008, m, p);
      w.rod([v, -0.6, 0], [v, 0.6, 0], 0.008, m, p);
    }
  },
  knot(w, p, m) {
    for (const side of [-1, 1])
      w.path(
        [
          [0, 0, 0],
          [side * 0.4, 0.35, 0],
          [side * 0.6, 0, 0.1],
          [side * 0.4, -0.35, 0],
          [0, 0, 0],
        ],
        0.025,
        m,
        p
      );
  },
  vortex(w, p, m) {
    for (let i = 0; i < 3; i++) {
      const r = w.ring(0.35 + i * 0.16, 0.016, [0, 0, -i * 0.1], m, p, Math.PI * 1.6);
      r.rotation.set(0.35 * i, 0.25 * i, i);
    }
  },
  ribbons(w, p, m) {
    for (let i = 0; i < 3; i++) w.ribbon(p, m, i * 2.1, 0.35 + i * 0.12);
  },
  veil(w, p, m) {
    for (let i = 0; i < 7; i++) {
      const x = (i - 3) * 0.15;
      w.path(
        [
          [x, 0.6, 0],
          [x + 0.1, 0, 0.15],
          [x - 0.1, -0.6, 0],
        ],
        0.03,
        m,
        p
      );
    }
  },
  bolt(w, p, m) {
    w.path(
      [
        [0.12, 0.7, 0],
        [-0.22, 0.2, 0],
        [0.16, 0.2, 0],
        [-0.12, -0.3, 0],
        [0.12, -0.27, 0],
        [-0.22, -0.7, 0],
      ],
      0.024,
      m,
      p
    );
  },
  bolts(w, p, m) {
    for (let i = 0; i < 3; i++) {
      const g = w.group(p, [(i - 1) * 0.4, Math.sin(i) * 0.15, 0]);
      g.scale.setScalar(0.65);
      g.rotation.z = (i - 1) * -0.4;
      phenomena.bolt(w, g, m);
    }
  },
  rays(w, p, m) {
    for (let i = 0; i < (w.high ? 24 : 10); i++) {
      const a = (i / (w.high ? 24 : 10)) * TAU;
      w.rod(
        [Math.cos(a) * 0.3, Math.sin(a) * 0.3, 0],
        [Math.cos(a) * 0.75, Math.sin(a) * 0.75, 0],
        0.009,
        m,
        p
      );
    }
  },
  sun(w, p, m) {
    w.orb(0.4, [0, 0, 0], m, p);
    phenomena.rays(w, p, m);
  },
  stars(w, p, m) {
    const points = [];
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * TAU,
        pt = [Math.cos(a) * 0.7, Math.sin(a) * 0.7, 0];
      points.push(pt);
      w.orb(0.035, pt, m, p);
    }
    for (let i = 0; i < 6; i++) w.rod(points[i], points[i + 1], 0.006, m, p);
  },
  astrolabe(w, p, m) {
    w.halo(0.72, [0, 0, 0], m, p);
    for (let i = 0; i < 3; i++) {
      const r = w.ring(0.55, 0.012, [0, 0, 0], m, p);
      r.rotation.set(i * 0.7, i * 0.5, 0);
    }
    phenomena.stars(w, p, 'gold');
  },
  magnet(w, p, m) {
    for (const side of [-1, 1]) {
      const r = w.ring(0.4, 0.05, [side * 0.27, 0, 0], m, p, Math.PI * 1.6);
      r.rotation.y = side * 0.6;
    }
    w.orb(0.15, [0, 0, 0], 'violet', p);
    w.orbit(p, 0.7, 'silver', 1.1);
  },
  rift(w, p, m) {
    for (const side of [-1, 1])
      w.path(
        [
          [side * 0.1, 0.7, 0],
          [side * 0.35, 0.3, 0],
          [side * 0.15, 0, 0.1],
          [side * 0.4, -0.4, 0],
          [side * 0.2, -0.7, 0],
        ],
        0.026,
        m,
        p
      );
  },
  thread(w, p, m) {
    w.path(
      [
        [0, 0.7, 0],
        [0, 0.15, 0],
        [-0.05, -0.3, 0.05],
        [0, -0.6, 0],
      ],
      0.007,
      m,
      p
    );
    w.halo(0.18, [0, 0.7, 0], m, p);
  },
  shards(w, p, m) {
    for (let i = 0; i < (w.high ? 20 : 7); i++) {
      const a = i * 2.4,
        r = 0.5 + (i % 3) * 0.08;
      const shard = w.box(
        [0.045, 0.085, 0.04],
        [Math.cos(a) * r, Math.sin(a) * r, Math.sin(i) * 0.18],
        m,
        p
      );
      shard.rotation.set(a, 0.5 * a, a);
    }
  },
  canopy(w, p, m) {
    for (let i = 0; i < 5; i++) {
      const arch = w.ring(0.75, 0.018, [0, -0.15, 0], m, p, Math.PI);
      arch.rotation.y = (i / 5) * Math.PI;
    }
    w.orb(0.06, [0, 0.62, 0], 'sun', p);
  },
  rings(w, p, m) {
    for (let i = 0; i < 4; i++)
      w.halo(0.25 + i * 0.06, [(i - 1.5) * 0.23, (i - 1.5) * 0.3, -i * 0.08], m, p);
  },
  swordFan(w, p, m, options) {
    const count = options.count || 8;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * TAU;
      const sword = w.blade(p, [Math.sin(a) * 0.55, Math.cos(a) * 0.55, 0], m, 0.4);
      sword.rotation.z = -a;
    }
  },
  bladeCage(w, p, m) {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      const sword = w.blade(p, [Math.cos(a) * 0.5, 0, Math.sin(a) * 0.3], m, 0.75);
      sword.rotation.z = -Math.cos(a) * 0.3;
    }
  },
  brokenBlade(w, p, m) {
    const g = w.blade(p, [0, 0.25, 0], m, 0.65);
    g.rotation.z = 0.25;
    const b = w.blade(p, [0.25, -0.4, 0], m, 0.4);
    b.rotation.z = 2.6;
  },
  comet(w, p, m) {
    w.orb(0.24, [0.35, 0.35, 0], m, p);
    for (let i = 0; i < 4; i++)
      w.path(
        [
          [0.3, 0.3, 0],
          [-0.1 + i * 0.08, -0.2, 0.08],
          [-0.7 + i * 0.1, -0.7, 0],
        ],
        0.018,
        m,
        p
      );
  },
  rainbow(w, p) {
    for (const [i, m] of ['fire', 'sun', 'jade', 'water', 'violet'].entries())
      w.ring(0.48 + i * 0.065, 0.023, [0, -0.25, 0], m, p, Math.PI);
  },
};

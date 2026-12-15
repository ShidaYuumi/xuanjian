import * as THREE from 'three';
import { random } from './spells.js';

// One softly broken silhouette per tree, so distant needles survive downsampling.
export function pineTexture(seed) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const c = canvas.getContext('2d');
  c.fillStyle = c.strokeStyle = '#fff';
  c.lineCap = 'round';
  const lean = 50 * (random(seed) - 0.5);
  const trunk = t => 128 + lean * t + 12 * Math.sin(t * 7 + seed) * t;
  for (let i = 0; i < 18; i++) {
    const t = i / 18, next = (i + 1) / 18;
    c.beginPath(); c.lineWidth = 8 - 6 * t;
    c.moveTo(trunk(t), 256 - 226 * t);
    c.lineTo(trunk(next), 256 - 226 * next); c.stroke();
    if (i < 5) continue;
    const k = seed + i * 82, side = i % 2 ? 1 : -1;
    const x = trunk(t), y = 256 - 226 * t;
    const spread = (0.68 + random(k) * 0.5) * Math.sqrt(1 - t);
    const end = x + side * 88 * spread, high = y - 8 - random(k + 4) * 25;
    c.beginPath(); c.lineWidth = 1.6 + 3 * spread;
    c.moveTo(x, y); c.bezierCurveTo(x + side * 26, y - 20, end - side * 13, high + 15, end, high); c.stroke();
    for (let j = 0; j < 125; j++) {
      const offset = random(k + j) - 0.5;
      const px = end + offset * (73 * spread + 12);
      const py = high + Math.abs(offset) * 12 - random(k + j + 21) * (19 * spread + 12);
      c.beginPath();
      c.ellipse(px, py, random(k + 28 + j) * 5 + 1, random(k + 73 + j) * 3 + 2, offset, 0, Math.PI * 2);
      c.fill();
    }
  }
  return new THREE.CanvasTexture(canvas);
}

// Stack curved octagonal eaves and warm window slits in a single draw.
export function hilltopPagoda() {
  const vertices = [], colors = [];
  const roof = [0.006, 0.014, 0.023], wood = [0.014, 0.024, 0.034], light = [1.2, 0.48, 0.12];
  function quad(a, b, c, d, tint) {
    vertices.push(...a, ...b, ...d, ...b, ...c, ...d);
    for (let j = 0; j < 6; j++) colors.push(...tint);
  }
  function band(y, height, radius, upper, tint, curl = 0, windows = false) {
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4, b = a + Math.PI / 4;
      const point = (r, h, t) => [
        r * ((1 - t) * Math.cos(a) + t * Math.cos(b)), h,
        r * ((1 - t) * Math.sin(a) + t * Math.sin(b)),
      ];
      const bottom = t => point(radius, y + curl * (2 * t - 1) ** 4, t);
      for (let j = 0; j < 4; j++) {
        const left = j / 4, right = (j + 1) / 4;
        quad(bottom(left), bottom(right), point(upper, y + height, right), point(upper, y + height, left), tint);
      }
      if (windows) for (const t of [0.14, 0.54]) {
        const pane = (u, v) => point(radius * 1.01, y + v * height, u);
        quad(pane(t, 0.2), pane(t + 0.28, 0.2), pane(t + 0.28, 0.75), pane(t, 0.75), light);
      }
    }
  }
  band(-0.9, 1.07, 1.18, 0.72, wood);
  let y = 0.17;
  for (let i = 0; i < 5; i++) {
    const s = 1 - i * 0.098;
    band(y, 0.54 * s, 0.6 * s, 0.6 * s, wood, 0, true);
    band(y + 0.48 * s, 0.19 * s, 1.17 * s, 0.6 * s, roof, 0.24 * s);
    band(y + 0.67 * s, 0.29 * s, 0.6 * s, 0.36 * s, wood);
    y += 0.88 * s;
  }
  band(y, 0.51, 0.31, 0.04, roof);
  band(y + 0.43, 0.54, 0.06, 0, wood);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  return new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }));
}

export function flyingBirds() {
  const birds = new THREE.Group();
  const material = new THREE.MeshBasicMaterial({ color: '#1b343c', side: THREE.DoubleSide });
  const wing = new THREE.BufferGeometry();
  wing.setAttribute('position', new THREE.Float32BufferAttribute([
    0, 0, -0.06, 0.31, 0.12, -0.05, 0.29, 0.1, 0.15,
    0, 0, -0.06, 0.29, 0.1, 0.15, 0, 0, 0.08,
    0.31, 0.12, -0.05, 0.76, 0.13, 0.13, 0.29, 0.1, 0.15,
  ], 3));
  const body = new THREE.SphereGeometry(1, 8, 5);
  for (let i = 0; i < 6; i++) {
    const bird = new THREE.Group();
    const left = new THREE.Mesh(wing, material), right = left.clone();
    left.scale.x = -1;
    const chest = new THREE.Mesh(body, material);
    chest.scale.set(0.078, 0.045, 0.31);
    bird.add(left, right, chest);
    bird.position.set(-i * 1.76, Math.sin(i * 2.26) * 0.7 + i * 0.45, -random(i) * 6);
    bird.rotation.set(0.12, -0.4, -0.15 + random(i) * 0.3);
    bird.scale.setScalar(0.56 + random(i) * 0.38);
    birds.add(bird);
  }
  return birds;
}

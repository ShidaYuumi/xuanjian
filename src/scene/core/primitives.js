import * as THREE from 'three';
import { random } from './spells.js';
import { worldVertex, mountainFragment, particleVertex, particleFragment } from './shaders.js';

export function disposeObjects(root) {
  const resources = new Set();
  root.traverse(object => {
    if (object.isInstancedMesh) resources.add(object);
    if (object.geometry) resources.add(object.geometry);
    for (const material of object.material ? [object.material].flat() : []) {
      resources.add(material);
      for (const value of Object.values(material)) if (value?.isTexture) resources.add(value);
      for (const uniform of Object.values(material.uniforms || {})) {
        if (uniform.value?.isTexture && !uniform.value.isRenderTargetTexture) resources.add(uniform.value);
      }
    }
  });
  resources.forEach(resource => resource.dispose());
  root.removeFromParent();
}

export function mountainGeometry(seed, width, height, depth) {
  const positions = [], indices = [], sectors = 56, levels = 40;
  const peak = 1.15 + random(seed + 9) * 2.1, slope = 0.48 + random(seed + 5) * 0.54;
  const lean = (random(seed + 77) - 0.5) * 0.8;
  for (let j = 0; j <= levels; j++) {
    const v = j / levels;
    const taper = Math.pow(1 - Math.pow(v, peak), slope);
    const spur = 0.18 * Math.exp(-((v - 0.62) ** 2) * 80) * Math.sin(seed);
    for (let i = 0; i <= sectors; i++) {
      const angle = (i % sectors) / sectors * Math.PI * 2;
      const ridge = Math.sin(angle * 5 + seed) * 0.16 + Math.sin(angle * 11 + seed * 3) * 0.095 + Math.sin(angle * 19 + seed) * 0.055;
      const fault = Math.sin(v * 26 + angle * 6 + seed) * 0.062 + (random(seed + j * 207 + i % sectors) - 0.5) * 0.093;
      const rock = (1 + ridge * (0.65 + v) + fault + spur) * taper;
      positions.push(
        width * (Math.cos(angle) * rock + lean * v + 0.085 * Math.sin(v * 9 + seed) * v),
        -0.65 + v * height * (1 + (Math.sin(angle * 3 + seed) * 0.095 + ridge * 0.65) * Math.min(1, taper * 3.5)),
        Math.sin(angle) * depth * rock,
      );
      if (j < levels && i < sectors) {
        const a = j * (sectors + 1) + i, b = a + sectors + 1;
        indices.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

export function makeMountain(seed, width, height, depth, color = '#183b40') {
  return new THREE.Mesh(mountainGeometry(seed, width, height, depth), new THREE.ShaderMaterial({
    vertexShader: worldVertex,
    fragmentShader: mountainFragment,
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uFog: { value: new THREE.Color('#547a82') },
      uLightDir: { value: new THREE.Vector3(2.5, 24.5, -100) },
      uStorm: { value: 0 },
      uSnow: { value: 0 },
    },
  }));
}

export function makeParticles(count, mode, color, pixelRatio = 1) {
  const positions = new Float32Array(count * 3), seeds = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    positions.set([(random(i + 33) - 0.5) * 65, random(i + 7) * (mode === 3 ? 24 : 8), -random(i + 72) * 65 + 12], i * 3);
    seeds.set([random(i + 83), random(i + 4), random(i + 910), random(i + 371)], i * 4);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 4));
  const points = new THREE.Points(geometry, new THREE.ShaderMaterial({
    vertexShader: particleVertex, fragmentShader: particleFragment,
    uniforms: {
      uTime: { value: 0 }, uPower: { value: 1 }, uMode: { value: mode },
      uColor: { value: new THREE.Color(color) }, uPixelRatio: { value: pixelRatio },
      uFocus: { value: new THREE.Vector3() }, uSwell: { value: 0 },
    },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  // The shader moves particles outside their original positions.
  points.frustumCulled = false;
  return points;
}

export function moonTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const c = canvas.getContext('2d');
  c.beginPath(); c.arc(128, 128, 118, 0, Math.PI * 2); c.clip();
  c.fillStyle = '#fffde7'; c.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 680; i++) {
    const x = random(i + 4) * 256, y = random(i + 91) * 256, r = random(i) ** 4 * 33 + 2;
    const gradient = c.createRadialGradient(x, y, 0, x, y, r);
    gradient.addColorStop(0, `rgba(80,114,122,${random(i + 51) * 0.32})`);
    gradient.addColorStop(1, 'rgba(80,114,122,0)');
    c.fillStyle = gradient; c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function glowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const c = canvas.getContext('2d'), gradient = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, '#ffffff');
  gradient.addColorStop(0.12, '#ffffffcc');
  gradient.addColorStop(0.4, '#ffffff35');
  gradient.addColorStop(1, '#ffffff00');
  c.fillStyle = gradient; c.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
}


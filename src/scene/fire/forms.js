import * as THREE from 'three';
import { random } from '../core/spells.js';
import { noise } from '../core/shaders.js';
import { masonry } from '../core/landmarks.js';

// The origin of each flame sits on its fuel. Its axis follows the emitter.
export function flames(parent, count, color = '#ff5413') {
  const uniforms = { clock: { value: 0 }, tint: { value: new THREE.Color(color) }, intensity: { value: 1 } };
  const fire = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1, 1, 10), new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: /* glsl */`
      uniform float clock;
      varying vec2 st;
      varying float seed;
      void main() {
        seed = float(gl_InstanceID) * 17.37;
        st = uv;
        float y = uv.y;
        float bend = sin(clock * 2.6 + seed - y * 5.) + 0.6 * sin(clock * 4.3 - y * 8. + seed);
        vec3 p = vec3(position.x + 0.14 * bend * y, y * (0.9 + 0.1 * sin(clock * 3.9 + seed)), 0.);
        gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(p, 1.);
      }`,
    fragmentShader: /* glsl */`
      varying vec2 st;
      varying float seed;
      uniform float clock, intensity;
      uniform vec3 tint;
      ${noise}
      void main() {
        vec2 p = st * vec2(3.8, 5.4) + vec2(seed, -clock * 2.35);
        float roll = fbm(p + vec2(0., clock * 0.72));
        float flicker = fbm(p * vec2(2.7, 1.5) + roll * 3.8);
        float x = abs(st.x - 0.5 + (roll - 0.5) * 0.32);
        float fuel = 0.72 - x * 1.53 - st.y + (roll - 0.5) * 0.94 + (flicker - 0.52) * 0.61;
        float edge = smoothstep(0., 0.16, 0.5 - abs(st.x - 0.5)) * smoothstep(0., 0.076, st.y) * (1. - smoothstep(0.65, 1., st.y));
        vec3 light = tint * (smoothstep(-0.18, 0.24, fuel) * 1.52 + 0.15);
        light += vec3(1.9, 0.83, 0.12) * smoothstep(0.22, 0.72, fuel);
        gl_FragColor = vec4(light, edge * intensity * smoothstep(-0.34, 0.13, fuel));
      }`,
  }), count);
  fire.frustumCulled = false;
  fire.material.forceSinglePass = true;
  parent.add(fire);
  const pose = new THREE.Object3D();
  return (time, intensity, place) => {
    uniforms.clock.value = time;
    uniforms.intensity.value = intensity;
    fire.visible = intensity > 0.001;
    for (let i = 0; i < count; i++) {
      place(pose, i, random(i + 23), random(i + 107));
      pose.updateMatrix();
      fire.setMatrixAt(i, pose.matrix);
    }
    fire.instanceMatrix.needsUpdate = true;
  };
}

export function hall(ivory = false) {
  const { post, quad, mesh } = masonry();
  const dark = [0.023, 0.009, 0.014], wall = ivory ? [0.77, 0.55, 0.4] : [0.092, 0.021, 0.012];
  const gold = ivory ? [1.8, 0.71, 0.13] : [0.58, 0.14, 0.026];
  const tile = ivory ? [0.64, 0.048, 0.01] : [0.055, 0.014, 0.018];
  for (let i = 0; i < 4; i++) post(0, i * 0.15, 0, 8.9 - 0.39 * i, 0.15, 5.9 - 0.48 * i, wall);
  for (let level = 0; level < 2; level++) {
    const y = level ? 2.94 : 0.6, size = level ? 0.73 : 1;
    post(0, y, 0, 6.5 * size, 2.3 * size, 3.2 * size, wall);
    for (let i = -4; i <= 4; i++) {
      const x = i * 0.72 * size;
      post(x, y + 0.32, 1.61 * size, 0.57 * size, 1.55 * size, 0.02, [1.9, 0.48 + random(i) * 0.27, 0.06]);
      for (let j = -1; j <= 1; j++) post(x + size * j * 0.156, y + 0.3, 1.64 * size, 0.036, 1.63 * size, 0.04, dark);
    }
    for (let i = -5; i <= 5; i++) {
      post(i * 0.72 * size, y, 2 * size, 0.15 * size, 2.36 * size, 0.16, dark);
      post(i * 0.72 * size, y + 1.99 * size, 2 * size, 0.37 * size, 0.12, 0.38, gold);
    }
    for (const h of [0.67, 1.57, 2.1]) post(0, y + h * size, 1.69 * size, 6.58 * size, 0.063, 0.09, dark);
    const roof = y + 2.22 * size;
    for (const side of [-1, 1]) {
      const point = (u, v, h = 0) => [
        u * (4.76 - 1.87 * v) * size,
        roof + (1.28 * v ** 2 + (0.55 - 0.3 * v) * u ** 8 + h) * size,
        side * (1 - v) * 2.76 * size,
      ];
      for (let i = -36; i < 36; i++) {
        const a = i / 36, b = (i + 1) / 36;
        quad(point(a,0), point(b,0), point(b,0,-0.17), point(a,0,-0.17), dark);
        quad(point(a,0), point(b,0), point(b,0,0.045), point(a,0,0.045), gold);
        for (let j = 0; j < 5; j++) {
          const l = j / 5, r = l + 0.2;
          quad(point(a,l), point(b,l), point(b,r), point(a,r), tile.map(c => c * (0.7 + 0.43 * (i & 1) + 0.3 * random(i + j))));
        }
        quad(point(a,1), point(b,1), point(b,1,0.11), point(a,1,0.11), gold);
      }
      post(2.87 * side * size, roof + 1.42 * size, 0, 0.12, 0.4 * size, 0.2, gold);
      post(3.92 * side * size, roof - 0.44 * size, 2.2 * size, 0.034, 0.74 * size, 0.05, dark);
      post(3.92 * side * size, roof - 0.6 * size, 2.2 * size, 0.21 * size, 0.35 * size, 0.22, [3.2, 0.32, 0.017]);
    }
  }
  return mesh();
}

// Tapered, branching wood, with a single mesh for both the crown and trunk.
export function charredTree(seed) {
  const { quad, mesh } = masonry();
  let k = seed;
  function branch(x, y, z, a, len, depth) {
    const width = len * (depth > 4 ? 0.14 : 0.071);
    const dx = x + Math.sin(a) * len, dy = y + Math.cos(a) * len, dz = z + (random(k++) - 0.5) * len;
    const tint = [0.021 + random(k++) * 0.035, 0.006, 0.01];
    for (let i = 0; i < 5; i++) {
      const v = i * 1.257, u = v + 1.257;
      function edge(t, r, x, y, z) {
        const w = Math.cos(t) * r;
        return [x + Math.cos(a) * w, y - Math.sin(a) * w, z + Math.sin(t) * r];
      }
      quad(edge(v,width,x,y,z), edge(u,width,x,y,z), edge(u,width * 0.59,dx,dy,dz), edge(v,width * 0.59,dx,dy,dz), tint);
    }
    if (!depth) return;
    branch(dx,dy,dz,a + random(k++) - 0.5,len * 0.83,depth - 1);
    branch(dx,dy,dz,a + (depth % 2 ? -1 : 1) * (0.48 + random(k++)),len * 0.68,depth - 1);
  }
  branch(0,-0.2,0,-0.12,2.6,7);
  return mesh();
}

// Each flight feather bends away from a shared shoulder and trails the downstroke.
export function firebird(parent, crow = false) {
  const bird = new THREE.Group();
  parent.add(bird);
  const dark = crow ? '#140a17' : '#a41a0b', bright = crow ? '#bb2413' : '#ffb23f';
  const wing = new THREE.BufferGeometry(), positions = [], colors = [];
  const hot = new THREE.Color(bright).multiplyScalar(crow ? 0.74 : 1.95), ink = new THREE.Color(dark);
  function feather(x, y, z, dx, dy, dz, width, curve) {
    const length = Math.hypot(dx, dy);
    function point(t, s) {
      const w = s * width * Math.sin(Math.PI * t) ** 0.75;
      const bow = Math.sin(t * Math.PI) * curve;
      positions.push(x + t * dx - dy / length * (w + bow), y + t * dy + dx / length * (w + bow), z + dz * t + (1 - Math.abs(s)) * width * 0.44);
      const tint = ink.clone().lerp(hot, (s === 0 ? 0.24 : 0.006) + 0.64 * t ** 4);
      colors.push(tint.r, tint.g, tint.b);
    }
    for (let j = 0; j < 10; j++) for (const side of [-1, 1]) {
      const l = j / 10, r = (j + 1) / 10;
      point(l,0); point(l,side); point(r,side);
      point(l,0); point(r,side); point(r,0);
    }
  }
  for (let i = 0; i < 15; i++) {
    const t = i / 14;
    feather(0.11 + t * 0.68, -0.17 + t * 0.59, 0.01, 0.48 + t * 1.1, -0.52 + 1.41 * t, -0.15 + t * 0.09, 0.118, -0.24);
    feather(0.035, 0.01, 0.09, 0.52 + 0.77 * t, -0.48 + t * 1.01, -0.05, 0.085, 0.09);
  }
  wing.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  wing.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const wings = [-1, 1].map(side => {
    const mesh = new THREE.Mesh(wing, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }));
    mesh.scale.x = side;
    bird.add(mesh);
    return mesh;
  });
  const body = new THREE.SphereGeometry(1, 14, 10);
  const plumage = new THREE.MeshStandardMaterial({ color: dark, emissive: dark, emissiveIntensity: 0.65 });
  const gilt = new THREE.MeshBasicMaterial({ color: crow ? new THREE.Color(1.4,0.23,0.038) : hot });
  function part(x, y, z, w, h, d, angle, mat = plumage) {
    const mesh = new THREE.Mesh(body, mat);
    mesh.position.set(x, y, z); mesh.rotation.z = angle; mesh.scale.set(w, h, d);
    bird.add(mesh);
  }
  part(0,0,0.14,0.224,0.45,0.24,-0.19);
  part(0.115,0.33,0.22,0.115,0.32,0.127,-0.42);
  part(0.24,0.56,0.23,0.174,0.15,0.165,0);
  part(0.285,0.598,0.389,0.035,0.031,0.024,0,gilt);
  part(0.46,0.55,0.23,0.153,0.04,0.063,-0.12,gilt);
  if (!crow) for (let i = 0; i < 3; i++) part(0.08,0.72 + i * 0.07,0.23,0.026,0.24 + i * 0.04,0.026,1 - i * 0.18,gilt);
  const tails = [];
  for (let i = -3; i <= 3; i++) {
    const len = (crow ? 0.54 : 1.72) * (1 - 0.14 * Math.abs(i));
    const quill = new THREE.Mesh(body, i % 2 === 0 || crow ? plumage : gilt);
    quill.scale.set(0.107, len * 0.56, 0.035);
    bird.add(quill);
    tails.push(quill);
  }
  bird.animate = time => {
    const beat = time * (crow ? 5.4 : 2.56);
    wings.forEach((wing, i) => {
      const s = i ? 1 : -1;
      wing.rotation.z = s * (0.08 + 0.42 * Math.sin(beat));
      wing.rotation.y = s * (0.19 + 0.39 * Math.cos(beat));
    });
    tails.forEach((tail, i) => {
      const a = (i - 3) * 0.21 + Math.sin(beat * 0.7 - i * 0.25) * 0.15;
      tail.rotation.z = a;
      tail.position.set(Math.sin(a) * tail.scale.y, -0.24 - Math.cos(a) * tail.scale.y, 0);
    });
  };
  return bird;
}

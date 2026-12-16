import * as THREE from 'three';
import { random } from './spells.js';
import { noise, worldVertex } from './shaders.js';

// Bake the small architectural details into one draw, including the window lights.
export function masonry() {
  const positions = [], colors = [];
  function quad(a, b, c, d, tint) {
    positions.push(...a, ...b, ...d, ...b, ...c, ...d);
    for (let i = 0; i < 6; i++) colors.push(...tint);
  }
  function post(x, y, z, w, h, depth, tint) {
    const a = x - w / 2, b = x + w / 2, l = z - depth / 2, r = z + depth / 2, top = y + h;
    quad([a,y,r], [b,y,r], [b,top,r], [a,top,r], tint);
    quad([a,y,l], [b,y,l], [b,top,l], [a,top,l], tint);
    quad([a,top,l], [b,top,l], [b,top,r], [a,top,r], tint.map(v => v * 1.42));
    for (const x of [a, b]) quad([x,y,l], [x,y,r], [x,top,r], [x,top,l], tint.map(v => v * 0.61));
  }
  function mesh() {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    return new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  }
  return { quad, post, mesh };
}

export function snowPavilion() {
  const { quad, post, mesh } = masonry();
  const roof = [0.016, 0.024, 0.049], wood = [0.07, 0.025, 0.018], snow = [0.54, 0.65, 0.8];
  post(0, 0.32, 0, 5, 0.3, 4, roof);
  post(0, 0.62, 0, 4.94, 0.058, 4, snow);
  for (let i = -3; i <= 3; i++) {
    post(i * 0.74, -0.38, 1.46, 0.17, 0.71, 0.17, roof);
    post(i * 0.74, 0.65, 1.83, 0.062, 0.59, 0.064, wood);
  }
  post(0, 1.17, 1.83, 4.6, 0.063, 0.061, wood);
  post(0, 0.65, -0.1, 3.62, 1.93, 2.3, wood);
  for (let i = -10; i <= 10; i++) {
    if (i % 4 === 0) continue;
    post(i * 0.166, 1.14, 1.06, 0.14, 1.15, 0.04, [1.26, 0.32 + random(i) * 0.16, 0.039]);
  }
  for (let i = 0; i < 4; i++) post(0, 1.4 + i * 0.22, 1.09, 3.56, 0.032, 0.031, wood);
  for (const side of [-1, 1]) {
    post(side * 2, 0.65, 1.62, 0.16, 2.12, 0.16, wood);
    post(side * 2.33, 1.91, 1.65, 0.025, 0.87, 0.035, wood);
    post(side * 2.33, 1.96, 1.65, 0.26, 0.4, 0.26, [3.5, 0.45, 0.061]);
    post(side * 1.05, 2.41, 0, 0.17, 1.6, 0.17, wood);
  }
  function eaves(y, size) {
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2;
      function tile(f, t, rise) {
        const w = (1 - t) * 2.94 + t * 0.71;
        const x = f * w, z = w * 0.85;
        const curl = 0.59 * f ** 6 * (1 - t) + t ** 1.89 * 1.34;
        return [size * (x * Math.cos(a) - z * Math.sin(a)), y + size * (curl + rise), size * (x * Math.sin(a) + z * Math.cos(a))];
      }
      for (let j = -18; j < 18; j++) {
        const l = j / 18, r = (j + 1) / 18;
        quad(tile(l,0,0), tile(r,0,0), tile(r,0,-0.15), tile(l,0,-0.15), roof);
        for (let k = 0; k < 5; k++) {
          const t = k / 5, b = t + 0.2;
          const shade = 0.39 + 0.13 * Math.cos(a) + 0.22 * random(j * 16 + k);
          quad(tile(l,t,0), tile(r,t,0), tile(r,b,0), tile(l,b,0), snow.map(v => v * shade));
        }
      }
    }
  }
  eaves(2.68, 1);
  eaves(3.89, 0.69);
  post(0, 4.74, 0, 0.13, 0.58, 0.13, roof);
  post(0, 4.96, 0, 0.26, 0.12, 0.26, wood);
  return mesh();
}

export function moonBridge() {
  const { quad, post, mesh } = masonry();
  const stone = [0.059, 0.085, 0.074], cap = [0.156, 0.151, 0.102];
  const deck = x => 0.77 + 4.75 * Math.exp(-0.0086 * x * x);
  const arch = x => Math.abs(x) > 6.5 ? -0.44 : 4.43 * Math.sqrt(Math.max(0, 1 - (x / 6.5) ** 2)) - 0.18;
  for (let i = -48; i < 48; i++) {
    const x = i / 2, next = x + 0.5;
    const a = deck(x), b = deck(next), c = arch(x), d = arch(next);
    const tint = stone.map(v => v * (0.7 + random(i) * 0.25));
    for (const z of [-1.08, 1.08]) {
      quad([x,c,z], [next,d,z], [next,b,z], [x,a,z], tint);
      quad([x,a,z], [next,b,z], [next,b+0.15,z], [x,a+0.15,z], cap);
      quad([x,a+0.78,z], [next,b+0.78,z], [next,b+0.87,z], [x,a+0.87,z], cap);
      if (i % 2 === 0) {
        post(x, a, z, 0.17, 1.06, 0.18, stone);
        post(x, a + 0.99, z, 0.23, 0.17, 0.24, cap);
      }
    }
    quad([x,c,-1.08], [next,d,-1.08], [next,d,1.08], [x,c,1.08], [0.012,0.023,0.024]);
    quad([x,a,-1.08], [next,b,-1.08], [next,b,1.08], [x,a,1.08], cap);
  }
  for (const x of [-13, -8, -3, 3, 8, 13]) {
    const y = deck(x) + 1;
    post(x, y, 1.08, 0.11, 0.68, 0.11, stone);
    post(x, y + 0.47, 1.08, 0.32, 0.42, 0.32, [3.8, 0.81, 0.18]);
    post(x, y + 0.9, 1.08, 0.57, 0.12, 0.57, stone);
  }
  return mesh();
}

export function ridge(layer) {
  const geometry = new THREE.PlaneGeometry(1, 1, 620, 26);
  const pos = geometry.getAttribute('position'), uv = geometry.getAttribute('uv');
  function crags(x) {
    const i = Math.floor(x), t = x - i;
    return (1 - t) * random(i + 7 * layer) + t * random(i + 1 + 7 * layer) - 0.5;
  }
  for (let j = 0; j < pos.count; j++) {
    const x = (uv.getX(j) - 0.5) * 180, f = uv.getY(j);
    const a = x + layer * 19.4;
    const peak = Math.max(0, 15 - Math.abs(a - 21) * 0.92, 11 - Math.abs(a + 18) * 0.76,
      13 - Math.abs(a + 37) * 1.13, 11 - Math.abs(a - 52) * 0.84);
    const detail = crags(a * 0.22) * 4 + crags(a * 0.61) * 1.75 + crags(a * 2.8) * 0.92;
    const h = (6.8 + peak + detail) * (layer ? 1.12 : 1) - 5.1 * Math.exp(-0.009 * x * x);
    const run = x + (1 - f) * Math.cos(a * 0.27) * 1.6;
    pos.setXYZ(j, x + 0.15 * crags(f * 22 + a * 0.27), h * f - 0.38,
      -73 - 32 * layer + (1 - f) * 17 + 3.8 * crags(run * 0.25) + 1.69 * crags(run * 0.83) + random(j) * 0.48);
  }
  geometry.computeVertexNormals();
  return new THREE.Mesh(geometry, new THREE.ShaderMaterial({
    vertexShader: worldVertex,
    uniforms: { uDistance: { value: layer }, uStorm: { value: 0 } },
    fragmentShader: /* glsl */`
      uniform float uDistance, uStorm;
      varying vec3 vWorld, vNormal;
      ${noise}
      void main(){
        vec3 n = normalize(vNormal);
        vec2 p = vec2(vWorld.x + 0.29 * vWorld.y, vWorld.y);
        float glacier = fbm(p * vec2(0.47, 0.23));
        float fault = fbm(p * vec2(2.83, 0.89) + 3. * glacier);
        float rock = smoothstep(0.53, 0.72, fault + 0.16 * n.y + 0.12 * glacier + vWorld.y * 0.009);
        float light = dot(n, normalize(vec3(-sign(p.x+6.), 0.21, -0.07)));
        vec3 snow = mix(vec3(0.17, 0.25, 0.41), vec3(1.32, 0.75, 0.53), smoothstep(0.32, 0.81, light) * smoothstep(4., 18., vWorld.y));
        vec3 col = mix(vec3(0.026, 0.049, 0.1), snow, 0.08 + 0.92 * rock) * (0.52 + 0.7 * glacier);
        float mist = 0.16 + 0.24 * uDistance + 0.6 * exp(-max(vWorld.y, 0.) * 0.28);
        col = mix(col, vec3(0.24, 0.29, 0.4), mist);
        gl_FragColor = vec4(col * (1. - uStorm * 0.72), 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
}

// Long hanging shoots, dense at the branch and sparse at the water.
export function hangingBoughs(willow) {
  const { quad, mesh } = masonry();
  const bark = [0.009, 0.016, 0.018];
  const branch = f => 1.2 + Math.sin(f * 4.3) * 0.64 + f * 2.5;
  for (let i = 0; i < 70; i++) {
    const t = i / 70, next = t + 1 / 70, x = 16 * t, y = branch(t), y2 = branch(next);
    quad([x,y,0], [16*next,y2,0], [16*next,y2+0.48*next,0], [x,y+0.48*t,0], bark);
    for (let n = 0; n < 2; n++) {
      const seed = i * 37 + n, z = random(seed + 46) * 2.6;
      const height = (0.65 + random(seed + 3) ** 1.5 * 5.7) * (0.4 + Math.sin(t * Math.PI));
      const slant = 0.18 + random(seed) * 1.32;
      const point = f => [x - slant * f + 0.11 * Math.sin(7 * f + seed) * f, y - f * height, z * f];
      let last = point(0);
      for (let j = 1; j <= 24; j++) {
        const p = point(j / 24), [a,b,c] = p;
        quad(last, [last[0]+0.018,last[1],last[2]], [a+0.018,b,c], p, bark);
        last = p;
        const w = (j % 2 ? 1 : -1) * (0.07 + random(j + seed) * 0.145);
        const len = 0.17 + random(seed + j * 5) * 0.44;
        const tint = 0.14 + 0.86 * random(seed + j * 13);
        const green = willow ? [0.052, 0.105, 0.039] : [0.009, 0.052, 0.054];
        quad(p, [a+w*0.3-0.025,b-len*0.25,c], [a+w-0.13,b-len,c+0.09], [a+w*0.76-0.025,b-len*0.38,c+0.08], green.map(v => v * tint));
      }
    }
  }
  return mesh();
}

export function cavern() {
  const rock = new THREE.PlaneGeometry(1, 1, 176, 18);
  const pos = rock.getAttribute('position'), uv = rock.getAttribute('uv');
  for (let j = 0; j < pos.count; j++) {
    const u = uv.getX(j) * 2 - 1, v = uv.getY(j), a = u * Math.PI / 2;
    const ledge = 0.36 * Math.cos(17 * a) + 0.22 * Math.sin(58 * a) + 0.14 * Math.cos(87 * a);
    const radius = 13 + 11 * v + ledge + random(j) * 0.58;
    pos.setXYZ(j, radius * Math.sin(a), 0.47 + radius * Math.cos(a) - 0.9 * u,
      -27 + 4.1 * Math.cos(a * 3) + 1.6 * ledge - 6 * v);
  }
  rock.computeVertexNormals();
  return new THREE.Mesh(rock, new THREE.ShaderMaterial({
    vertexShader: worldVertex, side: THREE.DoubleSide,
    fragmentShader: /* glsl */`
      varying vec3 vWorld, vNormal;
      varying vec2 vUv;
      ${noise}
      void main() {
        vec2 p = vec2(vWorld.x, vWorld.y - 0.55 * vWorld.z);
        float rough = fbm(p * vec2(1.5, 0.67));
        float moss = fbm(p * 4.8 + rough * 4.);
        float rim = exp(-vUv.y * 12.) * (0.3 + rough) * moss;
        vec3 col = vec3(0.002, 0.008, 0.017) * (rough + moss);
        col += vec3(0.033, 0.16, 0.17) * rim * (0.35 + abs(vNormal.y));
        gl_FragColor = vec4(col, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
}

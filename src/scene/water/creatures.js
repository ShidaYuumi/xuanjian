import * as THREE from 'three';
import { ease, random } from '../core/spells.js';
import { current, droplets, tau } from '../core/forms.js';
import { pool } from './forms.js';
import { noise } from '../core/shaders.js';

function horn(parent, points, radius, material) {
  const path = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
  const tube = new THREE.TubeGeometry(path, 24, radius, 6, false);
  const pos = tube.getAttribute('position'), v = new THREE.Vector3();
  for (let j = 0; j < pos.count; j++) {
    const t = tube.getAttribute('uv').getX(j);
    v.fromBufferAttribute(pos, j).lerp(path.getPointAt(t), t * 0.98);
    pos.setXYZ(j, v.x, v.y, v.z);
  }
  parent.add(new THREE.Mesh(tube, material));
}

function dragonHead() {
  const head = new THREE.Group();
  const blue = new THREE.MeshStandardMaterial({ color: '#326581', emissive: '#102635', metalness: 0.24, roughness: 0.39 });
  const silver = new THREE.MeshStandardMaterial({ color: '#dfecdf', emissive: '#507986', metalness: 0.15 });
  const gold = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 1.1, 0.18) });
  const sphere = new THREE.SphereGeometry(1, 24, 16);
  function part(material, pos, size) {
    const mesh = new THREE.Mesh(sphere, material);
    mesh.position.set(...pos); mesh.scale.set(...size); head.add(mesh);
    return mesh;
  }
  part(blue, [0, 0, 0], [0.88, 0.76, 0.74]);
  part(blue, [0.74, -0.08, 0], [1.12, 0.38, 0.48]);
  part(silver, [0.82, -0.46, 0], [0.87, 0.14, 0.36]).rotation.z = -0.09;
  part(blue, [1.63, 0.04, 0], [0.32, 0.29, 0.44]);
  for (const s of [-1, 1]) {
    part(gold, [0.48, 0.16, 0.62 * s], [0.17, 0.061, 0.084]).rotation.z = -0.32;
    part(blue, [1.65, 0.22, 0.3 * s], [0.098, 0.056, 0.065]);
    horn(head, [[0.64, 0.22, 0.55 * s], [0, 0.57, 0.6 * s], [-0.83, 0.48, 0.91 * s]], 0.124, silver);
    horn(head, [[-0.23, 0.47, 0.36 * s], [-0.58, 1.12, 0.56 * s], [-1.56, 1.51, 0.66 * s], [-1.96, 2, 0.89 * s]], 0.158, silver);
    horn(head, [[-0.93, 1.33, 0.56 * s], [-1.06, 1.73, 0.6 * s], [-1.38, 1.95, 0.6 * s]], 0.088, silver);
    horn(head, [[1.56, 0.07, 0.32 * s], [2.75, 0.02, 0.96 * s], [3.1, -1.26, 1.3 * s], [2.17, -1.89, 1.15 * s], [1.24, -1.37, 1.8 * s]], 0.042, silver);
    horn(head, [[0.56, -0.37, 0.27 * s], [0.18, -0.81, 0.38 * s], [-0.63, -1.16, 0.54 * s], [-1.54, -0.81, 0.51 * s]], 0.096, silver);
    for (let i = 0; i < 7; i++) {
      const h = 0.38 - i * 0.16;
      horn(head, [[0, h, 0.6 * s], [-0.67, h + 0.22, 0.84 * s], [-1.34, h * 1.6, 0.69 * s],
        [-2.16 + 0.36 * Math.sin(i * 2), h * 1.36 + 0.42, 0.4 * s]], 0.097, i % 3 === 0 ? silver : blue);
    }
  }
  return head;
}

export function lakeDragon(group, ratio) {
  const head = dragonHead();
  const geometry = new THREE.PlaneGeometry(1, 1, 20, 144);
  const pos = geometry.getAttribute('position').setUsage(THREE.DynamicDrawUsage);
  const body = new THREE.Mesh(geometry, new THREE.ShaderMaterial({
    vertexShader: /* glsl */`
      varying vec3 vN;
      varying vec2 vUv;
      void main() {
        vN = normalMatrix * normal; vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: /* glsl */`
      varying vec3 vN;
      varying vec2 vUv;
      ${noise}
      void main() {
        vec2 p = vUv * vec2(21., 134.);
        float row = floor(p.y);
        p.x += 0.5 * mod(row, 2.);
        vec2 cell = fract(p) - 0.5;
        float edge = exp(-abs(cell.y + cell.x * cell.x * 1.7 - 0.28) * 24.);
        float glint = hash(vec2(floor(p.x), row));
        vec3 N = normalize(vN);
        float sheen = 0.5 + 0.5 * dot(N, normalize(vec3(-0.71, 0.79, 0.26)));
        float belly = smoothstep(0.32, 0.96, -sin(vUv.x * 6.283185));
        vec3 c = mix(vec3(0.004, 0.018, 0.039), vec3(0.04, 0.29, 0.37), sheen * sheen + 0.14 * glint);
        c = mix(c, vec3(0.24, 0.44, 0.48) * (0.42 + sheen), belly * 0.68);
        c += vec3(0.31, 0.68, 0.79) * (edge * (0.1 + 0.83 * glint) + pow(sheen, 12.) * 0.77);
        gl_FragColor = vec4(c + vec3(0.38, 0.76, 0.93) * pow(1. - abs(N.z), 3.), 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    side: THREE.DoubleSide,
  }));
  const mane = new THREE.PlaneGeometry(1, 1, 1, 144);
  const fringe = mane.getAttribute('position').setUsage(THREE.DynamicDrawUsage);
  const fin = new THREE.Mesh(mane, new THREE.MeshBasicMaterial({
    color: '#87c6ce', transparent: true, opacity: 0.68, side: THREE.DoubleSide, depthWrite: false,
  }));
  fin.frustumCulled = false;
  body.frustumCulled = false;
  group.add(body, head, fin);
  const whirl = pool(group, '#8adfff', 4), spray = droplets(group, 1350, '#ceffff', ratio);
  const p = new THREE.Vector3(), next = new THREE.Vector3(), axis = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0), u = new THREE.Vector3(), v = new THREE.Vector3();
  return (time, state, camera) => {
    const width = camera.aspect < 0.85 ? 0.59 : 1;
    const lift = ease((time - 0.88) / 3.6);
    function spine(t, point) {
      const a = t * 10.5 + Math.sin(time * 0.68 - t * 4) * 0.34;
      point.set(width * (3.05 + 4.62 * t) * Math.cos(a + 0.92),
        -2.94 + lift * (11.15 - t * 10.12 + 1.25 * Math.sin(2 * a + time * 0.71)),
        -Math.sin(a) * (3.76 + 2.19 * t));
    }
    for (let i = 0; i <= 144; i++) {
      const t = i / 144;
      spine(t, p); spine(t + 0.001, next);
      axis.subVectors(next, p).normalize();
      u.crossVectors(axis, up).normalize();
      v.crossVectors(u, axis);
      const radius = 0.56 * (1 - t ** 1.62) * (0.94 + 0.18 * Math.sin(4 * t));
      next.copy(p).addScaledVector(v, radius * 0.93);
      fringe.setXYZ(i * 2, next.x, next.y, next.z);
      const crest = (i % 3 === 0 ? 0.86 : 0.19) * (1 + 0.18 * Math.cos(t * 54 + time));
      next.addScaledVector(v, radius * crest).addScaledVector(axis, radius * crest * 1.26);
      fringe.setXYZ(i * 2 + 1, next.x, next.y, next.z);
      for (let j = 0; j <= 20; j++) {
        const angle = j * tau / 20;
        next.copy(p).addScaledVector(u, Math.cos(angle) * radius).addScaledVector(v, Math.sin(angle) * radius);
        pos.setXYZ(i * 21 + j, next.x, next.y, next.z);
      }
    }
    fringe.needsUpdate = pos.needsUpdate = true; geometry.computeVertexNormals();
    spine(0, head.position);
    head.rotation.set(0.074, -0.61 + 0.18 * Math.sin(time * 0.63), 0.075 + Math.sin(time) * 0.14);
    head.scale.setScalar(camera.aspect < 0.85 ? 0.91 : 1.09);
    whirl(time, state.reveal * 0.68, 10);
    spray(state.power, (point, a, b, c, d) => {
      const f = (d + time * 0.61) % 1;
      spine(0.64 + a * 0.36, point);
      point.y = f * (1 - f) * (1 + b * 11);
      point.x += f * (c - 0.5) * 4;
      return (1 - f) * 1.17;
    });
  };
}

export function darkRiver(group, ratio) {
  const river = current(group, '#218aa9', { steps: 160, dense: true });
  const spray = droplets(group, 1400, '#8bcce4', ratio);
  const geometry = new THREE.SphereGeometry(1, 30, 18);
  const body = geometry.getAttribute('position');
  for (let i = 0; i < body.count; i++) {
    const x = body.getX(i), y = body.getY(i);
    const tail = ease((-x - 0.7) / 0.3);
    const breadth = 0.37 + x * 0.16;
    const fork = Math.min(1, Math.abs(y) / Math.max(0.01, Math.sqrt(1 - x * x)));
    body.setXYZ(i, x - tail * (0.3 + 0.55 * fork ** 1.8),
      y * breadth + Math.sign(y) * tail * fork * 0.47, body.getZ(i) * (0.21 + x * 0.092) * (1 - tail * 0.86));
  }
  geometry.computeVertexNormals();
  const fish = new THREE.InstancedMesh(geometry, new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: /* glsl */`
      uniform float uTime;
      varying vec3 vLocal;
      varying float vSheen;
      void main() {
        vLocal = position;
        vec3 p = position;
        float stroke = sin(8. * uTime + p.x * 3. + float(gl_InstanceID) * 2.4);
        p.z += stroke * smoothstep(0.23, 1.81, -p.x) * 0.48;
        p.y += stroke * smoothstep(0.5, 1.81, -p.x) * 0.092;
        vSheen = abs(dot(normalize(normalMatrix * mat3(instanceMatrix) * normal), normalize(vec3(-0.3, 0.7, 0.78))));
        gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(p, 1.);
      }`,
    fragmentShader: /* glsl */`
      varying vec3 vLocal;
      varying float vSheen;
      void main() {
        vec2 p = vLocal.xy * vec2(9., 8.);
        float arc = fract(p.x + 0.5 * mod(floor(p.y), 2.)) - 0.66;
        float rim = exp(-abs(arc + 1.35 * pow(abs(fract(p.y) - 0.5), 2.)) * 12.);
        float belly = smoothstep(-0.26, 0.34, -vLocal.y);
        vec3 color = mix(vec3(0.004, 0.032, 0.059), vec3(0.22, 0.42, 0.49), belly * 0.66);
        color += vec3(0.52, 0.74, 0.79) * (0.45 * pow(vSheen, 7.) + rim * 0.17);
        color *= 0.38 + 0.62 * smoothstep(-1.34, 0.03, vLocal.x);
        gl_FragColor = vec4(color, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }), 44);
  const fin = new THREE.BufferGeometry();
  fin.setAttribute('position', new THREE.Float32BufferAttribute([
    0.38, 0.36, 0, -0.39, 0.72, 0, -0.58, 0.29, 0,
    0.33, 0, 0.2, -0.45, -0.37, 0.42, -0.15, -0.24, 0.19,
    0.33, 0, -0.2, -0.45, -0.37, -0.42, -0.15, -0.24, -0.19,
  ], 3));
  const fins = new THREE.InstancedMesh(fin, new THREE.MeshBasicMaterial({ color: '#7aaab0', side: THREE.DoubleSide }), fish.count);
  const eyes = new THREE.InstancedMesh(new THREE.SphereGeometry(0.065, 8, 6).translate(0.67, 0.08, 0.201),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.41, 1.1, 0.31) }), fish.count);
  fish.frustumCulled = false;
  fins.frustumCulled = eyes.frustumCulled = false;
  group.add(fish, fins, eyes);
  const rig = new THREE.Object3D();
  return (time, state, camera) => {
    const width = Math.min(1, camera.aspect * 0.84);
    fish.material.uniforms.uTime.value = time;
    function bend(t, p) {
      const a = 10 * t - 2.1 + time * 0.22;
      p.set(Math.sin(a) * (4 + 7 * t) * width, (1 - t) * 8.9 + 0.7 * Math.sin(a) - 0.68, t * 24 - 16);
    }
    river(time, state.reveal, (t, p, w) => {
      bend(t, p);
      const turn = Math.cos(10 * t - 2.1 + time * 0.22);
      w.set(1.04 * width, (1.51 + t) * state.power * turn, 1.14);
    }, state.power);
    for (let i = 0; i < fish.count; i++) {
      const age = (time * (0.082 + random(i + 27) * 0.055) + i * 0.61803) % 1;
      const a = 10 * age - 2.1 + time * 0.22;
      bend(age, rig.position);
      rig.position.y += Math.sin(age * 16 + i) * 1.41 + 0.35;
      rig.position.z += random(i + 9) * 2.16;
      rig.position.x += Math.cos(i * 5.3 + age * 9) * width * 0.85;
      rig.rotation.set(Math.sin(i + time) * 0.31, -Math.atan2(2.4, (4 + 7 * age) * Math.cos(a)) + 0.12 * Math.sin(time * 6 + i),
        Math.cos(16 * age + i) * 0.44 - 0.15);
      rig.scale.setScalar((0.24 + random(i + 76) * 0.62) * Math.min(1, 0.51 + width) * Math.sin(age * Math.PI) * state.lift);
      rig.updateMatrix();
      fish.setMatrixAt(i, rig.matrix); fins.setMatrixAt(i, rig.matrix); eyes.setMatrixAt(i, rig.matrix);
    }
    fish.instanceMatrix.needsUpdate = fins.instanceMatrix.needsUpdate = eyes.instanceMatrix.needsUpdate = true;
    spray(state.power, (p, a, b, c) => {
      bend((a + time * 0.12) % 1, p);
      p.y += (b - 0.5) * 5; p.z += c;
      return c;
    });
  };
}

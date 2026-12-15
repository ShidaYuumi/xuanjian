import * as THREE from 'three';
import { ease, random } from './spells.js';
import { noise, worldVertex } from './shaders.js';

export const tau = 2 * Math.PI;

// A moving centreline and a transverse vector describe both banks of a current.
export function current(parent, color, { steps = 96, dense = false, reflect = true } = {}) {
  const geometry = new THREE.PlaneGeometry(1, 1, 1, steps);
  const vertices = geometry.getAttribute('position').setUsage(THREE.DynamicDrawUsage);
  const uniforms = {
    uColor: { value: new THREE.Color(color) }, uTime: { value: 0 },
    uPower: { value: 0 }, uExtent: { value: 0 }, uDense: { value: dense },
  };
  const stream = new THREE.Mesh(geometry, new THREE.ShaderMaterial({
    uniforms, vertexShader: worldVertex, side: THREE.DoubleSide, transparent: true, depthWrite: false,
    blending: dense ? THREE.NormalBlending : THREE.AdditiveBlending,
    fragmentShader: /* glsl */`
      uniform vec3 uColor;
      uniform float uTime, uPower, uExtent;
      uniform bool uDense;
      varying vec2 vUv;
      ${noise}
      void main() {
        ${reflect ? '' : 'if (cameraPosition.y < 0.) discard;'}
        vec2 p = vec2(vUv.x * 7., vUv.y * 12. - uTime * 1.55);
        float bulk = fbm(p * vec2(0.56, 1.) + 0.73 * noise(p * 0.64));
        float flow = fbm(p * vec2(1.6, 1.34) + bulk * 3.2);
        float braid = noise(p * vec2(9., 3.7) + flow * 3. + bulk * 6.);
        float x = abs(vUv.x * 2. - 1. + (bulk - 0.5) * 0.57 + (flow - 0.5) * 0.35);
        float bank = (1. - smoothstep(0.54, 1.02, x)) * smoothstep(0., 0.115, min(vUv.x, 1. - vUv.x));
        float edge = exp(-abs(x - 0.68 + (flow - 0.5) * 0.31) * 21.);
        float fade = smoothstep(0., 0.055, vUv.y) * (1. - smoothstep(uExtent - 0.12, uExtent, vUv.y));
        float rip = flow * 0.44 + bulk * 0.42 + braid * 0.23;
        float froth = smoothstep(0.52, 0.83, rip + 0.18 * edge);
        float glitter = pow(braid, 6.) + edge * (0.13 + 0.62 * flow);
        vec3 light = uColor * (0.19 + bulk * 0.58 + flow * flow) + (0.2 + uColor) * (glitter + froth * 0.91);
        float alpha = bank * (0.24 + braid * 0.4 + flow * 0.69 + 0.59 * edge);
        if (uDense) {
          light = mix(uColor * (0.025 + 0.22 * bulk * bulk), light, smoothstep(0.32, 0.85, rip + 0.11 * glitter));
          alpha = bank * (0.73 + rip * 0.46 + edge * 0.44);
        }
        gl_FragColor = vec4(light, clamp(alpha * fade * uPower, 0., 1.));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  stream.frustumCulled = false;
  stream.material.forceSinglePass = true;
  parent.add(stream);
  const p = new THREE.Vector3(), w = new THREE.Vector3();
  return (time, power, path, extent = 1) => {
    stream.visible = power > 0.001;
    if (!stream.visible) return;
    uniforms.uTime.value = time;
    uniforms.uPower.value = power;
    uniforms.uExtent.value = extent;
    for (let i = 0; i <= steps; i++) {
      path(i / steps, p, w);
      const j = 2 * (steps - i);
      vertices.setXYZ(j, p.x - w.x, p.y - w.y, p.z - w.z);
      vertices.setXYZ(j + 1, p.x + w.x, p.y + w.y, p.z + w.z);
    }
    vertices.needsUpdate = true;
  };
}

export function pool(parent, color, swirl = 0) {
  const uniforms = {
    uColor: { value: new THREE.Color(color) }, uTime: { value: 0 },
    uPower: { value: 0 }, uSwirl: { value: swirl },
  };
  const disk = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms, vertexShader: worldVertex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    fragmentShader: /* glsl */`
      uniform vec3 uColor;
      uniform float uTime, uPower, uSwirl;
      varying vec2 vUv;
      ${noise}
      void main() {
        vec2 p = vUv * 2. - 1.;
        float r = length(p), a = atan(p.y, p.x);
        float n = fbm(p * 8. + uTime * 0.12);
        float rings = sin(34. * r - uTime * 3.5 + a * uSwirl + 1.5 * n);
        float foam = noise(p * 53. + n * 8. + uTime);
        float light = 0.3 * n + pow(0.5 + 0.5 * rings, 15.) * (0.1 + foam * 0.94);
        light += pow(foam, 8.) * 1.3 + exp(-r * 7.);
        gl_FragColor = vec4(uColor * light, uPower * (1. - smoothstep(0.18, 1., r)));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  disk.rotation.x = -Math.PI / 2;
  parent.add(disk);
  return (time, power, radius, x = 0, z = 0, y = 0.055) => {
    uniforms.uTime.value = time;
    uniforms.uPower.value = power;
    disk.position.set(x, y, z);
    disk.scale.setScalar(radius);
  };
}

// Particles use an absolute clock so a still frame and a replay follow the same path.
export function droplets(parent, count, color, pixelRatio) {
  const geometry = new THREE.BufferGeometry();
  const positions = new THREE.BufferAttribute(new Float32Array(count * 3), 3).setUsage(THREE.DynamicDrawUsage);
  const sizes = new THREE.BufferAttribute(new Float32Array(count), 1).setUsage(THREE.DynamicDrawUsage);
  const seeds = Array.from({ length: count }, (_, i) => [random(i + 19), random(i + 174), random(i + 803), random(i)]);
  geometry.setAttribute('position', positions);
  geometry.setAttribute('aSize', sizes);
  const uniforms = {
    uPixelRatio: { value: pixelRatio }, uColor: { value: new THREE.Color(color) },
    uPower: { value: 0 }, uRain: { value: 0 },
  };
  const drops = new THREE.Points(geometry, new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */`
      uniform float uPixelRatio, uRain;
      attribute float aSize;
      varying float vAlpha;
      void main() {
        vec4 eye = modelViewMatrix * vec4(position, 1.);
        vAlpha = min(1., aSize);
        gl_PointSize = clamp((118. + uRain * 420.) * uPixelRatio * aSize / max(2., -eye.z), 1., 36.);
        gl_Position = projectionMatrix * eye;
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uColor;
      uniform float uRain, uPower;
      varying float vAlpha;
      void main() {
        vec2 p = gl_PointCoord - 0.5;
        p.x = (p.x + p.y * 0.18 * uRain) * (1. + 15. * uRain);
        float light = pow(max(0., 1. - length(p) * 2.), 1.8);
        gl_FragColor = vec4(uColor * 2., vAlpha * light * uPower);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  drops.frustumCulled = false;
  parent.add(drops);
  const point = new THREE.Vector3();
  return (power, path, rain = 0) => {
    drops.visible = power > 0.001;
    if (!drops.visible) return;
    uniforms.uPower.value = power;
    uniforms.uRain.value = rain;
    for (let i = 0; i < count; i++) {
      const [a, b, c, d] = seeds[i];
      sizes.setX(i, path(point, a, b, c, d));
      positions.setXYZ(i, point.x, point.y, point.z);
    }
    positions.needsUpdate = sizes.needsUpdate = true;
  };
}

export function precipitation(parent, color, pixelRatio, count) {
  const drops = droplets(parent, count, color, pixelRatio);
  return (time, power, rain) => drops(power, (p, a, b, c, d) => {
    const age = (d + time * (0.1 + c * 0.065)) % 1;
    const height = 21 * (1 - age);
    p.set((a - 0.5) * 56 + height * 0.18 + (1 - rain) * Math.sin(9 * b + time * 0.8), height, 10 - b * 44);
    return (0.55 + c) * Math.min(1, age * 6);
  }, rain);
}

export function waterShape(parent, geometry, color) {
  const uniforms = {
    uColor: { value: new THREE.Color(color) }, uTime: { value: 0 }, uPower: { value: 0 },
    uReflection: { value: 0 },
  };
  const shape = new THREE.Mesh(geometry, new THREE.ShaderMaterial({
    uniforms, vertexShader: worldVertex, transparent: true, depthWrite: false,
    fragmentShader: /* glsl */`
      varying vec3 vWorld, vNormal;
      uniform vec3 uColor;
      uniform float uTime, uPower, uReflection;
      ${noise}
      void main() {
        vec3 N = normalize(vNormal), eye = normalize(cameraPosition - vWorld);
        float rim = pow(1. - abs(dot(N, eye)), 1.5);
        vec2 p = vec2(vWorld.x - vWorld.z * 0.6, vWorld.y);
        float n = fbm(p * 0.82 + N.xy + vec2(uTime * 0.14, -uTime * 0.32));
        float caustic = noise(vec2(p.x * 9. + n * 7., p.y * 2.1 - uTime * 1.7) + N.xy * 2.);
        float glint = pow(max(0., dot(reflect(-eye, N), normalize(vec3(-0.5, 0.85, 0.3)))), 16.);
        float vein = pow(1. - abs(caustic - 0.54), 17.);
        vec3 color = uColor * (0.062 + n * n * 0.77 + 1.17 * rim + vein * 0.31);
        color += vec3(0.75, 0.95, 1.) * (rim * rim * 1.25 + glint * 1.6 + pow(caustic, 8.));
        color += vec3(0.67, 0.74, 0.54) * pow(vein, 3.) * smoothstep(0.52, 0.76, n);
        float power = cameraPosition.y < 0. ? max(uPower, uReflection) : uPower;
        if (cameraPosition.y < 0.) color *= 1. + 1.6 * uReflection;
        gl_FragColor = vec4(color, smoothstep(0., 0.37, power * 1.2 - 0.78 + n * 0.7) * (0.77 + rim));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  shape.frustumCulled = false;
  parent.add(shape);
  shape.animate = (time, power, reflection = 0) => {
    uniforms.uTime.value = time;
    uniforms.uPower.value = power;
    uniforms.uReflection.value = reflection;
  };
  return shape;
}

export function radiance(parent, color, rays) {
  const uniforms = {
    uColor: { value: new THREE.Color(color) }, uPower: { value: 0 },
    uTime: { value: 0 }, uRays: { value: rays },
  };
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms, vertexShader: worldVertex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    fragmentShader: /* glsl */`
      uniform vec3 uColor;
      uniform float uPower, uTime, uRays;
      varying vec2 vUv;
      ${noise}
      void main() {
        vec2 p = vUv * 2. - 1.;
        float r = length(p);
        vec2 ray = normalize(p) * 12.;
        float shafts = pow(fbm(ray + uTime * 0.24), 3.) + pow(noise(ray * 6. - uTime * 0.12), 8.) * 0.5;
        float light = exp(-r * 8.) * 1.7 + uRays * shafts * exp(-r * 3.6);
        gl_FragColor = vec4(uColor * light, uPower * (1. - smoothstep(0.56, 1., r)));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  parent.add(glow);
  return (time, power, size, x, y, z) => {
    glow.position.set(x, y, z);
    glow.scale.setScalar(size);
    uniforms.uTime.value = time;
    uniforms.uPower.value = power;
  };
}

export function lotus(parent, base, tip) {
  const flower = new THREE.Group();
  parent.add(flower);
  const petal = new THREE.PlaneGeometry(1, 1, 16, 14);
  const pos = petal.getAttribute('position'), uv = petal.getAttribute('uv');
  const colors = [], dark = new THREE.Color(base), light = new THREE.Color(tip);
  for (let i = 0; i < pos.count; i++) {
    const t = uv.getY(i), x = uv.getX(i) * 2 - 1;
    const width = Math.sin(t * Math.PI) ** 0.79;
    pos.setXYZ(i, x * (0.51 - 0.14 * t) * width, t, (0.27 - 0.17 * x * x) * width + 0.057 * t ** 5);
    const c = dark.clone().lerp(light, 0.67 * t ** 1.95 + 0.27 * t * x * x)
      .multiplyScalar((0.32 + t * 0.74) * (0.92 + 0.079 * Math.cos(22 * x + t) + 0.17 * x));
    colors.push(c.r, c.g, c.b);
  }
  petal.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  petal.computeVertexNormals();
  const petals = new THREE.InstancedMesh(petal, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }), 24);
  petals.frustumCulled = false;
  const bud = new THREE.Object3D();
  flower.add(petals);
  const heart = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.1, 1.2, 0.31) }));
  heart.position.y = 0.24;
  flower.add(heart);
  return (time, amount, size, x, y, z) => {
    flower.position.set(x, y, z);
    flower.scale.setScalar(size);
    flower.rotation.y = 0.06 * time;
    for (let i = 0; i < petals.count; i++) {
      const opening = (1.57 - i * 0.046) * ease(1.64 * amount - i * 0.029);
      bud.rotation.set(0.09 + opening + 0.054 * Math.sin(time * 0.69 + i), i * 2.39996, 0.07 * Math.cos(i * 3), 'YXZ');
      bud.scale.setScalar(1 - i * 0.017 + random(i) * 0.048);
      bud.updateMatrix(); petals.setMatrixAt(i, bud.matrix);
    }
    petals.instanceMatrix.needsUpdate = true;
  };
}

import * as THREE from 'three';
import { random } from './spells.js';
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

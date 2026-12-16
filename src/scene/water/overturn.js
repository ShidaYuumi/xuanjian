import * as THREE from 'three';
import { ease } from '../core/spells.js';
import { noise, worldVertex } from '../core/shaders.js';
import { droplets, radiance } from '../core/forms.js';
import { pool } from './forms.js';

// The crest and its spray follow the same curling profile, from the trough to the lip.
function breaker(group, ratio, rear) {
  const geometry = new THREE.PlaneGeometry(1, 1, 144, 64);
  const pos = geometry.getAttribute('position').setUsage(THREE.DynamicDrawUsage);
  const uniforms = { uTime: { value: 0 }, uPower: { value: 0 } };
  const wave = new THREE.Mesh(geometry, new THREE.ShaderMaterial({
    vertexShader: worldVertex, uniforms, side: THREE.DoubleSide, transparent: true,
    fragmentShader: /* glsl */`
      uniform float uTime, uPower;
      varying vec2 vUv;
      varying vec3 vWorld;
      ${noise}
      void main() {
        float t = vUv.x, bank = vUv.y;
        vec2 p = vec2(t * 10. - uTime * 0.59, bank * 19.);
        float fold = fbm(p * vec2(0.68, 0.83) + 1.6 * noise(p * 0.53));
        float stream = fbm(p * vec2(0.81, 3.3) + 3.2 * fold);
        float bubbles = noise(p * vec2(14., 23.) + stream * 6.);
        float line = pow(1. - abs(stream * 2. - 1.), 12.);
        float lace = 0.36 * fold + stream * 0.48 + bubbles * 0.23;
        float strand = noise(p * vec2(1.73, 10.) + 2.23 * fold);
        float cap = smoothstep(0.68, 1., t + (fold - 0.5) * 0.2);
        float froth = smoothstep(0.68, 0.86, lace + 0.29 * cap
          + 0.23 * (1. - smoothstep(0., 0.08, bank)) + 0.19 * (1. - smoothstep(0., 0.23, t)));
        float lit = 0.46 + 0.4 * smoothstep(0.14, 0.72, t) + 0.21 * strand;
        vec3 deep = mix(vec3(0.001, 0.011, 0.026), vec3(0.012, 0.21, 0.18), fold * fold + 0.37 * line * strand);
        vec3 shade = deep * (0.26 + 1.3 * stream) + vec3(0.004, 0.16, 0.17) * smoothstep(0.41, 0.9, t) * lace;
        vec3 color = mix(shade, vec3(0.51, 0.88, 0.79) * (0.35 + bubbles + 0.42 * line), froth) * lit;
        float torn = smoothstep(0.82, 1., t) * (1. - smoothstep(0.42, 0.68, lace));
        float alpha = smoothstep(0., 0.052, t) * (1. - smoothstep(0.77, 1., bank)) * (1. - torn);
        alpha *= smoothstep(0., 0.22, vWorld.y + 0.16) * smoothstep(0., 0.46, uPower);
        if (alpha < 0.014) discard;
        gl_FragColor = vec4(color, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  wave.material.forceSinglePass = true;
  wave.frustumCulled = false;
  wave.renderOrder = rear ? -2 : -1;
  group.add(wave);
  const spray = droplets(group, rear ? 860 : 2700, '#c3ffe8', ratio);
  const point = new THREE.Vector3();
  return (time, strength, width) => {
    wave.visible = strength > 0.001;
    uniforms.uTime.value = time;
    uniforms.uPower.value = strength;
    const lift = strength * (rear ? 0.45 : 1);
    const curl = ease((strength - 0.21) / 0.79);
    function profile(t, v, p) {
      const swell = 0.18 * Math.sin(v * 16 - time * 1.6) + 0.11 * Math.sin(39 * v + time * 2.1);
      const rough = 0.11 * Math.sin(41 * t + 69 * v - time * 3) + 0.068 * Math.cos(163 * v + t * 71 - time * 5);
      const f = Math.min(1, t / 0.54);
      const lip = Math.max(0, (t - 0.54) / 0.46);
      const fringe = 0.22 * Math.sin(57 * v + time * 1.7) + 0.17 * Math.sin(113 * v - time * 2.3);
      const a = lip * (0.79 + curl * 2.29 + 0.31 * Math.sin(time + 11 * v) + 0.37 * swell + lip ** 3 * fringe);
      const r = 5.8 - 0.51 * a + swell + rough;
      const x = -13.2 * (1 - f) ** 2 + 5.8 * f * (2 - f) + (r * Math.cos(a) - 5.8) * f;
      const y = 5.9 * f ** 2.6 + r * Math.sin(a) + (swell + rough) * f;
      const side = rear ? -1 : 1;
      p.set(side * width * (x + (14 + 5 * t) * v + 3.4 * (1 - curl) + (rear ? 5.2 : -0.4)),
        lift * (y * (1 - 0.98 * v ** 1.09) + 0.21 * Math.sin(14 * t + time) + 0.97 * lip * fringe) - 0.17,
        (rear ? -6.7 : 0.6) - 14 * v + Math.sin(t * 5 + 3 * v) * 0.64 + rough + 2.4 * f ** 4);
    }
    if (wave.visible) {
      for (let j = 0; j <= 64; j++) {
        for (let i = 0; i <= 144; i++) {
          profile(i / 144, 1 - j / 64, point);
          pos.setXYZ(j * 145 + i, point.x, point.y, point.z);
        }
      }
      pos.needsUpdate = true;
    }
    spray(strength * 0.78, (p, a, b, c, d) => {
      const age = (d + time * (0.44 + c * 0.52)) % 1;
      const t = a < 0.64 ? 0.71 + a * 0.45 : (a - 0.64) * 1.96;
      profile(t, a < 0.64 ? b * b * 0.51 : 0, p);
      p.x += (rear ? 1 : -1) * age * width * (1.1 + 3.5 * c);
      p.y += age * (1 - age) * (1.5 + c * 6) - 4.1 * age * age;
      p.z += age * 2.6;
      return (0.44 + b * 0.78 + 0.49 * t ** 6) * (1 - age * age);
    });
  };
}

export function overturn(group, ratio, world) {
  const barge = new THREE.Group();
  barge.name = '君舟';
  group.add(barge);
  world.addBarge(group, barge);
  const rear = breaker(group, ratio, true), front = breaker(group, ratio, false);
  const swell = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 88, 32), new THREE.ShaderMaterial({
    vertexShader: worldVertex, side: THREE.DoubleSide, transparent: true,
    uniforms: { uTime: { value: 0 } },
    fragmentShader: /* glsl */`
      varying vec2 vUv;
      varying vec3 vWorld;
      uniform float uTime;
      ${noise}
      void main() {
        vec2 uv = vUv * 2. - 1.;
        vec2 run = uv * vec2(11., 6.) - vec2(uTime * 0.4, uTime * 0.96);
        float n = fbm(run + 0.97 * noise(run * 0.67));
        float ribbons = fbm(run * vec2(8.6, 1.85) + n * 4.);
        float foam = noise(uv * vec2(227., 164.) + n * 16. + ribbons * 3.);
        float tip = 1. - smoothstep(0., 0.61, length(uv) + n * 0.35 - 0.14);
        vec3 c = mix(vec3(0.002, 0.017, 0.032), vec3(0.018, 0.19, 0.16), n * ribbons + tip * 0.32);
        c += vec3(0.46, 0.91, 0.79) * smoothstep(0.56, 0.89, n * 0.32 + ribbons * 0.39 + foam * 0.25 + tip * 0.37);
        gl_FragColor = vec4(c, smoothstep(0.02, 0.57, vWorld.y) * (1. - smoothstep(0.55, 0.93, length(uv))));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  swell.material.forceSinglePass = true;
  swell.frustumCulled = false;
  group.add(swell);
  const points = swell.geometry.getAttribute('position').setUsage(THREE.DynamicDrawUsage);
  const uv = swell.geometry.getAttribute('uv');
  const glow = radiance(barge, '#ff9944', 0.35);
  const wake = pool(group, '#6ccfb8', 2);
  const splash = droplets(group, 1580, '#beffed', ratio);
  const sparks = droplets(group, 235, '#ffb24f', ratio);
  const lamp = new THREE.Vector3();
  return (t, state, camera) => {
    const width = Math.min(1, camera.aspect * 1.52);
    const rush = ease((t - 1.48) / 2.74);
    const roll = ease((t - 3.46) / 2.28);
    const fall = ease((t - 4.49) / 1.76);
    const strike = Math.sin(Math.PI * ease((t - 4.73) / 2.2));
    rear(t + 1.6, state.power, width);
    front(t, rush, width);

    // Keep the bow just above the water as it rises, then let it plunge through.
    const size = (0.46 + 0.54 * width) * state.reveal;
    const x = width * (-2.6 + 3.56 * rush - 2.42 * fall + 0.18 * Math.sin(t * 1.6));
    const y = 0.08 + 4.58 * rush - 2.42 * fall + (0.06 + 0.16 * fall) * Math.sin(t * 2.5);
    barge.position.set(x, y, 3.57 + fall * 0.34);
    barge.scale.setScalar(size);
    barge.rotation.set(-0.09 + Math.sin(t * 2.4) * 0.09 + 0.33 * roll, -0.22 + 0.36 * roll,
      0.032 * Math.sin(2 * t) + 0.46 * rush + 2.16 * roll + 0.08 * fall * Math.sin(t * 1.72), 'ZYX');
    // The short swell under the hull breaks apart as the boat leaves its crest.
    const support = rush * (1 - ease((t - 3.98) / 1.17));
    swell.visible = support > 0.01;
    if (swell.visible) {
      swell.material.uniforms.uTime.value = t;
      for (let j = 0; j < points.count; j++) {
        const u = uv.getX(j) * 2 - 1, v = uv.getY(j) * 2 - 1;
        const offset = u * 9.8 * width;
        const crest = Math.exp(-5.1 * u * u - 7.8 * v * v);
        const chop = 0.22 * Math.sin(27 * u + 11 * v - t * 4) + 0.14 * Math.sin(57 * v + t * 3.4) + 0.11 * Math.sin(83 * u - t * 7);
        points.setXYZ(j, x + offset - 1.41 * v, support * (4.56 + offset * 0.42 + chop) * crest - 0.18, barge.position.z - v * 5);
      }
      points.needsUpdate = true;
    }
    const lantern = (1 - fall * 0.75) * state.reveal;
    glow(t, lantern * 0.44, 3.6, -0.21, 1.07, 1.1);
    barge.localToWorld(lamp.set(-0.23, 1.11, 0.68));
    world.bargeWake(lamp, lantern);
    wake(t, 0.35 * state.reveal + strike * 0.49, 4.3 + 4 * rush, x, barge.position.z);
    splash(rush * (0.29 + 0.5 * strike), (p, a, b, c, d) => {
      const age = (d + t * (0.69 + c * 0.45)) % 1, spread = (a - 0.5) * (5.6 + age * 5);
      p.set(x + spread, 0.04 + age * (1 - age) * (1.3 + 6.1 * c + 8.3 * strike) + support * (4.54 + spread * 0.39) * Math.exp(-0.098 * spread * spread),
        barge.position.z + (b - 0.5) * 2.22 + 1.27 * age);
      return (0.8 + c) * (1 - age);
    });
    sparks(roll * (0.58 + 0.3 * strike), (p, a, b, c, d) => {
      const age = (d + t * (0.21 + c * 0.15)) % 1;
      p.set(x + (a - 0.5) * (2 + age * 6) - 1.9 * age, 0.36 + age * (2 + b * 4), 4 + Math.sin(c * 19) * age);
      return (0.46 + c) * Math.sin(age * Math.PI);
    });
  };
}

import * as THREE from 'three';
import { ease, random } from '../core/spells.js';
import { current, droplets, radiance, tau } from '../core/forms.js';
import { lotus, pool, precipitation, waterShape } from './forms.js';
import { darkRiver, lakeDragon } from './creatures.js';
import { overturn } from './overturn.js';
import { makeMountain, makeParticles, glowTexture } from '../core/primitives.js';
import {
  worldVertex, waveVertex, riverVertex, streamFragment, mistFragment, abyssFragment,
  moonDropFragment, filamentVertex, filamentFragment, noise,
} from '../core/shaders.js';

function spirit(group, world, color) {
  const figure = waterShape(group, new THREE.BufferGeometry(), color);
  figure.scale.setScalar(3.25);
  world.addSpirit(group, figure);
  return figure;
}

function cloudBank(group, color, count) {
  const geometry = new THREE.PlaneGeometry(1, 1);
  const clouds = Array.from({ length: count }, (_, i) => {
    const cloud = new THREE.Mesh(geometry, new THREE.ShaderMaterial({
      vertexShader: worldVertex, fragmentShader: mistFragment,
      uniforms: { uTime: { value: 0 }, uColor: { value: new THREE.Color(color) }, uOpacity: { value: 0 } },
      transparent: true, depthWrite: false,
    }));
    cloud.rotation.z = (random(i) - 0.5) * 0.39;
    group.add(cloud);
    return cloud;
  });
  return (time, power, y, z, width, height) => {
    clouds.forEach((cloud, i) => {
      cloud.position.set(Math.sin(time * 0.27 + i * 4) * width * 0.24, y + height * 0.14 * Math.sin(i * 5 + time * 0.35), z - i * 1.6);
      cloud.scale.set(width, height, 1);
      cloud.material.uniforms.uTime.value = time * 3 + i * 12;
      cloud.material.uniforms.uOpacity.value = power;
    });
  };
}

function rainfall(group, ratio, morning) {
  const snow = morning && precipitation(group, '#f7fbff', ratio, 1700);
  const rain = precipitation(group, morning ? '#aacaf6' : '#46ffac', ratio, 3700);
  const splash = droplets(group, 1600, morning ? '#cfe3ff' : '#70ffbe', ratio);
  const light = morning && radiance(group, '#ffcb7a', 2.7);
  const clouds = cloudBank(group, morning ? '#ffdec3' : '#04151d', 6);
  const ripples = Array.from({ length: 14 }, () => pool(group, morning ? '#b5dafa' : '#4be6a2'));
  return (t, state, camera) => {
    const fall = morning ? state.lift : state.power;
    if (morning) {
      snow(t * 0.74, state.reveal * (1 - fall), 0);
      light(t, state.power * 0.41, 18, camera.aspect < 0.85 ? 3 : -3, 9.6, -25);
    }
    clouds(t, state.reveal * (morning ? 0.41 * (1 - fall) : 0.92), 16 - state.power * 6, -9, 69, 13);
    rain(t * (morning ? 6.2 : 4.5), fall * (morning ? 0.7 : 0.95), 1);
    splash(fall, (p, a, b, c, d) => {
      const age = (d + t * (1.1 + c)) % 1;
      p.set((a - 0.5) * 37 + age * 0.18, 0.04 + age * (1 - age) * (0.16 + 0.8 * b), -15 + c * 32);
      return (1 - age) * 0.93;
    });
    ripples.forEach((ripple, i) => {
      const age = (t * 0.77 + random(i)) % 1;
      ripple(age * 2, fall * (1 - age) * 0.68, 0.25 + 2.6 * age, (random(i + 41) - 0.5) * 17, random(i + 15) * 12);
    });
  };
}

function slowAbyss(group, ratio) {
  const whirl = pool(group, '#49c9ff', 5);
  const orb = waterShape(group, new THREE.SphereGeometry(1, 48, 32), '#499acb');
  const suspended = droplets(group, 820, '#a1dcff', ratio);
  const currents = Array.from({ length: 4 }, () => current(group, '#9de5ff'));
  return (t, state) => {
    const slowed = 2.2 * (1 - Math.exp(-t * 0.8)) + t * 0.055;
    const y = 2.95 + 8.4 * Math.exp(-t * 0.77) + 0.14 * Math.sin(t * 0.5);
    orb.position.y = y;
    orb.scale.set(1.18, 1.66 - state.lift * 0.38, 1.18);
    orb.animate(slowed, state.power);
    whirl(-slowed, state.reveal, 9.5 * state.reveal);
    currents.forEach((flow, i) => flow(-slowed + i, state.power, (f, p, w) => {
      const a = i * tau / 4 + f * 4.6 - slowed;
      const r = 0.6 + (1 - f) * 7.6;
      p.set(Math.sin(a) * r, 0.12 + f ** 3 * (y - 1.14), Math.cos(a) * r);
      w.set(0.2 * Math.sin(a), 0.22 * (1 - f), 0.2 * Math.cos(a));
    }));
    suspended(state.power, (p, a, b, c, d) => {
      const f = (d + slowed * 0.1) % 1;
      const angle = a * tau + slowed + f * 3;
      p.set(Math.cos(angle) * (1 + b * 6), 0.18 + 12 * (1 - f) ** 3, Math.sin(angle) * (1 + b * 6));
      return 2.6 * c * Math.sin(f * Math.PI);
    });
  };
}

function deepWinter(group, ratio) {
  const crystal = new THREE.CylinderGeometry(0.11, 1, 1, 6, 5);
  const pos = crystal.getAttribute('position');
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i), x = pos.getX(i), z = pos.getZ(i);
    const flare = 1 + Math.max(0, 1 - Math.abs(y - 0.19) * 3) * 0.91;
    pos.setXYZ(i, x * flare, y + x * 0.14 - z * 0.08, z * flare);
  }
  const ice = new THREE.InstancedMesh(crystal, new THREE.ShaderMaterial({
    vertexShader: /* glsl */`
      varying vec3 vWorld;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vWorld = (modelMatrix * instanceMatrix * vec4(position, 1.)).xyz;
        gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.);
      }`,
    fragmentShader: /* glsl */`
      varying vec3 vWorld;
      varying vec2 vUv;
      ${noise}
      void main() {
        vec3 N = normalize(cross(dFdx(vWorld), dFdy(vWorld)));
        vec2 p = vec2(vWorld.x - vWorld.z, vWorld.y);
        float cracks = fbm(p * vec2(3., 1.2));
        float shard = noise(vec2(vUv.x * 72., vUv.y * 2.) + cracks);
        float edge = pow(abs(fract(vUv.x * 6.) * 2. - 1.), 16.);
        float reflection = abs(dot(N, normalize(vec3(-1., 0.75, 0.2))));
        vec3 c = mix(vec3(0.012, 0.045, 0.13), vec3(0.33, 0.76, 1.1), reflection * reflection + shard * 0.16);
        c += vec3(0.7, 1., 1.3) * (edge * 0.72 + pow(cracks, 5.) + pow(vUv.y, 5.) * 0.66);
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }), 115);
  ice.frustumCulled = false;
  group.add(ice);
  const point = new THREE.Object3D();
  const frost = precipitation(group, '#c3eaff', ratio, 1860);
  const wave = pool(group, '#8ceeff', 1);
  const crests = Array.from({ length: 3 }, () => current(group, '#96dbff'));
  return (t, state) => {
    wave(t, state.reveal * 0.68, state.power * 16);
    frost(t, state.lift, 0);
    for (let i = 0; i < ice.count; i++) {
      const a = i * 2.4, r = Math.sqrt(random(i + 12)) * 9;
      const h = (1.4 + 9.6 * random(i + 72) ** 2) * (1 - r / 12) * ease((t - 1.2 - r * 0.26) / 1.8);
      point.position.set(r * Math.sin(a), h * 0.37 - 0.13, r * Math.cos(a));
      point.rotation.set(0.33 * Math.cos(a), a, -0.49 * Math.sin(a));
      point.scale.set(0.21 * h, h, 0.18 * h);
      point.updateMatrix(); ice.setMatrixAt(i, point.matrix);
    }
    ice.instanceMatrix.needsUpdate = true;
    crests.forEach((crest, i) => crest(t + i, state.power * 0.61, (f, p, w) => {
      const angle = tau * f + t * 0.26;
      const r = (4 + i * 2.1) * state.power;
      p.set(r * Math.sin(angle), 0.55 + (1 + Math.sin(angle * 4 + t)) * (1.2 - i * 0.4), r * Math.cos(angle));
      w.set(0, 0.88, 0);
    }));
  };
}

function returningTides(group, ratio) {
  const streams = Array.from({ length: 9 }, () => current(group, '#52bcdb', { dense: true }));
  const ocean = pool(group, '#78d8ff', 9);
  const pressure = droplets(group, 1850, '#bbf8ff', ratio);
  const sea = current(group, '#1960a1', { dense: true });
  return (t, state) => {
    const height = 17 - 7 * state.power;
    sea(t * 0.47, state.power * 0.71, (f, p, w) => {
      p.set((f - 0.5) * 75, height + 1.4 + Math.cos(25 * f - t) * 0.47, -8);
      w.set(0, 1.7, 22);
    });
    streams.forEach((flow, i) => flow(t + i, state.power, (f, p, w) => {
      const a = i * tau / 9 + f * 1.26 + t * 0.17;
      const r = (12.8 - 12.2 * f ** 0.84) * (1.3 - 0.3 * state.lift);
      p.set(Math.cos(a) * r, (height + random(i) * 2.67) * (1 - f ** 1.57) - 0.3, Math.sin(a) * r);
      const width = 1.31 + 0.27 * Math.sin(14 * f + i + t) - 0.54 * f;
      w.set(-Math.sin(a) * width, 0.62 * (1 - f), Math.cos(a) * width);
    }, state.power));
    ocean(t, state.lift, 12);
    pressure(state.lift, (p, a, b, c, d) => {
      const f = (d + t * 0.5) % 1, r = 1 + f * b * 7;
      p.set(r * Math.cos(a * tau), f * (1 - f) * (1 + 9 * c), r * Math.sin(a * tau));
      return 1.45 * (1 - f);
    });
  };
}

function rainBody(group, ratio, world) {
  const body = spirit(group, world, '#5bdddc');
  const drops = droplets(group, 2300, '#6affe6', ratio);
  const left = pool(group, '#91eefd'), right = pool(group, '#63ffcf');
  return (t, state, camera) => {
    const span = camera.aspect < 0.85 ? 2.2 : 4.1;
    const flight = ease((t - 2) / 2.4);
    body.position.x = span * (flight * 2 - 1);
    body.rotation.y = 0.32 - 0.68 * flight;
    body.animate(t, state.reveal * (1 - Math.sin(flight * Math.PI)) * (0.95 + 0.05 * Math.sin(t * 2)));
    left(t, state.reveal * (1 - flight * 0.71), 5, -span);
    right(t, state.lift, 5, span);
    drops(state.power, (p, a, b, c, d) => {
      const f = (a + t * 0.33) % 1;
      p.set((2 * f - 1) * span + (c - 0.5) * 1.4, 0.1 + Math.sin(f * Math.PI) * (4 + b * 5) - d, (b - 0.5) * 3 + Math.sin(f * 9));
      return (0.5 + d) * (0.25 + Math.sin(f * Math.PI) ** 2 * (1 - flight * 0.56));
    }, 0.48);
  };
}

function levelWaters(group, ratio) {
  const line = current(group, '#fff0a9');
  const waves = Array.from({ length: 5 }, () => current(group, '#7ccbf5', { dense: true }));
  const traces = droplets(group, 1450, '#ffe3a2', ratio);
  return (t, state) => {
    const sweep = 26 - 54 * ease((t - 1.2) / 4.4);
    waves.forEach((wave, i) => wave(t + i, state.reveal, (f, p, w) => {
      const x = (f - 0.5) * 49;
      const height = (1 - ease((x - sweep + 2) / 5)) * (2.8 + 1.5 * Math.sin(27 * f + t + i) + Math.sin(53 * f - t)) * state.reveal;
      p.set(x, 0.13 + height * 0.54, i * 3 - 7);
      w.set(0, height * 0.64 + 0.043, 0.63);
    }));
    line(t * 0.29, state.power * 1.6, (f, p, w) => {
      p.set((f - 0.5) * 60, 1.3 + (1 - state.lift) * Math.sin(t) * 0.72, 1);
      w.set(0, 0.075, 0);
    }, state.power);
    traces(state.power, (p, a, b, c, d) => {
      const x = 33 * (a - 0.5), age = (b + t * 0.14) % 1;
      p.set(x, 1.3 + (c - 0.5) * age ** 3 * (0.2 + 6 * Math.exp(-Math.abs(x - sweep))), d * 2);
      return (1 - age) * (0.34 + d);
    });
  };
}

function skyRifts(group, ratio, world) {
  const body = spirit(group, world, '#87b8ee');
  const fissures = Array.from({ length: 6 }, () => ({
    edge: current(group, '#477fca'), dark: current(group, '#010415', { dense: true }), fall: current(group, '#72ceff'),
  }));
  const impact = pool(group, '#84cdff', 3);
  return (t, state, camera) => {
    const width = Math.min(1, camera.aspect * 1.19);
    body.animate(t, state.reveal);
    impact(t, state.power, 7);
    fissures.forEach(({ edge, dark, fall }, i) => {
      const side = i % 2 ? 1 : -1, row = i >> 1;
      const x = side * (3.6 + 4.1 * row) * width, y = 12 - row * 2.6 + side * 0.7;
      const pulse = 0.6 + 0.35 * Math.cos(i * 1.7 + t * 1.55);
      const open = ease((t - i * 0.22) / 2);
      function crack(f, p, w) {
        const jitter = 0.19 * Math.sin(f * 28) + 0.078 * Math.sin(f * 76);
        p.set(x + (f - 0.5) * 5.1 * width, y + (f - 0.5) * side * 1.8 + jitter, -5);
        w.set(0, Math.sin(f * Math.PI) * pulse * open, 0);
      }
      edge(t, open * 1.7, crack);
      dark(t, open, (f, p, w) => { crack(f, p, w); p.z += 0.06; w.y *= 0.71; });
      fall(t * 1.7 + i, open * (0.57 + pulse), (f, p, w) => {
        p.set(x * (1 - f ** 2) + side * Math.sin(f * 5 + t) * f, y * (1 - f) + f * 2.4, -5 + 6 * f);
        w.set((0.31 + pulse) * (1 - 0.66 * f), 0.23 * f, 0);
      }, state.power);
    });
  };
}

function seaWind(group, ratio) {
  const mist = cloudBank(group, '#081c33', 4);
  const veils = cloudBank(group, '#163959', 3);
  const gusts = Array.from({ length: 3 }, () => current(group, '#0c2548', { dense: true }));
  const threads = Array.from({ length: 10 }, (_, i) => current(group, i % 3 ? '#4bbaf9' : '#969bff'));
  const spray = droplets(group, 1100, '#7adfff', ratio);
  return (t, state, camera) => {
    const span = camera.aspect < 0.85 ? 10 : 23;
    const curl = ease((t - 1.7) / 3.5);
    mist(-t * 2.8, state.power, 4.2, -5, 54, 16);
    veils(-t * 2, state.power * 0.66, 2, 2.5, 30, 7);
    gusts.forEach((gust, i) => gust(t + i, state.power * 0.69, (f, p, w) => {
      const x = 2 * f - 1;
      const swell = Math.sin(x * 4.6 - t * 0.7 + i * 0.52);
      p.set(x * span, 2.3 + i * 0.93 + swell * (1.6 + i * 0.31), -6 - i + Math.cos(x * 5 + i));
      w.set(-0.7, 1.9 + 0.7 * swell, 0.2);
    }, state.power));
    threads.forEach((thread, i) => thread(t * 1.7 + i, curl * (0.32 + 0.31 * random(i)), (f, p, w) => {
      const x = 2 * f - 1;
      // Tighten the spiral near the sails, then trail off across the water.
      const a = 3.1 * Math.atan(x * 4) - t * 0.87 + i * 0.17 + (i % 3) * 2.1;
      const radius = 1.1 + 0.48 * Math.sin(i * 3.8 + x * 4) + 0.75 * Math.cos(x * 2);
      p.set(x * span, 2.6 + 0.9 * Math.sin(x * 5 - t * 0.58) + radius * Math.sin(a),
        -3 + 2.1 * radius * Math.cos(a));
      w.set(0, 0.028 + 0.065 * Math.sin(a + i) ** 2, 0.04);
    }, curl));
    spray(state.power, (p, a, b, c, d) => {
      const f = (a + t * (0.15 + 0.15 * d)) % 1;
      const x = 2 * f - 1;
      p.set(x * span, 0.4 + c * (2.2 + 1.8 * Math.sin(x * 5 - t + b)), 2 - b * 9);
      return (0.3 + 0.85 * d) * Math.sin(f * Math.PI);
    });
  };
}

function greyDawn(group, ratio, world) {
  const body = spirit(group, world, '#636973');
  body.rotation.y = Math.PI;
  const fog = cloudBank(group, '#38414a', 5);
  const undercurrent = pool(group, '#a4abba', 4);
  const star = radiance(group, '#eff5ff', 2.8);
  const streams = Array.from({ length: 8 }, () => current(group, '#b1bfd2'));
  const beads = droplets(group, 760, '#dde6f1', ratio);
  return (t, state) => {
    const sink = ease((t - 3.1) / 3.1);
    const stopped = 2 * (1 - Math.max(0, 1 - t / 4) ** 2);
    body.animate(t, state.reveal * (1 - sink * 0.14));
    fog(stopped, state.power * 0.65, 5, -1, 58, 21);
    undercurrent(-t * 0.29, sink, 9);
    star(t, state.power * (0.85 - sink * 0.42), 4, 0, 5.79, 0.43);
    streams.forEach((stream, i) => stream(stopped + i, state.power * (0.89 - sink * 0.56), (f, p, w) => {
      const a = i * tau / 8 + 0.46 * f;
      const r = f * (6.5 + 3 * sink + Math.sin(i));
      p.set(Math.cos(a) * r, 5.79 * (1 - f * f) + 0.34 * Math.sin(f * 4), 0.43 + Math.sin(a) * r * 0.7);
      w.set(-Math.sin(a) * f * 0.54, 0.03 + 0.55 * f, Math.cos(a) * f * 0.54);
    }, state.power));
    beads(state.power * 0.86, (p, a, b, c, d) => {
      const f = (b + stopped * 0.51) % 1;
      const r = 2.1 + c * 7 + f * 1.5;
      p.set(Math.cos(a * tau) * r, f * (1 - f) * (4 + 22 * d), Math.sin(a * tau) * r);
      return (0.5 + c) * Math.sin(f * Math.PI);
    });
  };
}

function livingSpring(group, ratio) {
  const flower = lotus(group, '#d42964', '#fff2d4');
  const spring = pool(group, '#52f4c7', 2);
  const spray = droplets(group, 2850, '#77ffdb', ratio);
  const glow = radiance(group, '#ffcf7f', 1.25);
  const clouds = cloudBank(group, '#acd2d7', 4);
  const rain = droplets(group, 1000, '#b9f8e7', ratio);
  return (t, state) => {
    const bloom = ease((t - 2.4) / 3.8);
    const height = state.power * (1.53 + 0.11 * Math.sin(t * 1.4));
    flower(t, bloom, 3.6 * state.lift, 0, height, 0);
    glow(t, bloom * 0.37, 5, 0, height + 1.7, -1);
    spring(t, state.reveal, 9 * state.reveal);
    clouds(t, bloom * 0.26, 8.3, -0.3, 23, 4.7);
    rain(bloom * 0.56, (p, a, b, c, d) => {
      const age = (a + t * (0.46 + 0.19 * d)) % 1;
      const r = (2.3 + c * 2.1) * (1 + Math.sin(age * 2.3) * 0.53);
      p.set(Math.cos(b * tau) * r, (1 - age ** 1.46) * 8.4, Math.sin(b * tau) * r);
      return (0.54 + d * 0.67) * Math.sin(age * Math.PI);
    }, 0.67);
    spray(state.power * (1 - bloom * 0.48), (p, a, b, c, d) => {
      const f = (a + t * (0.36 + 0.19 * d)) % 1;
      const angle = tau * b, radius = f * (1 + c * 5.5) + 0.27 + bloom * c * 1.85;
      p.set(Math.cos(angle) * radius, f * (1 - f) * (10 + 20 * c) * (1 - bloom * 0.35), Math.sin(angle) * radius);
      return (0.46 + d * 0.99) * (1 - 0.7 * bloom * Math.max(0, Math.sin(angle)));
    });
  };
}

function secretValley(group, ratio) {
  const cliffs = [-1, 1].map(side => {
    const cliff = makeMountain(69 + side, 5.8, 24, 5, '#191830');
    group.add(cliff); return cliff;
  });
  const fog = cloudBank(group, '#858999', 5);
  const springs = Array.from({ length: 7 }, () => current(group, '#bdcad7'));
  const rain = droplets(group, 1540, '#b5d2da', ratio);
  const gleam = pool(group, '#6decd6', 2);
  return (t, state, camera) => {
    const gap = 13.6 - state.power * 4.05 + 0.37 * Math.sin(t * 0.62);
    cliffs.forEach((cliff, i) => cliff.position.set((i ? 1 : -1) * gap, (state.reveal - 1) * 24, -4));
    springs.forEach((spring, i) => spring(t * 1.4 + i, state.reveal * 0.77, (f, p, w) => {
      const a = i * tau / springs.length + 0.33 * Math.sin(t * 0.4 + i);
      const r = f * (3.9 + 1.5 * Math.sin(i + t * 0.54));
      p.set(Math.cos(a) * r, (1 - (2 * f - 1) ** 2) * (5.1 + 1.57 * Math.cos(i)) * state.power, Math.sin(a) * r - 1);
      w.set(0.22 + f * 0.65, 0.07, 0.22);
    }, state.reveal));
    rain(state.lift * 0.64, (p, a, b, c, d) => {
      const f = (d + t * 0.65) % 1;
      p.set((a - 0.5) * 9.7, 6.3 * (1 - f * f), b * 5 - 2);
      return (0.35 + c) * Math.sin(f * Math.PI);
    }, 0.82);
    fog(t, state.power * 0.35, 2.5, 5, camera.aspect < 0.85 ? 12 : 15, 6.5);
    gleam(t * 0.36, state.reveal * 0.22 + state.lift * 0.64, 7, 0, -1);
  };
}

function revealLight(group, ratio, world) {
  const sun = radiance(group, '#ffcd77', 7);
  const light = spirit(group, world, '#ffbe67');
  const motes = droplets(group, 2100, '#ffc674', ratio);
  const flare = pool(group, '#ffd279', 0);
  const beams = Array.from({ length: 24 }, () => current(group, '#ffe1a0', { steps: 12 }));
  return (t, state) => {
    const y = 0.5 + 3.75 * state.power;
    const pulse = 0.94 + 0.06 * Math.cos(t * 2);
    light.position.y = state.power * 0.79; light.position.z = 1;
    light.renderOrder = 2;
    light.animate(t, state.power);
    sun(t, state.lift * pulse * 0.49, 20, 0, y, -0.6);
    flare(t, state.lift, 8);
    beams.forEach((ray, i) => ray(t * 0.3 + i, state.lift * (0.19 + random(i) * 0.7), (f, p, w) => {
      const angle = i * tau / beams.length + random(i) * 0.28 + 0.038 * t;
      const length = f * (5 + random(i + 45) * 21);
      p.set(length * Math.cos(angle), y + length * Math.sin(angle), length * (random(i + 11) - 0.5));
      const width = 0.03 + f * random(i + 8) * 0.5;
      w.set(-Math.sin(angle) * width, Math.cos(angle) * width, 0);
    }, state.lift));
    motes(state.reveal, (p, a, b, c, d) => {
      const age = (a + t * 0.13) % 1, r = 18 * (1 - age) ** 2;
      p.set(Math.cos(b * tau) * r, y + Math.sin(b * tau) * r, (d - 0.5) * r);
      return c * 1.72 * Math.sin(age * Math.PI);
    });
  };
}

function primalShell(group, ratio, world) {
  const body = spirit(group, world, '#598eaa');
  body.name = '元胎法身';
  const geometry = new THREE.SphereGeometry(1, 84, 64);
  const pos = geometry.getAttribute('position');
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i), radius = 3.38 * (1 - 0.19 * y);
    pos.setXYZ(i, pos.getX(i) * radius, y * 4.42, pos.getZ(i) * radius);
  }
  geometry.computeVertexNormals();
  const shell = new THREE.Mesh(geometry, new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uPower: { value: 0 } },
    vertexShader: worldVertex, transparent: true, depthWrite: false,
    fragmentShader: /* glsl */`
      varying vec3 vWorld, vNormal;
      uniform float uTime, uPower;
      ${noise}
      void main() {
        vec3 N = normalize(vNormal), eye = normalize(cameraPosition - vWorld);
        float rim = 1. - clamp(dot(N, eye), 0., 1.);
        vec2 p = N.xy * vec2(3.7, 4.8) + vec2(N.z, 0.22 * uTime);
        float silk = fbm(p + fbm(p * 0.76 - uTime * 0.12) * 2.2);
        float pearl = fbm(p * vec2(3.4, 1.7) + silk * 3.2 - uTime * 0.16);
        float threads = pow(1. - abs(sin(23. * silk + pearl * 4.)), 12.);
        float edge = pow(rim, 2.2) + 0.24 * pow(rim, 0.65);
        float glint = pow(max(0., dot(reflect(-eye, N), normalize(vec3(-0.64, 0.8, 0.34)))), 34.);
        vec3 col = mix(vec3(0.018, 0.062, 0.097), vec3(0.37, 0.55, 0.7), pearl);
        col += vec3(0.51, 0.82, 1.04) * (edge + glint * 0.72 + threads * rim * 0.95);
        col += vec3(1.14, 0.94, 0.58) * pow(rim, 4.) * (0.76 + silk);
        gl_FragColor = vec4(col, uPower * min(1., 0.035 + 0.19 * pearl + 0.84 * edge + glint));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  shell.name = '元胎';
  shell.renderOrder = 1;
  group.add(shell);
  const breath = radiance(group, '#e4e1d6', 2.6);
  const filaments = Array.from({ length: 9 }, (_, i) => current(group, i % 3 ? '#9bc6db' : '#ffe3b4'));
  const foam = droplets(group, 2100, '#d7f7ff', ratio);
  const waters = [-1, 1].map(() => current(group, '#72dbda'));
  const landing = pool(group, '#74dfce', 3);
  const origin = pool(group, '#a0bdc8', 1);
  return (t, state, camera) => {
    const narrow = camera.aspect < 0.85;
    const gather = ease((t - 0.56) / 1.72);
    const split = ease((t - 2.67) / 0.95);
    const journey = ease((t - 3.16) / 1.96);
    const reform = ease((t - 4.46) / 1.43);
    const intact = 1 - split + reform;
    const travel = narrow ? 1.26 : 3.58;
    const x = travel * (journey - 0.84) + Math.sin(journey * Math.PI) * travel * 0.77;
    const z = 1.37 - 3.3 * journey;
    const y = 4.94 + 0.16 * Math.sin(t * 1.45) + 0.42 * Math.sin(journey * Math.PI);
    const size = (narrow ? 0.86 : 1) * (1 + 0.018 * Math.sin(t * 2.3));
    body.position.set(x, y - 2.78, z);
    body.scale.setScalar(narrow ? 2.64 : 2.85);
    body.rotation.y = 2.58 + 0.68 * journey;
    body.animate(t, state.reveal * intact);
    shell.position.set(x, y, z);
    shell.scale.setScalar(size * (0.11 + 0.89 * gather) * (1 + 0.34 * split * (1 - reform)));
    shell.material.uniforms.uPower.value = gather * intact;
    shell.material.uniforms.uTime.value = t;
    breath(t, state.reveal * (0.72 - 0.58 * gather) * intact, 3.36, x + 0.17, y + 1.94, z + 0.39);
    filaments.forEach((stream, i) => stream(t * 0.69 + i, (0.22 + 0.29 * gather) * state.reveal * intact, (f, p, w) => {
      const a = i * tau / filaments.length + t * 0.47 + f * 4.82;
      const v = Math.cos(f * Math.PI);
      const r = Math.sin(f * Math.PI) * (3.48 - 0.64 * v + 0.12 * Math.sin(f * 13 + t + i)) * size * gather;
      p.set(x + Math.cos(a) * r, y + 1.94 * (1 - gather) + 4.48 * size * v * gather, z + Math.sin(a) * r);
      const width = 0.042 + 0.13 * Math.sin(f * Math.PI) ** 2;
      w.set(Math.sin(a) * width, 0.081, -Math.cos(a) * width);
    }, ease((t - 0.15) / 2)));
    foam(state.reveal, (p, a, b, c, d) => {
      const age = (d + t * 0.105) % 1;
      const angle = a * tau + t * 0.58 + age * 4.1;
      const burst = Math.sin(Math.PI * ease((t - 2.66 - d * 0.37) / 3.16));
      const v = Math.cos(age * Math.PI);
      const r = gather * (Math.sin(age * Math.PI) * (3.43 - 0.62 * v) * size + 0.35 * b);
      const flight = ease((t - 2.9 - b * 1.41) / 1.92);
      const arc = Math.sin(flight * Math.PI);
      const shift = travel * (flight - 0.84) + arc * travel * 0.77;
      p.set(x + Math.cos(angle) * r, y + 4.44 * size * v * gather + 1.94 * (1 - gather), z + Math.sin(angle) * r);
      p.x += burst * (shift - x + Math.cos(angle) * (1.6 - r + 2.3 * c));
      p.y += burst * (2.7 * arc - 1.4 - 2.4 * v + (c - 0.5) * 3.6);
      p.z -= burst * 4.2 * arc;
      return (0.24 + 0.76 * b + burst * 0.52) * Math.sin(age * Math.PI);
    });
    waters.forEach((water, i) => water(t * 1.52 + i * 3, reform * 0.58, (f, p, w) => {
      const a = Math.PI * (0.034 + f * 0.86);
      const r = (narrow ? 4.24 : 5.14) * Math.sin(a) + 0.18 * Math.sin(t * 1.31 + f * 13);
      p.set(x + (i ? 1 : -1) * r, y + 4.18 - 9.73 * f ** 1.6, z - 2.1 + f * 4.8);
      w.set(0.3 + 0.72 * f, 0.49 * (1 - f), 0.14);
    }, reform));
    origin(-t, state.reveal * (1 - reform * 0.87), 5.4, -0.84 * travel, 1.37);
    landing(t, (0.28 * gather + 0.72 * reform) * intact, 7, x, z);
  };
}

function darkMist(group, ratio, world) {
  const body = spirit(group, world, '#0d5548');
  const ink = cloudBank(group, '#020b11', 8);
  const foam = droplets(group, 2030, '#65ffad', ratio);
  const bands = Array.from({ length: 6 }, () => current(group, '#14524c', { dense: true }));
  return (t, state) => {
    body.animate(t, state.reveal);
    ink(t, state.power, 3.8, 2, 26, 13);
    bands.forEach((band, i) => band(t * 0.47 + i, state.power, (f, p, w) => {
      const a = i * tau / 6 + f * 5.6 - t * 0.45;
      const r = 7 - Math.sin(f * 2.4) * 4.6;
      p.set(Math.sin(a) * r, f * 9 * state.power + Math.sin(4 * a + t) * 0.39, Math.cos(a) * r);
      w.set(0, 1.72 - f * 0.5, 0.32);
    }));
    foam(state.lift, (p, a, b, c, d) => {
      const f = (a + t * 0.16) % 1, angle = tau * b - t * 0.45 + f;
      const r = 3.32 + c * 2.5 + Math.sin(f * 6);
      p.set(r * Math.sin(angle), f * f * 11, r * Math.cos(angle));
      return d * 1.62 * Math.sin(f * Math.PI);
    });
  };
}

function twoSprings(group, ratio, world) {
  const forms = ['#50c6ff', '#6fffc1'].map(color => ({
    body: spirit(group, world, color), spring: pool(group, color), echo: current(group, color),
  }));
  return (t, state, camera) => {
    const narrow = camera.aspect < 0.85;
    const span = (narrow ? 2.08 : 3.85) * state.power;
    forms.forEach(({ body, spring, echo }, i) => {
      const side = i ? 1 : -1;
      const x = side * span;
      body.scale.setScalar(narrow ? 2.74 : 3.25);
      body.position.set(x, 0.1 + Math.sin(t * 1.5 + i * Math.PI) * 0.09, side * 0.83);
      body.rotation.y = -side * 0.54;
      body.animate(t + i * 2, i ? state.power : state.reveal);
      spring(t + 1.2 * i, state.power, 6.7, x, side * 0.83);
      echo(t + i, state.lift, (f, p, w) => {
        p.set(x * (1 - 2 * f), 0.23 + Math.sin(f * Math.PI) * (2.7 + 1.4 * Math.sin(t + i * Math.PI)), 2.4 * side * Math.sin(f * Math.PI));
        w.set(0, 0.17 + 0.12 * Math.sin(12 * f + t * 3), 0);
      });
    });
  };
}

function concealedReflection(group, ratio, world) {
  const body = spirit(group, world, '#71ffd5');
  const shadow = spirit(group, world, '#55b2a3');
  const curtains = Array.from({ length: 7 }, () => current(group, '#24bd92', { steps: 132, reflect: false }));
  const ripples = pool(group, '#64ecbb', 0);
  return (t, state, camera) => {
    const depart = ease((t - 1.6) / 2.76);
    body.position.x = (camera.aspect < 0.85 ? 2.6 : 5.36) * depart;
    body.position.z = -3.4 * depart;
    body.animate(t, state.reveal * (1 - ease((t - 2.61) / 1.82)));
    shadow.animate(t * 0.17, 0.63 * Math.sin(depart * Math.PI), depart);
    curtains.forEach((curtain, i) => curtain(t + i * 0.2, state.power * (0.16 - 0.009 * i), (f, p, w) => {
      const a = (f - 0.5) * 4.2 + 0.34 * Math.cos(t + i);
      const r = 2.7 + i * 0.79;
      const height = (7.8 - i * 0.57 + Math.sin(a * 4 - t + i)) * ease((t - 0.48 - i * 0.36) / 1.71);
      p.set(Math.sin(a) * r, height * 0.5 + 0.3, r * Math.cos(a));
      w.set(0.3 * Math.sin(a * 4 + t), -height * 0.55, 0.33);
    }));
    ripples(t * 0.28, state.power * 0.39, 10);
  };
}

function purifyingDew(group, ratio) {
  const geometry = new THREE.SphereGeometry(1, 64, 40);
  const pos = geometry.getAttribute('position');
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const r = 0.83 - y * 0.39;
    pos.setXYZ(i, pos.getX(i) * r, y * 1.13 + 0.67 * Math.max(0, y) ** 4, pos.getZ(i) * r);
  }
  geometry.computeVertexNormals();
  const dew = waterShape(group, geometry, '#23c4a2');
  const lights = ['#3aafff', '#ff6928', '#dee8ff'].map(color => current(group, color));
  const shine = radiance(group, '#5df7cb', 1.71);
  const traces = droplets(group, 1140, '#87ffdf', ratio);
  const ripples = pool(group, '#5af5c4');
  return (t, state) => {
    const y = 4.35 + 0.21 * Math.sin(t);
    dew.scale.setScalar(state.lift * 1.93); dew.position.y = y;
    dew.animate(t * 0.8, state.power);
    shine(t, state.lift * 0.36, 8, 0, y, -1);
    ripples(t, state.power, 7);
    lights.forEach((light, i) => light(t + i, state.reveal * (1 - state.lift * 0.78), (f, p, w) => {
      const a = i * tau / 3 + f * 4.85 + t * 0.68;
      const r = 1.4 + (1 - f) * 7;
      p.set(r * Math.cos(a), y * f + Math.sin(f * Math.PI) * Math.sin(a) * 1.8, r * Math.sin(a));
      w.set(0, 0.58 - 0.23 * f, 0);
    }));
    traces(state.power, (p, a, b, c, d) => {
      const age = (d + t * 0.18) % 1, r = 1 + age * c * 5;
      p.set(Math.cos(a * tau) * r, y * (1 - age * age) + (b - 0.5) * 4, Math.sin(a * tau) * r);
      return 1.6 * b * Math.sin(age * Math.PI);
    });
  };
}

function streamGeometry(columns, rows) {
  const geometry = new THREE.PlaneGeometry(1, 1, columns, rows);
  geometry.getAttribute('position').setUsage(THREE.DynamicDrawUsage);
  return geometry;
}

function streamMaterial(color, kind = 0) {
  return new THREE.ShaderMaterial({
    vertexShader: worldVertex, fragmentShader: streamFragment,
    uniforms: {
      uTime: { value: 0 }, uPower: { value: 0 }, uKind: { value: kind },
      uColor: { value: new THREE.Color(color) },
    },
    transparent: true, side: THREE.DoubleSide, depthWrite: false,
    blending: kind === 2 ? THREE.AdditiveBlending : THREE.NormalBlending,
  });
}

function rings(parent, count, color) {
  const ripples = new THREE.Group();
  parent.add(ripples);
  const geometry = new THREE.RingGeometry(0.993, 1, 192);
  for (let i = 0; i < count; i++) {
    const ring = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({
      color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    ring.rotation.x = -Math.PI / 2;
    ripples.add(ring);
  }
  return (time, power, x, z) => {
    ripples.position.set(x, 0.025, z);
    ripples.children.forEach((ring, i) => {
      const phase = (time * 0.18 + i / count) % 1;
      ring.scale.setScalar(0.12 + phase * 7);
      ring.material.opacity = (1 - phase) ** 1.7 * power * 0.55;
    });
  };
}

function makeFishing(group, pixelRatio) {
  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.55, 48, 32), new THREE.ShaderMaterial({
    vertexShader: worldVertex, fragmentShader: moonDropFragment, transparent: true, depthWrite: false,
    uniforms: { uTime: { value: 0 }, uPower: { value: 0 } },
  }));
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color: '#efca7e', blending: THREE.AdditiveBlending, depthWrite: false }));
  glow.scale.set(5.5, 5.5, 1); orb.add(glow); group.add(orb);
  const positions = new THREE.BufferAttribute(new Float32Array(120 * 3), 3).setUsage(THREE.DynamicDrawUsage);
  const line = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', positions),
    new THREE.LineBasicMaterial({ color: '#ffe6ac', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  line.frustumCulled = false; group.add(line);
  const strands = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1, 1, 96), new THREE.ShaderMaterial({
    vertexShader: filamentVertex, fragmentShader: filamentFragment, side: THREE.DoubleSide,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uFocus: { value: orb.position }, uTime: { value: 0 }, uPower: { value: 0 } },
  }), 26);
  strands.frustumCulled = false; group.add(strands);
  const particles = makeParticles(1250, 1, '#ffbf56', pixelRatio); group.add(particles);
  particles.material.uniforms.uFocus.value = orb.position;
  const updateRings = rings(group, 6, '#dab777');
  const hand = new THREE.Vector3();
  return (time, state, camera, { boat, moon, focus }, pointer) => {
    const lift = state.lift * (5.05 + 0.16 * Math.sin(time * 1.4));
    // Intersect the ray to the mirrored moon with the lake at y = 0.
    const hit = camera.position.y / (camera.position.y + moon.y);
    const reach = camera.aspect < 0.85 ? 1.65 : 2.82;
    const x = THREE.MathUtils.lerp(THREE.MathUtils.lerp(camera.position.x, moon.x, hit), reach + pointer.x * 0.9, state.lift);
    const z = THREE.MathUtils.lerp(THREE.MathUtils.lerp(camera.position.z, moon.z, hit), -6, state.lift);
    orb.position.set(x, 0.06 + lift, z);
    focus.copy(orb.position);
    orb.scale.set(1.04, 0.17 + state.lift * 0.87, 1.04);
    orb.material.uniforms.uTime.value = time;
    orb.material.uniforms.uPower.value = ease(state.lift * 3);
    glow.material.opacity = state.lift * 0.36;
    boat.localToWorld(hand.set(1.018, 0.81, 0.17));
    for (let i = 0; i < positions.count; i++) {
      const t = i / (positions.count - 1);
      const arch = Math.sin(t * Math.PI);
      positions.setXYZ(i, THREE.MathUtils.lerp(hand.x, x, 1 - (1 - t) ** 2) + arch * pointer.x * 0.5,
        THREE.MathUtils.lerp(hand.y, orb.position.y, t) + arch * (4.6 + lift * 0.13),
        THREE.MathUtils.lerp(hand.z, z, t) - arch * 2.8);
    }
    positions.needsUpdate = true;
    line.geometry.setDrawRange(0, Math.max(2, Math.floor(ease(time / 2) * positions.count)));
    line.material.opacity = state.reveal * 0.8;
    strands.material.uniforms.uTime.value = time;
    strands.material.uniforms.uPower.value = state.lift;
    particles.material.uniforms.uTime.value = time;
    particles.material.uniforms.uPower.value = state.lift;
    updateRings(time, ease((time - 1.85) / 0.5), x, z);
  };
}

function makeAbyss(group, pixelRatio) {
  const funnel = new THREE.CylinderGeometry(1, 1, 1, 160, 64, true);
  const vertices = funnel.getAttribute('position');
  for (let i = 0; i < vertices.count; i++) {
    const depth = 1 - funnel.getAttribute('uv').getY(i);
    const radius = 5.8 * (1 - depth) ** 2 + 0.35 * depth;
    vertices.setXYZ(i, vertices.getX(i) * radius, -24 * depth ** 2, vertices.getZ(i) * radius);
  }
  const interior = new THREE.Mesh(funnel, new THREE.ShaderMaterial({
    vertexShader: worldVertex, fragmentShader: abyssFragment, side: THREE.BackSide,
    uniforms: { uTime: { value: 0 } },
  }));
  interior.position.set(0, 0, -12); group.add(interior);
  const disk = new THREE.Mesh(new THREE.CircleGeometry(2.5, 64), new THREE.MeshBasicMaterial({ color: '#01050a', side: THREE.DoubleSide }));
  disk.rotation.x = -Math.PI / 2; disk.position.set(0, -23.8, -12); group.add(disk);
  const particles = makeParticles(1200, 2, '#86d9e1', pixelRatio); group.add(particles);
  return (time, state) => {
    interior.scale.set(state.power, 1, state.power);
    interior.material.uniforms.uTime.value = time;
    disk.scale.setScalar(state.power);
    particles.material.uniforms.uTime.value = time;
    particles.material.uniforms.uPower.value = state.power;
  };
}

function makeSea(group, pixelRatio) {
  const geometry = new THREE.PlaneGeometry(1, 1, 384, 26);
  const waves = Array.from({ length: 5 }, () => {
    const material = streamMaterial('#61cacb', 1);
    material.vertexShader = waveVertex;
    material.uniforms.uSwell = { value: 0 };
    const wave = new THREE.Mesh(geometry, material);
    const spray = makeParticles(1450, 4, '#dbfaff', pixelRatio);
    Object.assign(spray.material.uniforms, {
      uSwell: material.uniforms.uSwell,
      uTime: material.uniforms.uTime,
      uPower: material.uniforms.uPower,
    });
    spray.renderOrder = 1;
    wave.add(spray);
    wave.frustumCulled = false; group.add(wave);
    return wave;
  });
  return (time, state) => waves.forEach((wave, i) => {
    const phase = (time * 0.073 + i / 5) % 1;
    wave.position.z = -70 + phase * 78;
    wave.material.uniforms.uSwell.value = state.power * (1 - ease((phase - 0.83) / 0.16));
    wave.material.uniforms.uTime.value = time + i * 4;
    wave.material.uniforms.uPower.value = wave.material.uniforms.uSwell.value * Math.sin(phase * Math.PI);
    wave.visible = wave.material.uniforms.uPower.value > 0.01;
  });
}

function makeStorm(group, pixelRatio) {
  const clouds = Array.from({ length: 6 }, (_, i) => {
    const cloud = new THREE.Mesh(new THREE.PlaneGeometry(90, 24), new THREE.ShaderMaterial({
      vertexShader: worldVertex, fragmentShader: mistFragment,
      uniforms: { uTime: { value: 0 }, uOpacity: { value: 0 }, uColor: { value: new THREE.Color(i % 2 ? '#172631' : '#60767e') } },
      transparent: true, depthWrite: false,
    }));
    cloud.position.set((i % 2 - 0.5) * 20, 16 + i * 2, -12 - i * 9);
    cloud.rotation.z = (random(i + 98) - 0.5) * 0.46;
    group.add(cloud); return cloud;
  });
  const snow = makeParticles(2700, 3, '#d8e8ef', pixelRatio); group.add(snow);
  return (time, state) => {
    const gust = Math.sin(time * 1.25);
    clouds.forEach((cloud, i) => {
      cloud.material.uniforms.uTime.value = time * 3.4 + i * 11;
      cloud.material.uniforms.uOpacity.value = state.power * (0.58 + 0.18 * gust);
      cloud.position.x = (i % 2 - 0.5) * 20 + Math.cos(time * 0.4 + i) * 5;
      cloud.position.y = 17 + i * 2 - state.power * (8 - 1.25 * gust);
    });
    snow.material.uniforms.uTime.value = time * 1.6;
    snow.material.uniforms.uPower.value = ease((time - 1.4) / 2.6) * (0.86 + gust * 0.14);
  };
}

function makeRiver(group) {
  const material = streamMaterial('#48c5ff', 0);
  material.vertexShader = riverVertex;
  const river = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 36, 260), material);
  river.frustumCulled = false;
  group.add(river);
  const updateRings = rings(group, 6, '#78cee9');
  return (time, state, camera) => {
    group.scale.x = Math.min(1, camera.aspect * 1.14);
    material.uniforms.uTime.value = time;
    material.uniforms.uPower.value = ease((time - 0.4) / 4.55);
    updateRings(time, ease((time - 4) / 0.9), -3.5, 0);
  };
}

function makeGorge(group, pixelRatio) {
  const mountains = [-1, 1].map(side => {
    const mountain = makeMountain(40 + side, 4.6, 20, 4.5, '#123039');
    mountain.position.set(side * 12, -21, -17);
    group.add(mountain); return mountain;
  });
  const waterfalls = Array.from({ length: 8 }, () => {
    const stream = new THREE.Mesh(streamGeometry(14, 132), streamMaterial('#93bcc9', 2));
    stream.frustumCulled = false; group.add(stream); return stream;
  });
  const escape = new THREE.Mesh(streamGeometry(8, 128), streamMaterial('#4be6de', 2));
  escape.frustumCulled = false; group.add(escape);
  const spray = makeParticles(1150, 5, '#b6e4f2', pixelRatio);
  group.add(spray);
  const leftRings = rings(group, 5, '#8cd9cf'), rightRings = rings(group, 5, '#8cd9cf');
  return (time, state) => {
    mountains.forEach((mountain, i) => {
      mountain.position.y = -21 * (1 - state.power);
      mountain.position.x = (i ? 1 : -1) * (13 - state.power * 6.3);
    });
    waterfalls.forEach((stream, i) => {
      const side = i % 2 ? 1 : -1, k = Math.floor(i / 2);
      const p = stream.geometry.getAttribute('position'), uv = stream.geometry.getAttribute('uv');
      for (let j = 0; j < p.count; j++) {
        const t = uv.getY(j), across = uv.getX(j) - 0.5;
        const bend = k < 2 ? 0 : ease((t - 0.27) / 0.6) * state.lift;
        const angle = t * 7 + time * 0.59 + i;
        const x = side * (4.3 + k * 0.67 + 0.54 * Math.sin(4.5 * t + i));
        const width = (0.8 + t + 0.21 * Math.sin(t * 22 - time)) * (1 - bend * 0.72);
        const spray = 0.1 * Math.sin(87 * t - time * 4 + i) * Math.sin(across * 8);
        p.setXYZ(j, x * (1 - bend) + Math.sin(angle) * bend * 4.8 + across * width + spray,
          (1 - t) ** 1.6 * (18 - k * 1.12) + bend * (2.7 + Math.sin(angle) * 1.52) - 0.4,
          -17 + Math.sqrt(t) * 6.6 + bend * (4 + Math.cos(angle) * 3) + k * 0.43);
      }
      p.needsUpdate = true;
      stream.material.uniforms.uTime.value = time + i * 2;
      stream.material.uniforms.uPower.value = ease((time - 1.25 - k * 0.33) / 2.9);
    });
    const p = escape.geometry.getAttribute('position'), uv = escape.geometry.getAttribute('uv');
    for (let i = 0; i < p.count; i++) {
      const phase = time * 1.2 + uv.getY(i) * 2.3;
      p.setXYZ(i, Math.sin(phase) * 5, 2.8 + Math.sin(phase * 2) * 2.1 + (uv.getX(i) - 0.5) * 0.6,
        -8 + Math.cos(phase) * 3);
    }
    p.needsUpdate = true;
    escape.material.uniforms.uTime.value = time;
    escape.material.uniforms.uPower.value = state.lift;
    const impact = ease((time - 3.35) / 0.85);
    spray.material.uniforms.uTime.value = time;
    spray.material.uniforms.uPower.value = impact;
    leftRings(time, impact, -4.3, -10);
    rightRings(time, impact, 4.3, -10);
  };
}

export const waterEffects = {
  溪上翁: makeFishing, 入坎窞: makeAbyss, 浩瀚海: makeSea,
  长云暗: makeStorm, 恨江去: makeRiver, 位从险: makeGorge,
  朝寒雨: (group, ratio) => rainfall(group, ratio, true),
  合黎渊: slowAbyss, 宿穷冬: deepWinter, 广浚湖: lakeDragon,
  归流处: returningTides, 谶在兹: rainBody, 广准圣: levelWaters, 诸合还: skyRifts, 妖渎河: darkRiver, 雾回阴: seaWind,
  佞无晨: greyDawn,
  往生泉: livingSpring, 谿谷会: secretValley, 参玄臟: revealLight, 照夭胎: primalShell,
  如重浊: darkMist, 洞泉声: twoSprings, 清夕雨: (group, ratio) => rainfall(group, ratio, false),
  丑癸藏: concealedReflection, 洗劫露: purifyingDew, 天下覆: overturn,
};

export const waterCameraMoves = {
  合黎渊: { rise: 6, tilt: -2.8 }, 宿穷冬: { rise: 3, tilt: 0 },
  广浚湖: { rise: 2.2, tilt: 3.9 },
  归流处: { tilt: 7.8 }, 诸合还: { tilt: 6 },
  妖渎河: { rise: 3, tilt: 2 }, 往生泉: { rise: 5.5, tilt: -1 },
  参玄臟: { tilt: 5 }, 照夭胎: { rise: 0.85, tilt: 4.5 },
  丑癸藏: { rise: 2.8, tilt: -0.3 }, 洗劫露: { rise: 2, tilt: 3 },
  天下覆: { rise: 0.45, tilt: 4.1 },
};

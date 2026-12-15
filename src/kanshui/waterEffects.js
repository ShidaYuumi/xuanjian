import * as THREE from 'three';
import { ease, random } from './spells.js';
import { current, droplets, lotus, pool, precipitation, radiance, tau, waterShape } from './waterForms.js';
import { darkRiver, lakeDragon } from './waterCreatures.js';
import { makeMountain } from './world.js';
import { mistFragment, noise, worldVertex } from './shaders.js';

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

function greyDawn(group, ratio, world) {
  const body = spirit(group, world, '#636973');
  const fog = cloudBank(group, '#38414a', 5);
  const veins = Array.from({ length: 5 }, () => current(group, '#9199a3', { dense: true }));
  const undercurrent = pool(group, '#a4abba', 4);
  return (t, state) => {
    const sink = ease((t - 3.1) / 3.1);
    body.animate(t, state.reveal * (1 - sink * 0.14));
    fog(t, state.power * 0.78, 5, -1, 58, 21);
    undercurrent(-t * 0.29, sink, 9);
    veins.forEach((veil, i) => veil(t * 0.39 + i, state.power, (f, p, w) => {
      const a = f * 5.3 + t * 0.54 + i * tau / 5;
      const r = 2.6 + Math.sin(f * 4) + sink * f * 5;
      p.set(Math.sin(a) * r, (1 - f) * (7 - sink * 5.2) + 0.15 + Math.sin(a) * 0.46, r * Math.cos(a));
      w.set(0, 0.31 + f * 0.74, 0.28);
    }));
  };
}

function livingSpring(group, ratio) {
  const flower = lotus(group, '#d42964', '#fff2d4');
  const spring = pool(group, '#52f4c7', 2);
  const spray = droplets(group, 2850, '#77ffdb', ratio);
  const glow = radiance(group, '#ffcf7f', 1.25);
  return (t, state) => {
    const bloom = ease((t - 2.4) / 3.8);
    const height = state.power * (1.53 + 0.11 * Math.sin(t * 1.4));
    flower(t, bloom, 3.6 * state.lift, 0, height, 0);
    glow(t, bloom * 0.37, 5, 0, height + 1.7, -1);
    spring(t, state.reveal, 9 * state.reveal);
    spray(state.power * (1 - bloom * 0.48), (p, a, b, c, d) => {
      const f = (a + t * (0.36 + 0.19 * d)) % 1;
      const angle = tau * b, radius = f * (1 + c * 5.5) + 0.27 + bloom * c * 1.85;
      p.set(Math.cos(angle) * radius, f * (1 - f) * (10 + 20 * c) * (1 - bloom * 0.35), Math.sin(angle) * radius);
      return (0.46 + d * 0.99) * (1 - 0.7 * bloom * Math.max(0, Math.sin(angle)));
    });
  };
}

function secretValley(group) {
  const cliffs = [-1, 1].map(side => {
    const cliff = makeMountain(69 + side, 5.8, 24, 5, '#191830');
    group.add(cliff); return cliff;
  });
  const fog = cloudBank(group, '#898aba', 7);
  const spring = current(group, '#85faec');
  const gleam = pool(group, '#6decd6', 2);
  return (t, state, camera) => {
    const gap = 13.6 - state.power * 6.3 + 0.37 * Math.sin(t * 0.62);
    cliffs.forEach((cliff, i) => cliff.position.set((i ? 1 : -1) * gap, (state.reveal - 1) * 24, -4));
    spring(t * 1.4, state.reveal, (f, p, w) => {
      p.set(Math.sin(f * 9) * 0.42, 13 * (1 - f) - 0.25, -9 + f * 5);
      w.set(0.55 + f * 1.7, 0, 0);
    });
    fog(t, state.power * 0.39, 2.5, 8, camera.aspect < 0.85 ? 16 : 27, 6.5);
    gleam(t * 0.36, state.reveal * (1 - state.lift * 0.67), 7, 0, -1);
  };
}

function revealLight(group, ratio) {
  const sun = radiance(group, '#ffcd77', 7);
  const light = waterShape(group, new THREE.SphereGeometry(1, 48, 32), '#ffb547');
  const motes = droplets(group, 2100, '#ffc674', ratio);
  const flare = pool(group, '#ffd279', 0);
  const beams = Array.from({ length: 24 }, () => current(group, '#ffe1a0', { steps: 12 }));
  return (t, state) => {
    const y = 0.5 + 4.6 * state.power;
    const pulse = 0.94 + 0.06 * Math.cos(t * 2);
    light.position.y = y; light.scale.setScalar(state.power * pulse);
    light.animate(t, state.power);
    sun(t, state.lift * pulse * 0.66, 20, 0, y, -0.6);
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
  const curtains = Array.from({ length: 7 }, () => current(group, '#24bd92', { steps: 132, reflect: false }));
  const ripples = pool(group, '#64ecbb', 0);
  return (t, state) => {
    body.animate(t, state.reveal * (1 - state.lift), state.reveal);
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

// shortcut: 1608 新增神通先复用相近既有演出，待逐道定制后再替换。
export const waterEffects = {
  朝寒雨: (group, ratio) => rainfall(group, ratio, true),
  合黎渊: slowAbyss, 宿穷冬: deepWinter, 广浚湖: lakeDragon, 养命蛟: lakeDragon,
  归流处: returningTides, 谶在兹: rainBody, 广准圣: levelWaters, 诸合还: skyRifts, 妖渎河: darkRiver, 雾回阴: greyDawn,
  佞无晨: greyDawn, 往生泉: livingSpring, 谿谷会: secretValley, 参玄臟: revealLight, 照夭胎: twoSprings,
  如重浊: darkMist, 洞泉声: twoSprings, 清夕雨: (group, ratio) => rainfall(group, ratio, false),
  丑癸藏: concealedReflection, 洗劫露: purifyingDew, 天下覆: darkMist,
};

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { compactThumbnail } from '../../models/core/compact.js';
import { pineTexture } from '../core/landscape.js';
import { cavern, hangingBoughs, moonBridge, ridge, snowPavilion } from '../core/landmarks.js';
import { noise, worldVertex } from '../core/shaders.js';
import { random } from '../core/spells.js';
import { current, droplets, radiance, tau } from '../core/forms.js';
import { lotus, pool, precipitation } from './forms.js';

function winterLake(group, ratio) {
  const snow = precipitation(group, '#e7f1ff', ratio, 1190);
  const peaks = [ridge(0), ridge(1)];
  const island = new THREE.Group(), pavilion = snowPavilion();
  pavilion.rotation.y = -0.32;
  island.add(pavilion);
  group.add(...peaks, island);
  const lamps = [-1, 1].map(() => radiance(island, '#ff7a24', 0.12));
  const stones = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1),
    new THREE.MeshStandardMaterial({ color: '#516783', flatShading: true }), 68);
  const caps = new THREE.InstancedMesh(stones.geometry,
    new THREE.MeshStandardMaterial({ color: '#e2edff', flatShading: true }), stones.count);
  const pine = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.4, 1.75).translate(0, 0.78, 0),
    new THREE.MeshBasicMaterial({ map: pineTexture(17), color: '#182b41', alphaTest: 0.19, side: THREE.DoubleSide }), 27);
  const plant = new THREE.Object3D();
  for (let i = 0; i < stones.count; i++) {
    const x = random(i + 132) * 14 - 3.4, z = random(i + 17) * 4.6 - 2.7;
    const size = 0.38 + random(i + 98);
    plant.position.set(x, -0.05, z);
    plant.scale.set(size * 1.61, size * (x > 2.7 ? 0.89 : 0.32), size);
    plant.rotation.y = random(i) * tau;
    plant.updateMatrix(); stones.setMatrixAt(i, plant.matrix);
    plant.position.y += plant.scale.y * 0.72; plant.scale.y *= 0.47;
    plant.scale.x *= 0.89; plant.scale.z *= 0.89;
    plant.updateMatrix(); caps.setMatrixAt(i, plant.matrix);
  }
  for (let i = 0; i < pine.count; i++) {
    plant.position.set(2.45 + random(i + 528) * 9, 0.52, -0.51 - random(i + 88) * 2.9);
    const size = 0.54 + random(i + 42) ** 1.7 * 2.74;
    plant.scale.set(size * 0.7, size * 1.23, 1);
    plant.rotation.set(0, random(i) - 0.5, (random(i + 5) - 0.5) * 0.37);
    plant.updateMatrix(); pine.setMatrixAt(i, plant.matrix);
  }
  island.add(stones, caps, pine);
  return (time, spell, state, narrow, u, storm) => {
    const retreat = spell ? state.power : 0;
    peaks.forEach(peak => { peak.material.uniforms.uStorm.value = storm; });
    snow(time * 0.47, 0.5 * (1 - retreat), 0);
    island.position.set(narrow ? 3.5 : 8.95, -0.12, narrow ? -20 : -23);
    island.scale.setScalar((narrow ? 0.68 : 0.95) * (1 - retreat));
    island.visible = retreat < 0.99;
    lamps.forEach((lamp, i) => lamp(time, 0.71 + Math.sin(2 * time + i) * 0.063, 2.15, i ? 1.67 : -2.76, 2.14, 2.69));
    island.localToWorld(u.uLamp.value.set(-0.6, 1.5, 1.5));
    u.uLight.value = 1.22 * (1 - retreat);
  };
}

function sailcloth() {
  return new THREE.ShaderMaterial({
    vertexShader: /* glsl */`
      varying vec3 vLocal, vN;
      varying float vHaze;
      void main() {
        vLocal = position; vN = normal;
        vHaze = smoothstep(32., 81., abs(modelViewMatrix[3].z));
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: /* glsl */`
      varying vec3 vLocal, vN;
      varying float vHaze;
      ${noise}
      void main() {
        vec2 p = vLocal.xy;
        float weave = noise(p * vec2(53., 34.));
        float grain = fbm(p * vec2(3.3, 1.25));
        float seam = smoothstep(0.41, 0.5, abs(fract(p.x * 2.35 + 0.02 * grain) - 0.5));
        float light = clamp(0.18 + 0.64 * p.y / 6.2 - 0.6 * normalize(vN).x + grain * 0.29, 0., 1.);
        vec3 cloth = mix(vec3(0.085, 0.016, 0.008), vec3(0.79, 0.23, 0.053), light * light);
        cloth *= 0.57 + 0.31 * grain + 0.27 * weave - 0.21 * seam;
        gl_FragColor = vec4(mix(cloth, vec3(0.112, 0.245, 0.29), vHaze), 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
}

function openSea(group, ratio, onAssetReady, onAssetError) {
  const fleet = [new THREE.Group(), new THREE.Group(), new THREE.Group()];
  group.add(...fleet);
  new GLTFLoader().load(`${import.meta.env.BASE_URL}models/sea-junk.glb`, ({ scene }) => {
    if (!group.parent) {
      scene.traverse(part => { if (part.isMesh) { part.geometry.dispose(); part.material.dispose(); } });
      return;
    }
    const ship = compactThumbnail(scene);
    for (const part of ship.children) {
      if (part.material.name === 'vermilion') {
        part.material.dispose();
        part.material = sailcloth();
      }
    }
    fleet.forEach((vessel, i) => vessel.add(i ? ship.clone() : ship));
    onAssetReady();
  }, undefined, () => { if (group.parent) onAssetError('海船'); });
  const foam = droplets(group, 780, '#b9eaed', ratio);
  return (time, spell, state, narrow, u) => {
    const wind = spell === '雾回阴' ? state.power : 0;
    const strength = spell ? 1 - state.power + wind : 1;
    fleet.forEach((vessel, i) => {
      const x = [5.9, -14.4, -6.9][i] * (narrow ? 0.45 : 1);
      const z = [-13, -44, -59][i];
      const heave = Math.sin(x * 0.35 + time * 0.7) * 0.27 + Math.sin((-80 - z) * 0.44 - time) * 0.18;
      const drift = x + Math.sin(time * 0.074 + i) * (narrow ? 0.7 : 1.9);
      vessel.position.set(i ? drift : drift * (1 - wind), 0.02 + 0.68 * heave, z);
      vessel.rotation.set(0.025 * Math.cos(time + i), -0.42 + i * 0.29, 0.033 * Math.sin(time * 0.85 + i) - 0.13 * wind);
      vessel.scale.setScalar((narrow ? 0.78 : 1) * [1, 0.63, 0.53][i] * strength);
      vessel.visible = strength > 0.01;
    });
    const ship = fleet[0].position;
    u.uSail.value.set(ship.x, strength, ship.z);
    foam(strength * 0.47, (p, a, b, c, d) => {
      const f = (d + time * (0.15 + c * 0.18)) % 1;
      const x = 2.2 - f * 8, side = a > 0.5 ? 1 : -1;
      p.set(ship.x + x, ship.y + 0.025 + 0.24 * Math.sin(b * Math.PI) * (1 - f),
        ship.z + x * 0.42 + side * (0.57 + f * (2 + c) + b * 0.49));
      return (1 - f) * (0.21 + c * 0.66);
    });
  };
}

function hiddenSpring(group, ratio) {
  const ceiling = cavern(), vines = hangingBoughs(false);
  vines.scale.set(0.63, 0.62, 0.7);
  vines.position.set(3, 11.6, -24);
  group.add(ceiling, vines);
  const falls = [[-1, 9.6, -37], [1, 12.8, -21], [1, 7.1, -19]].map(([side, height, z], i) => ({
    side, height, z, width: [0.93, 0.91, 0.48][i],
    fall: current(group, '#83c9dc'), splash: pool(group, '#90eee7'), spray: droplets(group, 380, '#b6f3f4', ratio),
  }));
  const glow = pool(group, '#53e6c7', 2);
  const lights = droplets(group, 320, '#7dffdb', ratio);
  const light = radiance(group, '#70e4cd', 0.89);
  const shafts = new THREE.Mesh(new THREE.PlaneGeometry(18, 15), new THREE.ShaderMaterial({
    vertexShader: worldVertex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uPower: { value: 1 } },
    fragmentShader: /* glsl */`
      uniform float uTime, uPower;
      varying vec2 vUv;
      ${noise}
      void main() {
        float f = 1. - vUv.y;
        float x = (vUv.x - 0.68 + 0.26 * f) / (0.25 + f);
        float sun = noise(vec2(x * 24., uTime * 0.049)) * 0.6 + noise(vec2(x * 88., uTime * 0.083)) * 0.4;
        float strength = pow(sun, 3.) * (1. - smoothstep(0., 0.34, abs(x))) * sin(vUv.y * 3.14159);
        gl_FragColor = vec4(vec3(0.29, 0.68, 0.94), strength * uPower);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  shafts.position.set(-0.72, 7.5, -17);
  group.add(shafts);
  return (time, spell, state, narrow) => {
    const strength = spell ? 1 - state.power * 0.89 : 1;
    ceiling.position.y = spell ? state.power * 8 : 0;
    vines.position.y = ceiling.position.y + 11.6;
    vines.rotation.z = 0.014 * Math.sin(time * 0.48) - 0.18;
    shafts.material.uniforms.uTime.value = time;
    shafts.material.uniforms.uPower.value = strength * 0.84;
    falls.forEach(({ side, height, z, width, fall, splash, spray }, i) => {
      const x = side * (i === 0 ? 8 : i === 1 ? 5.3 : 6.74) * (narrow ? 0.79 : 1);
      fall(time * 1.36 + i, 0.71 * strength, (t, p, w) => {
        p.set(x + side * ((1 - t) ** 6 * 7.7 + (1 - t) * 0.75),
          (1 - t ** 1.85) * height - 0.86, z - (1 - t) * 5.8);
        w.set(width * (0.68 + t + 0.07 * Math.sin(t * 32 - time * 4)), 0.08, 0.33);
      });
      splash(time, 0.58 * strength, 4.7, x, z);
      spray(strength * 0.59, (p, a, b, c, d) => {
        const f = (d + time * 0.61) % 1;
        p.set(x + (a - 0.5) * (1.6 + 5 * f), f * (1 - f) * (1.5 + b * 6), z + c * 2);
        return 1.45 * (1 - f);
      });
    });
    glow(time * 0.52, strength * 0.54, 7, 0, -12);
    light(time * 0.61, strength * 0.26, 8, 0, 0.27, -12);
    lights(strength * 0.79, (p, a, b, c, d) => {
      const age = (d + time * 0.053) % 1;
      p.set((a - 0.5) * 16 + Math.sin(b * tau + age * 5), age * age * 9, -4 - b * 28);
      return (0.4 + c * 1.6) * Math.sin(age * Math.PI);
    });
  };
}

function lotusPond(group, ratio) {
  const rain = precipitation(group, '#b0ebcc', ratio, 930);
  const bridge = moonBridge(), willow = hangingBoughs(true);
  group.add(bridge, willow);
  bridge.rotation.y = -0.19;
  const lamps = [-1, 1].map(() => radiance(bridge, '#ff962f', 0.2));
  const ripples = Array.from({ length: 8 }, () => pool(group, '#cdd9aa'));
  const plants = [-1, 1].map(side => {
    const bank = new THREE.Group();
    group.add(bank);
    const leaf = new THREE.RingGeometry(0.002, 1, 51, 6, 0.14, tau - 0.28);
    const pos = leaf.getAttribute('position'), colors = [];
    for (let j = 0; j < pos.count; j++) {
      const x = pos.getX(j), y = pos.getY(j), a = Math.atan2(y, x), r = Math.hypot(x, y);
      const wave = Math.sin(8 * a + 0.7) * 0.05 + Math.sin(13 * a) * 0.038;
      pos.setXYZ(j, x, y, r ** 2 * (0.15 + wave) + Math.sin(3 * a) * r * 0.034);
      const vein = (j % 52) % 3 === 0 ? 0.022 : 0;
      colors.push(0.006 + r * r * 0.048 + vein, 0.028 + 0.077 * r + vein, 0.021 + 0.025 * r);
    }
    leaf.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    const leaves = new THREE.InstancedMesh(leaf, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }), 43);
    const stem = new THREE.Object3D();
    for (let i = 0; i < leaves.count; i++) {
      const k = i + 211 * side;
      stem.position.set(1 + (random(k) - 0.5) * 7.4, 0.095 + random(k + 31) * 0.21, (random(k + 77) - 0.5) * 11);
      stem.scale.setScalar(0.34 + random(k + 34) * 1.02);
      stem.rotation.set(-1.61 + random(k + 45) * 0.37, 0.16, random(k + 18) * tau);
      stem.updateMatrix(); leaves.setMatrixAt(i, stem.matrix);
    }
    bank.add(leaves);
    const flowers = [lotus(bank, '#cc364e', '#ffedbe'), lotus(bank, '#b8305b', '#fff6db'), lotus(bank, '#c23460', '#ffc0bc')];
    return (time, narrow, retreat) => {
      bank.position.set(side * ((narrow ? 4.86 : 9.15) + retreat * 4), 0, side === 1 ? -6.4 : -10);
      bank.rotation.y = side < 0 ? Math.PI : 0;
      flowers.forEach((bloom, i) => bloom(time + side * 6 + i, [0.59, 0.89, 0.29][i], [0.81, 1.24, 0.84][i],
        [0.23, -1.51, -2.52][i], [0.43, 0.49, 0.24][i] + 0.048 * Math.sin(time + side), [-2.2, 0.23, -1.71][i]));
    };
  });
  return (time, spell, state, narrow) => {
    const retreat = spell ? state.power : 0;
    bridge.position.set(narrow ? 0.6 : 2.2, -0.24, -39);
    bridge.scale.setScalar(narrow ? 0.81 : 1);
    willow.position.set(narrow ? 2.6 : 7.3, 7.7 + (spell === '天下覆' ? state.power * 7 : 0), -5);
    willow.scale.setScalar(narrow ? 0.66 : 1);
    willow.rotation.z = Math.sin(time * 0.57) * 0.035;
    lamps.forEach((lamp, i) => lamp(time, 0.85, 2.4, i ? 3 : -3, 6.8, 1.4));
    rain(time * 3, 0.24 * (1 - retreat), 1);
    ripples.forEach((ripple, i) => {
      const f = (time * 0.54 + random(i)) % 1;
      ripple(1.7 * f, (1 - retreat) * 0.42 * (1 - f), 0.27 + f * 2.1, (random(i + 13) - 0.5) * 13, -6 + random(i + 33) * 12);
    });
    plants.forEach(plant => plant(time, narrow, retreat));
  };
}

export function createScenery(dao, pixelRatio, onAssetReady, onAssetError) {
  const group = new THREE.Group();
  const build = { 府水: winterLake, 合水: openSea, 牝水: hiddenSpring, 渌水: lotusPond }[dao];
  return { group, update: build?.(group, pixelRatio, onAssetReady, onAssetError) };
}

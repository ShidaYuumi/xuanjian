import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { random } from './spells.js';
import { flyingBirds, hilltopPagoda, pineTexture } from './landscape.js';
import { createScenery } from './scenery.js';
import {
  worldVertex, mountainFragment, skyFragment, waterVertex, waterFragment,
  mistFragment, particleVertex, particleFragment,
} from './shaders.js';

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

function moonTexture() {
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

const landscapes = {
  坎水: { skyId: 0, spread: 1, height: 1, fog: '#547a82', mist: '#9ac2b9', moon: [2.5, 24.5, 11] },
  府水: { skyId: 1, spread: 1.38, height: 0.44, fog: '#71859f', mist: '#d0ddea', moon: [-8, 20, 8],
    sky: ['#f6baa1', '#122238', '#ffaf6f'], water: '#324970', rock: '#1a283f' },
  合水: { skyId: 2, spread: 1.74, height: 0.38, fog: '#3b6a81', mist: '#96c1cd', moon: [-11, 23, 9],
    sky: ['#95c8d9', '#031b40', '#98dbff'], water: '#034859', rock: '#0b273e' },
  牝水: { skyId: 3, spread: 0.96, height: 1.4, fog: '#425378', mist: '#8298bb', moon: [2, 21, 9],
    sky: ['#729fbe', '#0e1437', '#7bbbea'], water: '#0b414c', rock: '#1a233b' },
  渌水: { skyId: 4, spread: 1.33, height: 0.65, fog: '#708376', mist: '#9db6a3', moon: [9, 15, 11],
    sky: ['#ef8859', '#12283c', '#ff6837'], water: '#154232', rock: '#123931' },
};

export function createWorld(scene, { mobile, pixelRatio, onAssetError, onAssetReady }) {
  const world = new THREE.Group();
  scene.add(world);
  let disposed = false;
  const sky = new THREE.Mesh(new THREE.SphereGeometry(240, 40, 24), new THREE.ShaderMaterial({
    vertexShader: worldVertex, fragmentShader: skyFragment, side: THREE.BackSide, depthWrite: false,
    uniforms: {
      uTime: { value: 0 }, uStorm: { value: 0 }, uSky: { value: 0 }, uRadius: { value: 0 },
      uHorizon: { value: new THREE.Color() }, uZenith: { value: new THREE.Color() }, uSun: { value: new THREE.Color() },
    },
  }));
  world.add(sky);

  const moon = new THREE.Group();
  moon.position.set(2.5, 24.5, -100);
  sky.material.uniforms.uMoon = { value: moon.position };
  const moonDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: moonTexture(), color: new THREE.Color(1.16, 1.21, 1.08), depthWrite: false }));
  moonDisc.scale.set(11, 11, 1);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color: '#d2e5cf', transparent: true, opacity: 0.24, depthWrite: false, blending: THREE.AdditiveBlending }));
  halo.scale.set(42, 42, 1);
  moon.add(halo, moonDisc); world.add(moon);
  // Only the reflection leaves the lake when the line catches it.
  let lifted = 0, moonlight = 1;
  for (const sprite of moon.children) {
    sprite.onBeforeRender = (renderer, scene, camera) => {
      const reflection = camera.position.y < 0 ? 1 - lifted : 1;
      sprite.material.opacity = reflection * (sprite === halo ? 0.12 : 1) * moonlight;
    };
  }

  const stars = makeParticles(mobile ? 260 : 600, 0, '#d6e8df', pixelRatio);
  const starPosition = stars.geometry.getAttribute('position');
  for (let i = 0; i < starPosition.count; i++) starPosition.setXYZ(i, (random(i + 1) - 0.5) * 220, 20 + random(i + 300) * 100, -70 - random(i + 20) * 100);
  starPosition.needsUpdate = true;
  world.add(stars);

  const mountains = [];
  const tree = new THREE.Object3D();
  const pineMaps = [pineTexture(4), pineTexture(16), pineTexture(29)];
  const pine = new THREE.PlaneGeometry(1.65, 1.8).translate(0, 0.8, 0);
  const temple = hilltopPagoda();
  const birds = flyingBirds();
  world.add(birds);
  for (let side = -1; side <= 1; side += 2) {
    const layers = [
      [16, -9, 8, 13, 8], [18, -26, 8, 13, 11], [23, -48, 12, 23, 14],
      [23, -77, 10, 15, 14], [18, -103, 12, 13, 12], [35, -108, 16, 28, 20],
      [39, -62, 14, 32, 16], [5, -136, 12, 12, 20], [36, -158, 18, 24, 20],
      [12, -44, 5, side === 1 ? 8.5 : 8, 8], [11, -80, 6, 12, 9], [31, -41, 10, 28, 10],
      [side === 1 ? 24 : 15, -63, 5, 19, 6], [26, -60, 6, 26, 7], [26, -28, 6, 21, 9],
    ];
    layers.forEach(([x, z, width, height, depth], i) => {
      const seed = i * 17 + (side + 2) * 42;
      const mountain = makeMountain(seed, width, height * (0.63 + random(seed) * 0.54), depth, i < 2 ? '#142a35' : '#253f4a');
      mountain.position.set(x * side + (random(seed + 1) - 0.5) * 3, 0, z);
      mountains.push({ mountain, x: mountain.position.x, i, side }); world.add(mountain);
      if (z < -80) return;
      const trees = new THREE.InstancedMesh(pine, new THREE.MeshBasicMaterial({
        map: pineMaps[i % 3], alphaTest: 0.26, side: THREE.DoubleSide,
        color: z < -46 ? '#355863' : z < -26 ? '#1c3848' : '#102734',
      }), mobile ? 100 : 180);
      const vertices = mountain.geometry.getAttribute('position');
      if (side === 1 && i === 9) {
        temple.position.fromBufferAttribute(vertices, 40 * 57);
        temple.rotation.y = Math.PI / 8;
        temple.scale.setScalar(0.85);
        mountain.add(temple);
      }
      for (let j = 0; j < trees.count; j++) {
        const row = Math.floor((0.35 + random(j + seed) ** 0.4 * 0.64) * 40);
        const vertex = row * 57 + Math.floor(random(j + 2) * 28);
        tree.position.fromBufferAttribute(vertices, vertex);
        const size = 0.12 + random(j + seed + 5) ** 3 * (z < -41 ? 0.36 : 0.59);
        tree.scale.set(size * (1 + random(j) * 0.9), size, size);
        tree.rotation.set(0, random(j) - 0.5, (random(j + 9) - 0.5) * 0.58);
        tree.updateMatrix(); trees.setMatrixAt(j, tree.matrix);
      }
      mountain.add(trees);
    });
  }

  // A single reflection plane keeps the water inexpensive while waves displace its surface.
  const water = new Reflector(new THREE.PlaneGeometry(360, 360, 112, 112), {
    textureWidth: mobile ? 416 : 896, textureHeight: mobile ? 608 : 512, multisample: 0,
    clipBias: 0.003, color: '#143940',
    shader: {
      name: 'KanshuiWater', vertexShader: waterVertex, fragmentShader: waterFragment,
      uniforms: {
        tDiffuse: { value: null }, color: { value: null }, textureMatrix: { value: new THREE.Matrix4() },
        uTime: { value: 0 }, uSea: { value: 0 }, uStill: { value: 0 },
        uAbyss: { value: 0 }, uStorm: { value: 0 },
        uPath: { value: 0 }, uGlint: { value: new THREE.Color() }, uWater: { value: new THREE.Color() },
        uFrost: { value: 0 }, uTide: { value: 0 },
        uSky: { value: 0 }, uSail: { value: new THREE.Vector3() },
        uLamp: { value: new THREE.Vector3() }, uLight: { value: 1 },
        uFocus: { value: new THREE.Vector3() }, uLift: { value: 0 },
      },
    },
  });
  water.rotation.x = -Math.PI / 2;
  water.position.z = -80;
  world.add(water);

  const mists = [];
  for (let i = 0; i < 8; i++) {
    const mist = new THREE.Mesh(new THREE.PlaneGeometry(45 + i * 8, 3 + i * 0.85), new THREE.ShaderMaterial({
      vertexShader: worldVertex, fragmentShader: mistFragment,
      uniforms: { uTime: { value: i * 12 }, uOpacity: { value: 0.38 }, uColor: { value: new THREE.Color('#9ac2b9') } },
      transparent: true, depthWrite: false,
    }));
    mist.position.set((i % 2 - 0.5) * 16, 0.55 + i * 0.58 + (i % 3) * 1.47, -16 - i * 11);
    mists.push(mist); world.add(mist);
  }

  const boat = new THREE.Group();
  boat.position.set(-3.6, 0.07, -5);
  boat.rotation.y = -0.18;
  world.add(boat);
  const lantern = new THREE.PointLight('#ffad52', 2.9, 5, 1.6);
  lantern.position.set(-1.46, 0.6, 0.26); boat.add(lantern);
  const lampGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color: '#ffb34e', blending: THREE.AdditiveBlending, opacity: 0.8, depthWrite: false }));
  lampGlow.position.copy(lantern.position); lampGlow.scale.set(2.3, 2.3, 1); boat.add(lampGlow);
  new GLTFLoader().load(`${import.meta.env.BASE_URL}models/kanshui-boat.glb`, gltf => {
    if (disposed) { disposeObjects(gltf.scene); return; }
    boat.add(gltf.scene);
    onAssetReady();
  }, undefined, () => { if (!disposed) onAssetError('孤舟'); });
  world.add(new THREE.HemisphereLight('#c3ded5', '#18343b', 2.2));
  const rim = new THREE.DirectionalLight('#d4e9d9', 2.6);
  rim.position.set(1, 5, -8); world.add(rim);

  const fireflies = makeParticles(mobile ? 75 : 180, 0, '#c8bc83', pixelRatio);
  world.add(fireflies);

  let dao, landscape, scenery, spirit;
  function setDao(name) {
    dao = name;
    landscape = landscapes[dao];
    if (scenery) disposeObjects(scenery.group);
    scenery = createScenery(dao, pixelRatio, onAssetReady, onAssetError);
    world.add(scenery.group);
    const sun = landscape.sky;
    const skyUniforms = sky.material.uniforms;
    skyUniforms.uSky.value = landscape.skyId;
    skyUniforms.uRadius.value = landscape.moon[2] / 236;
    moon.visible = !sun;
    if (sun) {
      skyUniforms.uHorizon.value.set(sun[0]);
      skyUniforms.uZenith.value.set(sun[1]);
      skyUniforms.uSun.value.set(sun[2]);
    }
    moon.position.y = landscape.moon[1];
    const u = water.material.uniforms;
    u.uSky.value = landscape.skyId;
    u.uSail.value.set(0, 0, 0);
    if (sun) {
      u.uGlint.value.set(sun[2]).multiplyScalar(0.9);
      u.uWater.value.set(landscape.water);
    } else {
      u.uGlint.value.setRGB(0.27, 0.55, 0.6);
      u.uWater.value.setRGB(0.09, 0.21, 0.24);
    }
    temple.visible = dao === '坎水';
    for (const layer of mountains) {
      const { mountain, x, i, side } = layer;
      const uniforms = mountain.material.uniforms;
      uniforms.uFog.value.set(landscape.fog);
      uniforms.uLightDir.value = sun ? moon.position : new THREE.Vector3(2.5, 24.5, -100);
      uniforms.uSnow.value = dao === '府水' ? 0.67 : 0;
      uniforms.uColor.value.set(landscape.rock ?? (i < 2 ? '#142a35' : '#253f4a'));
      const variation = random(i * 41 + side * 74 + landscape.skyId * 126);
      mountain.rotation.y = sun ? variation * 3.1 : 0;
      mountain.position.x = x * landscape.spread + (sun ? side * (variation - 0.5) * 4 : 0);
      mountain.scale.x = dao === '渌水' ? 0.77 : dao === '府水' ? 1.22 : 1;
      mountain.visible = true;
      layer.height = landscape.height;
      if (dao === '府水') {
        mountain.visible = i !== 7 && i !== 9;
        layer.height *= 0.65 + variation * 0.62;
      } else if (dao === '合水') {
        mountain.visible = i >= 2 && i !== 7 && i !== 9 && i !== 10 && i !== 12;
        layer.height *= side === 1 ? 0.55 + variation * 0.96 : 0.3 + variation * 0.5;
      } else if (dao === '渌水') {
        layer.height *= (i <= 1 ? 0.48 : 0.52 + variation * 0.81);
      }
    }
    mists.forEach(mist => mist.material.uniforms.uColor.value.set(landscape.mist));
    fireflies.material.uniforms.uColor.value.set(dao === '牝水' ? '#71ffd2' : '#c8bc83');
  }

  // Load the shared silhouette only on first use. Each spell owns its mesh copy.
  function addSpirit(parent, mesh) {
    spirit ??= new GLTFLoader().loadAsync(`${import.meta.env.BASE_URL}models/water-spirit.glb`).then(({ scene }) => {
      scene.updateMatrixWorld(true);
      const parts = [];
      scene.traverse(node => {
        if (node.isMesh) parts.push(node.geometry.clone().applyMatrix4(node.matrixWorld));
      });
      const geometry = mergeGeometries(parts);
      parts.forEach(part => part.dispose());
      disposeObjects(scene);
      return geometry;
    }).catch(() => { if (!disposed) onAssetError('水形法身'); });
    spirit.then(geometry => {
      if (!geometry || disposed || !parent.parent) return;
      mesh.geometry.copy(geometry);
      onAssetReady();
    });
  }

  return {
    boat, moon: moon.position, focus: water.material.uniforms.uFocus.value, setDao, addSpirit,
    update(time, spell, state, narrow, entry) {
      const storm = ({ 长云暗: 1, 清夕雨: 0.9, 如重浊: 0.92, 佞无晨: 0.84, 诸合还: 0.78, 参玄臟: 0.52,
        宿穷冬: 0.44, 谿谷会: 0.4, 广浚湖: 0.57, 谶在兹: 0.68, 合黎渊: 0.45, 妖渎河: 0.28, 丑癸藏: 0.65, 洗劫露: 0.28, 洞泉声: 0.37 }[spell] ?? 0) * state.power;
      const fishing = spell === '溪上翁', abyss = spell === '入坎窞';
      const tide = dao === '合水' ? 1 - (spell === '广准圣' ? state.power : 0) : 0;
      sky.material.uniforms.uTime.value = time;
      sky.material.uniforms.uStorm.value = storm;
      lifted = fishing ? state.lift : 0;
      moonlight = 1 - storm * 0.96 - (spell === '恨江去' ? state.power * 0.7 : 0);
      moon.position.x = narrow ? [0, 8, 8, 2, 6][landscape.skyId] : landscape.moon[0];
      if (spell === '广浚湖' || spell === '合黎渊') moon.position.x -= (narrow ? 12 : 10) * entry;
      if (dao === '坎水') temple.parent.position.x = narrow ? 7.25 : 10.5;
      birds.visible = dao !== '牝水';
      birds.position.set((narrow ? 2 : 1) + Math.sin(time * 0.095) * 6, 10.5 + Math.sin(time * 0.25), -54);
      birds.scale.setScalar(dao === '坎水' ? 1 : 1.48);
      birds.position.y += storm * 18;
      birds.children.forEach((bird, i) => {
        const flap = Math.sin(time * (2.4 + random(i)) + i) * 0.49;
        bird.children[0].rotation.z = -flap;
        bird.children[1].rotation.z = flap;
      });
      for (const particle of [stars, fireflies]) {
        particle.material.uniforms.uTime.value = time;
        particle.material.uniforms.uPower.value = (1 - storm) * (dao === '坎水' || dao === '牝水' ? 1 : 0.15);
      }
      const density = [0.39, 0.26, 0.2, 0.36, 0.29][landscape.skyId];
      mists.forEach((mist, i) => {
        mist.material.uniforms.uTime.value = time + i * 12;
        mist.material.uniforms.uOpacity.value = abyss ? 0.1 : (density - storm * 0.17) * (i < 2 && dao !== '坎水' ? 0.42 : 1);
        mist.position.x = (i % 2 - 0.5) * 16 + Math.sin(time * 0.032 + i) * 5;
      });
      mountains.forEach(({ mountain, height }, i) => {
        mountain.material.uniforms.uStorm.value = storm;
        mountain.scale.y = height + (abyss ? state.power * (i % 4 === 0 ? 0.75 : 0.2) : 0);
      });
      const u = water.material.uniforms;
      u.uTime.value = time; u.uSea.value = spell === '浩瀚海' ? state.power : tide * 0.68;
      u.uStill.value = fishing ? state.power * (1 - state.lift * 0.4) : spell === '广准圣' || spell === '合黎渊' ? state.power : 0;
      u.uPath.value = moon.position.x / 118;
      u.uFrost.value = spell === '宿穷冬' ? state.lift : 0;
      u.uTide.value = tide;
      u.uLift.value = lifted;
      u.uAbyss.value = abyss ? state.power : 0; u.uStorm.value = storm;
      boat.position.x = narrow ? -1.6 : -3.9;
      boat.position.z = -13 + (fishing ? entry * (narrow ? 4 : 9) : 0);
      boat.position.y = 0.06 + Math.sin(time * 0.75) * 0.025;
      boat.rotation.z = Math.sin(time * 0.6) * 0.012;
      const boatScale = dao !== '坎水' ? 0 : fishing || spell === null ? 1 : 1 - state.power;
      boat.scale.setScalar((narrow ? 0.73 : 1) * boatScale);
      boat.visible = boatScale > 0.01;
      lampGlow.material.opacity = 0.75 + Math.sin(time * 2.7) * 0.12;
      lantern.getWorldPosition(u.uLamp.value);
      u.uLight.value = boatScale * lampGlow.material.opacity;
      scenery.update?.(time, spell, state, narrow, u, storm);
    },
    dispose() {
      disposed = true;
      spirit?.then(geometry => geometry?.dispose());
      water.dispose();
      // Reflector owns its material and render target.
      water.material = null;
      disposeObjects(world);
    },
  };
}

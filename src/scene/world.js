import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { compactThumbnail } from '../models/core/compact.js';
import { random } from './core/spells.js';
import { flyingBirds, hilltopPagoda, pineTexture } from './core/landscape.js';
import { disposeObjects, makeMountain, makeParticles, moonTexture, glowTexture } from './core/primitives.js';
import { groupForDao } from './registry.js';
import {
  worldVertex, skyFragment, waterVertex, waterFragment,
  mistFragment,
} from './core/shaders.js';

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

  let dao, group, landscape, scenery, spirit;
  function setDao(name) {
    dao = name;
    group = groupForDao(name);
    landscape = group.landscapes[name];
    if (scenery) disposeObjects(scenery.group);
    scenery = group.createScenery(dao, pixelRatio, onAssetReady, onAssetError);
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
    temple.visible = !!landscape.temple;
    rim.color.set(group.rimColor);
    for (const layer of mountains) {
      const { mountain, x, i, side } = layer;
      const uniforms = mountain.material.uniforms;
      const variation = random(i * 41 + side * 74 + landscape.skyId * 126);
      const shape = group.mountains?.({ dao, landscape, i, side, variation, layer }) ?? {};
      uniforms.uFog.value.set(landscape.fog);
      uniforms.uLightDir.value = sun ? moon.position : new THREE.Vector3(2.5, 24.5, -100);
      uniforms.uSnow.value = shape.snow ?? 0;
      uniforms.uColor.value.set(landscape.rock ?? (i < 2 ? '#142a35' : '#253f4a'));
      mountain.rotation.y = sun ? variation * 3.1 : 0;
      mountain.position.x = x * landscape.spread + (sun ? side * (variation - 0.5) * 4 : 0);
      mountain.scale.x = shape.width ?? 1;
      for (const child of mountain.children) {
        if (child.isInstancedMesh) child.visible = group.trees !== false;
      }
      mountain.visible = shape.visible ?? true;
      layer.height = landscape.height * (shape.height ?? 1);
    }
    mists.forEach(mist => mist.material.uniforms.uColor.value.set(landscape.mist));
    fireflies.material.uniforms.uColor.value.set(landscape.fireflies ?? '#c8bc83');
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
    }).catch(() => { if (!disposed) onAssetError('法身'); });
    spirit.then(geometry => {
      if (!geometry || disposed || !parent.parent) return;
      mesh.geometry.copy(geometry);
      onAssetReady();
    });
  }

  function addBarge(parent, vessel) {
    new GLTFLoader().load(`${import.meta.env.BASE_URL}models/royal-barge.glb`, ({ scene }) => {
      if (disposed || !parent.parent) { disposeObjects(scene); return; }
      vessel.add(compactThumbnail(scene));
      onAssetReady();
    }, undefined, () => { if (!disposed && parent.parent) onAssetError('君舟'); });
  }

  return {
    boat, moon: moon.position, focus: water.material.uniforms.uFocus.value, setDao, addSpirit, addBarge,
    update(time, spell, state, narrow, entry) {
      const storm = group.storm?.(dao, spell, state) ?? 0;
      const baseX = narrow ? landscape.narrowMoonX ?? landscape.moon[0] * 0.38 : landscape.moon[0];
      moon.position.x = baseX;
      moon.position.y = landscape.moon[1];
      sky.material.uniforms.uTime.value = time;
      sky.material.uniforms.uStorm.value = storm;
      const u = water.material.uniforms;
      u.uTime.value = time; u.uStorm.value = storm;
      u.uSea.value = 0; u.uStill.value = 0; u.uFrost.value = 0; u.uTide.value = 0; u.uAbyss.value = 0;
      u.uSail.value.set(0, 0, 0);
      const env = { lifted: 0, moonlight: 1 - storm * 0.96, fishing: false, abyss: false };
      group.updateEnvironment?.({ dao, landscape, spell, state, narrow, entry, storm, env, uniforms: u, moon: moon.position });
      lifted = env.lifted;
      moonlight = env.moonlight;
      u.uPath.value = moon.position.x / 118;
      u.uLift.value = lifted;
      if (landscape.templeX) temple.parent.position.x = narrow ? landscape.templeX[0] : landscape.templeX[1];
      birds.visible = landscape.birds !== false;
      birds.position.set((narrow ? 2 : 1) + Math.sin(time * 0.095) * 6, 10.5 + Math.sin(time * 0.25), -54);
      birds.scale.setScalar(landscape.birdScale ?? 1.48);
      birds.position.y += storm * 18;
      birds.children.forEach((bird, i) => {
        const flap = Math.sin(time * (2.4 + random(i)) + i) * 0.49;
        bird.children[0].rotation.z = -flap;
        bird.children[1].rotation.z = flap;
      });
      for (const particle of [stars, fireflies]) {
        particle.material.uniforms.uTime.value = time;
        particle.material.uniforms.uPower.value = (1 - storm) * (landscape.particles ?? 0.15);
      }
      const density = landscape.density;
      mists.forEach((mist, i) => {
        mist.material.uniforms.uTime.value = time + i * 12;
        mist.material.uniforms.uOpacity.value = env.abyss ? 0.1 : (density - storm * 0.17) * (i < 2 ? landscape.nearMist ?? 0.42 : 1);
        mist.position.x = (i % 2 - 0.5) * 16 + Math.sin(time * 0.032 + i) * 5;
      });
      mountains.forEach(({ mountain, height }, i) => {
        mountain.material.uniforms.uStorm.value = storm;
        mountain.scale.y = height + (env.abyss ? state.power * (i % 4 === 0 ? 0.75 : 0.2) : 0);
      });
      const fishing = env.fishing;
      boat.position.x = narrow ? -1.6 : -3.9;
      boat.position.z = -13 + (fishing ? entry * (narrow ? 4 : 9) : 0);
      boat.position.y = 0.06 + Math.sin(time * 0.75) * 0.025;
      boat.rotation.z = Math.sin(time * 0.6) * 0.012;
      const boatScale = landscape.boat ? (fishing || spell === null ? 1 : 1 - state.power) : 0;
      boat.scale.setScalar((narrow ? 0.73 : 1) * boatScale);
      boat.visible = boatScale > 0.01;
      lampGlow.material.opacity = 0.75 + Math.sin(time * 2.7) * 0.12;
      lantern.getWorldPosition(u.uLamp.value);
      u.uLight.value = boatScale * lampGlow.material.opacity;
      scenery.update?.(time, spell, state, narrow, u, storm);
    },
    bargeWake(position, strength) {
      const u = water.material.uniforms;
      u.uSail.value.set(position.x, strength, position.z);
      u.uLamp.value.copy(position);
      u.uLight.value = strength;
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

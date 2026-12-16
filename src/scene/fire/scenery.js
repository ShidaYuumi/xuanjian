import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { compactThumbnail } from '../../models/core/compact.js';
import { disposeObjects } from '../core/primitives.js';
import { random } from '../core/spells.js';
import { flyingBirds, hilltopPagoda } from '../core/landscape.js';
import { current, droplets, radiance, tau } from '../core/forms.js';
import { charredTree, firebird, flames, hall } from './forms.js';

function palace(group, ruined) {
  const main = hall(), tower = hilltopPagoda();
  main.position.set(0, 0, -46);
  main.scale.setScalar(2.18);
  group.add(main);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const wing = main.clone();
      wing.scale.setScalar(0.98 + i * 0.18);
      wing.position.set(side * (12 + i * 6), -0.15, -32 - i * 9);
      wing.rotation.y = -side * 0.57;
      if (ruined) wing.rotation.z = side * (0.26 + random(i + side) * 0.8);
      group.add(wing);
    }
    for (let i = 0; i < 3; i++) {
      const pagoda = side === -1 && !i ? tower : tower.clone();
      pagoda.position.set(side * (16 + 15 * i), 0, -23 - i * 14);
      pagoda.scale.setScalar(2.54 + i * 1.34);
      if (ruined) pagoda.rotation.z = side * (0.27 + random(i + side) * 0.77);
      group.add(pagoda);
    }
  }
  if (ruined) {
    main.position.set(3,-2,-33);
    main.rotation.z = -0.28;
    const block = new THREE.InstancedMesh(new THREE.BoxGeometry(), new THREE.MeshStandardMaterial({ color: '#522621' }), 76);
    const pose = new THREE.Object3D();
    for (let i = 0; i < block.count; i++) {
      pose.position.set((random(i) - 0.5) * 36, 0, -random(i + 55) * 29);
      pose.scale.set(0.44, 0.32 + random(i + 8) ** 3 * 9, 0.5);
      pose.rotation.set(random(i + 19), random(i), random(i + 9) - 0.47);
      pose.updateMatrix(); block.setMatrixAt(i, pose.matrix);
    }
    group.add(block);
  }
  return power => {
    main.material.color.setScalar((ruined ? 0.32 : 0.75) * (1 - 0.92 * power));
    tower.material.color.setScalar(0.69 - 0.51 * power);
  };
}

function foundry(group) {
  const chain = new THREE.InstancedMesh(new THREE.TorusGeometry(0.34, 0.084, 6, 16),
    new THREE.MeshStandardMaterial({ color: '#633c28', metalness: 0.61, roughness: 0.4 }), 144);
  group.add(chain);
  const pose = new THREE.Object3D();
  for (let i = 0; i < chain.count; i++) {
    const f = i % 24, side = i < 72 ? -1 : 1, row = Math.floor(i / 24) % 3;
    pose.position.set(side * (4.6 + row * 4 + f * (0.06 + row * 0.29)), f * 0.82, -10 - row * 5);
    pose.rotation.set(0, i % 2 ? 1.19 : -0.33, -side * row * 0.31, 'ZXY');
    pose.scale.set(0.78, 1.61, 1);
    pose.updateMatrix(); chain.setMatrixAt(i, pose.matrix);
  }
  const pillars = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.81, 1, 1, 6),
    new THREE.MeshStandardMaterial({ color: '#35191a', flatShading: true }), 102);
  group.add(pillars);
  for (let i = 0; i < pillars.count; i++) {
    const side = i % 2 ? -1 : 1;
    pose.position.set(side * (7 + random(i) * 14), 0, 3 - random(i + 41) * 39);
    pose.scale.set(1.3, 2 + random(i + 92) ** 2 * 28, 1.3);
    pose.rotation.set(0, random(i + 3), side * 0.12);
    pose.updateMatrix(); pillars.setMatrixAt(i, pose.matrix);
  }
}

function braziers(group, forge, ready, error) {
  const stands = [];
  for (let i = 0; i < (forge ? 1 : 10); i++) {
    const stand = new THREE.Group();
    stand.position.set(forge ? 0 : (i % 2 ? 1 : -1) * 5.4, 0, forge ? -10 : -Math.floor(i / 2) * 8 - 2);
    stand.scale.setScalar(forge ? 2.65 : 0.88);
    stands.push(stand);
    group.add(stand);
  }
  new GLTFLoader().load(`${import.meta.env.BASE_URL}models/bronze-brazier.glb`, ({ scene }) => {
    if (!group.parent) { disposeObjects(scene); return; }
    const model = compactThumbnail(scene);
    stands.forEach((stand, i) => stand.add(i ? model.clone() : model));
    ready();
  }, undefined, () => { if (group.parent) error('铜炉'); });
  return stands;
}

export function createFireScenery(name, ratio, ready, error) {
  const group = new THREE.Group();
  const forge = name === '牡火', ruins = name === '灴火', dusk = name === '并火', cloud = name === '真火';
  const sparks = droplets(group, ruins ? 1320 : 540, dusk ? '#ff4120' : '#ff9b37', ratio);
  const light = new THREE.PointLight('#ff6a26', forge ? 156 : 48, 35, 1.55);
  light.position.set(0, 6, -6);
  group.add(light);
  const dim = (ruins || name === '离火') && palace(group, ruins);
  if (forge) foundry(group);
  const stands = forge || name === '离火' ? braziers(group, forge, ready, error) : [];
  const fire = flames(group, ruins ? 64 : forge ? 15 : dusk ? 28 : cloud ? 6 : 30, dusk ? '#ce0a06' : '#ff5413');
  const glow = radiance(group, '#ff6c1b', 0.73);
  if (dusk) for (let i = 0; i < 7; i++) {
    const tree = charredTree(6 + i * 21);
    tree.position.set((i % 2 ? -1 : 1) * (7.5 + i * 2), 0, -9 - i * 3);
    tree.scale.set(i % 2 ? -0.91 : 0.87, 0.94 + random(i) * 0.63, 1);
    group.add(tree);
  }
  const bird = cloud || dusk ? firebird(group, dusk) : null;
  const trails = cloud ? Array.from({ length: 5 }, (_, i) => current(group, i % 2 ? '#ff4916' : '#ffae38')) : [];
  const flock = cloud || dusk ? flyingBirds() : null;
  if (flock) group.add(flock);
  return { group, update(time, spell, state, narrow) {
    const retreat = spell ? state.power : 0;
    const rest = 1 - retreat;
    if (dim) dim(retreat);
    light.intensity = (forge ? 156 : 48) * (0.91 + 0.09 * Math.sin(time * 6.1));
    if (bird) {
      bird.position.set((narrow ? 1.65 : dusk ? 1 : 4.1) + Math.sin(time * 0.37) * (narrow ? 0.47 : 1.26), (dusk ? 5.4 : 5.9) + 0.52 * Math.sin(time * 0.88) + 13 * retreat, -9);
      bird.scale.setScalar((narrow ? 1.4 : 2.12) * (dusk ? 0.79 : 1));
      bird.rotation.set(-0.2, -0.22, -0.34 + 0.12 * Math.sin(time * 0.67));
      bird.animate(time);
      trails.forEach((flow, i) => flow(time, rest * 0.68, (f, p, w) => {
        p.copy(bird.position);
        p.x -= f * (8 + i * 1.78);
        p.y -= f * (1 + i * 0.7) + 2.8 * Math.sin(f * (5 + i * 0.42) + Math.sin(time + i * 0.24) * f);
        p.z -= 9 * f;
        w.set(0.19, (0.34 + i * 0.064) * (1 - f), 0.14);
      }));
      flock.position.set(Math.sin(time * 0.33) * 6 + 5, 8.2 + Math.cos(time * 0.7), -35);
      flock.scale.setScalar(1.43);
      flock.children.forEach((b, i) => {
        b.children[0].rotation.z = 0.61 * Math.sin(time * 3 + i);
        b.children[1].rotation.z = -b.children[0].rotation.z;
      });
    }
    for (const [i, stand] of stands.entries()) {
      if (forge) stand.position.y = -retreat * 4.5;
      else stand.position.x = (i % 2 ? 1 : -1) * (narrow ? 3.22 : 5.4);
    }
    glow(time, (forge ? 0.38 : 0.18) * rest, forge ? 13 : 9, 0, forge ? 4 : 1, forge ? -9 : -25);
    const glowPower = forge ? 0.29 : cloud ? 0.17 : ruins ? 0.36 : 0.79;
    fire(time, glowPower * (forge || cloud ? rest : 1 - 0.78 * retreat), (pose, i, a, b) => {
      if (cloud) {
        pose.position.copy(bird.position);
        pose.position.x += Math.cos(i * tau / 6) * 0.48;
        pose.position.y -= 1.3;
        pose.scale.set(1.6, 2.1, 1);
      } else if (stands.length) {
        const stand = stands[i % stands.length], s = stand.scale.x;
        pose.position.set(stand.position.x + (a - 0.5) * s, stand.position.y + 1.08 * s, stand.position.z + (b - 0.5) * s);
        pose.scale.set(s * (0.8 + b), s * (1.4 + a * 2.08), 1);
      } else {
        pose.position.set((a - 0.5) * 36, -0.28, -3 - b * 31);
        pose.scale.set(2 + 3 * a, (dusk ? 2 : 4) + 7 * b ** 3, 1);
      }
    });
    sparks(0.83 - 0.32 * retreat, (p, a, b, c, d) => {
      const t = (d + time * (0.046 + 0.058 * c)) % 1;
      p.set((a - 0.5) * 42 + 1.7 * Math.sin(b * tau + t * 7) + t * 3, 17 * t ** 1.31, 10 - 44 * b);
      return (0.29 + c * 1.54) * Math.sin(t * Math.PI) ** 0.47;
    });
  } };
}

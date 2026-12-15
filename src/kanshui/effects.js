import * as THREE from 'three';
import { ease, random } from './spells.js';
import { makeMountain, makeParticles, glowTexture, disposeObjects } from './world.js';
import { waterEffects } from './waterEffects.js';
import {
  worldVertex, waveVertex, riverVertex, streamFragment, mistFragment, abyssFragment,
  moonDropFragment, filamentVertex, filamentFragment,
} from './shaders.js';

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

const builders = {
  溪上翁: makeFishing, 入坎窞: makeAbyss, 据岭中: makeAbyss, 浩瀚海: makeSea, 泾龙王: makeSea,
  长云暗: makeStorm, 恨江去: makeRiver, 位从险: makeGorge,
  ...waterEffects,
};

const cameraMoves = {
  合黎渊: { rise: 6, tilt: -2.8 }, 宿穷冬: { rise: 3, tilt: 0 },
  广浚湖: { rise: 2.2, tilt: 3.9 }, 养命蛟: { rise: 2.2, tilt: 3.9 },
  归流处: { tilt: 7.8 }, 诸合还: { tilt: 6 },
  妖渎河: { rise: 3, tilt: 2 }, 往生泉: { rise: 5.5, tilt: -1 },
  参玄臟: { tilt: 5 }, 照夭胎: { rise: 2.5, tilt: 2.5 },
  丑癸藏: { rise: 2.8, tilt: -0.3 }, 洗劫露: { rise: 2, tilt: 3 },
  天下覆: { rise: 2.5, tilt: 3 },
};

export function createSpellEffect(scene, name, pixelRatio, world) {
  const group = new THREE.Group();
  group.name = name;
  if (waterEffects[name]) group.position.z = -10;
  scene.add(group);
  try {
    const update = builders[name](group, pixelRatio, world);
    return { group, update, ...cameraMoves[name], dispose: () => disposeObjects(group) };
  } catch (error) {
    disposeObjects(group);
    throw error;
  }
}

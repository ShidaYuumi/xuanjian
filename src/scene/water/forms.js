import * as THREE from 'three';
import { ease, random } from '../core/spells.js';
import { noise, worldVertex } from '../core/shaders.js';
import { droplets } from '../core/forms.js';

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

import * as THREE from 'three';
import { createWorkshop } from '../../models/core/workshop.js';
import { compactThumbnail } from '../../models/core/compact.js';
import { artifacts } from '../../models/components/artifacts.js';
import { beings } from '../../models/components/beings.js';
import { ease, random } from '../core/spells.js';
import { noise, worldVertex } from '../core/shaders.js';
import { current, droplets, radiance, tau } from '../core/forms.js';
import { charredTree, firebird, flames, hall } from './forms.js';

const gold = '#ffaf34', red = '#ff3509';
const series = (count, make) => Array.from({ length: count }, (_, i) => make(i));

function prop(parent, make, detail = 'high') {
  const workshop = createWorkshop(detail);
  make(workshop);
  const item = compactThumbnail(workshop.root);
  item.children.forEach(({ material }) => {
    material.emissive.add(material.color.clone().multiplyScalar(0.24));
  });
  parent.add(item);
  return item;
}

function place(item, size, x, y, z = 0) {
  item.position.set(x, y, z);
  item.scale.setScalar(size);
  item.visible = size > 0.001;
  return item;
}

function ember(parent, color, geometry = new THREE.SphereGeometry(1, 48, 32)) {
  const uniforms = { clock: { value: 0 }, tint: { value: new THREE.Color(color) }, amount: { value: 1 } };
  const mesh = new THREE.Mesh(geometry, new THREE.ShaderMaterial({
    uniforms, vertexShader: worldVertex,
    fragmentShader: /* glsl */`
      varying vec3 vWorld, vNormal;
      uniform vec3 tint;
      uniform float clock, amount;
      ${noise}
      void main() {
        vec3 eye = normalize(cameraPosition - vWorld);
        float rim = pow(max(0., 1. - abs(dot(normalize(vNormal), eye))), 2.);
        vec2 st = vec2(vWorld.x + vWorld.z * 0.73, vWorld.y - clock * 0.67);
        float n = fbm(st + fbm(st * 1.85 + clock * 0.3));
        float vein = abs(noise(st * vec2(5., 1.8) + 7. * n) - 0.5);
        if (n + 1.18 * amount < 0.98) discard;
        float line = exp(-vein * 22.) * n;
        vec3 c = tint * (0.025 + 2.6 * pow(n, 4.) + line + 1.47 * rim);
        c += vec3(1., 0.62, 0.18) * (2.6 * pow(rim, 4.) + line * line * 1.7);
        gl_FragColor = vec4(c, 1.);
      }`,
  }));
  mesh.frustumCulled = false;
  mesh.burn = (time, amount = 1) => {
    uniforms.clock.value = time;
    uniforms.amount.value = amount;
  };
  parent.add(mesh);
  return mesh;
}

function spirit(parent, world, color = red) {
  const body = ember(parent, color, new THREE.BufferGeometry());
  world.addSpirit(parent, body);
  return body;
}

function bonfire(parent, count, color) {
  const fire = flames(parent, count, color);
  return (t, strength, width, height, x = 0, y = 0, z = 0) => fire(t, strength, (pose, i, a, b) => {
    pose.position.set(x + width * (a - 0.5), y - 0.13, z + 1.32 * Math.sin(i * 2.4));
    pose.scale.set(1.16 + b * 1.8, height * (0.46 + 0.73 * b), 1);
  });
}

function strands(parent, count, color) {
  const flows = series(count, () => current(parent, color, { steps: 72 }));
  return (time, power, path, extent) => flows.forEach((flow, i) => {
    flow(time + i, power, (f, p, w) => path(f, p, w, i, i * tau / count), extent);
  });
}

function campaign(group, ratio, world) {
  const body = spirit(group, world, gold);
  const flags = series(10, i => {
    const flag = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.055, 6.8, 8), new THREE.MeshBasicMaterial({ color: gold }));
    const cloth = new THREE.Mesh(new THREE.PlaneGeometry(2.43, 2.94, 22, 8), new THREE.ShaderMaterial({
      uniforms: { clock: { value: 0 } }, side: THREE.DoubleSide,
      vertexShader: `varying vec2 st; uniform float clock;
        void main(){ st=uv; vec3 p=position;
          p.z+=uv.x*sin(uv.x*8.-clock*3.+uv.y)*0.66;
          p.y+=uv.x*(0.28*cos(uv.x*5.-clock*2.)-0.31);
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`,
      fragmentShader: `varying vec2 st;
        void main(){ vec2 p=abs(st-0.5);
          if(st.x>0.83+0.17*abs(sin(st.y*12.56))) discard;
          float mark = step(abs(p.x+p.y*0.8-0.21),0.016)+step(abs(max(p.x,p.y)-0.454),0.01);
          gl_FragColor=vec4(mix(vec3(0.42,0.009,0.003),vec3(2.,0.74,0.13),mark),1.); }`,
    }));
    cloth.position.set(1.21,1.68,0);
    flag.add(pole, cloth); group.add(flag);
    flag.rotation.y = i % 2 ? 0 : Math.PI;
    return flag;
  });
  const shafts = strands(group, 7, gold), sweep = strands(group, 3, '#ffe17c');
  return (t, { power, lift }) => {
    flags.forEach((flag, i) => {
      const row = Math.floor(i / 2), f = ease((t - 0.44 * row) / 1.35);
      place(flag, f, (i % 2 ? 1 : -1) * (3.2 + 0.24 * row), 3.4 * f, -17 + row * 3.85 + 2 * power);
      flag.children[1].material.uniforms.clock.value = t + row;
    });
    place(body, 3.25, 0, 0.14); body.burn(t, power);
    shafts(t, power * (0.8 - 0.44 * lift), (f, p, w, i, phase) => {
      p.set(Math.cos(phase) * (0.62 + 4 * (1 - f) ** 2), 18 - 15 * f, Math.sin(phase) * 1.35);
      w.set(0.19 + 0.4 * (1 - f), 0, 0);
    }, power);
    sweep(t, lift, (f, p, w, i) => {
      const a = f * tau + t * 0.83;
      p.set(Math.cos(a) * 9 * lift, 1.4 + i * 0.69 + Math.sin(a + i) * 0.62, Math.sin(a) * 3.4);
      w.set(0, 0.16, 0);
    });
  };
}

function trigram(group) {
  const signs = [[0,7.5,8],[-2.49,4.9,3.05],[2.49,4.9,3.05],[0,2.3,8]].map(([x,y,width]) => {
    const bar = ember(group, gold, new THREE.BoxGeometry(1,0.8,0.28));
    return { x, y, width, bar };
  });
  const heart = bonfire(group, 11, red), sun = radiance(group, gold, 2.5);
  return (t, { power, lift, reveal }) => {
    heart(t, reveal * 0.41, 1, 5.3, 0, 3.1);
    for (const { x, y, width, bar } of signs) {
      bar.burn(t);
      bar.scale.x = width * power;
      bar.position.set(x * (2 - lift), y + (y - 4.9) * (1 - power) * 0.7, 1.2);
      bar.rotation.y = 0.12 * Math.sin(t * 0.74);
    }
    sun(t, lift * 0.8, 13, 0, 4.9, -1);
  };
}

function heartPalace(group) {
  const houses = [hall(true), hall(true), hall(true)];
  const streams = strands(group, 10, red), fire = bonfire(group, 29, gold);
  group.add(...houses);
  return (t, { reveal, power, lift }) => {
    const y = 2.26 + 0.15 * Math.sin(t * 1.32);
    houses.forEach((house, i) => {
      const side = i - 1;
      place(house, (side ? 0.54 : 0.95) * ease(power * 1.7 - Math.abs(side) * 0.64), side * 4.1, y - Math.abs(side) * 0.53, side ? 0.54 : -0.6);
      house.rotation.y = -side * 0.37 + 0.13 * Math.sin(t * 0.61);
    });
    fire(t, reveal * 0.26, 10, 4.8, 0, 0, -0.75);
    streams(t * 2, power, (f, p, w, i, phase) => {
      const a = phase + f * 2.5 + t * 0.35, r = 0.7 + (1 - f) * 10;
      p.set(r * Math.cos(a), y + 1.2 + (1 - f) * (3 + 4 * Math.cos(phase)), r * Math.sin(a));
      w.set(0, 0.12 + 0.21 * (1 - f), 0.05);
    }, 0.28 + lift * 0.83);
  };
}

function sunlight(group) {
  const book = prop(group, w => w.book(w.root, 'fire'));
  const disc = ember(group, '#ffcb32'), shine = radiance(group, gold, 4);
  const rays = strands(group, 12, '#ffdc74');
  return (t, { power, reveal, lift }) => {
    place(book, 4.47 * reveal, 0, 2.57 + 0.11 * Math.sin(t), 0.25);
    book.rotation.set(-1.02 + 0.52 * power, 0.13 * Math.cos(t * 0.8), 0);
    place(disc, 2.1 * power, 0, 8.19, -1.7); disc.burn(t);
    shine(t, power * 0.94, 11, 0, 8.2, -1.6);
    rays(t * 1.67, power, (f, p, w, i, phase) => {
      const angle = t * 0.6 + phase + 2.4 * f;
      p.set((0.74 + 2.39 * Math.sin(f * Math.PI)) * Math.cos(angle), 8.1 - 5.6 * f, -1 + 2.26 * f + 1.15 * Math.sin(angle));
      w.set(0.12,0.05,0);
    }, 0.1 + 1.01 * lift);
  };
}

function net(group) {
  const jewel = ember(group, '#63c1ff'), threads = strands(group, 26, '#ffd355');
  const sea = bonfire(group, 39, gold);
  return (t, { reveal, power, lift }) => {
    const y = 4.85 + 0.18 * Math.sin(t * 3.8);
    place(jewel, 1.26 * reveal, 0.17 * Math.sin(t * 4.9), y); jewel.burn(t);
    sea(t, power * 0.31, 22, 3.3);
    threads(t, power * 0.9, (f, p, w, i, phase) => {
      const a = phase + (i % 2 ? -1 : 1) * (f * 3.2 + t * 0.29);
      const r = (7.3 - 3.8 * lift) * Math.sin(f * Math.PI) ** 0.81;
      p.set(Math.cos(a) * r, y + 4.23 * (2 * f - 1), Math.sin(a) * r);
      w.set(0.094 * Math.cos(a), 0.085, 0.094 * Math.sin(a));
    }, 1.12 * power);
  };
}

function burnTree(group, ratio) {
  const wood = charredTree(14), ashes = droplets(group, 1390, '#ff7825', ratio);
  const net = strands(group, 13, red), fire = bonfire(group, 24, red);
  group.add(wood);
  return (t, { power, reveal, lift }) => {
    const burn = ease((t - 3.66) / 3);
    wood.scale.set(reveal * (1 - 0.42 * burn), reveal * (1 - 0.68 * burn), reveal);
    wood.rotation.z = 0.23 * burn;
    net(t, power * (1 - burn * 0.59), (f, p, w, i, phase) => {
      const r = 7 * f, a = phase + lift * 1.6;
      p.set(Math.cos(a) * r, 13 - 9.3 * lift - 3.45 * f ** 2, Math.sin(a) * r);
      w.set(0.11, 0.14, 0);
    });
    fire(t, lift * 0.53, 6.4, 7.9 - 3.3 * burn);
    ashes(lift, (p,a,b,c,d) => {
      const age = (d + t * 0.22) % 1;
      p.set((a - 0.5) * 7 + 5 * age ** 2, 1.3 + age * (6 + b * 8), (c - 0.5) * 4);
      return (1 - age) * (0.37 + 1.5 * c);
    });
  };
}

function flock(group, count, color) {
  const geometry = new THREE.BufferGeometry();
  const vertices = [];
  for (const s of [-1,1]) {
    const root = [0, 0, 0.42], joint = [s * 0.46,0.21,0.06], back = [0,0,-0.33];
    vertices.push(...root, ...joint, ...back, ...joint, s,0.31,-0.24, ...back,
      ...back, s * 0.13,0,-0.68, 0,0,0.23);
  }
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  const birds = new THREE.InstancedMesh(geometry, new THREE.ShaderMaterial({
    side: THREE.DoubleSide, uniforms: { clock: { value: 0 }, tint: { value: new THREE.Color(color) } },
    vertexShader: `uniform float clock; varying float edge;
      void main(){
        float beat=clock*5.2+float(gl_InstanceID)*8.34;
        vec3 p=position; edge=abs(p.x);
        p.y+=edge*sin(beat-edge*0.72)*0.66;
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(p,1.);
      }`,
    fragmentShader: `varying float edge; uniform vec3 tint;
      void main(){gl_FragColor=vec4(tint + vec3(1.9,0.32,0.015)*pow(edge,3.),1.);}`,
  }),count);
  birds.frustumCulled = false;
  group.add(birds);
  const pose = new THREE.Object3D();
  return (t, fly) => {
    birds.material.uniforms.clock.value = t;
    for (let i = 0; i < count; i++) {
      fly(pose, i, random(i + 5), random(i + 94));
      pose.updateMatrix();
      birds.setMatrixAt(i, pose.matrix);
    }
    birds.instanceMatrix.needsUpdate = true;
  };
}

function pheasant(group) {
  const bird = firebird(group), others = flock(group, 96, '#ff5c19');
  const halo = new THREE.Mesh(new THREE.TorusGeometry(2.08,0.048,8,96), new THREE.MeshBasicMaterial({ color: new THREE.Color(4,0.074,0.022) }));
  group.add(halo);
  const tails = strands(group, 7, gold), fire = flames(group, 24, red);
  return (t, { reveal, lift, power }) => {
    const y = 2.41 + power * 3.1 + 0.4 * Math.sin(t * 1.38);
    place(bird, power * 2.35, 0, y); bird.animate(t);
    bird.rotation.z = 0.16 * Math.sin(t * 0.96);
    place(halo, reveal, 0.5, y + 1.21, -1.2);
    others(t, (pose, i, a, b) => {
      const age = (a + t * 0.18) % 1, ang = i * 2.4 + age * 1.2;
      const r = 3.1 + age * 9.5;
      pose.position.set(r * Math.cos(ang), y + r * Math.sin(ang) * 0.6, -2 - age * 7);
      pose.rotation.set(0.32, Math.cos(ang), 0.47 * Math.cos(ang));
      pose.scale.setScalar(lift * (0.4 + 0.29 * b) * Math.sin(Math.PI * age));
    });
    tails(t, power, (f, p, w, i) => {
      const a = (i - 3) * 0.32 + Math.sin(t * 1.41 - f * 7) * 0.31;
      p.set(Math.sin(a) * f * 5.4, y - 0.38 - Math.cos(a * 0.77) * f * 6, -f * 2);
      w.set((1 - f) * 0.39,0.13,0);
    });
    fire(t, reveal * 0.35, (pose,i,a,b) => {
      pose.position.set((a - 0.5) * 9 * power, y - 0.64, -0.63);
      pose.scale.set(1.56, 1 + 3 * b, 1);
    });
  };
}

function tether(group) {
  const birds = flock(group, 16, '#ffb34f'), jewel = ember(group, '#75c5ff');
  const traces = strands(group,16,red);
  return (t, { reveal, power, lift }) => {
    place(jewel, 1.35 * reveal, 0, 4.47 + 0.22 * Math.sin(t)); jewel.burn(t);
    function path(f, p, i) {
      const a = i * tau / 8 + 1.4 * t - 3.9 * (1 - f);
      const r = 8.9 - lift * 5.9 + 0.92 * Math.sin(a * 2);
      p.set(Math.cos(a) * r, 4.5 + 2.83 * Math.sin(a + i * 0.79), Math.sin(a) * r * 0.82);
      return a;
    }
    birds(t, (pose,i) => {
      const angle = path(1,pose.position,i);
      pose.rotation.set(0.22, -angle, 0.6 * Math.cos(angle));
      pose.scale.setScalar(0.8 * power);
    });
    traces(t, power, (f,p,w,i) => {
      path(f,p,i); w.set(0, 0.18 * f, 0.08);
    });
  };
}

function staircase(group, gray) {
  const stairs = series(18, i => {
    const step = new THREE.Mesh(new THREE.BoxGeometry(4.8,0.26,0.93), new THREE.MeshStandardMaterial({
      color: gray ? '#6d6062' : '#ca4615', emissive: gray ? '#362924' : '#9f2105',
    }));
    const line = new THREE.Mesh(new THREE.BoxGeometry(4.83,0.063,0.055), new THREE.MeshBasicMaterial({ color: gold }));
    line.position.set(0,0.126,0.47); step.add(line); group.add(step);
    return step;
  });
  return power => stairs.forEach((step, i) => {
    const f = ease(power * 2.15 - i * 0.065);
    place(step, f, 0, i * 0.31 - 2.7 * (1 - f), 6.2 - i * 0.91);
  });
}

function road(group, ratio, world) {
  const steps = staircase(group, false), body = spirit(group, world, gold);
  const fire = flames(group, 36), lights = droplets(group, 1060, '#dcd7ff', ratio);
  return (t, { reveal, power, lift }) => {
    const dash = ease((t - 3.4) / 0.64);
    steps(power);
    place(body, 2.7, 0, 5.2 * dash, 5.1 - 14 * dash); body.burn(t, reveal);
    fire(t, power * 0.44, (pose, i, a) => {
      const j = Math.floor(i / 2);
      pose.position.set(i % 2 ? 2.46 : -2.46, j * 0.31, 6.2 - j * 0.91);
      pose.scale.set(1.64, (2.3 + a * 2.7) * ease(power * 2.15 - j * 0.065), 1);
    });
    lights(reveal, (p,a,b,c,d) => {
      const f = (a + t * 0.32) % 1;
      p.set((b > 0.5 ? 1 : -1) * (3 + 10 * (1 - f) ** 2), 4.4 + 6 * c - lift * 10 * f ** 4, 4 - 20 * d);
      return 1.83 * Math.sin(f * Math.PI);
    });
  };
}

function pursuit(group, crow) {
  const bird = crow && firebird(group, true), coal = ember(group, red);
  const trails = strands(group, 8, crow ? '#e32c04' : '#c31314');
  const light = radiance(group, red, 1.2), fire = flames(group, 8);
  const backlight = crow && radiance(group, '#f83b12', 0.62);
  return (t, { reveal, power }) => {
    function path(at, p) {
      const a = at * (crow ? 0.82 : 0.22);
      p.set(Math.sin(a) * 3.75, 4.54 + Math.cos(1.89 * a) * 1.44, Math.sin(2 * a));
    }
    path(t, coal.position);
    const { x, y, z } = coal.position;
    coal.scale.setScalar((crow ? 0.58 : 1.41) * reveal); coal.burn(t);
    light(t, power, 7, x, y, z + 0.42);
    if (bird) {
      path(t - 1.22, bird.position); bird.position.y += 2.35;
      bird.position.z += 2.26;
      bird.scale.setScalar(power * 1.39); bird.rotation.z = -0.39 * Math.cos(t * 0.82); bird.animate(t);
      backlight(t, power * 0.81, 8, bird.position.x, bird.position.y, bird.position.z - 0.51);
    }
    trails(t, power, (f,p,w,i,phase) => {
      path(t - (1 - f) * (crow ? 3.6 : 13), p);
      p.y += (1 - f) * (Math.cos(f * 8 + phase + t) * 1.32 + 0.86 * Math.cos(phase));
      p.z += Math.sin(phase) * 1.25;
      w.set(0.1,0.22,0);
    });
    fire(t, reveal * 0.42, (pose,i,a,b) => {
      pose.position.set(x + a - 0.5,y - 0.43,z - 0.28); pose.scale.set(1.8, 1.8 + 3 * b, 1);
    });
  };
}

const fingertips = [[-0.36,0.098],[-0.209,0.337],[-0.068,0.407],[0.087,0.433],[0.219,0.327]];

function palmPrint(group) {
  const outline = new THREE.Shape();
  outline.moveTo(-0.121,-0.35);
  outline.bezierCurveTo(-0.16,-0.23,-0.28,-0.19,-0.315,-0.072);
  outline.bezierCurveTo(-0.345,0.01,-0.444,0.134,-0.351,0.129);
  outline.bezierCurveTo(-0.277,0.125,-0.24,-0.088,-0.184,-0.047);
  for (let i = 1; i < fingertips.length; i++) {
    const [x, y] = fingertips[i], base = (i - 2.5) * 0.094;
    outline.lineTo(x - 0.042, y - 0.054);
    outline.bezierCurveTo(x - 0.046,y + 0.035,x + 0.035,y + 0.036,x + 0.04,y - 0.047);
    outline.lineTo(base + 0.044,0.018);
  }
  outline.bezierCurveTo(0.205,-0.14,0.138,-0.21,0.144,-0.35);
  outline.closePath();
  return ember(group, '#b33011', new THREE.ExtrudeGeometry(outline, {
    depth: 0.064, bevelThickness: 0.024, bevelSize: 0.014, bevelSegments: 3,
  }));
}

function palm(group, ratio) {
  const hand = palmPrint(group);
  const burst = droplets(group, 1450, '#e7deda', ratio), fire = flames(group, 32, red);
  const flash = radiance(group, '#adb0ba', 3.3);
  return (t, { power, lift }) => {
    const strike = ease((t - 2.28) / 0.59);
    place(hand, 7.8 * power, 0, 4.6, -7 + 8.5 * strike);
    hand.burn(t, power);
    hand.rotation.y = -0.57 + 0.69 * strike;
    flash(t, strike * (1.36 - 0.67 * lift), 13, 0, 4.2, -0.75);
    fire(t, power * 0.93, (pose,i,a,b) => {
      const angle = i * 2.4, r = 2.65 + 2.9 * b;
      pose.position.set(r * Math.cos(angle), 3.85 + r * 0.79 * Math.sin(angle), 1);
      pose.scale.set(0.54 + strike * 1.1, (1.2 + 4 * strike) * (0.5 + a), 1);
    });
    burst(strike, (p,a,b,c,d) => {
      const age = (a + t * 0.46) % 1, r = 2.4 + age * 9;
      p.set(r * Math.cos(b * tau), 4 + r * Math.sin(b * tau), d * 8 - 3);
      return (1 - age) * c * 2.28;
    });
  };
}

function throne(group) {
  const steps = staircase(group, true), seat = prop(group, w => w.throne(w.root,'darkGold'));
  const disc = ember(group, '#817875'), light = radiance(group, '#e3cda2', 1.4);
  const halls = [hall(), hall()];
  group.add(...halls);
  return (t, { power, lift }) => {
    const y = 3 + 4.4 * lift;
    steps(power);
    place(disc, 5.3 * power, 0, y, -13); disc.burn(t * 0.32);
    light(t, power * 0.67, 17, 0, y, -12.8);
    place(seat, 4.53 * power, 0, y, -8.88);
    halls.forEach((house,i) => {
      place(house, 0.92 * power, i ? -6.7 : 6.7, 1, -8);
      house.material.color.setRGB(0.42,0.61,0.79);
    });
  };
}

function ravens(group, ratio, world) {
  const body = spirit(group, world, '#b8130d'), birds = flock(group, 60, '#140611');
  const spirals = strands(group, 6, '#dd1906'), glow = radiance(group, red, 2);
  return (t, { power, reveal, lift }) => {
    place(body, 3.79, 0, 0.28); body.burn(t,reveal);
    glow(t, power, 12, 0, 4.84, -1);
    birds(t, (pose,i,a,b) => {
      const age = (t * 0.21 + a) % 1, theta = age * 3.3 + b * tau;
      const r = 1.34 + age * 9;
      pose.position.set(Math.cos(theta) * r, 3 + age * (3.93 + b * 4.1), Math.sin(theta) * r * 0.5);
      pose.scale.setScalar((0.65 + b * 0.78) * Math.sin(age * Math.PI) * lift);
      pose.rotation.set(0.34, -theta, -0.55 * Math.sin(theta));
    });
    spirals(t, power, (f,p,w,i,phase) => {
      const a = phase + f * 6.5 + t, r = 2.46 + 3 * f ** 3;
      p.set(Math.cos(a) * r, f * 7.6, Math.sin(a) * r);
      w.set(0, 0.37, 0);
    });
  };
}

function wandering(group) {
  const blade = prop(group, w => w.blade(w.root));
  const fire = flames(blade, 16), traces = strands(group, 4, gold);
  return (t, { reveal, power, lift }) => {
    place(blade, 7.63 * reveal, 0, 3.44);
    blade.rotation.set(-0.16, t * 0.36, 0.23 + Math.sin(t * 0.59) * 0.22, 'ZXY');
    fire(t, power * 0.64, (pose,i,a,b) => {
      const f = (t * 0.19 + a) % 1, angle = i * 2.4 + t * 3;
      pose.position.set(Math.cos(angle) * 0.071, f * 0.68 - 0.11, Math.sin(angle) * 0.071);
      pose.rotation.y = -blade.rotation.y;
      pose.scale.set(0.19, (0.24 + b * 0.29) * Math.sin(f * Math.PI), 1);
    });
    traces(t, lift * 0.66, (f,p,w,i,phase) => {
      const a = f * 6.4 + phase + t, r = 1.2 + Math.sin(f * Math.PI) * 2.35;
      p.set(Math.cos(a) * r, 0.88 + 7.21 * f, Math.sin(a) * r);
      w.set(0,0.096,0.073);
    });
  };
}

function seal(group) {
  const box = prop(group, w => {
    w.box([1,0.45,0.55], [0,0,0], 'ink');
    for (const side of [-1,1]) {
      w.box([0.035,0.46,0.57],[side * 0.36,0,0],'gold');
      w.box([1.04,0.038,0.57],[0,side * 0.214,0],'darkGold');
      w.runes(0.2,0.24,[side * 0.17,0,0.28]);
    }
    w.box([0.12,0.18,0.035],[0,0.1,0.3],'gold');
  });
  const lid = prop(group, w => {
    w.box([1.08,0.084,0.59],[0,0,0],'darkGold');
    w.box([0.96,0.039,0.52],[0,0.06,0],'gold');
    w.box([1.075,0.018,0.6],[0,-0.042,0],'sun');
  });
  const absorb = strands(group, 11, red), glow = radiance(group, gold, 2.3);
  return (t, { reveal, power }) => {
    const shut = ease((t - 4.28) / 1.42);
    const y = 3.33 + 0.17 * Math.sin(t);
    place(box, 5.61 * reveal, 0, y); box.rotation.y = 0.32 * Math.sin(t * 0.63);
    place(lid, 5.61 * reveal, 0, y + 1.56 + 3.27 * (1 - shut), -1.07 * (1 - shut));
    lid.rotation.set(-0.72 * (1 - shut), box.rotation.y, 0, 'YXZ');
    glow(t, power * (1.34 - 1.03 * shut), 9, 0, y + 1.41, 1.45);
    absorb(t * 2.31, power * (1 - shut), (f,p,w,i,phase) => {
      const r = (1 - f) * 12, a = phase + f * 3.61 + t * 0.69;
      p.set(r * Math.cos(a), y + 1.42 + r * Math.sin(phase) * 0.71, r * Math.sin(a));
      w.set(0.15,0.32,0);
    });
  };
}

function fiveFingers(group) {
  const hand = palmPrint(group);
  const blade = prop(group, w => w.blade(w.root, [0,0,0], 'sun'));
  const blades = series(15, i => {
    const mesh = i ? blade.clone() : blade;
    group.add(mesh);
    return mesh;
  });
  const tips = fingertips.map(([x, y]) => [x * 5.5, 2.95 + y * 5.5]);
  const fire = flames(group, 15), trails = strands(group, 5, gold);
  return (t, { reveal, power, lift }) => {
    place(hand, 5.5 * reveal, 0, 2.95);
    hand.burn(t, reveal);
    fire(t, power * 0.71, (pose,i,a,b) => {
      const k = i % 5, [x,y] = tips[k];
      pose.position.set(x + 0.28 * (a - 0.5), y - 0.23, 0);
      pose.rotation.z = (2 - k) * 0.46;
      pose.scale.set(1.63, 3.72 + b * 1.75, 1);
    });
    trails(t, power, (f,p,w,i) => {
      const [x,y] = tips[i], a = (i - 2) * 0.46;
      p.set(x + 5 * f * Math.sin(a), y + 5 * f * Math.cos(a), 2 * f);
      w.set(0.32 * Math.cos(a), -0.32 * Math.sin(a), 0);
    });
    blades.forEach((mesh,i) => {
      const k = i % 5, [x,y] = tips[k], a = (k - 2) * 0.46;
      const f = (t * 0.27 + Math.floor(i / 5) / 3 + k * 0.019) % 1;
      const r = 5.6 * f;
      place(mesh, (1.2 + f) * lift * Math.sin(f * Math.PI), x + r * Math.sin(a), y + r * Math.cos(a), f * 3.72);
      mesh.rotation.set(0,0.32 * Math.sin(i + t),-a,'ZXY');
    });
  };
}

function pipes(group) {
  const instrument = prop(group, w => {
    artifacts.pipes(w, w.root, 'gold');
    for (let i = 0; i < 5; i++) {
      const x = (i - 2) * 0.16;
      w.cylinder(0.05,0.05,0.027,[x,0.32 + 0.1 * Math.sin(i),0],'sun');
      for (let j = 0; j < 3; j++) w.orb(0.014,[x,0.12 - 0.079 * j,0.044],'ink');
    }
  }, 'low');
  const jets = flames(group, 15), flows = strands(group, 5, red);
  return (t, { reveal, power, lift }) => {
    place(instrument, reveal * 6.92, 0, 3.28);
    jets(t, power * 0.71, (pose,i,a,b) => {
      const k = i % 5, h = 2.96 + 2.1 * Math.sin(t * 2.18 - k * 1.32);
      pose.position.set((k - 2) * 1.107 + (a - 0.5) * 0.37, 5.39 + Math.sin(k) * 0.692, b * 0.37);
      pose.scale.set(1.21, h * (1 + 0.31 * b) * ease(lift * 2 - k * 0.24), 1);
    });
    flows(t, power * (1 - 0.8 * lift), (f,p,w,i) => {
      p.set((i - 2) * (1.107 + 3 * (1 - f) ** 2), f * 3.33, 0.1);
      w.set(0.21,0.13,0);
    });
  };
}

function collapse(group, ratio) {
  const house = hall(true), waves = strands(group, 4, gold), blaze = bonfire(group, 38, red);
  group.add(house);
  const debris = new THREE.InstancedMesh(new THREE.BoxGeometry(), new THREE.MeshStandardMaterial({ color: '#442025', emissive: '#701608' }), 178);
  group.add(debris); debris.frustumCulled = false;
  const pose = new THREE.Object3D(), ash = droplets(group, 1720, '#ff8d30', ratio);
  return (t, { power, reveal, lift }) => {
    const fall = ease((t - 3.25) / 2.39), shock = Math.sin(t * 29) * (1 - fall) * power;
    place(house, reveal * 1.29, 0.21 * shock, 0.12 - 3.43 * fall);
    house.rotation.z = 0.03 * shock - 0.57 * fall;
    house.material.color.setScalar(1 - fall * 0.83);
    waves(t, power * (1 - 0.79 * fall), (f,p,w,i) => {
      const a = f * tau, r = ((t * 0.26 + i / 4) % 1) * 11;
      p.set(Math.cos(a) * r, 3.22 + r * 0.34, Math.sin(a) * r);
      w.set(0, 0.14, 0);
    });
    blaze(t, lift * 0.34, 14, 8 - 2 * fall, 0, 0, 1);
    for (let i = 0; i < debris.count; i++) {
      const k = random(i) * 2 - 1, f = ease((t - 3 - random(i + 13) * 1.64) / 2.19);
      pose.position.set(k * (4.68 + f * 3), 5 * (1 - f) + Math.sin(f * Math.PI) * random(i + 33) * 6 + random(i + 1) * 0.67, random(i + 9) * 6 - 1);
      pose.rotation.set(k * 5 * f,i,3 * i * f);
      pose.scale.set(0.24,0.39 + random(i + 92) ** 4 * 2.65,0.17).multiplyScalar(lift);
      pose.updateMatrix(); debris.setMatrixAt(i,pose.matrix);
    }
    debris.instanceMatrix.needsUpdate = true;
    ash(lift, (p,a,b,c,d) => {
      const age = (d + t * 0.25) % 1;
      p.set((a - 0.5) * (10 + age * 7), age * (10 + b * 4), c * 8 - 3);
      return 1.54 * (1 - age);
    });
  };
}

function manyFaces(group, ratio, world) {
  const body = spirit(group, world), twins = [spirit(group, world, gold), spirit(group, world, gold)];
  const count = 56, pose = new THREE.Object3D();
  const mask = prop(group, w => beings.mask(w,w.root,'fire'), 'low');
  const faces = mask.children.map(part => {
    const mesh = new THREE.InstancedMesh(part.geometry, part.material, count);
    mesh.frustumCulled = false;
    group.add(mesh);
    return mesh;
  });
  mask.removeFromParent();
  const mouths = flames(group, count), sea = bonfire(group, 48, red);
  return (t, { reveal, power, lift }) => {
    const split = ease((t - 2.09) / 1.36), reform = ease((t - 4.18) / 2.25);
    place(body, 3.62, 0, 0.26); body.burn(t, reveal * (1 - split));
    twins.forEach((twin,i) => {
      place(twin, 3.19, (i ? 1 : -1) * 2.52 * lift, 0.3, 2); twin.burn(t + i, reform);
    });
    mouths(t, split * 0.67, (flame,i,a,b) => {
      const angle = i * 2.4 + 0.24 * t, r = 3.22 + a * 5.48;
      const x = Math.cos(angle) * r * split, y = 4.9 + Math.sin(angle) * r * 0.69 * split;
      const size = (0.46 + b * 0.9) * split;
      place(pose, size, x,y,-1 - b * 3);
      pose.updateMatrix();
      faces.forEach(face => face.setMatrixAt(i,pose.matrix));
      flame.position.set(x,y - 0.23 * size,-0.68 - b * 3);
      flame.rotation.z = -Math.sign(x) * 1.81;
      flame.scale.set(1.08 * size, 2.87 * size, 1);
    });
    faces.forEach(face => { face.instanceMatrix.needsUpdate = true; });
    sea(t, power * 0.34, 19, 4.62);
  };
}

function thaw(group) {
  const heart = ember(group, '#fff5c6'), glow = radiance(group, '#ffc96e', 2);
  const freeze = series(21, () => {
    const ice = new THREE.Mesh(new THREE.OctahedronGeometry(1), new THREE.MeshStandardMaterial({
      color: '#7dccec', emissive: '#214f72', flatShading: true, transparent: true, opacity: 0.77,
    }));
    group.add(ice); return ice;
  });
  const fire = bonfire(group, 10, '#ffefba');
  return (t, { power, lift, reveal }) => {
    place(heart, 1.34 * power, 0, 3.73); heart.burn(t);
    glow(t, lift * 0.68, 10, 0, 3.91, -1.6);
    freeze.forEach((crystal,i) => {
      const a = tau * i / freeze.length + t * 0.08, r = 3.81;
      const melt = ease((t - 2.58 - 0.18 * i) / 2.31);
      const h = (3.47 + 1.47 * random(i)) * reveal * (1 - 0.87 * melt);
      crystal.position.set(r * Math.cos(a), h * 0.73, r * Math.sin(a));
      crystal.scale.set(0.42 * reveal, h, 0.38 * reveal); crystal.rotation.z = -0.55 * Math.cos(a);
    });
    fire(t, lift * 0.31, 2.39, 6.35, 0, 1.34);
  };
}

function shifting(group, ratio, world) {
  const body = spirit(group, world), locks = strands(group, 18, red);
  const fire = bonfire(group, 26, red);
  return (t, { reveal, power, lift }) => {
    const y = 7.62, morph = Math.sin(t * 2.3) * lift;
    body.scale.set(4.27 + 0.56 * morph, 4.27, 4.27);
    body.burn(t * 1.73, reveal * (0.89 - 0.34 * morph));
    locks(t, power, (f,p,w,i,phase) => {
      const a = phase + t * 0.43 + Math.sin(f * 6 + t * 2.67) * f;
      const r = 0.38 + (1.58 + 0.72 * Math.sin(i * 13 + t * 1.5)) * f + 1.59 * f ** 6;
      p.set(Math.cos(a) * r, y * (1 - f), Math.sin(a) * r + 0.36);
      w.set(0.16 + f * 0.18, 0.05, 0.05);
    }, lift * 1.14);
    fire(t, power * 0.36, 11, 4.37, 0, 0, -1.5);
  };
}

function summer(group, ratio, world) {
  const body = spirit(group, world, gold), barrier = flames(group, 56), wall = strands(group, 11, red);
  return (t, { reveal, power, lift }) => {
    place(body, 3.48, 0, 0, -1); body.burn(t, reveal);
    barrier(t, power * 0.29, (pose,i,a,b) => {
      const angle = i * 2.4 + t * 0.27, x = Math.cos(angle), y = Math.sin(angle);
      pose.position.set(6.08 * x,0,4.52 * y);
      pose.scale.set(1.6 + a * 2.28,(5.6 + 5 * b) * (0.51 + 0.61 * Math.abs(x)) * power,1);
      pose.rotation.z = x * 0.46;
    });
    wall(t, lift * 0.81, (f,p,w,i,phase) => {
      const a = phase + 1.47 * f + 0.72 * t, r = 6.1 * Math.cos(f * 1.56);
      p.set(Math.cos(a) * r, 9.24 * Math.sin(f * 1.56), Math.sin(a) * r * 0.75);
      w.set(0.21, 0.23 + 0.18 * f, 0.18);
    }, 1.1 * lift);
  };
}

export const fireEffects = {
  顺平征: campaign, 位从罗: trigram, 大离书: heartPalace, 望日述: sunlight, 九重擭: net, 折焚尽: burnTree,
  雉离行: pheasant, 天兜火: tether, 治命神: road,
  乌从欲: group => pursuit(group, true), 心期焚: group => pursuit(group, false),
  兼险夺: palm, 至命除: throne, 焰中乌: ravens,
  牡煞火: wandering, 韬无灾: seal, 高陵父: fiveFingers, 受灴龠: pipes,
  燔旧室: collapse, 天下熯: manyFaces, 白樆心: thaw, 布燥使: shifting, 秉灴夏: summer,
};

export function layoutFireEffect(effect, group, animate) {
  effect.tilt = 5.6;
  effect.rise = 0.62;
  effect.update = (time, state, camera) => {
    const size = Math.min(1, camera.aspect * 1.41);
    group.position.set(1.18 * (1 - size), 4.5 * (1 - size), -5);
    group.scale.setScalar(size);
    group.visible = time > 0;
    animate(time, state);
  };
}

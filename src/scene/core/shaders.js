export const noise = /* glsl */`
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
      mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }
  float fbm(vec2 p) {
    float n = 0.0, amplitude = 0.5;
    for (int i = 0; i < 4; i++) {
      n += noise(p) * amplitude;
      p = mat2(1.6, 1.2, -1.2, 1.6) * p + 13.1;
      amplitude *= 0.5;
    }
    return n;
  }
`;

export const worldVertex = /* glsl */`
  varying vec3 vWorld, vNormal;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
    vNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
  }
`;

export const mountainFragment = /* glsl */`
  uniform vec3 uColor, uFog, uLightDir;
  uniform float uStorm, uSnow;
  varying vec3 vWorld, vNormal;
  ${noise}
  void main() {
    float distanceToEye = length(vWorld - cameraPosition);
    vec3 normal = normalize(vNormal);
    vec2 cliff = vec2(vWorld.x - 0.72 * vWorld.z, vWorld.y);
    float n = fbm(cliff * vec2(0.47, 0.21));
    float vein = fbm(cliff * vec2(3.8, 0.6) + n * 6.);
    float wash = smoothstep(0.37, 0.67, vein);
    float strokes = noise(cliff * vec2(37., 5.) + vein * 18.0);
    vec3 moonDir = normalize(uLightDir - vWorld);
    float light = 0.26 + max(0.0, dot(normal, moonDir)) * 0.84;
    vec3 rock = uColor * light * (0.14 + n * 0.72 + wash * 1.4 + strokes * 0.45);
    float rim = pow(1. - clamp(dot(normalize(cameraPosition - vWorld), normal), 0., 1.), 3.);
    rock += vec3(0.049, 0.092, 0.075) * rim * light * wash;
    rock += vec3(0.022, 0.043, 0.035) * smoothstep(0.48, 0.87, normal.y) * n * strokes;
    if (uSnow > 0.) {
      float snowline = smoothstep(2., 12., vWorld.y + n * 6.);
      float snow = smoothstep(0.39, 0.79, normal.y * 0.5 + snowline * 0.47 + vein * 0.47 - 0.1);
      vec3 frost = mix(vec3(0.24, 0.33, 0.52), vec3(1.2, 0.79, 0.62), smoothstep(0.36, 0.96, light));
      rock = mix(rock, frost * (0.46 + vein * 0.34 + strokes * 0.21), snow * uSnow);
    }
    float distanceFog = 1. - exp(-pow(distanceToEye * 0.0096, 2.2));
    float groundFog = exp(-max(vWorld.y, 0.) * 0.49) * (0.08 + n * 0.25);
    vec3 color = mix(rock, uFog * (0.62 + 0.86 * distanceFog), clamp(distanceFog + groundFog, 0., 0.98));
    color *= 1.0 - 0.65 * uStorm;
    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export const skyFragment = /* glsl */`
  uniform float uTime, uStorm, uRadius;
  uniform int uSky;
  uniform vec3 uMoon, uHorizon, uZenith, uSun;
  varying vec3 vWorld;
  ${noise}
  void main() {
    vec3 d = normalize(vWorld - cameraPosition);
    float altitude = smoothstep(-0.06, 0.65, d.y);
    vec3 color = mix(vec3(0.12, 0.25, 0.27), vec3(0.003, 0.011, 0.032), smoothstep(-0.02, 0.27, d.y));
    vec2 cloudUv = d.xy * vec2(6., 16.) + vec2(uTime * (0.009 + uStorm * 0.05), 0.);
    float cloud = fbm(cloudUv);
    float strands = fbm(cloudUv * vec2(1.5, 3.2) + cloud * 1.9 - uTime * 0.007);
    float lunar = length(d - normalize(uMoon - cameraPosition));
    float density = smoothstep(0.34, 0.82, cloud * 0.57 + strands * 0.65);
    color = mix(color, vec3(0.01, 0.023, 0.058), density * 0.75);
    color += vec3(0.05, 0.115, 0.147) * exp(-lunar * 4.4) * (0.2 + 2. * strands);
    color += vec3(0.68, 0.62, 0.37) * exp(-lunar * 17.) * (1. - density * 0.55);
    color += vec3(0.17, 0.24, 0.21) * density * (1. - density) * strands * (1. - altitude);
    if (uSky != 0) {
      vec3 sunDir = normalize(uMoon - cameraPosition);
      vec2 s = d.xy - sunDir.xy;
      float h = max(0., d.y);
      float distance = length(s);
      float sun = 1. - smoothstep(uRadius - 0.001, uRadius + 0.001, distance);
      float skyHeight = uSky == 4 ? 0.32 : 0.42;
      vec3 sky = mix(uHorizon, uZenith, pow(smoothstep(-0.045, skyHeight, h), 0.57));
      vec2 uv = d.xz / (h + 0.14) * vec2(1.3, 1.8) + vec2(uTime * 0.012, 0.);
      if (uSky == 1 || uSky == 4) uv *= vec2(0.8, 1.72);
      float fold = fbm(uv + vec2(1.2 * strands, 0.13 * cloud));
      float billow = fbm(uv * 2.2 + 1.7 * fold + uTime * 0.007);
      float grain = noise(uv * 28. + 7. * billow);
      float bank = smoothstep(0.29, 0.72, 0.56 * fold + 0.34 * billow + 0.18 * strands + grain * 0.04);
      float opening = smoothstep(0.018, 0.38, distance);
      float veil = bank * (0.22 + opening * 0.73) * smoothstep(0., 0.08, h);
      vec3 shadow = mix(uHorizon * 0.43, uZenith * 0.54, smoothstep(0.01, 0.25, h));
      color = mix(sky, shadow * (0.3 + billow), veil);
      float lining = pow(1. - abs(2. * bank - 1.), 3.) * (0.15 + billow + grain * 0.23);
      float air = exp(-distance * 6.) * (0.55 + 0.65 * lining) + exp(-distance * 24.) * 0.72;
      color += uSun * (air * (1. - 0.7 * veil) + lining * 0.28 * (1. - opening * 0.93));
      if (uSky == 3) {
        float eclipse = smoothstep(uRadius - 0.001, uRadius + 0.001, length(s - vec2(0.014, 0.012)));
        sun *= eclipse;
        color *= 0.51;
      }
      if (uSky == 2) {
        float angle = atan(s.x, -s.y);
        float rays = noise(vec2(angle * 5., uTime * 0.025)) + noise(vec2(angle * 18., uTime * 0.014)) * 0.28;
        color += uSun * pow(rays * 0.8, 3.) * 0.69 * (1. - opening) * smoothstep(0., 0.09, -s.y);
        color *= 0.92 - bank * 0.23;
        sun *= 0.24;
      }
      float silk = fbm(vec2(d.x * 12. + uTime * 0.023, d.y * 112.) + fold * 1.2);
      vec3 disc = mix(uSun * 2.6, vec3(3.1, 2.4, 1.63), smoothstep(-uRadius, uRadius, s.y));
      if (uSky == 3) disc = vec3(1.68, 2.55, 3.3);
      if (uSky == 4) disc = mix(vec3(2.3, 0.39, 0.081), vec3(3.8, 1.8, 0.65), smoothstep(-uRadius, uRadius, s.y));
      if (uSky >= 5) {
        color += uSun * (0.16 + lining) * smoothstep(0.18, 0.72, silk) * (1. - smoothstep(0., 0.29, h));
        if (uSky == 6) color *= 0.54;
        if (uSky == 7) {
          color *= 0.44;
          color += uSun * exp(-abs(distance - uRadius) * 72.) * (0.4 + 1.9 * billow);
          disc = vec3(0.009, 0.002, 0.006) + uSun * exp(-abs(distance - uRadius) * 520.) * 2.;
        }
        if (uSky == 8) { sun = 0.; color *= 0.26; }
        if (uSky == 9) { sun *= 0.18; color *= 0.42 + bank * 0.42; }
      }
      color = mix(color, disc, sun * (1. - 0.66 * smoothstep(0.51, 0.77, silk)));
      color += uSun * exp(-abs(s.y) * 17.) * (1. - opening) * silk * 0.43;
    }
    vec3 darkClouds = mix(vec3(0.103, 0.14, 0.17), vec3(0.003, 0.006, 0.016), density);
    if (uSky >= 5) {
      darkClouds = mix(vec3(0.12, 0.036, 0.028), vec3(0.008, 0.003, 0.013), density);
      color *= 1. - smoothstep(0., 0.8, uStorm);
    }
    color = mix(color, darkClouds * (1.15 - altitude), uStorm);
    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export const waterVertex = /* glsl */`
  uniform mat4 textureMatrix;
  uniform float uTime, uSea;
  varying vec4 vReflect;
  varying vec3 vWorld;
  void main() {
    vec3 p = position;
    p.z += uSea * (sin(p.x * 0.35 + uTime * 0.7) * 0.27 + sin(p.y * 0.44 - uTime) * 0.18);
    vReflect = textureMatrix * vec4(p, 1.0);
    vWorld = (modelMatrix * vec4(p, 1.0)).xyz;
    gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
  }
`;

export const waterFragment = /* glsl */`
  uniform sampler2D tDiffuse;
  uniform vec3 uLamp, uFocus, uGlint, uWater;
  uniform float uLight, uLift, uPath, uFrost, uTide;
  uniform int uSky;
  uniform vec3 uSail;
  uniform float uTime, uSea, uStill, uAbyss, uStorm;
  varying vec4 vReflect;
  varying vec3 vWorld;
  ${noise}
  void main() {
    vec2 p = vWorld.xz;
    float radius = length(p - vec2(0.0, -12.0));
    if (radius < uAbyss * 5.8) discard;
    float n = fbm(p * vec2(0.46, 1.03) + uTime * vec2(0.035, -0.065));
    float wave = sin(p.y * 6.8 + n * 7.5 - uTime * 0.68) * sin(p.x * 0.82 + n * 3.0);
    float chop = noise(p * vec2(2.1, 14.0) + n * 3.7 - vec2(0.13, 0.56) * uTime) - 0.5;
    float grain = noise(p * vec2(6.4, 31.0) - uTime * 0.4) - 0.5;
    float ripple = wave * 0.28 + chop * 0.84 + grain * 0.24;
    vec2 distortion = vec2(n - 0.5 + 0.14 * chop, ripple) * (0.023 + uSea * 0.028) * (1. - uStill * 0.76);
    vec2 uv = vReflect.xy / vReflect.w;
    vec3 reflection = texture2D(tDiffuse, clamp(uv + distortion, 0.002, 0.998)).rgb;
    float distanceToEye = length(vWorld - cameraPosition);
    if (uSky >= 5) {
      vec2 rock = p * 0.44;
      float ridge = fbm(rock);
      float grit = fbm(rock * 5.3 + ridge * 4.);
      float grain = noise(rock * 58. + grit * 5.);
      float fissure = abs(fbm(rock * 0.68 + grit * 0.12 + 0.04 * grain) - 0.49);
      float heat = fbm(rock * 0.59 + uTime * 0.044);
      float seam = exp(-fissure * 120.) + exp(-fissure * 29.) * 0.18;
      vec2 tile = abs(fract(p * vec2(0.36, 0.73) + vec2(0.5, 0.)) - 0.5);
      float edge = smoothstep(0.475, 0.499, max(tile.x, tile.y));
      vec3 mirror = texture2D(tDiffuse, clamp(uv + vec2(grit - 0.5, grain - 0.5) * 0.028, 0.002, 0.998)).rgb;
      vec3 ground = uWater * (0.11 + grit * ridge + 0.21 * grain) + mirror * (0.07 + 0.4 * grit * grain);
      if (uSky == 5) {
        ground *= 1. - edge * 0.69;
        seam *= 0.08;
        seam += 0.48 * exp(-abs(abs(p.x) - 4.16) * 21.);
      }
      if (uSky == 6) {
        vec2 drift = rock * vec2(0.51, 0.32) + uTime * 0.036;
        float clouds = fbm(drift + 0.68 * fbm(drift * 2.6) + 0.09 * grit);
        ground = mix(uWater * 0.24, vec3(0.83, 0.44, 0.29), smoothstep(0.21, 0.96, clouds)) + reflection * 0.11;
        seam = 0.;
      }
      float veins = seam * pow(heat, 3.) * (uSky == 7 ? 2.2 : uSky == 9 ? 10. : 7.);
      ground += vec3(1.32, 0.125, 0.008) * veins + vec3(0.6, 0.32, 0.024) * veins * veins;
      ground *= 1. - 0.36 * uStorm;
      gl_FragColor = vec4(mix(ground, uWater, smoothstep(38., 140.,distanceToEye)), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      return;
    }
    vec3 water = mix(vec3(0.005, 0.022, 0.039), reflection * vec3(0.43, 0.70, 0.75), smoothstep(0., 38., distanceToEye) * 0.55 + 0.32);
    float glints = smoothstep(0.44, 0.74, ripple);
    float moonPath = exp(-abs(p.x - uPath * distanceToEye) * 1.35) * (1. - uStorm) * (1. - uStill);
    water += uGlint * glints * (0.085 + moonPath * 1.25);
    water += uGlint * 0.16 * moonPath * max(0.0, ripple + 0.15);
    if (uSky != 0) {
      float lit = exp(-abs(p.x - uPath * distanceToEye + ripple * 1.53) * 0.64);
      float sunTrail = smoothstep(0.07, 0.64, ripple + n * 0.28) * lit;
      water = mix(water, water * (0.48 + 0.6 * uWater) + uWater * 0.12, 0.63);
      water += uGlint * (0.1 * lit + 0.88 * sunTrail) * smoothstep(6., 28., distanceToEye) * (1. - uStorm);
      if (uSky == 3) {
        float caustics = pow(1. - abs(2. * fbm(p * 1.24 + n + uTime * 0.15) - 1.), 8.);
        water += vec3(0.003, 0.33, 0.26) * exp(-radius * 0.21) * (0.38 + caustics * 0.72);
      }
    }
    if (uTide > 0.) {
      float surf = sin(p.y * 1.44 - uTime * 1.38 + n * 5. + sin(p.x * 0.58) * 0.6);
      float swell = sin(p.y * 1.08 - uTime * 0.95 + n * 2. + sin(p.x * 0.43 + uTime * 0.44));
      float crest = smoothstep(0.74, 1., swell + chop * 0.26);
      water *= 1. + uTide * (0.18 * swell + 0.13 * surf);
      water += vec3(0.08, 0.38, 0.59) * crest * smoothstep(0.47, 0.9, n + chop * 0.57) * uTide;
      vec2 boat = p - uSail.xz;
      float wake = abs(abs(boat.y) + boat.x * 0.28 - 0.63 + chop * 0.42);
      float spray = (0.4 + n) * exp(-wake * 3.8) * (0.38 + smoothstep(0.31, 0.67, grain + n));
      water += vec3(0.45, 0.72, 0.78) * spray * exp(-length(boat) * 0.18) * uSail.y;
      water = mix(water, vec3(0.18, 0.36, 0.43), smoothstep(75., 190., distanceToEye) * 0.68);
    }
    if (uFrost > 0.) {
      float cracks = pow(1. - abs(sin(fbm(p * 0.69) * 23.)), 16.);
      float edge = smoothstep(-1.5, 1.5, 26. * uFrost - radius + n * 3.);
      water = mix(water, vec3(0.36, 0.74, 1.) * (0.16 + n * n + cracks * 0.48), edge * 0.84);
    }
    vec2 lamp = p - uLamp.xz;
    float wake = sin(length(lamp * vec2(0.85, 1.)) * 9. - 2. * uTime + n);
    float bearing = (cameraPosition.x - uLamp.x) / (cameraPosition.z - uLamp.z);
    float gold = exp(-abs(lamp.x - bearing * lamp.y + ripple * 0.72) * 5.) * exp(-abs(lamp.y - 3.) * 0.28);
    water += uLight * vec3(1.1, 0.41, 0.064) * gold * (0.15 + max(ripple + 0.17 * wake, 0.) * 1.55);
    if (uAbyss > 0.) {
      float theta = atan(p.y + 12., p.x);
      float edge = radius - uAbyss * 5.8;
      float whirl = sin(theta * 7. + edge * 4. + uTime * 2.1 + n * 2.6);
      float foam = smoothstep(0.34, 0.9, n + chop * 0.5 + whirl * 0.32);
      water += vec3(0.12, 0.58, 0.64) * (0.19 + foam) * exp(-edge * 0.78) * uAbyss;
    }
    if (uLift > 0.) {
      float pool = length(p - uFocus.xz);
      float shine = sin(pool * 14. - uTime * 3.8 + n * 4.);
      water += vec3(0.72, 0.31, 0.054) * (0.17 + max(0., shine + ripple - 0.35)) * exp(-pool * 0.6) * uLift;
    }
    water = mix(water, uWater, smoothstep(32.0, 120.0, distanceToEye) * 0.7);
    water *= 1.0 - 0.5 * uStorm;
    gl_FragColor = vec4(water, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export const mistFragment = /* glsl */`
  uniform float uTime, uOpacity;
  uniform vec3 uColor;
  varying vec2 vUv;
  ${noise}
  void main() {
    vec2 p = vUv * vec2(6., 2.6) + vec2(uTime * 0.018, -uTime * 0.005);
    float n = fbm(p) * fbm(p * 2.2 + 13.0 + noise(p * 1.4));
    float edges = pow(max(0., sin(vUv.x * 3.14159) * sin(vUv.y * 3.14159)), 0.85);
    gl_FragColor = vec4(uColor, smoothstep(0.08, 0.34, n) * edges * uOpacity);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export const moonDropFragment = /* glsl */`
  varying vec3 vWorld, vNormal;
  uniform float uTime, uPower;
  ${noise}
  void main() {
    if (cameraPosition.y < 0.) discard;
    vec3 N = normalize(vNormal);
    float rim = 1. - clamp(dot(N, normalize(cameraPosition - vWorld)), 0., 1.);
    float ink = fbm(N.xy * 2.3 + vec2(uTime * 0.08, N.z));
    float silk = noise(vec2(N.x * 2., N.y * 29. + ink * 14. - uTime * 1.6));
    float veins = smoothstep(0.52, 0.87, silk * 0.65 + ink * 0.45);
    vec3 core = mix(vec3(0.13, 0.045, 0.009), vec3(1.38, 0.71, 0.16), ink);
    vec3 glow = vec3(2.8, 1.6, 0.52) * (veins + pow(rim, 1.6));
    gl_FragColor = vec4(core + glow, uPower * 0.95);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export const filamentVertex = /* glsl */`
  uniform float uTime;
  uniform vec3 uFocus;
  varying vec2 vUv;
  varying float vSeed;
  void main() {
    vUv = uv;
    float i = float(gl_InstanceID);
    float k = fract(i * 0.618);
    vSeed = k;
    float f = uv.y;
    float a = i * 2.4 + uTime * 0.24 + (2.2 + k * 2.6) * f;
    float r = (1. - f) * (3.8 + k * 4.) + 0.42;
    float sway = sin(f * 8. + i + uTime) * 0.2;
    vec3 p = vec3(uFocus.x + r * cos(a), mix(0.06, uFocus.y, f), uFocus.z + sin(a) * r * 0.68);
    p.y += sin(f * 3.14159) * (sway + sin(i) * 1.5);
    vec4 mv = modelViewMatrix * vec4(p, 1.);
    mv.y += (uv.x - 0.5) * (0.045 + 0.25 * k * k) * (0.65 + f);
    gl_Position = projectionMatrix * mv;
  }
`;

export const filamentFragment = /* glsl */`
  uniform float uTime, uPower;
  varying vec2 vUv;
  varying float vSeed;
  void main() {
    float x = abs(vUv.x - 0.5);
    float run = fract(vUv.y - uTime * 0.32 + vSeed);
    float glint = exp(-abs(run - 0.5) * 27.);
    float strand = exp(-x * 28.) + exp(-x * 5.) * (0.075 + glint * 0.65);
    float fade = smoothstep(0., 0.3, vUv.y) * (1. - smoothstep(0.88, 1., vUv.y));
    gl_FragColor = vec4(1.8, 0.82 + glint, 0.21 + glint, uPower * fade * strand * (0.11 + vSeed));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export const abyssFragment = /* glsl */`
  uniform float uTime;
  varying vec2 vUv;
  ${noise}
  void main() {
    float depth = 1.0 - vUv.y;
    float theta = vUv.x * 6.283185 + depth * 6.5 - uTime * 0.65;
    vec2 p = vec2(sin(theta), cos(theta)) * (7.0 - depth * 5.0);
    float n = fbm(p * 2. + fbm(p + uTime * 0.22) * 2.7);
    float current = noise(p * 12. + n * 4.0);
    float streaks = sin(12. * theta + n * 4. - uTime) * 0.5 + 0.5;
    vec3 color = mix(vec3(0.002, 0.017, 0.045), vec3(0.046, 0.33, 0.42), n * (1. + streaks));
    color += vec3(0.38, 0.97, 1.1) * smoothstep(0.6, 0.88, n + current * 0.22 + streaks * 0.12);
    color *= exp(-depth * 6.0) * (0.62 + 1.06 * exp(-depth * 17.0));
    gl_FragColor = vec4(color + vec3(0.0006, 0.003, 0.009), 1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

// Surface and airborne droplets use the same moving crest.
const swell = /* glsl */`
  ${noise}
  vec3 wavePoint(float x, float y, float time, float amplitude) {
    float crest = pow(max(0., sin(y * 3.14159)), 2.);
    float curl = sin(x * 0.23 + time * 0.45);
    float froth = fbm(vec2(x * 1.3, time * 0.9 + y));
    float height = 3.0 + curl * 1.6 + froth * 1.2 + 0.28 * sin(x * 1.14 + time);
    return vec3(x, amplitude * crest * height - 0.16,
      y * 7.0 + crest * (2.5 + curl) + sin(x * 0.42) * 1.4);
  }
`;

export const waveVertex = /* glsl */`
  uniform float uTime, uSwell;
  varying vec2 vUv;
  ${swell}
  void main() {
    vUv = uv;
    float s = uv.x * 2.0 - 1.0;
    vec3 p = wavePoint(s * (14.0 + 18.5 * s * s), uv.y, uTime, uSwell);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
  }
`;

export const riverVertex = /* glsl */`
  uniform float uTime;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    float t = uv.y;
    float depth = 16.5 + 82. * (1. - t) * (1. - t);
    float a = 10.7 * t + 0.85 + 0.25 * sin(uTime * 0.41) * (1. - t);
    float radius = 0.095 + 0.155 * t;
    vec2 center = vec2(sin(a) * radius, 0.56 - 0.795 * t);
    vec2 across = normalize(vec2(0.795, 10.7 * cos(a) * radius + 0.155 * sin(a)));
    // Tight bends need narrower banks to keep the inner edge from folding over.
    float width = (0.018 + 0.053 * t) * (1. - 0.67 * pow(abs(sin(a)), 4.));
    float flutter = sin(52. * t - uTime * 2. + uv.x * 4.) * 0.057;
    vec2 xy = center + across * width * (uv.x * 2. - 1. + flutter);
    vec3 p = vec3(xy * depth + vec2(0., 3.5), 16.5 - depth);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
  }
`;

export const streamFragment = /* glsl */`
  uniform float uTime, uPower, uKind;
  uniform vec3 uColor;
  varying vec2 vUv;
  ${noise}
  void main() {
    float t = uTime * (uKind > 1.5 ? 1.55 : 0.74);
    vec2 flow = vec2(vUv.x * 18.0, vUv.y * 9.0 - t);
    float pulse = 0.6 + 0.4 * sin(vUv.y * 20.0 - uTime * 2.4 + vUv.x * 6.0);
    float edge = pow(max(0.0, sin(vUv.x * 3.14159)), 0.45);
    float endFade = smoothstep(0.0, 0.05, vUv.y) * (1.0 - smoothstep(0.84, 1.0, vUv.y));
    vec3 color;
    float strength;
    if (uKind == 1.0) {
      vec2 p = vec2(vUv.x * 96.0, vUv.y * 4.0 + uTime * 0.52);
      float ocean = fbm(p + 2.0 * noise(p * 0.42));
      float crest = 1.0 - smoothstep(0.02, 0.20, abs(vUv.y - 0.5) + (ocean - 0.46) * 0.24);
      float detail = cameraPosition.y < 0. ? ocean : fbm(p * 5.0 + ocean);
      float froth = smoothstep(0.28, 0.68, detail + crest * 0.22);
      vec3 deep = mix(vec3(0.001, 0.018, 0.046), uColor * 0.42, ocean * ocean);
      color = mix(deep, vec3(0.76, 1.32, 1.42), crest * froth * froth);
      color += uColor * (0.13 + ocean * 0.45) * pow(froth, 4.0);
      strength = (0.88 + crest * 0.8) * smoothstep(0., 0.26, min(vUv.y, 1. - vUv.y));
    } else if (uKind == 2.0) {
      float n = fbm(flow);
      float streak = fbm(vec2(vUv.x * 9. + n * 1.8, vUv.y * 5. - uTime * 2.2));
      float spray = noise(vec2(vUv.x * 54. + n, vUv.y * 145. - uTime * 55.));
      float white = smoothstep(0.29, 0.7, streak + 0.26 * spray);
      color = uColor * (0.06 + streak * streak * 1.2 + white * 0.68);
      strength = white * (0.21 + spray * 0.46 + pulse * 0.22) * smoothstep(0., 0.33, edge + n - 0.62);
    } else {
      // Broken silhouettes travel through the river with its current.
      float n = fbm(flow);
      float current = vUv.y * 42. - uTime * 0.87;
      float dist = abs(vUv.x - 0.5);
      float bank = fbm(vec2(current, 2.4)) * 0.68;
      float farBank = fbm(vec2(current * 0.83, 7.)) * 0.54;
      float x = vUv.x + (noise(flow * vec2(3., 12.)) - 0.5) * 0.07;
      float peaks = smoothstep(bank - 0.01, bank + 0.01, x)
                  * smoothstep(farBank - 0.01, farBank + 0.01, 1. - x);
      float rim = exp(-abs(dist - 0.36 + (n - 0.5) * 0.23) * 25.);
      float foam = noise(vec2(x * 77. + 3. * n, current * 3.));
      vec3 ink = mix(vec3(0.002, 0.017, 0.09), uColor, 0.15 + n * 0.72);
      color = ink * (0.34 + peaks * 0.95) + vec3(0.53, 1.2, 1.95) * (rim + pow(foam, 6.)) * (pulse + 0.24);
      strength = 0.7 + n * 0.5 + rim;
      endFade = smoothstep(0., 0.035, vUv.y) * (1. - smoothstep(0.96, 1., vUv.y));
    }
    if (uKind != 1.) strength *= 1. - smoothstep(uPower * 1.2 - 0.17, uPower * 1.2, vUv.y);
    gl_FragColor = vec4(color, min(1., edge * endFade * uPower * strength));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export const particleVertex = /* glsl */`
  uniform float uTime, uPower, uMode, uPixelRatio, uSwell;
  uniform vec3 uFocus;
  attribute vec4 aSeed;
  varying float vAlpha, vSeed;
  ${swell}
  void main() {
    vec3 p = position;
    float t = uTime, phase = fract(aSeed.w + t * 0.075);
    vSeed = aSeed.w;
    if (uMode < 0.5) {
      p += vec3(sin(t * 0.16 + aSeed.x) * 0.6, sin(t * 0.4 + aSeed.z) * 0.25, cos(t * 0.2 + aSeed.y));
      vAlpha = (0.25 + 0.75 * pow(abs(sin(t * 0.6 + aSeed.w * 30.0)), 2.0)) * uPower;
    } else if (uMode < 1.5) {
      float angle = aSeed.x * 6.28318 + phase * 5.0 + t * 0.12;
      float radius = (1. - phase) * (3.5 + aSeed.y * 4.) + 0.22;
      p = vec3(uFocus.x + cos(angle) * radius, 0.1 + phase * uFocus.y, uFocus.z + sin(angle) * radius * 0.6);
      p.y += sin(phase * 3.14159) * (aSeed.y - 0.5);
      vAlpha = sin(phase * 3.14159) * (0.18 + 0.82 * pow(abs(sin(aSeed.x * 83. + t * 1.4)), 4.)) * uPower;
    } else if (uMode < 2.5) {
      float phase = fract(aSeed.w + t * 0.13);
      float angle = aSeed.x * 6.28318 + phase * 7.0;
      float radius = (1. - phase) * (5.8 + 0.72 * aSeed.z) * uPower;
      p = vec3(cos(angle) * radius, 0.7 * aSeed.y - 8. * phase * phase, -12. + sin(angle) * radius);
      vAlpha = sin(phase * 3.14159) * uPower;
    } else if (uMode < 3.5) {
      float gust = sin(t * 1.4 + aSeed.x * 2.8);
      p.x = mod(position.x - t * (2.8 + aSeed.y * 3.0) + 70.0 + gust * 1.55, 42.0) - 21.0;
      p.y = mod(position.y - t * (1.0 + 2.5 * aSeed.w) + 24.0 + 0.5 * sin(t * 1.8 + aSeed.y * 7.), 20.0);
      p.z = aSeed.x * 36.0 - 21.0;
      vAlpha = (0.3 + aSeed.z * 0.7) * uPower;
    } else if (uMode < 4.5) {
      float age = fract(aSeed.w + t * (0.75 + aSeed.y * 0.7));
      float x = (aSeed.x - 0.5) * 41.;
      p = wavePoint(x, 0.5, uTime, uSwell);
      p += vec3(age * (aSeed.y - 0.35), age * (1. - age) * (1. + aSeed.z * 4.), age * 2.5);
      vAlpha = uPower * (1. - age) * 0.95;
    } else {
      float age = fract(aSeed.w + t * 0.8);
      float side = aSeed.x > 0.5 ? 1. : -1.;
      p = vec3(side * (4.3 + (aSeed.z - 0.5) * 3.6 * age), age * (1. - age) * (0.4 + aSeed.y * 5.), -11. + (aSeed.x - 0.5) * 2. + age * 3.);
      vAlpha = uPower * (1. - age);
    }
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float size = uMode == 3. ? 145.0 : (uMode > 0.5 ? 96.0 : 78.0);
    gl_PointSize = clamp(size * uPixelRatio * (0.35 + aSeed.z) / max(1.0, -mv.z), 1.3, uMode == 3. ? 21.0 : 9.0);
  }
`;

export const particleFragment = /* glsl */`
  uniform vec3 uColor;
  uniform float uMode;
  varying float vAlpha, vSeed;
  void main() {
    vec2 p = gl_PointCoord - 0.5;
    vec2 streak = vec2(p.x * 0.84 - p.y * 0.54, p.x * 0.54 + p.y * 0.84);
    float shape = uMode == 3. ? exp(-length(streak * vec2(0.75, 2.9)) * 5.5) : pow(max(0.0, 1.0 - length(p) * 2.0), 2.0);
    gl_FragColor = vec4(uColor * (1.3 + vSeed), shape * vAlpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

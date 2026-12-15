import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { createWorld } from './world.js';
import { createSpellEffect } from './effects.js';
import { ease, spellProgress } from './spells.js';

export default function Scene({ dao, active, replay, paused, obscured, onProgress }) {
  const canvasRef = useRef(null), runtimeRef = useRef(null);
  const values = useRef(null);
  values.current = { dao, active, replay, paused, obscured, onProgress };
  const [error, setError] = useState('');
  const [assetError, setAssetError] = useState('');

  useEffect(() => {
    const canvas = canvasRef.current;
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); }
    catch { setError('当前设备无法开启三维观想。可以打开「查阅典籍」，或换用支持 WebGL 的浏览器重试。'); return; }
    const mobile = window.innerWidth < 768;
    const ratio = Math.min(window.devicePixelRatio || 1, mobile ? 1.4 : 1.65);
    renderer.setPixelRatio(ratio);
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#112731');
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 500);
    const composer = new EffectComposer(renderer);
    const renderPass = new RenderPass(scene, camera);
    const bloom = new UnrealBloomPass(new THREE.Vector2(600, 400), 0.32, 0.6, 0.92);
    const output = new OutputPass();
    composer.addPass(renderPass); composer.addPass(bloom); composer.addPass(output);
    const world = createWorld(scene, { mobile, pixelRatio: ratio,
      onAssetError: setAssetError, onAssetReady: () => runtimeRef.current?.sync() });
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    let effect = null, current = null, currentDao, currentReplay = 0, time = 0, elapsed = 0, last = 0, statusAt = -1, lost = false;

    function draw(now) {
      const v = values.current;
      if (v.dao !== currentDao || v.active !== current || v.replay !== currentReplay) {
        effect?.dispose(); effect = null;
        if (v.dao !== currentDao) world.setDao(v.dao);
        currentDao = v.dao;
        current = v.active; currentReplay = v.replay;
        elapsed = v.paused ? 8 : 0;
        if (current !== null) effect = createSpellEffect(scene, current, ratio, world);
        statusAt = -1;
      }
      const delta = last ? Math.min(0.08, (now - last) / 1000) : 0;
      last = now;
      if (!v.paused && !v.obscured && !document.hidden) { time += delta; elapsed += delta; }
      const state = spellProgress(elapsed);
      const lerp = !v.paused ? Math.min(1, delta * 2.5) : 0;
      pointer.x += (pointer.targetX - pointer.x) * lerp;
      pointer.y += (pointer.targetY - pointer.y) * lerp;
      const fishing = current === '溪上翁';
      const entry = current === null ? 0 : ease(elapsed / (fishing ? 5.2 : 4));
      const narrow = camera.aspect < 0.85;
      const abyss = current === '入坎窞' ? ease((elapsed - 0.95) / 4.7) : 0;
      const surge = current === '浩瀚海' ? state.power * Math.sin(elapsed * 2.29 - 1.2) : 0;
      const rise = (effect?.rise ?? 0) * entry;
      camera.position.set(pointer.x * (narrow ? 0.18 : 0.65) + abyss * 1.5,
        3.5 + pointer.y * 0.16 + abyss * 10 + surge * 0.43 + rise,
        (narrow ? 21 : 18) - entry * (fishing ? 4.5 : 1.5) - abyss * 12 - rise * 0.45);
      const tilt = current === '入坎窞' ? -12.5 * abyss : current === '恨江去' ? 6.5 : fishing ? 3.3 : effect?.tilt ?? 2.3;
      camera.lookAt(pointer.x * 0.16, -0.15 + entry * tilt, -28);
      world.update(time, current, state, narrow, entry);
      effect?.update(elapsed, state, camera, world, pointer);
      if (current === '佞无晨') canvas.style.filter = `grayscale(${state.power})`;
      else if (canvas.style.filter) canvas.style.filter = '';
      bloom.strength = fishing ? 0.28 + state.lift * 0.1 : 0.28;
      composer.render(delta);
      if (current !== null && statusAt < 8 && (elapsed - statusAt > 0.16 || statusAt < 0)) {
        v.onProgress(state); statusAt = elapsed;
      }
    }

    function resize() {
      const width = canvas.clientWidth, height = canvas.clientHeight;
      if (!width || !height || lost) return;
      camera.aspect = width / height; camera.updateProjectionMatrix();
      renderer.setSize(width, height, false); composer.setSize(width, height);
      draw(performance.now());
    }
    function sync() {
      last = 0;
      renderer.setAnimationLoop(!values.current.paused && !values.current.obscured && !document.hidden && !lost ? draw : null);
      if (!lost && !values.current.obscured && !document.hidden) draw(performance.now());
    }
    function move(event) {
      const rect = canvas.getBoundingClientRect();
      pointer.targetX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      pointer.targetY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    }
    function leave() { pointer.targetX = 0; pointer.targetY = 0; }
    function contextLost(event) {
      event.preventDefault(); lost = true; renderer.setAnimationLoop(null);
      setError('三维连接已中断。请刷新重试，典籍仍可查阅。');
    }
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerleave', leave);
    canvas.addEventListener('webglcontextlost', contextLost);
    const observer = new ResizeObserver(resize); observer.observe(canvas);
    document.addEventListener('visibilitychange', sync);
    runtimeRef.current = { sync };
    resize(); sync();
    return () => {
      runtimeRef.current = null;
      renderer.setAnimationLoop(null);
      observer.disconnect(); document.removeEventListener('visibilitychange', sync);
      canvas.removeEventListener('pointermove', move); canvas.removeEventListener('pointerleave', leave);
      canvas.removeEventListener('webglcontextlost', contextLost);
      effect?.dispose(); world.dispose();
      bloom.dispose(); output.dispose(); composer.dispose(); renderer.dispose();
      if (!canvas.isConnected) renderer.forceContextLoss();
    };
  }, []);

  useEffect(() => { runtimeRef.current?.sync(); }, [dao, active, replay, paused, obscured]);

  return <>
    <canvas ref={canvasRef} className="kanshui-canvas" aria-label={`${dao}三维山水与神通异象，移动指针可轻微改变视角`} />
    {error && <div className="kanshui-error" role="alert"><p>{error}</p><button onClick={() => window.location.reload()}>重新入境</button></div>}
    {assetError && !error && <p className="kanshui-asset-error" role="status">{assetError}加载失败，可刷新重试。</p>}
  </>;
}

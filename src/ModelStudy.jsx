import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { getModelDesign } from './models/modelCatalog.js';
import { createModel, updateModel, disposeModel } from './models/createModel.js';

export default function ModelStudy({ dao, spell, onClose }) {
  const design = getModelDesign(dao, spell);
  const dialogRef = useRef(null);
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const runtimeRef = useRef(null);
  const [error, setError] = useState('');
  const [exporting, setExporting] = useState(false);
  const [exportStatus, setExportStatus] = useState('');
  const [paused, setPaused] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  useEffect(() => {
    const previousFocus = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => {
      dialog.close();
      document.body.style.overflow = overflow;
      if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    if (!design) return undefined;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvasRef.current, antialias: true, alpha: true });
    } catch {
      setError('当前设备无法开启三维预览，仍可查阅设计依据和导出模型。');
      return undefined;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50);
    const controls = new OrbitControls(camera, canvasRef.current);
    controls.enablePan = false;
    controls.minDistance = 2.5;
    controls.maxDistance = 9;
    controls.maxPolarAngle = Math.PI * 0.9;
    controls.minPolarAngle = Math.PI * 0.1;
    const model = createModel(design);
    scene.add(model);
    scene.add(new THREE.HemisphereLight('#dcebf0', '#35332f', 2.5));
    for (const [color, power, position] of [
      ['#fff0d5', 4, [-3, 4, 5]], ['#92b8df', 3, [3, 1, -3]], ['#ecd7ae', 1.2, [0, -2, 4]],
    ]) {
      const light = new THREE.DirectionalLight(color, power);
      light.position.set(...position); scene.add(light);
    }
    let time = 0, lastTime = 0;
    const draw = () => renderer.render(scene, camera);
    const reset = () => {
      camera.position.set(0.5, 0.32, camera.aspect < 0.9 ? 5.6 : 4.7);
      controls.target.set(0, 0, 0); controls.update(); draw();
    };
    const resize = () => {
      const { clientWidth: width, clientHeight: height } = stageRef.current;
      if (!width || !height) return;
      camera.aspect = width / height; camera.updateProjectionMatrix();
      renderer.setSize(width, height, false); draw();
    };
    const frame = now => {
      const delta = lastTime ? Math.min(0.06, (now - lastTime) / 1000) : 0;
      lastTime = now; time += delta;
      updateModel(model, time); draw();
    };
    const sync = () => {
      lastTime = 0;
      renderer.setAnimationLoop(!pausedRef.current && !document.hidden ? frame : null);
      draw();
    };
    controls.addEventListener('change', draw);
    const observer = new ResizeObserver(resize); observer.observe(stageRef.current);
    document.addEventListener('visibilitychange', sync);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotionChange = () => { if (reducedMotion.matches) setPaused(true); };
    reducedMotion.addEventListener('change', onMotionChange);
    runtimeRef.current = { camera, controls, model, draw, reset, sync };
    resize(); reset(); sync();
    return () => {
      runtimeRef.current = null;
      renderer.setAnimationLoop(null);
      observer.disconnect();
      document.removeEventListener('visibilitychange', sync);
      reducedMotion.removeEventListener('change', onMotionChange);
      controls.dispose(); disposeModel(model); renderer.dispose(); renderer.forceContextLoss();
    };
  }, [design]);

  useEffect(() => { runtimeRef.current?.sync(); }, [paused]);

  function turn(direction) {
    const runtime = runtimeRef.current;
    if (!runtime) return;
    runtime.camera.position.applyAxisAngle(new THREE.Vector3(0, 1, 0), direction * Math.PI / 12);
    runtime.controls.update(); runtime.draw();
  }

  async function exportGLB() {
    setExporting(true); setExportStatus('');
    // Export a clean rest-pose asset, never the viewer's lights or a live animated pose.
    const asset = createModel(design);
    try {
      const { GLTFExporter } = await import('three/addons/exporters/GLTFExporter.js');
      const buffer = await new GLTFExporter().parseAsync(asset, { binary: true });
      const url = URL.createObjectURL(new Blob([buffer], { type: 'model/gltf-binary' }));
      const link = document.createElement('a');
      link.href = url; link.download = `${design.id}.glb`;
      document.body.appendChild(link); link.click(); link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setExportStatus('静态 GLB 已导出');
    } catch {
      setExportStatus('导出失败，请重试');
    } finally {
      disposeModel(asset); setExporting(false);
    }
  }

  return (
    <dialog className="model-dialog" ref={dialogRef} aria-labelledby="model-study-title"
      onCancel={event => { event.preventDefault(); onClose(); }}
      onClick={event => { if (event.target === dialogRef.current) onClose(); }}>
      <div className="model-study-shell">
        <header className="model-study-header">
          <div><span>{dao.name}{spell ? ' / 神通异象' : ' / 道统法相'}</span><h2 id="model-study-title">{spell?.name || dao.name}</h2></div>
          <button className="model-close" onClick={onClose} aria-label="关闭法相展阅" autoFocus>×</button>
        </header>
        <div className="model-study-layout">
          <section className="model-stage" ref={stageRef} aria-label="独立三维模型预览">
            <canvas ref={canvasRef} tabIndex={0} aria-label={`${spell?.name || dao.name}三维模型，拖动旋转，滚轮缩放，左右方向键转动`}
              onKeyDown={event => {
                if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
                  event.preventDefault(); turn(event.key === 'ArrowLeft' ? -1 : 1);
                }
              }} />
            {error && <p className="model-preview-error" role="status">{error}</p>}
            <div className="model-stage-caption"><strong>{design.title}</strong><span>拖动观形 · 滚轮 / 双指缩放</span></div>
            <div className="model-view-controls">
              <button onClick={() => turn(-1)} aria-label="向左转动模型">↶</button>
              <button onClick={() => turn(1)} aria-label="向右转动模型">↷</button>
              <button onClick={() => runtimeRef.current?.reset()}>复位</button>
              <button onClick={() => setPaused(value => !value)} aria-pressed={paused}>{paused ? '播放异象' : '暂停异象'}</button>
            </div>
          </section>
          <aside className="model-study-notes">
            <p className="model-study-intro">{design.motifs.join(' · ')}</p>
            {design.status === 'tentative' && <p className="model-source-status">暂拟意象 · 形貌记载不足</p>}
            <section><h3>形质</h3><p>{design.materials.join('、')}</p></section>
            <section><h3>记载依据</h3><blockquote>{design.evidence}</blockquote></section>
            <section><h3>造型推演</h3><p>{design.interpretation}</p></section>
            <section><h3>异象演绎</h3><p>{design.motion}</p></section>
            <div className="model-export">
              <button onClick={exportGLB} disabled={exporting}>{exporting ? '正在导出…' : '导出静态模型 .glb'}</button>
              <small>独立几何与材质，可用于后续展示。动态演绎保留在网页中。</small>
              <p role="status">{exportStatus}</p>
            </div>
          </aside>
        </div>
      </div>
    </dialog>
  );
}

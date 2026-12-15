import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import Scene from './kanshui/Scene.jsx';
import { kanshui, spells } from './kanshui/spells.js';
import './styles.css';
import './kanshui/styles.css';

const AtlasArchive = lazy(() => import('./AtlasArchive.jsx'));

const sealPaths = {
  溪上翁: 'M5 27Q9 5 25 8q8 1 11 9m-5-4v12q0 7-7 7-6 0-6-7l4 3M6 33q6-3 12 0m-8 4h15M10 20a4 4 0 1 0 7-4 5 5 0 0 1-7 4Z',
  入坎窞: 'M3 22 11 8l7 10m8 0 6-13 9 17M7 23q14-7 30 0 4 4-9 6-16 3-20-2m6 4q3 6 14 3m-6 5 3-1m-9-13q5-3 12 0',
  浩瀚海: 'M3 27C17 26 13 8 28 9q9 0 11 10c-7-7-15-3-14 3q2 6 7 2-6 10-16 4M4 33q8-5 16 0t18-1M8 19q4-1 6-7m22 16 4-2',
  长云暗: 'M5 23q-4-9 7-10 5-12 15-5 4 2 4 7m-13 8q-7-8 2-9 6 0 4 6 11-11 16-1 3 7-9 7H7m-4 5h22q6 0 4 5-3 5-6-1m-11 1h3m19-5 3 1',
  恨江去: 'M13 4q23 5 8 13C1 27 38 20 29 32l-8 7M7 37c7-10 16-6 7-13C4 16 33 13 13 4m17 8q6 2 0 6m-23 9 1 1m26-1q6 3 2 7',
  位从险: 'M2 31 11 6l5 8-2 10m28 7L34 6l-6 8 2 10M11 14l-3 13m25-13 3 13M7 34q7-9 15-3t15 3M17 37h10M18 25q-2-7 4-12 6 5 4 12',
};

function Icon({ name, ...props }) {
  const paths = {
    book: <><path d="M12 5c-3-2-6-2-9-1v15c3-1 6-1 9 1 3-2 6-2 9-1V4c-3-1-6-1-9 1Z" /><path d="M12 5v15M6 8h3m6 0h3M6 11h3m6 0h3" /></>,
    back: <path d="m14 5-7 7 7 7M7 12h14" />,
    pause: <><path d="M8 5v14M16 5v14" /></>,
    play: <path d="m8 4 12 8-12 8Z" />,
    replay: <><path d="M4 10a8 8 0 1 1 1 7M4 4v6h6" /></>,
    close: <path d="m6 6 12 12M6 18 18 6" />,
    arrow: <path d="m9 5 7 7-7 7" />,
  };
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>{paths[name]}</svg>;
}

function Reading({ spell, onClose, onArchive }) {
  const ref = useRef(null);
  useEffect(() => {
    const previous = document.activeElement;
    ref.current.showModal();
    return () => { if (previous?.isConnected) previous.focus({ preventScroll: true }); };
  }, []);
  return <dialog className="kanshui-reading" ref={ref} aria-labelledby="reading-title"
    onCancel={event => { event.preventDefault(); onClose(); }}
    onClick={event => { if (event.target === ref.current) onClose(); }}>
    <header><h2 id="reading-title">{spell.name}</h2><button onClick={onClose} aria-label="收起记载" autoFocus><Icon name="close" /></button></header>
    <p className="reading-origin">坎水 · {spell.category.map(name => `${name}神通`).join(' / ')}</p>
    <h3>收录记载</h3><p>{spell.description}</p>
    {spell.gongfa.length > 0 && <><h3>传承功法</h3><p>{spell.gongfa.join('、')}</p></>}
    <h3>本次观想</h3><p>{spell.interpretation}</p>
    <button className="reading-archive" onClick={onArchive}>打开完整典籍<Icon name="arrow" /></button>
  </dialog>;
}

function App() {
  const [active, setActive] = useState(null);
  const [replay, setReplay] = useState(0);
  const [paused, setPaused] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [reading, setReading] = useState(false);
  const [archive, setArchive] = useState(false);
  const [progress, setProgress] = useState({ phase: '起势', progress: 0 });
  const buttons = useRef([]), back = useRef(null), archiveButton = useRef(null), previousActive = useRef(null);
  const spell = active === null ? null : spells[active];

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const change = () => { if (query.matches) setPaused(true); };
    query.addEventListener('change', change);
    return () => query.removeEventListener('change', change);
  }, []);

  useEffect(() => {
    if (archive) return;
    if (active !== null) back.current?.focus({ preventScroll: true });
    else if (previousActive.current !== null) buttons.current[previousActive.current]?.focus({ preventScroll: true });
    previousActive.current = active;
  }, [active, archive]);

  useEffect(() => {
    if (archive || reading || active === null) return;
    const key = event => { if (event.key === 'Escape') setActive(null); };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [active, archive, reading]);

  function openArchive() { setReading(false); setArchive(true); window.scrollTo(0, 0); }
  function closeArchive() {
    setArchive(false); window.scrollTo(0, 0);
    requestAnimationFrame(() => archiveButton.current?.focus({ preventScroll: true }));
  }
  function choose(index) { setActive(index); setReplay(value => value + 1); }

  return <>
  <main hidden={archive} className={`kanshui-app${spell ? ' is-manifesting' : ''}${paused ? ' is-paused' : ''}`}>
    <Scene active={active} replay={replay} paused={paused} obscured={reading || archive} onProgress={setProgress} />
    <div className="kanshui-vignette" aria-hidden="true" />
    <header className="kanshui-header">
      <a className="kanshui-brand" href="./" aria-label="玄鉴仙族首页">
        <span className="kanshui-brand-mark" aria-hidden="true">玄</span>
        <span>玄鉴仙族</span>
      </a>
      <span className="kanshui-location">五德<span />水德 · 坎水</span>
      <button className="kanshui-archive-button" ref={archiveButton} onClick={openArchive}><Icon name="book" /><span>查阅典籍</span></button>
    </header>

    {!spell ? <>
      <section className="kanshui-intro" aria-label="坎水道统">
        <h1>坎水</h1>
        <p>水流而不盈<br />行险而不失其信</p>
        <span className="kanshui-seal" aria-hidden="true">水德正位</span>
      </section>
      <nav className="kanshui-spells" aria-label="坎水六神通">
        {spells.map((item, i) => <button key={item.name} ref={node => { buttons.current[i] = node; }}
          className="kanshui-spell" style={{ '--order': i }} onClick={() => choose(i)} aria-label={`施展${item.name}`}>
          <span className="spell-water-mark" aria-hidden="true">
            <svg viewBox="0 0 44 44"><path d={sealPaths[item.name]} /></svg>
          </span>
          <span className="spell-name">{item.name}</span>
          <span className="spell-category">{item.category.join('·')}</span>
          <span className="spell-ripple" aria-hidden="true"><i /><i /><i /></span>
        </button>)}
      </nav>
      <div className="kanshui-invitation"><span />轻点一法，入境观想<span /></div>
    </> : <>
      <button className="kanshui-back" ref={back} onClick={() => setActive(null)}><Icon name="back" />返回六法</button>
      <section className="kanshui-spell-title" key={spell.name} aria-live="polite">
        <h1>{spell.name}</h1><p>{spell.motif}</p>
      </section>
      <div className="kanshui-performance" aria-live="off">
        <span className="performance-phase">{progress.phase}</span>
        <p>{spell.verse}</p>
        <div className="performance-track" role="progressbar" aria-label="神通演出进度" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress.progress * 100)}><i style={{ transform: `scaleX(${progress.progress})` }} /></div>
      </div>
      <nav className="kanshui-switch" aria-label="切换神通">
        {spells.map(item => <button key={item.name} onClick={() => choose(item.index)} aria-label={`切换至${item.name}`} aria-current={active === item.index ? 'true' : undefined}><span className="switch-dot" /><span>{item.name}</span></button>)}
      </nav>
    </>}

    <footer className="kanshui-footer">
      <span className="kanshui-chapter">玄鉴 · 坎水六法</span>
      <div className="kanshui-controls">
        {spell && <>
          <button onClick={() => setReading(true)}><Icon name="book" /><span>神通记载</span></button>
          <button onClick={() => { setReplay(value => value + 1); setPaused(false); }} aria-label="重播神通"><Icon name="replay" /><span>重播</span></button>
        </>}
        <button onClick={() => setPaused(value => !value)} aria-pressed={paused} aria-label={paused ? '播放动效' : '暂停动效'}><Icon name={paused ? 'play' : 'pause'} /><span>{paused ? '播放' : '暂停'}</span></button>
      </div>
    </footer>
    {reading && spell && <Reading spell={spell} onClose={() => setReading(false)} onArchive={openArchive} />}
  </main>
  {archive && <Suspense fallback={<div className="kanshui-loading" role="status">正在展阅典籍…</div>}>
    <AtlasArchive onClose={closeArchive} initialDao={kanshui} initialSpell={spell} />
  </Suspense>}
  </>;
}

createRoot(document.getElementById('root')).render(<App />);

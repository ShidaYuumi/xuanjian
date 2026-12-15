import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import Scene from './kanshui/Scene.jsx';
import { kanshui, waterDaos } from './kanshui/spells.js';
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
  据岭中: 'M5 33 15 8l6 12m7 0 5-11 7 15M10 25q6-6 12 0m-8 8q6 4 12 0M22 4v8',
  泾龙王: 'M6 30q8-14 16-8t14-6M8 34q8-5 16 0t12-3M17 15l4-7 5 6-3 6m-8 2h4',
  养命蛟: 'M8 29q6-10 14-6t12-5M10 34q5-4 11 0t12-1M14 18q4-7 10-4t8-1M18 9l2 4 4-2',
  雾回阴: 'M5 22q-3-9 7-9 4-8 14-4 7 2 6 10m-22 4h22q6 0 4 5-2 4-6 0m-20-2q7-3 13 0m8 4 4 2',
  照夭胎: 'M22 5q11 9 6 20t-14 9q-9-6-4-17t12-12Zm-5 20q5-3 10 0M16 19l3 3-3 3',
  天下覆: 'M4 28q9-6 17-2t19-1M7 35q10 4 22 0M13 17h14l-3 7H16l-3-7Zm4-9 8 4m-2-7 4 7',
  朝寒雨: 'M14 22a9 9 0 1 1 17 0M22 3v4M6 10l4 4m28-4-4 4M3 22h38M9 27l-3 6m13-6-5 11m15-11-4 8m13-8-6 12',
  合黎渊: 'M22 3C22 7 15 12 15 17a7 7 0 1 0 14 0C29 12 22 7 22 3Zm-3 14q0 3 3 3M11 24C-8 30 17 36 34 32q12-4-1-8m-16 4q6 2 11 0M11 36q10 4 20 0',
  宿穷冬: 'M22 3v38M6 12l32 20M6 32l32-20M17 7l5 5 5-5m-10 30 5-5 5 5M6 18l7-2-1-7m20 26-1-7 7-2m-32 0 7 2-1 7m20-26-1 7 7 2',
  广浚湖: 'M6 21q6-11 15-9l6-7-1 7 9-3-5 7q13 6 6 15-6 8-21 4c-7-2-3-9 5-7s11-7 0-8L8 25l-2-4Zm8-3h2m-6 6q-9 3-6 9m24-8q4 2 7-1',
  归流处: 'M3 10q9 1 13 6m12 0q4-5 13-6M22 3v9M3 21q7-2 12 2m14 0q5-4 12-2M4 33q12-1 18-15 6 14 18 15M12 38q5 0 10-7 4 7 10 7',
  谶在兹: 'M11 12a5 5 0 1 0 10 0 5 5 0 1 0-10 0ZM5 31q1-11 10-11 7 0 9 8m-14-1-1 9m11-5-2 8M26 11q6-4 12 1m-8 4-3 6m11-5-4 10m-4 2-4 8m13-6-2 4',
  广准圣: 'M22 5v28M7 12h30M3 25l6-13 6 13q-6 7-12 0Zm26 0 6-13 6 13q-6 7-12 0ZM4 36h36M17 31h10',
  诸合还: 'M3 9l14 3-5 4 9 2m20-9-14 3 5 4-9 2M21 4l-2 6 4 2-2 6M8 18q-1 12 10 15m18-15q1 12-10 15M22 22v15m-9 2h18',
  妖渎河: 'M3 21Q17 4 32 19l9-5-3 9 3 7-9-5Q17 39 3 21Zm9-6q10 7 0 13m1-15 8-7 5 7m-4 5 3 3-3 3m6-4 2 2-2 2M9 21h1M6 36q7-4 15 0t15-1',
  佞无晨: 'M34 16A14 14 0 0 0 8 22m4 10q14 10 22-3M4 12q17 19 36 10M3 21q12 9 30 6m-20-7q6-9 14-1m-4-2a3 3 0 1 1-5 2',
  往生泉: 'M22 33Q9 20 22 5q13 15 0 28ZM16 16 5 11q0 21 17 22 17-1 17-22l-11 5M3 24q4 11 19 9 15 2 19-9M11 37q11 4 22 0',
  谿谷会: 'M3 24 12 6l6 15m8 0 7-15 8 18M7 26q11-7 23-2t6 6q-4 3-7-1M3 33h19q6 0 4 5-2 4-6 0M18 28h5',
  参玄臟: 'M22 3l3 15 15 4-15 4-3 15-3-15-15-4 15-4Zm-3 19 3-3 3 3-3 3-3-3ZM8 8l6 6m16 0 6-6M8 36l6-6m16 0 6 6',
  如重浊: 'M22 4 7 10v9q0 13 15 21 15-8 15-21v-9ZM6 20q-7 9 6 8t16-6q5-8-4-9-8-1-9 5t8 2m15-3q10 7-6 13l-10 3',
  洞泉声: 'M9 14a4 4 0 1 1 8 0 4 4 0 0 1-8 0Zm18 0a4 4 0 1 1 8 0 4 4 0 0 1-8 0ZM4 30q1-10 9-9t9 9q1-7 8-9t10 9M8 34q6 4 14 0t14 0M22 5v11',
  清夕雨: 'M28 4q-4 11 9 12-4 5-9 4M7 24q-8-7 2-11 5-10 14-1l2 6q10-2 12 6H7Zm6 5-4 7m13-7-5 11m14-11-4 7m12-9-5 11',
  丑癸藏: 'M4 9q8-6 18 0t18 0M4 16q8-6 18 0t18 0M4 23q8-6 18 0t18 0M4 30q8-6 18 0t18 0M14 35q8 8 16 2',
  洗劫露: 'M22 3C19 13 9 19 9 27a13 13 0 0 0 26 0C35 19 25 13 22 3ZM4 16c-9 13 35 24 37 10q1-4-5-7M22 17l1 5 5 2-5 1-1 5-2-5-4-1 4-2Z',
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

function Reading({ dao, spell, onClose, onArchive }) {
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
    <p className="reading-origin">{dao.name} · {spell.category.length ? spell.category.map(name => `${name}神通`).join(' / ') : dao.tierLabel.replace(' · ', '')}</p>
    <h3>收录记载</h3><p>{spell.description}</p>
    {spell.gongfa.length > 0 && <><h3>传承功法</h3><p>{spell.gongfa.join('、')}</p></>}
    <h3>本次观想</h3><p>{spell.interpretation}</p>
    <button className="reading-archive" onClick={onArchive}>打开完整典籍<Icon name="arrow" /></button>
  </dialog>;
}

function App() {
  const [dao, setDao] = useState(kanshui);
  const { spells } = dao;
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
  function chooseDao(next) {
    if (dao === next) return;
    previousActive.current = null;
    setActive(null);
    setDao(next);
  }

  return <>
  <main hidden={archive} className={`kanshui-app${spell ? ' is-manifesting' : ''}${paused ? ' is-paused' : ''}`}>
    <Scene dao={dao.name} active={spell?.name ?? null} replay={replay} paused={paused} obscured={reading || archive} onProgress={setProgress} />
    <div className="kanshui-vignette" aria-hidden="true" />
    <header className="kanshui-header">
      <a className="kanshui-brand" href="./" aria-label="玄鉴仙族首页">
        <span className="kanshui-brand-mark" aria-hidden="true">玄</span>
        <span>玄鉴仙族</span>
      </a>
      <nav className="kanshui-location" aria-label="水德道统">
        <span>水德</span>
        {waterDaos.map(item => <button key={item.id} onClick={() => chooseDao(item)}
          aria-current={item === dao ? 'true' : undefined}>{item.name}</button>)}
      </nav>
      <button className="kanshui-archive-button" ref={archiveButton} onClick={openArchive} aria-label="查阅典籍"><Icon name="book" /><span>查阅典籍</span></button>
    </header>

    {!spell ? <>
      <section className="kanshui-intro" data-dao={dao.name} aria-label={`${dao.name}道统`} aria-live="polite">
        <h1>{dao.name}</h1>
        <p>{dao.inscription[0]}<br />{dao.inscription[1]}</p>
        <span className="kanshui-seal" aria-hidden="true">{dao.tierLabel.replace(' · ', '')}</span>
      </section>
      <nav className="kanshui-spells" aria-label={`${dao.name}${dao.count}神通`}>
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
      <button className="kanshui-back" ref={back} onClick={() => setActive(null)}><Icon name="back" />返回{dao.count}法</button>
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
      <span className="kanshui-chapter">玄鉴 · {dao.name}{dao.count}法</span>
      <div className="kanshui-controls">
        {spell && <>
          <button onClick={() => setReading(true)}><Icon name="book" /><span>神通记载</span></button>
          <button onClick={() => { setReplay(value => value + 1); setPaused(false); }} aria-label="重播神通"><Icon name="replay" /><span>重播</span></button>
        </>}
        <button onClick={() => setPaused(value => !value)} aria-pressed={paused} aria-label={paused ? '播放动效' : '暂停动效'}><Icon name={paused ? 'play' : 'pause'} /><span>{paused ? '播放' : '暂停'}</span></button>
      </div>
    </footer>
    {reading && spell && <Reading dao={dao} spell={spell} onClose={() => setReading(false)} onArchive={openArchive} />}
  </main>
  {archive && <Suspense fallback={<div className="kanshui-loading" role="status">正在展阅典籍…</div>}>
    <AtlasArchive onClose={closeArchive} initialDao={dao} initialSpell={spell} />
  </Suspense>}
  </>;
}

createRoot(document.getElementById('root')).render(<App />);

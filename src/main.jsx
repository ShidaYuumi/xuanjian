import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import Scene from './scene/Scene.jsx';
import { defaultDao, groupForDao, groups } from './scene/registry.js';
import './styles.css';
import './scene/styles.css';

const AtlasArchive = lazy(() => import('./AtlasArchive.jsx'));

const sealPaths = {
  溪上翁: 'M5 27Q9 5 25 8q8 1 11 9m-5-4v12q0 7-7 7-6 0-6-7l4 3M6 33q6-3 12 0m-8 4h15M10 20a4 4 0 1 0 7-4 5 5 0 0 1-7 4Z',
  入坎窞: 'M3 22 11 8l7 10m8 0 6-13 9 17M7 23q14-7 30 0 4 4-9 6-16 3-20-2m6 4q3 6 14 3m-6 5 3-1m-9-13q5-3 12 0',
  浩瀚海: 'M3 27C17 26 13 8 28 9q9 0 11 10c-7-7-15-3-14 3q2 6 7 2-6 10-16 4M4 33q8-5 16 0t18-1M8 19q4-1 6-7m22 16 4-2',
  长云暗: 'M5 23q-4-9 7-10 5-12 15-5 4 2 4 7m-13 8q-7-8 2-9 6 0 4 6 11-11 16-1 3 7-9 7H7m-4 5h22q6 0 4 5-3 5-6-1m-11 1h3m19-5 3 1',
  恨江去: 'M13 4q23 5 8 13C1 27 38 20 29 32l-8 7M7 37c7-10 16-6 7-13C4 16 33 13 13 4m17 8q6 2 0 6m-23 9 1 1m26-1q6 3 2 7',
  位从险: 'M2 31 11 6l5 8-2 10m28 7L34 6l-6 8 2 10M11 14l-3 13m25-13 3 13M7 34q7-9 15-3t15 3M17 37h10M18 25q-2-7 4-12 6 5 4 12',
  雾回阴: 'M5 22q-3-9 7-9 4-8 14-4 7 2 6 10m-22 4h22q6 0 4 5-2 4-6 0m-20-2q7-3 13 0m8 4 4 2',
  照夭胎: 'M22 3C12 3 5 26 13 33q9 8 18 0C39 26 32 3 22 3ZM22 11a3 3 0 1 0 .1 0M16 28q6-19 12 0M5 17C-3 28 43 32 39 18M15 39q7 3 14 0',
  天下覆: 'M3 27C14 18 9 5 25 5q11 0 12 12-4-6-10-3t-3 9M4 34q7-5 17 1t19-2M10 25l20 7 7-4-25-9m6 3 3-5 12 4-2 5M6 18q7-4 8-12',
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
  顺平征: 'M10 40V5l2-2 2 2-2 3M11 10c10-8 18 7 28 0l-7 8 6 7c-10 7-17-8-27-1M21 12v8m-4-5 10 2M5 39h15',
  位从罗: 'M5 8h34M5 13h34M5 20h11m12 0h11M5 25h11m12 0h11M5 32h34M5 37h34M22 17l-2 6 2 4 2-4Z',
  大离书: 'M3 19q11 1 19-12 8 13 19 12l-4 3H7ZM8 23v11m6-11v11m16-11v11m6-11v11M19 34v-7h6v7M5 34h34M2 38h40M22 4v4',
  望日述: 'M13 17a9 9 0 1 1 18 0M22 3v3M5 9l4 3m30-3-4 3M4 20q9-3 18 3 9-6 18-3v16q-9-3-18 3-9-6-18-3ZM22 23v16M9 26h6m14 0h6',
  九重擭: 'M22 3 3 22l19 19 19-19ZM12 13l19 19m-9-28 18 18M5 22l18 18m9-28L12 32M7 17l20 19m-10 0 20-19M7 27 27 7m-10 0 20 20',
  折焚尽: 'M23 39 20 24l6-7-3-8m-3 15-9-4-3-8m16 20 9-8 1-8M12 35Q1 30 5 22m27 14q11-8 7-19M16 17q-4-6 2-12m13 8q4-5-1-9',
  雉离行: 'M21 14q4-10 9-5l-4 2-2 9Q33 9 41 8q-3 16-16 17C21 39 9 30 7 40m13-16Q5 21 3 6q13 5 18 13M9 15l7 5m19-4-7 6M16 26Q4 25 5 33m20-4q-4 9-10 10',
  天兜火: 'M3 15Q22 44 41 15M6 19q16 42 32 0M12 26l14 11m6-11L18 37M21 24Q8 22 6 6l14 9q0-9 8-8l-4 5 14-6q-3 12-14 15Z',
  治命神: 'M4 38h36M7 33h30m-27-5h24m-21-5h18m-15-5h12M4 35l13-22m23 22L27 13M22 3l2 5 6 1-6 2-2 5-2-5-6-2 6-1Z',
  乌从欲: 'M6 30q8-2 11-10Q8 18 3 9q13 1 19 6 4-11 12-6l6 3-8 2Q27 28 14 27l-9 9m18-10 4 7m7-10q-6 8-2 15 10-3 2-15',
  心期焚: 'M22 39C-6 21 9 7 17 15q5-6 3-12 9 5 7 13 13-10 10 6-1 8-15 17Zm0-6q-8-3 0-14 8 11 0 14Z',
  兼险夺: 'M10 25V12q2-6 5 0v8-12q2-6 5 0v11V6q3-5 5 0v13-9q3-5 5 0v15l5-6q5-3 5 2l-10 15H15L6 24q-2-6 4-2Zm8 4 4-6 4 6-4 4Z',
  至命除: 'M9 24a15 15 0 1 1 26 0M14 25V12l8 3 8-3v13M9 20v7h26v-7M19 20h6M14 31h16M9 35h26M4 39h36',
  焰中乌: 'M10 34Q0 24 10 14l3 6Q22 12 19 3q12 4 12 16l5-6q9 16-3 23M12 39q10-8 9-13L9 22q8-2 15 1 3-8 10-1l-4 1q-1 10-14 16',
  牡煞火: 'M9 35 32 5l7-2-1 7-24 28M8 25l12 11M5 40l7-8M7 19Q1 9 14 3q-3 5 2 6l-7 10m18 20q9-2 8-15-3 6-7 6Z',
  韬无灾: 'M5 21h34v15H5ZM3 16h38v5H3ZM11 21v15m22-15v15M19 21v6h6v-6M16 15q-3-5 5-12-1 7 4 7l3-4q3 6 0 9',
  高陵父: 'M22 31 19 9l3-6 3 6ZM17 32 8 14l1-7 5 5Zm10 0 9-18-1-7-5 5ZM13 34 4 23l-1-5 5 3Zm18 0 9-11 1-5-5 3ZM10 39q12-7 24 0',
  受灴龠: 'M6 24V10h6v14m2 0V5h5v19m3 0V9h5v15m2 0V4h5v20m2 0V13h4v11M3 24h38v5H3ZM7 29v8h31v-8m-23 0v8m7-8v8m8-8v8',
  燔旧室: 'M3 20Q14 18 20 7l-3 13H3Zm22-12q6 10 16 11l-13 5ZM7 23l-3 12m12-12-2 10m15-6 3 8m3-10 5 8M3 39h12m11-2 13 3M24 4l-3 18 4 3-5 15',
  天下熯: 'M5 15Q22 2 39 15M9 14l2 13 11 11 11-11 2-13M13 18l6 4h-4Zm18 0-6 4h4ZM19 28q3-3 6 0M22 23v-8M6 29Q1 23 4 19m34 10q5-6 2-10M22 6V2',
  白樆心: 'M22 4v9m-4-5 4 3 4-3M4 15l9 5m-8-1 4-1-1-6m32 3-9 5m8-1-4-1 1-6M22 37C5 33 20 24 21 15q17 18 1 22Zm-10-6-7 5m27-5 7 5',
  布燥使: 'M17 11a5 5 0 1 0 10 0 5 5 0 1 0-10 0ZM17 17q-9 3-12 16l10-5-4 10h22l-4-10 10 5q-3-13-12-16m-8 3 3 10 3-10M6 21q-5-7 4-14m28 14q5-7-4-14',
  秉灴夏: 'M6 35Q0 14 22 4q22 10 16 31M11 36Q5 26 16 16l1 9q6-3 6-14 10 9 4 19l5-8q7 12-10 18-7-8-1-12',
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

function spellLabel(spell) {
  const { status, kind, other } = spell.relation ?? {};
  return [spell.name, status, kind, other].filter(Boolean).join('，');
}

function Reading({ dao, spell, onClose, onArchive }) {
  const ref = useRef(null);
  const category = spell.category.length ? spell.category.map(name => `${name}神通`).join(' / ') : dao.tierLabel.replace(' · ', '');
  useEffect(() => {
    const previous = document.activeElement;
    ref.current.showModal();
    return () => { if (previous?.isConnected) previous.focus({ preventScroll: true }); };
  }, []);
  return <dialog className="kanshui-reading" ref={ref} aria-labelledby="reading-title" data-status={spell.relation?.status}
    onCancel={event => { event.preventDefault(); onClose(); }}
    onClick={event => { if (event.target === ref.current) onClose(); }}>
    <header><h2 id="reading-title">{spell.name}</h2><button onClick={onClose} aria-label="收起记载" autoFocus><Icon name="close" /></button></header>
    <p className="reading-origin">{[dao.name, category, spell.relation?.status, spell.relation?.kind].filter(Boolean).join(' · ')}</p>
    {spell.relation && <p>{spell.relation.note}</p>}
    <h3>收录记载</h3><p>{spell.description || '资料表暂未收录具体介绍。'}</p>
    {spell.gongfa.length > 0 && <><h3>传承功法</h3><p>{spell.gongfa.join('、')}</p></>}
    <h3>本次观想</h3><p>{spell.interpretation}</p>
    <button className="reading-archive" onClick={onArchive}>打开完整典籍<Icon name="arrow" /></button>
  </dialog>;
}

function App() {
  const [dao, setDao] = useState(defaultDao);
  const { spells } = dao;
  const activeGroup = groupForDao(dao.name);
  const daos = activeGroup.daos;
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
  <main hidden={archive} data-element={dao.element} className={`kanshui-app${spell ? ' is-manifesting' : ''}${paused ? ' is-paused' : ''}`}>
    <Scene dao={dao.name} active={spell?.name ?? null} replay={replay} paused={paused} obscured={reading || archive} onProgress={setProgress} />
    <div className="kanshui-vignette" aria-hidden="true" />
    <header className="kanshui-header">
      <a className="kanshui-brand" href="./" aria-label="玄鉴仙族首页">
        <span className="kanshui-brand-mark" aria-hidden="true">玄</span>
        <span>玄鉴仙族</span>
      </a>
      <nav className="kanshui-location" aria-label="切换五德与道统">
        {groups.map(group => <button key={group.key} className="dao-element"
          aria-pressed={group === activeGroup} onClick={() => { if (group !== activeGroup) chooseDao(group.daos[0]); }}>{group.label}</button>)}
        <i aria-hidden="true" />
        {daos.map(item => <button key={item.id} onClick={() => chooseDao(item)}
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
      <nav className="kanshui-spells" aria-label={`${dao.name}神通观想`}>
        {spells.map((item, i) => <button key={item.name} ref={node => { buttons.current[i] = node; }}
          className="kanshui-spell" data-status={item.relation?.status} style={{ '--order': i }} onClick={() => choose(i)} aria-label={`观想${spellLabel(item)}`}>
          <span className="spell-water-mark" aria-hidden="true">
            <svg viewBox="0 0 44 44"><path d={sealPaths[item.name]} /></svg>
          </span>
          <span className="spell-inscription">
            <span className="spell-name">{item.name}</span>
            {item.relation?.other && <span className="spell-other">{item.relation.kind === '异名' ? '又称' : '蛟相'}{item.relation.other}</span>}
          </span>
          <span className="spell-marks">
            {item.category.length > 0 && <span className="spell-category">{item.category.join('·')}</span>}
            {item.relation?.status && <span className="spell-status">{item.relation.status}</span>}
          </span>
          <span className="spell-ripple" aria-hidden="true"><i /><i /><i /></span>
        </button>)}
      </nav>
      <div className="kanshui-invitation"><span />轻点一法，入境观想<span /></div>
    </> : <>
      <button className="kanshui-back" ref={back} onClick={() => setActive(null)}><Icon name="back" />返回选法</button>
      <section className="kanshui-spell-title" key={spell.name} aria-live="polite" data-status={spell.relation?.status}>
        <h1>{spell.name}</h1>
        {spell.relation?.status && <p className="spell-status">{spell.relation.status}</p>}
        <p>{spell.relation?.other ? `${spell.relation.kind} · ${spell.relation.other}` : spell.motif}</p>
      </section>
      <div className="kanshui-performance" aria-live="off">
        <span className="performance-phase">{progress.phase}</span>
        <p>{spell.verse}</p>
        <div className="performance-track" role="progressbar" aria-label="神通演出进度" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress.progress * 100)}><i style={{ transform: `scaleX(${progress.progress})` }} /></div>
      </div>
      <nav className="kanshui-switch" aria-label="切换神通">
        {spells.map(item => <button key={item.name} onClick={() => choose(item.index)} aria-label={`切换至${spellLabel(item)}`}
          data-status={item.relation?.status} aria-current={active === item.index ? 'true' : undefined}>
          <span className="switch-dot" />
          <span>{item.name}</span>
          {(item.relation?.status || item.relation?.other) && <small>{item.relation.status ?? item.relation.other}</small>}
        </button>)}
      </nav>
    </>}

    <footer className="kanshui-footer">
      <span className="kanshui-chapter">玄鉴 · {dao.name}卷</span>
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

import { useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { projectSummaries } from './projectSummaries';
import SignalBackdrop from './SignalBackdrop';

const displayUrl = href => {
  const url = new URL(href);
  return url.pathname === '/' ? url.host : `${url.host}${url.pathname}`;
};

export default function HeroShowcase({ projects, onOpen }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();
  if (!projects.length) return null;
  const current = projects[index];
  const summary = projectSummaries[current.id];

  return <div className={`hero-showcase${paused || reduce ? ' motion-paused' : ''}`} role="region" aria-label="Selected project showcase">
    <SignalBackdrop/>
    <div className="showcase-kicker"><span><i aria-hidden="true"/>Built to be explored</span>{!reduce && <button type="button" className="motion-control" aria-pressed={paused} onClick={() => setPaused(value => !value)}>{paused ? 'Play motion' : 'Pause motion'}</button>}</div>
    <div className="hero-browser">
      <div className="hero-browser-bar" aria-hidden="true">
        <span className="hero-browser-dots"><i/><i/><i/></span>
        <span className="hero-browser-url">{displayUrl(current.primary.href)}</span>
        <span className="showcase-index">0{index + 1} / 0{projects.length}</span>
      </div>
      <button type="button" className="hero-showcase-frame" onClick={() => onOpen(current)} aria-label={`Open ${current.name}: system design and demo`}>
        {projects.map((project, i) => <img key={project.id} className={i === index ? 'is-active' : ''} src={`${import.meta.env.BASE_URL}${project.heroShot.src}`} alt={i === index ? project.heroShot.alt : ''} aria-hidden={i === index ? undefined : true} width="1200" height="600" decoding="async" fetchPriority={i === 0 ? 'high' : 'auto'}/>)}
        <span className="showcase-image-action" aria-hidden="true">Explore the system <ArrowUpRight size={16}/></span>
      </button>
    </div>
    <div className="showcase-selectors" aria-label="Choose a project">{projects.map((project,i) => <button key={project.id} type="button" aria-pressed={i === index} onClick={() => setIndex(i)}><span aria-hidden="true">0{i + 1}</span>{project.name}</button>)}</div>
    <div className="hero-showcase-caption"><div aria-live="polite"><strong>{current.name}</strong><span className="hero-showcase-metric"><b>{current.result}</b> {current.heroShot.label}</span></div></div>
    <div className="hero-showcase-links">
      <a href={current.primary.href} target="_blank" rel="noreferrer" aria-label={`${current.name}: ${summary.destinationLabel}`}>{summary.destinationLabel}<ArrowUpRight size={14} aria-hidden="true"/></a>
      <a href={`https://github.com/harsharajkumar-273/${current.repo}`} target="_blank" rel="noreferrer" aria-label={`${current.name} source code`}>GitHub<ArrowUpRight size={14} aria-hidden="true"/></a>
      <button type="button" onClick={() => onOpen(current)}>System design<ArrowRight size={14} aria-hidden="true"/></button>
    </div>
  </div>;
}

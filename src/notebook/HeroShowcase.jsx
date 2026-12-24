import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { projectSummaries } from './projectSummaries';

const INTERVAL_MS = 5000;

const displayUrl = href => {
  const url = new URL(href);
  return url.pathname === '/' ? url.host : `${url.host}${url.pathname}`;
};

// Rotating, cropped screenshots of real project work beside the intro.
export default function HeroShowcase({ projects, onOpen }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (reduce || paused || projects.length < 2) return undefined;
    const timer = setInterval(() => {
      if (!document.hidden) setIndex(current => (current + 1) % projects.length);
    }, INTERVAL_MS);
    return () => clearInterval(timer);
  }, [reduce, paused, projects.length]);

  if (!projects.length) return null;
  const current = projects[index];
  const summary = projectSummaries[current.id];

  return (
    <div
      className="hero-showcase"
      role="region"
      aria-roledescription="carousel"
      aria-label="Project screenshots"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="hero-browser">
        <div className="hero-browser-bar" aria-hidden="true">
          <span className="hero-browser-dots"><i/><i/><i/></span>
          <span className="hero-browser-url">{displayUrl(current.primary.href)}</span>
        </div>
        <button type="button" className="hero-showcase-frame" onClick={() => onOpen(current)} aria-label={`Open ${current.name}: system design and demo`}>
          {projects.map((project, i) => (
            <img
              key={project.id}
              className={i === index ? 'is-active' : ''}
              src={`${import.meta.env.BASE_URL}${project.heroShot.src}`}
              alt={i === index ? project.heroShot.alt : ''}
              aria-hidden={i === index ? undefined : true}
              width="1200"
              height="600"
              decoding="async"
            />
          ))}
        </button>
      </div>
      <div className="hero-showcase-caption">
        <div aria-live={paused ? 'polite' : 'off'}>
          <strong>{current.name}</strong>
          <span className="hero-showcase-metric"><b>{current.result}</b> {current.heroShot.label}</span>
        </div>
        <div className="hero-showcase-dots">
          {projects.map((project, i) => (
            <button key={project.id} type="button" aria-label={`Show ${project.name}`} aria-pressed={i === index} onClick={() => setIndex(i)}/>
          ))}
        </div>
      </div>
      <div className="hero-showcase-links">
        <a href={current.primary.href} target="_blank" rel="noreferrer" aria-label={`${current.name}: ${summary.destinationLabel}`}>{summary.destinationLabel}<ArrowUpRight size={14} aria-hidden="true"/></a>
        <a href={`https://github.com/harsharajkumar-273/${current.repo}`} target="_blank" rel="noreferrer" aria-label={`${current.name} source code`}>Code<ArrowUpRight size={14} aria-hidden="true"/></a>
        <button type="button" onClick={() => onOpen(current)}>System design<ArrowRight size={14} aria-hidden="true"/></button>
      </div>
    </div>
  );
}

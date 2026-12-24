import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

const INTERVAL_MS = 5000;

// Rotating screenshots of real project work beside the intro.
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
      <button type="button" className="hero-showcase-frame" onClick={() => onOpen(current)} aria-label={`Open ${current.name}: system design and demo`}>
        {projects.map((project, i) => (
          <img
            key={project.id}
            className={i === index ? 'is-active' : ''}
            src={`${import.meta.env.BASE_URL}${project.screenshot.src}`}
            alt={i === index ? project.screenshot.alt : ''}
            aria-hidden={i === index ? undefined : true}
            width={project.screenshot.width}
            height={project.screenshot.height}
            decoding="async"
          />
        ))}
      </button>
      <div className="hero-showcase-caption">
        <div aria-live={paused ? 'polite' : 'off'}>
          <strong>{current.name}</strong>
          <span>{current.intro}</span>
        </div>
        <div className="hero-showcase-dots">
          {projects.map((project, i) => (
            <button key={project.id} type="button" aria-label={`Show ${project.name}`} aria-pressed={i === index} onClick={() => setIndex(i)}/>
          ))}
        </div>
      </div>
    </div>
  );
}

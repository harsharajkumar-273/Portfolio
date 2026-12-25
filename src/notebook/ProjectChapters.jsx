import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import { architectures } from './systems';
import { projectSummaries } from './projectSummaries';
import ProjectPreview from './ProjectPreview';

const Walkthrough = lazy(() => import('./Walkthrough'));

function ProjectDialog({ project, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    const dialog = ref.current;
    dialog.showModal();
    document.body.style.overflow = 'hidden';
    return () => { dialog.close(); document.body.style.overflow = overflow; previous?.focus(); };
  }, []);
  return <dialog className="project-dialog" ref={ref} aria-labelledby="project-dialog-title" onCancel={event => { event.preventDefault(); onClose(); }} onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
    <div className="project-dialog-content">
      <header className="project-dialog-header"><div><span className="notebook-label">{projectSummaries[project.id].category}</span><h2 id="project-dialog-title">{project.name}</h2></div><button className="dialog-close" onClick={onClose} aria-label="Close project"><X size={20}/></button></header>
      <div className="project-dialog-body"><Suspense fallback={<p className="walkthrough-loading" role="status">Loading system design…</p>}><Walkthrough project={project} architecture={architectures[project.id]}/></Suspense></div>
    </div>
  </dialog>;
}

function ProjectCard({ project, onOpen }) {
  const summary = projectSummaries[project.id];
  return <article className="system-card" id={`project-${project.id}`}>
    {project.screenshot
      ? <div className={`system-card-visual has-shot visual-${project.id}`}><img className="system-card-shot" src={`${import.meta.env.BASE_URL}${project.screenshot.src}`} alt={project.screenshot.alt} width={project.screenshot.width} height={project.screenshot.height} loading="lazy" decoding="async"/></div>
      : <div className={`system-card-visual visual-${project.id}`} role="img" aria-label={`${project.name}: ${summary.diagramLabel}`}><ProjectPreview id={project.id}/></div>}
    <div className="system-card-body"><span className="notebook-label">{summary.category}</span><h3><a className="project-title-link" href={project.primary.href} target="_blank" rel="noreferrer">{project.name}<ArrowUpRight size={19} aria-hidden="true"/></a></h3><div className="system-card-links" aria-label={`${project.name} links`}><a href={project.primary.href} target="_blank" rel="noreferrer" aria-label={`${project.name}: ${project.primary.label}`}>{summary.destinationLabel}<ArrowUpRight size={15} aria-hidden="true"/></a><a href={`https://github.com/harsharajkumar-273/${project.repo}`} target="_blank" rel="noreferrer" aria-label={`${project.name} source code`}>GitHub<ArrowUpRight size={15} aria-hidden="true"/></a></div><p>{project.intro}</p><p className="card-technologies">{project.stack.slice(0, 3).join(' · ')}</p><div className="system-card-metric"><strong>{project.result}</strong><span>{project.unit}</span></div><div className="system-card-actions"><button className="button primary sm" onClick={() => onOpen(project)}>System design & demo</button></div></div>
  </article>;
}

export default function ProjectChapters({ projects, moreProjects, selected, onSelect }) {
  const [index, setIndex] = useState(0);
  const track = useRef(null);
  function move(next) {
    const element = track.current;
    const card = element.children[next];
    if (!card) return;
    element.scrollTo({ left: card.offsetLeft, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }
  return <><div className="gallery-controls"><span role="status">Project {index + 1} of 4 · swipe to explore</span><div><button disabled={index === 0} onClick={() => move(index - 1)} aria-label="Previous project">Previous</button><button disabled={index === 3} onClick={() => move(index + 1)} aria-label="Next project">Next</button></div></div><div className="system-card-grid" ref={track} role="region" aria-label="Featured projects" tabIndex={0} onScroll={event => {
    const element = event.currentTarget;
    const nearest = [...element.children].reduce((best, card, position, cards) => Math.abs(card.offsetLeft - element.scrollLeft) < Math.abs(cards[best].offsetLeft - element.scrollLeft) ? position : best, 0);
    setIndex(nearest);
  }}>{['lsm', 'codegraph', 'proof', 'pulse'].map(id => <ProjectCard key={id} project={projects.find(project => project.id === id)} onOpen={onSelect}/>)}</div><details className="compact-more"><summary>More projects <span>CACR · Releasegate · Satya</span></summary><div>{moreProjects.map(project => <article key={project.repo} id={`more-${project.repo}`}><h3>{project.name}</h3><p>{project.text}</p>{project.private ? <span className="private-repository">Private repository</span> : <a href={`https://github.com/harsharajkumar-273/${project.repo}`} target="_blank" rel="noreferrer">Repository</a>}</article>)}</div></details>{selected && <ProjectDialog project={selected} onClose={() => onSelect(null)}/>}</>;
}

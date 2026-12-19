import { lazy, Suspense, useState } from 'react';
import { Architecture } from './Architecture.jsx';
import excerpts from './excerpts.json';
import { projectSummaries } from './projectSummaries';

const loadDemos = () => import('../demos/InteractiveDemos');
const demos = {
  pulse: lazy(() => loadDemos().then(module => ({ default: module.PulseStreamDemo }))),
  proof: lazy(() => loadDemos().then(module => ({ default: module.ProofdeskDemo }))),
  codegraph: lazy(() => loadDemos().then(module => ({ default: module.CodeGraphDemo }))),
};

function EvidenceTrace() {
  const [scenario, setScenario] = useState('same');
  const scenarios = {
    same: { label: 'Unrelated update', current: ['chunk-A · digest:7d2', 'chunk-B · digest:4f8'], decision: 'Reuse eligible', text: 'Retrieval returns the same ordered evidence. The cached answer is eligible for reuse.' },
    changed: { label: 'Evidence edited', current: ['chunk-A · digest:9c1', 'chunk-B · digest:4f8'], decision: 'Rebuild required', text: 'A content digest changed. The old evidence signature no longer matches.' },
    phantom: { label: 'New relevant chunk', current: ['chunk-C · digest:2a6', 'chunk-A · digest:7d2'], decision: 'Rebuild required', text: 'The original chunks were not edited, but retrieval now selects different evidence. Rechecking only the old chunks would miss this.' },
    generation: { label: 'Update during generation', current: ['chunk-A · digest:9c1', 'chunk-B · digest:4f8'], decision: 'Admission rejected', text: 'A candidate built from the pinned evidence no longer matches the current evidence at admission.' },
  };
  const current = scenarios[scenario];
  return <div className="evidence-trace"><p className="notebook-label">Illustrative evidence walkthrough</p><h4>What changed in the knowledge base?</h4><label htmlFor="evidence-scenario">Choose an update</label><select id="evidence-scenario" value={scenario} onChange={event => setScenario(event.target.value)}>{Object.entries(scenarios).map(([id, value]) => <option key={id} value={id}>{value.label}</option>)}</select><div className="evidence-pair"><div><span>Recorded evidence</span><code>chunk-A · digest:7d2</code><code>chunk-B · digest:4f8</code></div><div><span>Current evidence</span>{current.current.map(line => <code key={line}>{line}</code>)}</div></div><div className="evidence-decision" role="status"><strong>{current.decision}</strong><p>{current.text}</p></div><p className="walkthrough-caveat">Fixed examples explain the consistency rules. No retrieval or answer generation runs here.</p></div>;
}

function ScanTrace() {
  const [scenario, setScenario] = useState('shadow');
  const scenarios = {
    shadow: { label: 'Newer value in the MemTable', memtable: ['a = new'], sstable: ['a = old', 'b = value'], result: ['a = new', 'b = value'], text: 'Both layers hold key a. The MemTable is newer, so its value wins and the old one is skipped.' },
    tombstone: { label: 'Key deleted after a flush', memtable: ['a = new', 'b = tombstone'], sstable: ['a = old', 'b = value'], result: ['a = new'], text: 'The tombstone for b is newer than the flushed value, so b is left out of the scan entirely.' },
    limit: { label: 'Limit of one live key', memtable: ['a = tombstone'], sstable: ['a = old', 'b = value', 'c = value'], result: ['b = value'], text: 'The limit counts live keys only. Deleted key a does not use up the one result the caller asked for.' },
  };
  const current = scenarios[scenario];
  return <div className="evidence-trace"><p className="notebook-label">Range scan walkthrough</p><h4>Which value does scan("a", "d") return?</h4><label htmlFor="scan-scenario">Choose a case</label><select id="scan-scenario" value={scenario} onChange={event => setScenario(event.target.value)}>{Object.entries(scenarios).map(([id, value]) => <option key={id} value={id}>{value.label}</option>)}</select><div className="evidence-pair"><div><span>MemTable (newer)</span>{current.memtable.map(line => <code key={line}>{line}</code>)}</div><div><span>SSTable (older)</span>{current.sstable.map(line => <code key={line}>{line}</code>)}</div></div><div className="evidence-decision" role="status"><strong>{current.result.join(', ')}</strong><p>{current.text}</p></div><p className="walkthrough-caveat">Fixed examples of the merge rules from the range-scan pull request. No engine runs here.</p></div>;
}

function SourceNotes({ project }) {
  const entries = excerpts[project.id] || [];
  return <div className="source-notes"><div className="source-intro"><p className="notebook-label">Implementation notes</p><h4>The decision, in code.</h4><p>{entries.length ? 'Selected excerpts from a recorded repository commit. Read the surrounding source for the full context.' : 'Read the project source and engineering notes in the repository. Selected excerpts will appear here when their source can be verified.'}</p><a className="button secondary sm" href={`https://github.com/harsharajkumar-273/${project.repo}`} target="_blank" rel="noreferrer">Browse repository</a></div>{entries.map(entry => <article className="source-excerpt" key={entry.title}><h5>{entry.title}</h5><p>{entry.explanation}</p><div className="source-file"><code>{entry.path}</code><a href={entry.url} target="_blank" rel="noreferrer">Commit {entry.commit.slice(0, 7)} · lines {entry.start}–{entry.end}</a></div><pre tabIndex={0} aria-label={`${entry.title} source excerpt`}><code>{entry.code}</code></pre></article>)}{project.id === 'codegraph' && <a className="notebook-license" href={`${import.meta.env.BASE_URL}CodeGraph-LICENSE.txt`} target="_blank" rel="noreferrer">CodeGraph · MIT license</a>}{project.id === 'pulse' && <a className="notebook-license" href={`${import.meta.env.BASE_URL}PulseStream-LICENSE.txt`} target="_blank" rel="noreferrer">PulseStream · MIT license</a>}</div>;
}

export default function Walkthrough({ project, architecture }) {
  const [view, setView] = useState('overview');
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(architecture.steps[0].node);
  const [demoVisited, setDemoVisited] = useState(false);
  const trace = architecture.steps[index];
  const node = architecture.nodes.find(item => item.id === selected);
  const Demo = demos[project.id];
  function go(next) { setIndex(next); setSelected(architecture.steps[next].node); }
  return <div className="walkthrough">
    <div className="walkthrough-tabs" role="tablist" aria-label={`${project.name} walkthrough views`}>{[['overview', 'Overview'], ['architecture', 'Architecture'], ['demo', 'Try it'], ['code', 'Code']].map(([id, label], position) => <button key={id} id={`${project.id}-tab-${id}`} role="tab" aria-selected={view === id} aria-controls={`${project.id}-panel-${id}`} tabIndex={view === id ? 0 : -1} onClick={event => { setView(id); if (id === 'demo') setDemoVisited(true); event.currentTarget.closest('.project-dialog-body')?.scrollTo({ top: 0, behavior: 'instant' }); }} onKeyDown={event => {
      const keys = ['ArrowLeft', 'ArrowRight', 'Home', 'End'];
      if (!keys.includes(event.key)) return;
      event.preventDefault();
      const target = event.key === 'Home' ? 0 : event.key === 'End' ? 3 : (position + (event.key === 'ArrowRight' ? 1 : 3)) % 4;
      event.currentTarget.parentElement.children[target].focus();
      event.currentTarget.parentElement.children[target].click();
    }}>{label}</button>)}</div>
    <div role="tabpanel" id={`${project.id}-panel-overview`} aria-labelledby={`${project.id}-tab-overview`} hidden={view !== 'overview'}>
      <div className="project-overview"><p className="overview-question">{architecture.question}</p><p>{project.description}</p><dl className="overview-evidence"><div><dt>My contribution</dt><dd>{project.contribution}</dd></div><div><dt>Key tradeoff</dt><dd>{project.decision}</dd></div><div><dt>Verification & limits</dt><dd>{projectSummaries[project.id].verification}</dd></div></dl><div className="overview-actions"><a className="button primary sm" href={project.primary.href} target="_blank" rel="noreferrer">{project.primary.label}</a><a className="button secondary sm" href={`https://github.com/harsharajkumar-273/${project.repo}`} target="_blank" rel="noreferrer">View repository</a></div>{project.links.length > 0 && <div className="overview-resources"><h5>More project links</h5><div>{project.links.map(link => <a key={link.href} href={link.href} target="_blank" rel="noreferrer">{link.label}</a>)}</div></div>}{project.screenshot && <details className="project-screenshot"><summary>View the full app screenshot</summary><figure><a href={`${import.meta.env.BASE_URL}${project.screenshot.src}`} target="_blank" rel="noreferrer"><img src={`${import.meta.env.BASE_URL}${project.screenshot.src}`} alt={project.screenshot.alt} width={project.screenshot.width} height={project.screenshot.height} loading="lazy"/></a><figcaption>Recorded app screenshot · select the image to open it at full size.</figcaption></figure></details>}</div>
    </div>
    <div role="tabpanel" id={`${project.id}-panel-architecture`} aria-labelledby={`${project.id}-tab-architecture`} hidden={view !== 'architecture'}>
      <div className="walkthrough-intro"><span className="notebook-label">{architecture.boundary}</span><p>Step through the flow or select a component.</p></div>
      <Architecture architecture={architecture} selected={selected} onSelect={id => { setSelected(id); const next = architecture.steps.findIndex(step => step.node === id); if (next >= 0) setIndex(next); }} activeEdge={selected === trace.node && trace.from ? [trace.from, trace.node] : null} id={`${project.id}-detail`}/>
      <div className="trace-control combined-component"><div className="trace-copy" role="status"><span className="notebook-label">{selected === trace.node ? `Trace ${index + 1} / ${architecture.steps.length}` : 'Component details'}</span><h4>{selected === trace.node ? trace.title : node.label}</h4><p>{selected === trace.node ? trace.text : node.role}</p><dl className="trace-facts"><div><dt>Input / output</dt><dd>{node.io}</dd></div><div><dt>Design decision</dt><dd>{node.decision}</dd></div></dl></div><div className="trace-buttons"><button className="button secondary sm" disabled={index === 0} onClick={() => go(index - 1)}>Previous</button><button className="button primary sm" disabled={index === architecture.steps.length - 1} onClick={() => go(index + 1)}>Next</button></div></div>
    </div>
    <div role="tabpanel" id={`${project.id}-panel-demo`} aria-labelledby={`${project.id}-tab-demo`} hidden={view !== 'demo'}>{demoVisited && <div className="walkthrough-demo"><p className="walkthrough-caveat">{architecture.reading}</p>{Demo ? <Suspense fallback={<p role="status">Loading the interactive demo…</p>}><Demo/></Suspense> : project.id === 'lsm' ? <ScanTrace/> : <EvidenceTrace/>}</div>}</div>
    <div role="tabpanel" id={`${project.id}-panel-code`} aria-labelledby={`${project.id}-tab-code`} hidden={view !== 'code'}>{view === 'code' && <SourceNotes project={project}/>}</div>
    <details className="engineering-evidence"><summary>Engineering notes & evidence</summary><div><ul>{project.details.map(detail => <li key={detail}>{detail}</li>)}</ul>{project.command && <div className="reproduce"><span>Repository command</span><code>{project.command}</code><small>Follow the repository setup instructions first.</small></div>}</div></details>
  </div>;
}

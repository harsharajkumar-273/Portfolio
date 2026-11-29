import { Database, Layers, Braces, GitBranch, Server, Radio, FileText, ShieldCheck } from 'lucide-react';

const icons = { database: Database, broker: Layers, consumer: Server, redis: ShieldCheck, dlq: Radio, snapshot: Database, retrieval: Layers, signature: ShieldCheck, answer: Braces, guard: ShieldCheck, parse: Braces, graph: GitBranch, traverse: GitBranch, findings: FileText, editor: Braces, browser: Server, preview: FileText, collaboration: GitBranch, queue: Layers, pdf: FileText, api: Braces };

export function Architecture({ architecture, selected, onSelect, activeEdge, compact = false, id }) {
  const columns = Math.max(...architecture.nodes.map(node => node.x)) + 1;
  const rows = Math.max(...architecture.nodes.map(node => node.y)) + 1;
  const height = rows * 140 + 16;
  const coordinates = node => ({ left: node.x * 1000 / columns + 12, right: (node.x + 1) * 1000 / columns - 12, middle: (node.x + .5) * 1000 / columns, top: 24 + node.y * 140 });
  return <div className={`architecture-canvas${compact ? ' compact' : ''}`} style={{ '--diagram-height': `${height}px` }} role="group" aria-label={`${id} architecture${compact ? ' overview' : ', select a component'}`}>
    <svg className="architecture-lines" viewBox={`0 0 1000 ${height}`} preserveAspectRatio="none" aria-hidden="true"><defs><marker id={`tip-${id}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10Z" fill="currentColor"/></marker></defs>
      {architecture.edges.map(([from, to]) => {
        const a = architecture.nodes.find(node => node.id === from), b = architecture.nodes.find(node => node.id === to);
        const p = coordinates(a), q = coordinates(b);
        const d = a.y === b.y ? `M${p.right} ${p.top + 44} L${q.left - 3} ${q.top + 44}` : `M${p.middle} ${p.top + 88} V${q.top - 16} H${q.middle} V${q.top - 3}`;
        return <path key={`${from}-${to}`} d={d} className={activeEdge?.[0] === from && activeEdge?.[1] === to ? 'active' : ''} markerEnd={`url(#tip-${id})`}/>;
      })}
    </svg>
    {architecture.nodes.map(node => {
      const Icon = icons[node.id] || Server;
      const Tag = onSelect ? 'button' : 'div';
      const inputs = architecture.edges.filter(([, to]) => to === node.id).map(([from]) => architecture.nodes.find(n => n.id === from).label);
      return <Tag key={node.id} className={`architecture-node${selected === node.id ? ' selected' : ''}`} style={{ left: `calc(${node.x / columns * 100}% + 12px)`, top: 24 + node.y * 140, width: `calc(${100 / columns}% - 24px)` }} {...(onSelect ? { onClick: () => onSelect(node.id), 'aria-pressed': selected === node.id } : {})}>
        <Icon size={18} aria-hidden="true"/><strong>{node.label}</strong><span>{node.technology}</span>{inputs.length > 0 && <small className="mobile-input">From: {inputs.join(' · ')}</small>}
      </Tag>;
    })}
  </div>;
}

export function HeroBlueprint() {
  return <div className="hero-blueprint">
    <div className="blueprint-header"><span className="notebook-label">Architecture note / PulseStream</span><span className="blueprint-kind">ASYNC PIPELINE</span></div>
    <h2>“Accepted” is just<br/>the beginning.</h2>
    <p>One event. Two important boundaries.</p>
    <div className="hero-flow" aria-label="PulseStream flow: Express API publishes to Kafka; a batch consumer writes to PostgreSQL.">
      <div><Braces size={20}/><strong>Express API</strong><span>Validate & publish</span></div><span className="flow-connection" aria-hidden="true"/>
      <div><Layers size={20}/><strong>Kafka</strong><span>Buffer events</span></div>
      <div className="flow-boundary"><code>202 ACCEPTED</code><span>Published to the broker</span></div>
      <div><Server size={20}/><strong>Consumer</strong><span>Process a batch</span></div><span className="flow-connection" aria-hidden="true"/>
      <div><Database size={20}/><strong>PostgreSQL</strong><span>Commit the write</span></div>
      <div className="flow-boundary durable"><code>COMMIT</code><span>Now the row is durable</span></div>
    </div>
    <div className="blueprint-foot"><span>Simplified project architecture</span><a href="#project-pulse">Explore the design</a></div>
  </div>;
}

function Box({ x, y, width = 78, label, active = false }) {
  return <g className={active ? 'preview-node preview-active' : 'preview-node'}><rect x={x} y={y} width={width} height="30" rx="4"/><text x={x + width / 2} y={y + 19}>{label}</text></g>;
}

// Curated architecture sketches, rather than a shared four-box template.
export default function ProjectPreview({ id }) {
  return <svg className={`project-preview preview-${id}`} viewBox="0 0 300 150" aria-hidden="true" focusable="false">
    {id === 'pulse' && <>
      <path className="preview-wire" d="M73 72H111M180 72H218"/>
      <Box x={9} y={57} width={64} label="API"/>
      <g className="preview-queue"><rect x="111" y="46" width="69" height="52" rx="6"/><text x="145.5" y="65">Kafka</text>{[0,1,2].map(i => <rect key={i} x={121 + i * 17} y="77" width="11" height="11" rx="2"/>)}</g>
      <Box x={218} y={57} width={74} label="Consumer"/>
      <path className="preview-wire" d="M255 87V116H151"/>
      <text className="preview-caption" x="186" y="135">commit → PostgreSQL</text>
      <circle className="preview-event" cx="89" cy="72" r="4"/><circle className="preview-event" cx="198" cy="72" r="4"/>
    </>}
    {id === 'lsm' && <>
      <path className="preview-wire" d="M62 40H92M62 40V100H92M152 40H183M152 100H183M240 55V85"/>
      <Box x={8} y={25} width={54} label="Put"/>
      <Box x={92} y={25} width={60} label="WAL"/>
      <Box x={92} y={85} width={60} label="Skip list" active/>
      <Box x={183} y={25} width={110} label="L0 SSTables"/>
      <Box x={183} y={85} width={110} label="L1 SSTables"/>
      <text className="preview-caption" x="150" y="140">flush, then leveled compaction</text>
    </>}
    {id === 'cacr' && <>
      <Box x={12} y={24} width={80} label="Evidence"/>
      <path className="preview-wire" d="M92 39H129M171 39H205M246 54V112H51V54"/>
      <g className="preview-check"><path d="M150 18L171 39L150 60L129 39Z"/><path d="m141 39 6 6 12-13"/></g>
      <Box x={205} y={24} width={83} label="Answer" active/>
      <text className="preview-caption" x="150" y="88">compare evidence signatures</text>
      <text className="preview-caption" x="150" y="135">revalidate after updates</text>
    </>}
    {id === 'codegraph' && <>
      <path className="preview-wire" d="M112 73L171 35M112 73L171 109M210 35L265 73M210 109L265 73"/>
      <Box x={12} y={58} width={100} label="Changed fn" active/>
      <Box x={171} y={20} width={57} label="Caller"/>
      <Box x={171} y={94} width={57} label="Caller"/>
      <circle className="preview-test" cx="272" cy="73" r="16"/><text className="preview-test-label" x="272" y="77">test</text>
      <text className="preview-caption" x="111" y="140">reverse dependency traversal</text>
    </>}
    {id === 'proof' && <>
      <Box x={12} y={59} width={68} label="Editor"/>
      <path className="preview-wire" d="M80 74H105V35H135M105 74V112H135M207 35H229M207 112H229"/>
      <Box x={135} y={20} width={72} label="Pyodide" active/>
      <Box x={135} y={97} width={72} label="Queue"/>
      <text className="preview-output" x="262" y="40">HTML</text><text className="preview-output" x="262" y="117">PDF</text>
      <text className="preview-caption" x="170" y="74">browser / server</text>
    </>}
  </svg>;
}

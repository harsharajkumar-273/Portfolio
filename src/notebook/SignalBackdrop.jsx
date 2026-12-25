// Decorative signal paths: no canvas loop, pointer tracking, or external assets.
export default function SignalBackdrop() {
  return <svg className="signal-backdrop" viewBox="0 0 640 460" fill="none" aria-hidden="true" focusable="false">
    <g className="signal-grid">
      {[80,160,240,320,400,480,560].map(x => <path key={x} d={`M${x} 0V460`}/>)}
      {[70,150,230,310,390].map(y => <path key={y} d={`M0 ${y}H640`}/>)}
    </g>
    <g className="signal-orbits">
      <ellipse cx="320" cy="230" rx="300" ry="190"/>
      <ellipse cx="320" cy="230" rx="250" ry="150"/>
    </g>
    {[
      'M8 110H92Q112 110 112 130V190Q112 210 132 210H250',
      'M390 85H510Q530 85 530 105V170Q530 190 550 190H632',
      'M0 330H90Q110 330 110 350V390H330',
      'M350 330H470Q490 330 490 350V410H630',
      'M300 0V48Q300 68 320 68H440',
    ].map((d, i) => <g key={d}>
      <path className="signal-track" d={d}/>
      <path className={`signal-packet packet-${i}`} d={d}/>
    </g>)}
    {[[92,110],[530,105],[110,350],[490,350],[320,68]].map(([cx,cy],i) =>
      <g key={i} className="signal-junction"><circle cx={cx} cy={cy} r="9"/><circle cx={cx} cy={cy} r="3"/></g>
    )}
  </svg>;
}

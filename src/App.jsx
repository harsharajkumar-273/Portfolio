import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { animate, motion, useInView, useReducedMotion, useScroll, useSpring } from 'framer-motion';
import { ArrowUpRight, ArrowRight, FileText, GitPullRequest, Mail, MapPin, GraduationCap, BadgeCheck, Search, Menu } from 'lucide-react';

import ProjectChapters from './notebook/ProjectChapters';
import { HeroBlueprint } from './notebook/Architecture.jsx';
import { buildSearchIndex } from './search/search';
const SearchDialog = lazy(() => import('./search/SearchDialog'));

const asset = path => `${import.meta.env.BASE_URL}${path}`;
const resume = asset('Harsha-Raj-Kumar-Resume.pdf');
const github = 'https://github.com/harsharajkumar-273';
const upstream = 'https://github.com/pytorch/pytorch/pull/200585';
const coreFix = 'https://github.com/pytorch/pytorch/pull/191092';
const barrierFix = 'https://github.com/pytorch/pytorch/pull/202783';
const pulseBenchmark = `${github}/PulseStream#benchmark`;
const linkedIn = 'https://www.linkedin.com/in/harsharajkumar273/';
const email = 'harsharajkumar273@gmail.com';
const feedbackDraft = new URLSearchParams({
  view: 'cm',
  fs: '1',
  to: `Harsha Raj Kumar <${email}>`,
  su: 'Feedback on your research projects',
  body: 'Hi Harsha,\n\nI read about your research projects and wanted to share some feedback.\n\nMy suggestion or question:\n[Add your thoughts here]\n\nRelevant paper or resource (optional):\n[Add a link]\n\nBest,\n[Your name]',
});
const feedbackComposeUrl = `https://mail.google.com/mail/?${feedbackDraft}`;
// Preserve the compose destination when Google needs an account selection or sign-in.
const feedbackUrl = `https://accounts.google.com/AccountChooser/signinchooser?${new URLSearchParams({ service: 'mail', continue: feedbackComposeUrl })}`;

const projects = [
  { id: 'lsm', tags: ['systems'], name: 'LSM-Tree', category: 'STORAGE ENGINE', repo: 'lsm_tree',
    intro: 'A key-value engine that survives a crash mid-write.',
    description: 'A C++17 log-structured merge-tree storage engine for Linux, built in the open with a team of four contributors.',
    stack: ['C++17', 'Linux io_uring', 'CMake', 'Crash testing'],
    contribution: 'Started and architected the engine: skip-list MemTables, an io_uring + O_DIRECT write-ahead log, SSTables, Bloom filters and leveled compaction. Added range scans across storage layers and SIGKILL crash tests at 20 fault points. Triage, review and merge as maintainer.',
    decision: 'Offer two write acknowledgements: Async returns on submission, Durable returns only after fdatasync, with group commit across writers.',
    result: '20 crash points', unit: 'SIGKILL recovery tested at each, plus 24 planted bugs the suite must catch',
    primary: { href: `${github}/lsm_tree#benchmarks`, label: 'Benchmarks' },
    links: [{ href: `${github}/lsm_tree/blob/main/DURABILITY.md`, label: 'Durability model' }, { href: `${github}/lsm_tree/pull/137`, label: 'Range scan PR' }],
    details: [
      'Writes go through an io_uring submission queue. A mutex assigns each record its file offset at submission, so log order matches write order even though completions arrive out of order.',
      'With 8 concurrent writers, Durable group commit reaches 5.9k fully synced writes/s against 3.8k for per-record fdatasync (4-vCPU VM, median of 5 runs).',
      'Range scans merge MemTable and SSTable cursors with a min-heap, so newer values and tombstones shadow older entries exactly as point reads do.',
      '15 CTest programs run in CI: randomized operations and scans against a reference map, crash recovery at 20 injected fault points, torn and bit-flipped logs, and fault injection around flush and compaction.',
      'Limits: power loss is not tested, and benchmarks come from one virtual machine.'
    ],
    command: 'ctest --test-dir build --output-on-failure',
    nodes: ['Put', 'WAL', 'MemTable', 'SSTables'] },

  { id: 'codegraph', tags: ['dev'], name: 'CodeGraph', category: 'DEVELOPER TOOLING', repo: 'CodeGraph',
    intro: 'Know what a change can break before it lands.',
    description: 'A call-graph and blast-radius engine for TypeScript, JavaScript, Python and Go, shipped as a CLI, an MCP server for coding agents, a pull-request Action and a browser explorer.',
    stack: ['TypeScript', 'Tree-sitter', 'WebAssembly', 'MCP', 'GitHub Actions'],
    contribution: 'Built the dependency and call-graph analysis, the MCP server that checks an agent’s edit before it is written, the browser explorer, and a GitHub Action that posts impact summaries and inline findings on pull requests. Published on npm as codegraph-engine.',
    decision: 'Label every edge resolved, probable or ambiguous rather than presenting each inferred dependency as fact.',
    result: '98–100%', unit: 'of resolved edges match the TypeScript compiler, Jedi and the Go type checker across 10 repos',
    primary: { href: 'https://codegraph-eta.vercel.app/', label: 'Explorer' },
    links: [
      { href: 'https://www.npmjs.com/package/codegraph-engine', label: 'npm package' },
      { href: `${github}/CodeGraph/blob/main/docs/ORACLE-EVAL.md`, label: 'Evaluation method' },
      { href: `${github}/CodeGraph#on-pull-requests`, label: 'PR action setup' }
    ],
    details: [
      'Resolved edges matched the TypeScript compiler at 98% (Hono, Immer, NestJS), Jedi at 99.8% (Requests, HTTPX, Rich) and the Go type checker at 100% (7,550 of 7,550 on Cobra, Gin, Logrus, mux).',
      'Before a coding agent writes an edit, the MCP server reports what it would break. On constructed breakage it caught every removed function’s call sites and 88% of added required parameters, with no false alarms.',
      'Reverse traversal over call and inheritance edges finds potentially affected symbols; importer analysis separates direct and transitive test dependencies.',
      'Limits: dynamic dispatch, name collisions and changes in argument meaning are outside what static structure can see.'
    ],
    screenshot: { src: 'screens/codegraph-preview.jpg', width: 1600, height: 900, alt: 'CodeGraph showing the blast radius of Flask url_for, affected symbols, test files, and caller details' },
    command: 'npm test && npm run typecheck', nodes: ['Source', 'AST', 'Graph', 'Impact'] },

  { id: 'proof', tags: ['dev'], name: 'Proofdesk', category: 'COLLABORATIVE DEVELOPER TOOLS', repo: 'Proofdesk',
    intro: 'A textbook editor real courses publish from.',
    description: 'A deployed collaborative editor a Vanderbilt professor uses to publish Interactive Linear Algebra, now piloted at Duke and Georgia Tech. Writers get an instant browser preview; full builds run in sandboxed Docker jobs.',
    live: 'https://proofdesk.duckdns.org/',
    primary: { href: 'https://proofdesk.duckdns.org/', label: 'Live app' },
    links: [{ href: `${github}/Proofdesk/blob/main/benchmarks/docker_pipeline/README.md`, label: 'Build pipeline measurements' }],
    stack: ['React / Monaco', 'Node / Express', 'Y.js', 'Redis / BullMQ', 'Docker'],
    contribution: 'Led the project: Y.js collaboration, Express APIs, BullMQ/Redis queues for sandboxed Docker builds, a commit-keyed build cache, the in-browser preview and GitHub Actions CI/CD. Maintain it with open-source contributors.',
    decision: 'Key the build cache by repository and commit, and keep the instant preview in the browser so heavy builds never block writing.',
    result: '13.7x', unit: 'faster reopening of a built book: 18.0 s to 1.3 s, median of 50 sandbox runs',
    details: [
      'Benchmarked 13 build paths across container, server and browser conditions: 650 runs with 0 incorrect outputs. The benchmark surfaced defects, including cache poisoning, which were then fixed.',
      'A persistent container cuts repeat builds from 11.4 s to 7.0 s, and browser pre-warm cuts the first preview from 2.5 s to 0.6 s.',
      'The browser preview is a PreTeXt-to-HTML transformer in Python, run on Pyodide with KaTeX for math. Full PDF builds stay on the server.',
      'Limits: timings come from a 4-vCPU sandbox, and the browser preview covers a subset of PreTeXt.'
    ],
    command: 'npx playwright test -c playwright.benchmark.config.ts',
    screenshot: { src: 'screens/proofdesk-editor.webp', width: 1600, height: 792, alt: 'Proofdesk editor with PreTeXt source in Monaco on the left and the in-browser preview on the right, rendering a section title, a displayed square-root formula, and an exercise block' } },

  { id: 'pulse', tags: ['systems'], name: 'PulseStream', category: 'DISTRIBUTED SYSTEMS', repo: 'PulseStream',
    intro: 'Every acknowledged event reaches the database.',
    description: 'A telemetry pipeline connecting an Express API, Kafka transport, and PostgreSQL persistence.',
    stack: ['TypeScript', 'Kafka / Redpanda', 'PostgreSQL', 'Redis'],
    contribution: 'Built the ingestion API and consumer, then added transaction isolation, replay-conflict handling, and API-level failure tests.',
    decision: 'Acknowledge ingestion after broker publication; keep database persistence in a separate consumer that commits offsets only after the database transaction.',
    result: '0 lost', unit: 'of 12,945 acknowledged events, with 11 failure scenarios tested through HTTP',
    primary: { href: pulseBenchmark, label: 'Benchmark' },
    links: [],
    details: ['The API-level suite submits events through HTTP and checks acknowledged IDs, persisted payloads, and dead-letter contents across 11 scenarios, including malformed batches, concurrent retries, Redis outages, and consumer crashes.', 'PostgreSQL savepoints isolate a bad record; offsets advance only after the database transaction commits. CI also runs a pre-fix consumer and requires the batch-isolation regression to fail.', 'Canonical payload fingerprints reject conflicting reuse of a cached idempotency key. After Redis state loss or lock expiry, the consumer preserves the stored payload and dead-letters a conflicting replay.', 'In a 30-second, 50-connection local run, all 12,945 acknowledged events reached PostgreSQL. Limits: HTTP 202 acknowledges broker publication, not completed persistence, and dead-letter delivery is at-least-once.'],
    command: 'npm run test:integration',
    screenshot: { src: 'screens/pulsestream-dashboard.webp', width: 1600, height: 788, alt: 'PulseStream live monitor showing 23 ingested events, average temperature and CPU load, a real-time metrics chart, an event injector with a 202 Accepted response, and a WebSocket log feed' } },
];

const moreProjects = [
  { name: 'CACR', text: 'A Python cache for changing RAG knowledge bases: it revalidates retrieval evidence after updates and guards against changes during answer generation.', repo: 'CACR-Systems-4AI' },
  { name: 'Releasegate', text: 'Evolved from Checkout Release Recovery: an agent proposes a repair, and independent regression checks provide evidence for human review.', repo: 'Releasegate', private: true },
  { name: 'Satya', text: 'Verifies UI claims against persisted API state with Playwright checks across eight test suites in CI.', repo: 'Satya-' },
];

const currentWork = [
  { id: 'model-voting', category: 'Independent research', title: 'Small-model voting for bug localization', status: 'Evaluation underway · results pending', text: 'Testing low-cost voting against keyword matching and a single-model attempt on 300 SWE-bench bug reports.', details: ['Compare two vote-aggregation methods across Ember and four small local models. The task predicts the buggy file from a real GitHub bug report and a repository file list.', 'The local-model evaluation is in progress. Ember evaluation is still pending API access; there are no final accuracy or cost conclusions yet.', 'The paper draft and analysis plan are prepared, with TMLR as the target venue.'], links: [] },
  { id: 'transfer-correctness', category: 'Independent research', title: 'AI-written transfers under failure', status: 'Lab validated · model experiments pending', text: 'A seeded failure-testing lab checks money conservation, atomic transfers, and truthful responses under crashes and retries.', details: ['Seeded failures test money conservation, all-or-nothing transfers, and whether client responses reflect the actual outcome.', 'The lab catches planted bugs: four of six pass normal tests and fail only under injected failures. These are validation results for the lab, not results from AI-generated code.', 'The sandbox and analysis plan are ready. Model generation has not started; the planned experiment compares specification-only, skeleton, and pitfalls-aware prompts.', 'This is a simulated transfer system, not an implementation or evaluation of the real UPI network. The target is a workshop paper in February 2027.'], links: [] },
  { id: 'maintenance', category: 'Ongoing maintenance', title: 'Keeping Proofdesk useful', text: 'Maintaining Proofdesk’s browser preview, build queue, and CI/CD with open-source contributors.', links: [{ label: 'Proofdesk', projectId: 'proof' }] },
];

const toolkit = [
  ['Languages', ['C++', 'Python', 'TypeScript', 'JavaScript', 'Go', 'Java', 'SQL']],
  ['Services & data', ['Node / Express', 'FastAPI', 'Kafka / Redpanda', 'PostgreSQL', 'Redis']],
  ['Infrastructure', ['Docker', 'GitHub Actions', 'Prometheus', 'AWS Lambda']],
  ['Frontend & ML', ['React', 'PyTorch']],
];

const jobs = [
  { id: 'amplify', date: 'Aug 2026 – Present', role: 'Software Engineering Intern', org: 'Amplify GenAI Innovation Center', text: 'Built Interactive Docs: Word, Excel and PowerPoint editing inside chat, with AI edits shown as diffs for review; 90% of AI edits are accepted. Moved artifact storage to versioned S3 with DynamoDB pointers, lifting the 400 KB item limit, with transactional saves. Built Projects end to end: serverless APIs over 3 DynamoDB tables and a React workspace behind a feature flag. Designed context assembly that sends files whole up to 25k tokens and switches to per-message retrieval beyond that.', links: [] },
  { id: 'math', date: 'Sep 2025 – May 2026', role: 'Software Engineering Intern', org: 'Mathematics Department', text: 'Led Proofdesk, the Y.js collaborative editor a Vanderbilt professor uses to publish Interactive Linear Algebra, now piloted at Duke and Georgia Tech. Added a commit-keyed build cache that cut reopening a book from 18.0 s to 1.3 s (13.7x), and benchmarked 13 build paths with 0 incorrect outputs in 650 runs.', links: [{ href: 'https://proofdesk.duckdns.org/', label: 'Live app' }, { href: `${github}/Proofdesk`, label: 'Source' }] },
  { id: 'beam', date: 'Oct 2025 – Aug 2026', role: 'Research Assistant, Machine Learning', org: 'VU-BEAM Lab', text: 'Implemented contrastive pretraining and supervised fine-tuning in PyTorch, with data loading and augmentation for ultrasound research.', links: [] },
];

const contributions = [
  {
    href: barrierFix, tag: 'PYTORCH · DISTRIBUTED C++', title: 'A barrier that honors async execution',
    impact: 'Fixed a deadlock when an asynchronous NCCL2 barrier was followed by a current-stream wait.',
    issue: 'The NCCL2 barrier hardcoded async_op=false instead of forwarding the caller’s asyncOp option. That marked asynchronous work as host-blocking.',
    example: 'Calling block_current_stream() queued a spin kernel, then tried to register a release callback. Getting the future synchronized the spinning stream first, so execution could deadlock before the callback was registered.',
    code: 'work = dist.barrier(async_op=True, device_ids=[rank])\nwork.block_current_stream()  # could deadlock before the fix',
    fix: 'Passed opts.asyncOp into barrierImpl, matching other collectives and the legacy NCCL backend.',
    verification: 'Added test_barrier_async_block_current_stream. On at least two GPUs, it repeats the barrier and stream-blocking sequence five times, synchronizes the device, and checks that the work completed.',
    issueHref: 'https://github.com/pytorch/pytorch/issues/202500',
    commit: 'https://github.com/pytorch/pytorch/commit/d6db56f599beb3a4cd0a0430849af01021880d42',
  },
  {
    href: upstream, tag: 'PYTORCH · DISTRIBUTED C++', title: 'Empty tensors, correct collectives',
    impact: 'Fixed empty outputs being mistaken for aliased buffers during NCCL2 all_gather.',
    issue: 'The alias check compared the first two output data pointers. Distinct zero-element tensors can both return nullptr, so pointer equality incorrectly suggested they shared a buffer.',
    example: 'An uneven gather with empty shards could enter the staging path and try to reshape zero elements into a non-empty output. Checkpoint loading with empty expert shards could fail with an invalid-shape error.',
    code: '// Before: nullptr == nullptr was treated as aliasing\nbool aliased = outputList.size() > 1 &&\n    outputList[0].data_ptr() == outputList[1].data_ptr();',
    fix: 'Required both outputs to contain elements and the first pointer to be non-null before treating matching pointers as evidence of aliasing.',
    verification: 'Added test_all_gather_zero_sized for all-empty outputs and uneven gathers containing empty shards. It checks empty output sizes and the values gathered from non-empty ranks on at least two GPUs.',
    issueHref: 'https://github.com/pytorch/pytorch/issues/199579',
    commit: 'https://github.com/pytorch/pytorch/commit/e96d01e48edf389ee8e7e6e9bacfef1888dce711',
  },
  {
    href: coreFix, tag: 'PYTORCH · CORE', title: 'Clear validation for zero-sized dimensions',
    impact: 'Replaced a division-by-zero failure with a clear input error while preserving valid empty inputs.',
    issue: 'torch.unravel_index converts flat indices to coordinates using arithmetic on the shape. A zero-sized dimension with non-empty indices reached modulo by zero instead of being rejected at validation.',
    example: 'A non-empty index tensor with shape (2, 0, 3, 1) raised RuntimeError: ZeroDivisionError. Empty indices with the same shape should still return four empty coordinate tensors.',
    code: 'torch.unravel_index(torch.tensor([0]), (2, 0, 3, 1))\n# After: ValueError explaining the zero-sized dimension',
    fix: 'Added torch._check_value before the coordinate arithmetic: dimensions must be positive unless indices.numel() == 0.',
    verification: 'Extended test_unravel_index_errors to assert the explanatory ValueError for non-empty indices, then check that empty indices still return four empty tensors.',
    issueHref: 'https://github.com/pytorch/pytorch/issues/188926',
    commit: 'https://github.com/pytorch/pytorch/commit/f594cadbd10e281c04c0e471b40c3b0569e47c43',
  },
  {
    href: `${github}/lsm_tree/pull/137`, tag: 'LSM-TREE · AUTHOR & MAINTAINER', title: 'Range scans across storage layers',
    impact: 'Added sorted range queries that resolve newer values and deletions across MemTables and SSTables.',
    issue: 'The engine supported point reads but had no range-query API. Simply concatenating storage layers would produce duplicate keys and could expose old values hidden by newer writes or tombstones.',
    example: 'If an SSTable contains a=old and b=value, while the MemTable contains a=new and a tombstone for b, a scan must return a=new once and omit b.',
    code: 'engine.scan("a", "c", 10);\n// Half-open range [a, c); limit counts live keys only',
    fix: 'Merged sorted cursors with a min-heap ordered by key and source rank, using the same precedence as point reads. Newer values and tombstones shadow older entries. A shared lock keeps the scan consistent, at the cost of delaying writers during long scans.',
    verification: 'Added test_range_scan against std::map, covering bounds, tombstones, limits, seeded scans across flushes and reopens, and concurrent writers. The PR reports 15 passing CTest tests and five range-scan mutations caught.',
  },
];

const posts = [
  ['facebook-memcache', 'How Facebook Scaled Memcache'],
  ['discord-message-storage', 'Why Discord Coalesced Reads Before Moving to ScyllaDB'],
  ['twitter-snowflake', 'Why Twitter Built Snowflake IDs'],
];

const navItems = [
  ['work', 'Work'],
  ['experience', 'Experience'],
  ['open-source', 'Open source'],
  ['about', 'Background'],
  ['writing', 'Writing'],
  ['currently', 'Currently'],
];
const ease = [0.2, 0.7, 0.2, 1];

const iconProps = { width: 16, height: 16, viewBox: '0 0 24 24', 'aria-hidden': true, focusable: false };
const GithubIcon = () => <svg {...iconProps} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>;
const LinkedinIcon = () => <svg {...iconProps} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/></svg>;
const MediumIcon = () => <svg {...iconProps} fill="currentColor"><path d="M13.54 12a6.8 6.8 0 0 1-6.77 6.82A6.8 6.8 0 0 1 0 12a6.8 6.8 0 0 1 6.77-6.82A6.8 6.8 0 0 1 13.54 12zM20.96 12c0 3.54-1.51 6.42-3.38 6.42-1.87 0-3.39-2.88-3.39-6.42s1.52-6.42 3.39-6.42 3.38 2.88 3.38 6.42M24 12c0 3.17-.53 5.75-1.19 5.75-.66 0-1.19-2.58-1.19-5.75s.53-5.75 1.19-5.75C23.47 6.25 24 8.83 24 12z"/></svg>;

const emphasis = [
  'three merged fixes in PyTorch', 'measured performance',
  'right evidence', 'stored telemetry', 'Preview in the browser', 'what a change can affect',
  'evidence-signature checks', 'immutable snapshots', 'ordered evidence signature',
  'transaction isolation, replay-conflict handling', 'queued Docker builds',
  'PR impact summaries and inline findings', 'independent regression checks',
  'persisted API state', 'range scans', 'ownership checks',
  'contrastive pretraining and supervised fine-tuning', 'Y.js collaboration',
  'NCCL barrier deadlock', 'distributed regression tests', 'regression tests',
  'evidence consistency', 'assumed prefill/decode cost model',
  '12,945 acknowledged events', '430 durable events/s',
  'used by a professor', 'A professor uses Proofdesk', 'resolved, probable, and ambiguous',
  'Interactive Docs', '90% of AI edits are accepted', '13.7x', 'Led Proofdesk',
];

function Emphasis({ children }) {
  if (typeof children !== 'string') return children;
  const phrase = emphasis.find(value => children.toLowerCase().includes(value.toLowerCase()));
  if (!phrase) return children;
  const start = children.toLowerCase().indexOf(phrase.toLowerCase());
  return <>{children.slice(0, start)}<strong>{children.slice(start, start + phrase.length)}</strong>{children.slice(start + phrase.length)}</>;
}

function External({ href, children, className = '' }) {
  return <a className={className} href={href} target="_blank" rel="noreferrer">{children}<ArrowUpRight size={15} aria-hidden="true" /></a>;
}

function ProfileRail({ onSearch }) {
  return <nav className="profile-rail" aria-label="Quick links">
    <button onClick={onSearch} aria-label="Search portfolio" aria-keyshortcuts="Meta+K Control+K"><Search size={18} aria-hidden="true"/><span>Search</span></button>
    <a href={github} target="_blank" rel="noreferrer"><GithubIcon/><span>GitHub</span></a>
    <a href={linkedIn} target="_blank" rel="noreferrer"><LinkedinIcon/><span>LinkedIn</span></a>
    <a href="https://medium.com/@simplyharsha" target="_blank" rel="noreferrer"><MediumIcon/><span>Medium</span></a>
    <a href={resume} target="_blank" rel="noreferrer"><FileText size={18} aria-hidden="true"/><span>Résumé</span></a>
  </nav>;
}

function Reveal({ children, delay = 0, className = '', as = 'div', id }) {
  const reduce = useReducedMotion();
  const Tag = motion[as];
  return <Tag id={id} className={className} initial={reduce ? false : { opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.55, delay, ease }}>{children}</Tag>;
}

function CountUp({ to }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  // Start at the real value so the page text (screen readers, link previews,
  // text-only tools) never reads 0; the count-up runs while the card is still
  // hidden by its Reveal fade-in.
  const [n, setN] = useState(to);
  useEffect(() => {
    if (!inView || reduce) return undefined;
    const controls = animate(0, to, { duration: 1.3, ease: 'easeOut', onUpdate: v => setN(Math.round(v)) });
    return () => controls.stop();
  }, [inView, to, reduce]);
  return <span ref={ref}>{n}</span>;
}

function SectionHead({ eyebrow, title, children }) {
  return <Reveal className="section-head"><div><p className="eyebrow">{eyebrow}</p><h2>{title}</h2></div>{children && <p>{children}</p>}</Reveal>;
}

function Header({ active }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuToggle = useRef(null);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 28, restDelta: 0.001 });
  const [stuck, setStuck] = useState(false);
  const header = useRef(null);
  useEffect(() => {
    if (!menuOpen) return;
    function outside(event) { if (!header.current.contains(event.target)) setMenuOpen(false); }
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [menuOpen]);
  const [headerHeight, setHeaderHeight] = useState(76);
  useEffect(() => {
    const observer = new ResizeObserver(() => setHeaderHeight(header.current.getBoundingClientRect().height));
    observer.observe(header.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const onScroll = () => setStuck(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return <><header ref={header} className={`site-header${stuck ? ' stuck' : ''}`} onKeyDown={event => { if (event.key === 'Escape' && menuOpen) { setMenuOpen(false); menuToggle.current?.focus(); } }}>
    <div className="wrap header-row">
      <a className="wordmark" href="#top">Harsha Raj Kumar</a>
      <button className="mobile-menu-toggle" ref={menuToggle} aria-label="Toggle sections menu" aria-expanded={menuOpen} aria-controls="section-navigation" onClick={() => setMenuOpen(value => !value)}><Menu size={18} aria-hidden="true"/>Sections</button>
      <nav id="section-navigation" className={menuOpen ? 'menu-open' : ''} aria-label="Main navigation">
        {navItems.map(([id, label]) => <a key={id} href={`#${id}`} onClick={() => setMenuOpen(false)} className={active === id ? 'active' : ''} aria-current={active === id ? 'location' : undefined}>{label}</a>)}
        <a className="mobile-contact-link" href="#contact" onClick={() => setMenuOpen(false)}>Contact</a>
      </nav>
      <a className="button primary sm header-cta" href="#contact">Contact</a>
    </div>
  </header><motion.div className="progress" style={{ scaleX: progress, top: headerHeight - 1 }} aria-hidden="true"/></>;
}

export default function App() {
  const [active, setActive] = useState('');
  const [selectedProject, setSelectedProject] = useState(null);
  const [searchOpen, setSearchOpen] = useState(() => new URLSearchParams(location.search).has('search'));
  const searchEntries = useMemo(() => buildSearchIndex({ projects, moreProjects, jobs, contributions, toolkit, currentWork }), []);
  function closeSearch() {
    setSearchOpen(false);
    const url = new URL(location.href);
    if (url.searchParams.has('search')) { url.searchParams.delete('search'); history.replaceState(null, '', url); }
  }
  function navigateSearch(entry) {
    closeSearch();
    requestAnimationFrame(() => {
      if (entry.projectId) { setSelectedProject(projects.find(project => project.id === entry.projectId)); return; }
      const node = document.getElementById(entry.target);
      if (!node) return;
      const parent = node.closest('details');
      if (parent) parent.open = true;
      if (entry.expand) { const details = node.querySelector('details'); if (details) details.open = true; }
      node.setAttribute('tabindex', '-1');
      node.scrollIntoView({ block: 'start', behavior: 'instant' });
      node.focus({ preventScroll: true });
    });
  }
  useEffect(() => {
    if (searchOpen) return;
    const url = new URL(location.href);
    if (url.searchParams.has('search')) { url.searchParams.delete('search'); history.replaceState(null, '', url); }
  }, [searchOpen]);
  useEffect(() => {
    function shortcut(event) {
      if (!(event.metaKey || event.ctrlKey) || event.altKey || event.key.toLowerCase() !== 'k' || event.repeat || event.isComposing) return;
      if (document.querySelector('dialog[open]:not(.portfolio-search)')) return;
      event.preventDefault();
      setSearchOpen(value => !value);
    }
    document.addEventListener('keydown', shortcut);
    return () => document.removeEventListener('keydown', shortcut);
  }, []);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return undefined;
    const spy = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) setActive(entry.target.id); });
    }, { rootMargin: '-40% 0px -55% 0px' });
    navItems.forEach(([id]) => { const el = document.getElementById(id); if (el) spy.observe(el); });
    return () => spy.disconnect();
  }, []);
  const fade = (delay = 0) => reduce ? {} : { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.6, delay, ease } };
  return <>
    <a className="skip-link" href="#main">Skip to content</a>
    <Header active={active}/>
    <ProfileRail onSearch={() => setSearchOpen(true)}/>
    <main id="main">
      <section className="hero wrap" id="top">
        <div className="hero-copy">
          <motion.div className="availability" {...fade(0)}><span/>Available for 2027 new-grad roles</motion.div>
          <motion.h1 {...fade(0.08)}>Software engineer.<br/><span>Storage, distributed systems and developer tools.</span></motion.h1>
          <a className="hero-evidence" href="#open-source"><GitPullRequest size={19} aria-hidden="true"/><span><strong>3 merged PyTorch fixes</strong><small>C++ and Python · regression tests</small></span></a>
          <motion.p className="hero-description" {...fade(0.16)}>I’m Harsha Raj Kumar, a Vanderbilt M.S. Computer Science student graduating in May 2027 and a software engineering intern at Vanderbilt’s Amplify GenAI Innovation Center. I build storage engines, data pipelines and developer tools in <strong>C++, Python, and TypeScript</strong>.</motion.p>
          <motion.div className="hero-actions" {...fade(0.24)}>
            <a className="button primary" href="#work">Explore my work</a>
            <a className="button secondary" href={resume} target="_blank" rel="noreferrer"><FileText size={16}/>Résumé</a>
            <a className="text-link" href={`mailto:${email}`}><Mail size={15}/>{email}</a>
          </motion.div>
          <motion.ul className="facts" {...fade(0.3)}>
            <li><GraduationCap size={16}/>M.S. Computer Science, Vanderbilt · May 2027</li>
            <li><BadgeCheck size={16}/>AWS Certified Solutions Architect – Associate</li>
            <li><MapPin size={16}/>Nashville, TN · open to relocation</li>
          </motion.ul>
        </div>
        <motion.div className="hero-visual" {...(reduce ? {} : { initial: { opacity: 0, y: 28 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.8, delay: 0.2, ease } })}>
          <HeroBlueprint/>

        </motion.div>
      </section>

      <section className="stats wrap" aria-label="Highlights">
        <Reveal className="stat"><strong><CountUp to={3}/></strong><span>merged PyTorch fixes (C++ and Python), with regression tests</span></Reveal>
        <Reveal className="stat" delay={0.06}><strong><CountUp to={112}/></strong><span>outside pull requests reviewed and merged as a project maintainer</span></Reveal>
        <Reveal className="stat" delay={0.12}><strong>13.7<small>x</small></strong><span>faster book reopen from Proofdesk’s commit-keyed build cache</span></Reveal>
        <Reveal className="stat" delay={0.18}><strong><CountUp to={20}/></strong><span>crash points where LSM-Tree recovery is tested with SIGKILL</span></Reveal>
      </section>

      <section className="section wrap" id="work">
        <SectionHead eyebrow="The design notebook" title="Built. Tested. Explained.">Open a project for its system design, interactive demo, code, and engineering notes.</SectionHead>
        <ProjectChapters projects={projects} moreProjects={moreProjects} selected={selectedProject} onSelect={setSelectedProject}/>
      </section>

      <section className="section band" id="experience">
        <div className="wrap">
          <SectionHead eyebrow="Experience" title="Engineering in practice">Software engineering and research roles at Vanderbilt.</SectionHead>
          <ol className="timeline">
            {jobs.map((job, i) => <Reveal as="li" className="job" delay={i * 0.06} key={job.id} id={`job-${job.id}`}>
              <div className="job-date">{job.date}</div>
              <div className="job-main">
                <h3>{job.org}</h3><p className="job-role">{job.role}</p>
                <details className="job-details"><summary>Engineering work</summary><p className="job-text"><Emphasis>{job.text}</Emphasis></p></details>
                {job.links.length > 0 && <div className="mini-links">{job.links.map(link => <External key={link.href} href={link.href}>{link.label}</External>)}</div>}
              </div>
            </Reveal>)}
          </ol>
        </div>
      </section>

      <section className="section wrap" id="open-source">
        <SectionHead eyebrow="Open source" title="Fixing what happens at the edges">Merged fixes in PyTorch, each with regression tests. As maintainer of LSM-Tree and Proofdesk during ELUSOC 2026, I reviewed and merged 112 outside pull requests.</SectionHead>
        <div className="oss-grid">
          {contributions.map((item, i) => <Reveal key={item.href} delay={i * 0.07}>
            <article className="oss" id={`contribution-${i}`}>
              <small>{item.tag}</small><h3>{item.title}</h3>
              <p><Emphasis>{item.impact}</Emphasis></p>
              <div className="mini-links oss-links"><External href={item.href}>View PR</External>{item.commit && <External href={item.commit}>Landed commit</External>}</div>
              <details className="oss-breakdown">
                <summary>Issue, fix & verification</summary>
                <dl>
                  <dt>Issue</dt><dd>{item.issue}</dd>
                  <dt>Example</dt><dd>{item.example}<pre><code>{item.code}</code></pre></dd>
                  <dt>My fix</dt><dd>{item.fix}</dd>
                  <dt>Verification</dt><dd>{item.verification}</dd>
                </dl>
                {item.issueHref && <External className="text-link" href={item.issueHref}>Original issue</External>}
              </details>
            </article>
          </Reveal>)}
        </div>
      </section>

      <section className="section wrap" id="about">
        <SectionHead eyebrow="Background" title="Education and toolkit"/>
        <div className="about-grid">
          <Reveal className="edu-card">
            <h3 className="card-label">Education</h3>
            <div className="edu-item">
              <div className="edu-top"><strong>Vanderbilt University</strong><span>May 2027</span></div>
              <p>M.S. Computer Science · GPA 3.6/4.0</p>
              <ul className="tags"><li>Operating Systems</li><li>Systems for AI</li><li>Cyber-Physical AI</li><li>Representation Learning</li><li>Cloud Computing</li></ul>
            </div>
            <div className="edu-item">
              <div className="edu-top"><strong>VIT Chennai</strong><span>May 2025</span></div>
              <p>B.Tech. Computer Science · GPA 3.5/4.0</p>
            </div>
          </Reveal>
          <Reveal className="tool-card" delay={0.08}>
            <h3 className="card-label">Toolkit</h3>
            <dl className="tool-list">
              {toolkit.map(([label, items]) => <div key={label}><dt>{label}</dt><dd>{items.map(item => <span key={item}>{item}</span>)}</dd></div>)}
            </dl>
          </Reveal>
        </div>
      </section>

      <section className="section band" id="writing">
        <div className="wrap split">
          <div>
            <SectionHead eyebrow="Writing" title="Notes on how systems work">My take on how engineering teams <strong>build and scale their systems</strong>.</SectionHead>
            <Reveal><ul className="writing-list">{posts.map(([slug, title]) => <li key={slug}><a className="writing-post" href={asset(`writing/${slug}/index.html`)}><span>{title}</span><ArrowRight size={16} aria-hidden="true"/></a></li>)}</ul>
              <External className="text-link spaced" href="https://medium.com/@simplyharsha">More writing on Medium</External></Reveal>
          </div>
          <div>
            <SectionHead eyebrow="Publication" title="Research and credentials"/>
            <Reveal className="pub-stack">
              <External className="pub" href="https://ieeexplore.ieee.org/abstract/document/11399172"><small>IEEE CICT 2025 · CO-AUTHOR</small><strong>Industrial IoT anomaly detection</strong><p>Compared GCN, GAT, and autoencoder approaches.</p></External>
              <div className="pub static"><small>CERTIFICATION · DEC 2026</small><strong>AWS Certified Solutions Architect – Associate</strong></div>
              <External className="pub" href={asset('AWS Certified AI Practitioner.pdf')}><small>CERTIFICATION</small><strong>AWS Certified AI Practitioner</strong></External>
              <div className="pub static"><small>CERTIFICATION</small><strong>Microsoft Azure AI Fundamentals</strong></div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section wrap currently-section" id="currently" aria-labelledby="currently-title">
        <div className="currently-heading"><div><p className="eyebrow">Currently</p><h2 id="currently-title">What I’m working on</h2></div><p>Personal projects, research, and the software I continue to maintain.</p></div>
        <div className="currently-grid">{currentWork.map(item => <article key={item.id} id={`current-${item.id}`}><span className="notebook-label">{item.category}</span><h3>{item.title}</h3>{item.status && <p className="current-status">{item.status}</p>}<p>{item.text}</p>{item.details && <details className="current-study-details"><summary>Research plan & current status</summary><ul>{item.details.map(detail => <li key={detail}>{detail}</li>)}</ul></details>}<div className="currently-links">{item.links.map(link => link.projectId ? <button key={link.label} onClick={() => setSelectedProject(projects.find(project => project.id === link.projectId))}>{link.label}</button> : <a key={link.label} href={link.href}>{link.label}</a>)}</div></article>)}</div>
        <div className="research-feedback"><div><h3>Have ideas or feedback?</h3><p>I’d love to hear your suggestions, relevant papers, or thoughts on the experiments.</p></div><a href={feedbackUrl} target="_blank" rel="noreferrer" aria-label="Share feedback — open a prefilled Gmail draft in a new tab">Share feedback <span className="feedback-destination">Opens a prefilled Gmail draft</span></a></div>
      </section>

      <section className="contact wrap" id="contact" aria-labelledby="contact-title">
        <Reveal className="contact-invitation">
          <div className="contact-message"><p className="eyebrow">The next chapter</p><h2 id="contact-title">Let’s build<br/>something that lasts.</h2><p>I’m looking for a team where I can build useful software, work through hard problems, and keep learning.</p><div className="contact-availability"><span>2027 software engineering roles</span><span>Nashville, TN · open to relocation</span></div></div>
          <div className="contact-connect"><span className="notebook-label">Start a conversation</span><a className="contact-email" href={`mailto:${email}`}>{email}</a><div className="contact-buttons"><a className="button primary" href={`mailto:${email}`}><Mail size={18}/>Email me</a><a className="button secondary" href={resume} target="_blank" rel="noreferrer"><FileText size={18}/>View résumé</a></div><a className="contact-linkedin" href={linkedIn} target="_blank" rel="noreferrer">Connect on LinkedIn</a></div>
        </Reveal>
      </section>
    </main>
    {searchOpen && <Suspense fallback={null}><SearchDialog entries={searchEntries} onClose={closeSearch} onNavigate={navigateSearch}/></Suspense>}
    <footer className="foot wrap"><span>© {new Date().getFullYear()} Harsha Raj Kumar</span><a href="#top">Back to top ↑</a></footer>
  </>;
}

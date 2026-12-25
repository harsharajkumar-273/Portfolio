const github = 'https://github.com/harsharajkumar-273';
const pulseBenchmark = github + '/PulseStream#benchmark';
export const projects = [
  {
    id: 'lsm',
    tags: ['systems'],
    name: 'LSM-Tree',
    category: 'STORAGE ENGINE',
    repo: 'lsm_tree',
    intro: 'A key-value engine that survives a crash mid-write.',
    description:
      'A C++17 log-structured merge-tree storage engine for Linux, built in the open with a team of four contributors.',
    stack: ['C++17', 'Linux io_uring', 'CMake', 'Crash testing'],
    contribution:
      'Started and architected the engine: skip-list MemTables, an io_uring + O_DIRECT write-ahead log, SSTables, Bloom filters and leveled compaction. Added range scans across storage layers and SIGKILL crash tests at 20 fault points. Triage, review and merge as maintainer.',
    decision:
      'Offer two write acknowledgements: Async returns on submission, Durable returns only after fdatasync, with group commit across writers.',
    result: '20 crash points',
    unit: 'SIGKILL recovery tested at each, plus 24 planted bugs the suite must catch',
    primary: { href: `${github}/lsm_tree#benchmarks`, label: 'Benchmarks' },
    links: [
      { href: `${github}/lsm_tree/blob/main/DURABILITY.md`, label: 'Durability model' },
      { href: `${github}/lsm_tree/pull/137`, label: 'Range scan PR' },
    ],
    details: [
      'Writes go through an io_uring submission queue. A mutex assigns each record its file offset at submission, so log order matches write order even though completions arrive out of order.',
      'With 8 concurrent writers, Durable group commit reaches 5.9k fully synced writes/s against 3.8k for per-record fdatasync (4-vCPU VM, median of 5 runs).',
      'Range scans merge MemTable and SSTable cursors with a min-heap, so newer values and tombstones shadow older entries exactly as point reads do.',
      '15 CTest programs run in CI: randomized operations and scans against a reference map, crash recovery at 20 injected fault points, torn and bit-flipped logs, and fault injection around flush and compaction.',
      'Limits: power loss is not tested, and benchmarks come from one virtual machine.',
    ],
    command: 'ctest --test-dir build --output-on-failure',
    nodes: ['Put', 'WAL', 'MemTable', 'SSTables'],
  },

  {
    id: 'codegraph',
    tags: ['dev'],
    name: 'CodeGraph',
    category: 'DEVELOPER TOOLING',
    repo: 'CodeGraph',
    intro: 'Know what a change can break before it lands.',
    description:
      'A call-graph and blast-radius engine for TypeScript, JavaScript, Python and Go, shipped as a CLI, an MCP server for coding agents, a pull-request Action and a browser explorer.',
    stack: ['TypeScript', 'Tree-sitter', 'WebAssembly', 'MCP', 'GitHub Actions'],
    contribution:
      'Built the dependency and call-graph analysis, the MCP server that checks an agent’s edit before it is written, the browser explorer, and a GitHub Action that posts impact summaries and inline findings on pull requests. Published on npm as codegraph-engine.',
    decision:
      'Label every edge resolved, probable or ambiguous rather than presenting each inferred dependency as fact.',
    result: '98–100%',
    unit: 'of resolved edges match the TypeScript compiler, Jedi and the Go type checker across 10 repos',
    primary: { href: 'https://codegraph-eta.vercel.app/', label: 'Explorer' },
    links: [
      { href: 'https://www.npmjs.com/package/codegraph-engine', label: 'npm package' },
      { href: `${github}/CodeGraph/blob/main/docs/ORACLE-EVAL.md`, label: 'Evaluation method' },
      { href: `${github}/CodeGraph#on-pull-requests`, label: 'PR action setup' },
    ],
    details: [
      'Resolved edges matched the TypeScript compiler at 98% (Hono, Immer, NestJS), Jedi at 99.8% (Requests, HTTPX, Rich) and the Go type checker at 100% (7,550 of 7,550 on Cobra, Gin, Logrus, mux).',
      'Before a coding agent writes an edit, the MCP server reports what it would break. On constructed breakage it caught every removed function’s call sites and 88% of added required parameters, with no false alarms.',
      'Reverse traversal over call and inheritance edges finds potentially affected symbols; importer analysis separates direct and transitive test dependencies.',
      'Limits: dynamic dispatch, name collisions and changes in argument meaning are outside what static structure can see.',
    ],
    heroShot: {
      src: 'screens/hero-codegraph.webp',
      alt: 'CodeGraph blast radius for Flask url_for: a call graph of affected functions and tests beside a panel reading 40 symbols in 19 files could break if this changes',
      label: 'of resolved edges match TypeScript, Python and Go tooling',
    },
    screenshot: {
      src: 'screens/codegraph-preview.jpg',
      width: 1600,
      height: 900,
      alt: 'CodeGraph showing the blast radius of Flask url_for, affected symbols, test files, and caller details',
    },
    command: 'npm test && npm run typecheck',
    nodes: ['Source', 'AST', 'Graph', 'Impact'],
  },

  {
    id: 'proof',
    tags: ['dev'],
    name: 'Proofdesk',
    category: 'COLLABORATIVE DEVELOPER TOOLS',
    repo: 'Proofdesk',
    intro: 'A textbook editor real courses publish from.',
    description:
      'A deployed collaborative editor a Vanderbilt professor uses to publish Interactive Linear Algebra, now piloted at Duke and Georgia Tech. Writers get an instant browser preview; full builds run in sandboxed Docker jobs.',
    live: 'https://proofdesk.duckdns.org/',
    primary: { href: 'https://proofdesk.duckdns.org/', label: 'Live app' },
    links: [
      {
        href: `${github}/Proofdesk/blob/main/benchmarks/docker_pipeline/README.md`,
        label: 'Build pipeline measurements',
      },
    ],
    stack: ['React / Monaco', 'Node / Express', 'Y.js', 'Redis / BullMQ', 'Docker'],
    contribution:
      'Led the project: Y.js collaboration, Express APIs, BullMQ/Redis queues for sandboxed Docker builds, a commit-keyed build cache, the in-browser preview and GitHub Actions CI/CD. Maintain it with open-source contributors.',
    decision:
      'Key the build cache by repository and commit, and keep the instant preview in the browser so heavy builds never block writing.',
    result: '13.7x',
    unit: 'faster reopening of a built book: 18.0 s to 1.3 s, median of 50 sandbox runs',
    details: [
      'Benchmarked 13 build paths across container, server and browser conditions: 650 runs with 0 incorrect outputs. The benchmark surfaced defects, including cache poisoning, which were then fixed.',
      'A persistent container cuts repeat builds from 11.4 s to 7.0 s, and browser pre-warm cuts the first preview from 2.5 s to 0.6 s.',
      'The browser preview is a PreTeXt-to-HTML transformer in Python, run on Pyodide with KaTeX for math. Full PDF builds stay on the server.',
      'Limits: timings come from a 4-vCPU sandbox, and the browser preview covers a subset of PreTeXt.',
    ],
    command: 'npx playwright test -c playwright.benchmark.config.ts',
    heroShot: {
      src: 'screens/hero-proofdesk.webp',
      alt: 'Proofdesk editor with PreTeXt source on the left and the rendered Vectors and Length section, formula and exercise on the right',
      label: 'faster reopening of a built book',
    },
    screenshot: {
      src: 'screens/proofdesk-editor.webp',
      width: 1600,
      height: 792,
      alt: 'Proofdesk editor with PreTeXt source in Monaco on the left and the in-browser preview on the right, rendering a section title, a displayed square-root formula, and an exercise block',
    },
  },

  {
    id: 'pulse',
    tags: ['systems'],
    name: 'PulseStream',
    category: 'DISTRIBUTED SYSTEMS',
    repo: 'PulseStream',
    intro: 'Every acknowledged event reaches the database.',
    description:
      'A telemetry pipeline connecting an Express API, Kafka transport, and PostgreSQL persistence.',
    stack: ['TypeScript', 'Kafka / Redpanda', 'PostgreSQL', 'Redis'],
    contribution:
      'Built the ingestion API and consumer, then added transaction isolation, replay-conflict handling, and API-level failure tests.',
    decision:
      'Acknowledge ingestion after broker publication; keep database persistence in a separate consumer that commits offsets only after the database transaction.',
    result: '0 lost',
    unit: 'of 12,945 acknowledged events, with 11 failure scenarios tested through HTTP',
    primary: { href: pulseBenchmark, label: 'Benchmark' },
    links: [],
    details: [
      'The API-level suite submits events through HTTP and checks acknowledged IDs, persisted payloads, and dead-letter contents across 11 scenarios, including malformed batches, concurrent retries, Redis outages, and consumer crashes.',
      'PostgreSQL savepoints isolate a bad record; offsets advance only after the database transaction commits. CI also runs a pre-fix consumer and requires the batch-isolation regression to fail.',
      'Canonical payload fingerprints reject conflicting reuse of a cached idempotency key. After Redis state loss or lock expiry, the consumer preserves the stored payload and dead-letters a conflicting replay.',
      'In a 30-second, 50-connection local run, all 12,945 acknowledged events reached PostgreSQL. Limits: HTTP 202 acknowledges broker publication, not completed persistence, and dead-letter delivery is at-least-once.',
    ],
    command: 'npm run test:integration',
    heroShot: {
      src: 'screens/hero-pulsestream.webp',
      alt: 'PulseStream live monitor with a real-time metrics chart and an event injector showing a 202 Accepted response',
      label: 'of 12,945 acknowledged events',
    },
    screenshot: {
      src: 'screens/pulsestream-dashboard.webp',
      width: 1600,
      height: 788,
      alt: 'PulseStream live monitor showing 23 ingested events, average temperature and CPU load, a real-time metrics chart, an event injector with a 202 Accepted response, and a WebSocket log feed',
    },
  },
];

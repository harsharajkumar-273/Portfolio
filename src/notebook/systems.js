// Curated architecture summaries from the project's existing engineering notes.
// Coordinates describe presentation only. Each project is an independent system.
const node = (id, label, technology, x, y, role, io, decision) => ({ id, label, technology, x, y, role, io, decision });
const step = (node, title, text, from = null) => ({ node, title, text, from });

export const architectures = {
  pulse: {
    subject: 'Acknowledge quickly. Persist deliberately.',
    question: 'When can an ingestion API say “accepted”, and what still has to happen before that event is durable?',
    boundary: 'Asynchronous ingestion · simplified architecture',
    nodes: [
      node('api', 'Ingestion API', 'Express · TypeScript', 0, 0, 'Authenticate and validate events, check idempotency, and publish to the broker.', 'HTTP event → broker publication + HTTP 202', '202 acknowledges publication; database persistence happens later.'),
      node('broker', 'Event transport', 'Kafka / Redpanda', 1, 0, 'Buffer published events for a separate consumer.', 'Published events → consumer batches', 'Separating ingestion from persistence lets a backlog form when the consumer falls behind.'),
      node('consumer', 'Batch consumer', 'KafkaJS', 2, 0, 'Write events inside a transaction and isolate individual bad records with savepoints.', 'Event batches → database writes or dead letters', 'Advance offsets only after the database transaction commits.'),
      node('database', 'Durable storage', 'PostgreSQL', 3, 0, 'Store event payloads and preserve the first payload when a conflicting replay arrives.', 'Transactional inserts → durable event rows', 'A duplicate ID alone is insufficient: conflicting payloads must be checked.'),
      node('redis', 'Retry guard', 'Redis', 0, 1, 'Track API idempotency keys and payload fingerprints.', 'Idempotency key + fingerprint → retry decision', 'Redis state can expire or disappear, so the consumer also checks replay conflicts.'),
      node('dlq', 'Dead-letter topic', 'Kafka', 2, 1, 'Keep rejected records available for investigation.', 'Malformed or conflicting records → dead letters', 'Dead-letter delivery is at-least-once, rather than an exactly-once guarantee.'),
    ],
    edges: [['api', 'broker'], ['broker', 'consumer'], ['consumer', 'database'], ['api', 'redis'], ['consumer', 'dlq']],
    steps: [
      step('api', 'Receive an event', 'Validate the request and check its idempotency key.'),
      step('redis', 'Check the retry', 'Compare the request with cached idempotency state. A conflicting key must not silently overwrite data.', 'api'),
      step('broker', 'Publish, then acknowledge', 'Once broker publication succeeds, the API can return 202. The database write is still pending.', 'api'),
      step('consumer', 'Process the batch', 'Use a savepoint per record so one failure does not abort valid neighboring records.', 'broker'),
      step('database', 'Commit before advancing', 'Commit database changes before resolving offsets. Database failures leave the batch eligible for retry.', 'consumer'),
    ],
    reading: 'The browser demo models acceptance, retries, and queue processing. No broker or database runs in this page.',
  },
  cacr: {
    subject: 'Reuse an answer only while its evidence holds.',
    question: 'How do you know a cached RAG answer is still grounded after the knowledge base changes?',
    boundary: 'Evidence consistency · illustrative walkthrough',
    nodes: [
      node('snapshot', 'Pinned snapshot', 'Immutable knowledge base', 0, 0, 'Give generation a stable view of the knowledge base.', 'Query + snapshot → retrieval input', 'A stable generation snapshot does not by itself establish that an answer is current at admission time.'),
      node('retrieval', 'Retrieve evidence', 'BM25', 1, 0, 'Select ordered evidence from the current knowledge base.', 'Query + chunks → ranked evidence', 'Run retrieval again after updates; newly relevant chunks can matter even when old chunks are unchanged.'),
      node('signature', 'Compare signatures', 'Chunk IDs + digests', 2, 0, 'Compare the ordered evidence with the signature recorded for the cached answer.', 'Old + current evidence → reuse decision', 'Compare both identity and content in retrieval order.'),
      node('answer', 'Reuse or rebuild', 'Answer cache', 3, 0, 'Reuse matching answers or generate a replacement from the pinned evidence.', 'Evidence decision → candidate answer', 'Evidence consistency is distinct from factual answer accuracy.'),
      node('guard', 'Admission guard', 'Current-evidence check', 3, 1, 'Check the candidate against current evidence before admitting it to the cache.', 'Candidate + current evidence → admission decision', 'An update during generation can make the candidate stale before it is cached.'),
    ],
    edges: [['snapshot', 'retrieval'], ['retrieval', 'signature'], ['signature', 'answer'], ['answer', 'guard']],
    steps: [
      step('snapshot', 'Pin a stable view', 'Generation reads one immutable snapshot.'),
      step('retrieval', 'Retrieve again after an update', 'Changed text and newly relevant chunks can both change the ranked evidence.', 'snapshot'),
      step('signature', 'Compare the evidence', 'Check the ordered chunk IDs and content digests against the cached signature.', 'retrieval'),
      step('answer', 'Choose reuse or regeneration', 'A matching signature permits reuse. A mismatch requires rebuilding the answer.', 'signature'),
      step('guard', 'Check before admission', 'Revalidate against the current knowledge base so an update during generation is not overlooked.', 'answer'),
    ],
    reading: 'A deterministic evidence walkthrough, not a running RAG backend. The recorded experiments use BM25 and a mock generator.',
  },
  codegraph: {
    subject: 'Make the consequences of a change visible.',
    question: 'Which callers and tests might a changed function affect, and how certain is each dependency?',
    boundary: 'Static analysis · simplified architecture',
    nodes: [
      node('parse', 'Parse source', 'Tree-sitter', 0, 0, 'Parse repository files into syntax trees.', 'Source files → syntax trees', 'Static syntax gives structural evidence; dynamic dispatch remains a limitation.'),
      node('graph', 'Build the graph', 'Symbols + dependencies', 1, 0, 'Represent files and symbols as nodes with typed, confidence-labeled edges.', 'Syntax trees → dependency graph', 'Keep resolved, probable, and ambiguous dependencies distinguishable.'),
      node('traverse', 'Trace change impact', 'Reverse traversal', 2, 0, 'Walk incoming call and inheritance edges from changed symbols.', 'Changed symbols → potentially affected callers', 'Filter by confidence and preserve the weakest edge along a path.'),
      node('findings', 'Review the findings', 'CLI · Explorer · PR action', 3, 0, 'Present affected symbols, relevant tests, and structural findings.', 'Impact results → review evidence', 'Structural findings have limits; optional model explanations are separate from deterministic analysis.'),
    ],
    edges: [['parse', 'graph'], ['graph', 'traverse'], ['traverse', 'findings']],
    steps: [
      step('parse', 'Start with source', 'The full tool parses supported repository files. This portfolio demo starts with a prepared sample graph.'),
      step('graph', 'Record dependencies', 'Call and inheritance edges carry confidence labels.', 'parse'),
      step('traverse', 'Walk back to callers', 'Follow incoming dependencies, respecting the selected confidence threshold.', 'graph'),
      step('findings', 'Inspect possible consequences', 'Use affected symbols and suggested tests as evidence for review, with uncertainty visible.', 'traverse'),
    ],
    reading: 'The demo runs the actual vendored traversal engine on a hand-authored graph. It does not parse an uploaded repository.',
  },
  proof: {
    subject: 'Keep the writing loop close to the writer.',
    question: 'How can collaborative textbook editing stay responsive while supporting heavier publication builds?',
    boundary: 'Two rendering paths · simplified architecture',
    nodes: [
      node('editor', 'Author a textbook', 'React · Monaco', 0, 0, 'Edit PreTeXt source in a shared authoring environment.', 'Author edits → shared source + rendering input', 'Give writers a short feedback loop without requiring a full server build.'),
      node('browser', 'Browser transform', 'Python · Pyodide', 1, 0, 'Transform supported PreTeXt into HTML in the browser.', 'PreTeXt source → preview HTML', 'Use the immediate browser path for preview, with fuller builds remaining on the server.'),
      node('preview', 'Read the preview', 'HTML · KaTeX', 2, 0, 'Show rendered content and mathematics next to the editor.', 'HTML + math → visible preview', 'A preview covers a different output path from a full publication build.'),
      node('collaboration', 'Shared authoring', 'Y.js', 0, 1, 'Synchronize collaborative document edits.', 'Document edits ↔ collaborative state', 'Maintain shared source while rendering and building remain separate concerns.'),
      node('queue', 'Queue a full build', 'Server build queue', 1, 1, 'Schedule heavier document builds outside the immediate preview loop.', 'Build request → queued job', 'Longer builds should not block interactive authoring.'),
      node('pdf', 'Build publication', 'Docker · PDF toolchain', 2, 1, 'Run the fuller server toolchain for publication outputs.', 'Queued source → compiled output', 'Keep heavy build dependencies on the server rather than in the browser preview.'),
    ],
    edges: [['editor', 'browser'], ['browser', 'preview'], ['editor', 'collaboration'], ['editor', 'queue'], ['queue', 'pdf']],
    steps: [
      step('editor', 'Edit the source', 'Write PreTeXt in the collaborative editor.'),
      step('collaboration', 'Share document edits', 'Y.js supports shared authoring independently of either rendering path.', 'editor'),
      step('browser', 'Take the immediate path', 'Run the Python transform through Pyodide for browser HTML previews.', 'editor'),
      step('preview', 'Inspect the result', 'Read the generated content and math beside the source.', 'browser'),
      step('queue', 'Request a full build separately', 'A publication build enters the server queue instead of the immediate preview path.', 'editor'),
      step('pdf', 'Run the full toolchain', 'The server build handles heavier outputs such as PDF.', 'queue'),
    ],
    reading: 'The portfolio demo supports a small XML subset. The deployed app provides collaborative authoring and fuller build workflows.',
  },
};

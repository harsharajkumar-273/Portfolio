import{d as e,f as t,n,o as r,s as i,t as a,u as o}from"./index-HwBELT3R.js";var s=t(e(),1),c=[{slug:`discord-message-storage`,html:`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="A look at Discord’s hot partitions, request coalescing, ScyllaDB migration, and read-after-write consistency.">
  <title>Why Discord Coalesced Reads Before Moving to ScyllaDB | Harsha Raj Kumar</title>
  <link rel="icon" type="image/svg+xml" href="../../favicon.svg">
  <style>
    body{margin:0;background:#fafbf8;color:#192e27;font:17px/1.7 system-ui,sans-serif}
    main{max-width:690px;margin:auto;padding:36px 22px 60px}
    h1,h2,h3{line-height:1.18;letter-spacing:-.035em}
    h1{font-size:clamp(34px,6vw,55px);margin:.35em 0 .5em}
    h2{font-size:25px;margin-top:1.65em}
    h3{font-size:19px;margin:1.35em 0 .35em}
    h3+p{margin-top:0}
    a{color:#245b45;text-underline-offset:3px}
    .category{color:#245b45;font-weight:650;font-size:14px;margin:34px 0 0}
    .byline{color:#56665e;font-size:15px;margin-bottom:24px}
    pre{overflow:auto;padding:15px 17px;background:#edf1e7;border:1px solid #dce3db;border-radius:6px;font-size:14px;line-height:1.6}
    table{width:100%;border-collapse:collapse}
    th,td{text-align:left;vertical-align:top;padding:9px;border-bottom:1px solid #dce3db}
    .packet-diagram{margin:22px 0 30px}
    .packet-diagram pre{margin-bottom:8px}
    .packet-diagram figcaption{font-size:14px;color:#56665e}
    :focus-visible{outline:3px solid #b66e2d;outline-offset:4px}
  </style>
  <link rel="stylesheet" href="../notebook.css">
  <link rel="stylesheet" href="../../profile-rail.css">
  <script src="../../profile-search.js" defer><\/script>
</head>
<body>
<nav class="profile-rail" aria-label="Quick links"><a href="../../?search" data-portfolio-search aria-label="Search portfolio"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/></svg><span>Search</span></a><a href="https://github.com/harsharajkumar-273" target="_blank" rel="noreferrer"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg><span>GitHub</span></a><a href="https://www.linkedin.com/in/harsharajkumar273/" target="_blank" rel="noreferrer"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/></svg><span>LinkedIn</span></a><a href="https://medium.com/@simplyharsha" target="_blank" rel="noreferrer"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="currentColor"><path d="M13.54 12a6.8 6.8 0 0 1-6.77 6.82A6.8 6.8 0 0 1 0 12a6.8 6.8 0 0 1 6.77-6.82A6.8 6.8 0 0 1 13.54 12zM20.96 12c0 3.54-1.51 6.42-3.38 6.42-1.87 0-3.39-2.88-3.39-6.42s1.52-6.42 3.39-6.42 3.38 2.88 3.38 6.42M24 12c0 3.17-.53 5.75-1.19 5.75-.66 0-1.19-2.58-1.19-5.75s.53-5.75 1.19-5.75C23.47 6.25 24 8.83 24 12z"/></svg><span>Medium</span></a><a href="../../Harsha-Raj-Kumar-Resume.pdf" target="_blank" rel="noreferrer"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8M8 17h6"/></svg><span>Résumé</span></a></nav>
<main>
  <a href="../../#writing">← Back to Writing</a>
  <article>
    <p class="category">Industry-Grade Systems · Discord Engineering</p>
    <h1>Why Discord Coalesced Reads Before Moving to ScyllaDB</h1>
    <p><em>What happens if I reload after sending a message and join a read that started before my write?</em></p>
    <p class="byline">Written by Harsha Raj Kumar</p>
    <p>A big Discord server sends an <code>@everyone</code> announcement. Thousands of people open the channel. Many are asking for the same message, and without something to combine those requests, the database has to answer them separately.</p>
    <p>I expected Discord’s story to be mainly about Cassandra’s disk reads and garbage collection. Both showed up in the engineering post. I was more interested in how Discord reduced the work reaching the database, and what sharing a read might mean for someone who just sent a message. <a href="https://discord.com/blog/how-discord-stores-trillions-of-messages">Discord Engineering’s original write-up</a></p>

    <h2>What my first model missed about hot partitions</h2>
    <p>Discord moved from MongoDB to Cassandra in its earlier messaging architecture. Its Cassandra message cluster grew from 12 nodes in 2017 to 177 by early 2022. Messages were partitioned by <code>(channel_id, bucket)</code>, where a bucket was a fixed time window. Within a partition, the Snowflake message ID provided a sortable key. I first imagined splitting a channel after a fixed number of messages. A time window gives the application a predictable way to locate a partition, though a busy channel can still produce a large bucket.</p>
    <p>Partition size and partition heat are two different problems. Even a small current bucket can be hot when everyone wants its latest messages. Adding nodes can spread different partitions across the cluster. Reads for one partition still land on the replicas holding it. Those replicas also serve other partitions, so one channel can slow down unrelated queries. <a href="https://discord.com/blog/how-discord-stores-trillions-of-messages">Discord’s schema and Cassandra bottlenecks</a></p>

    <h2>Why the same read became expensive under load</h2>
    <pre><code>Write: mutation → commit log and memtable → eventual SSTable flush
Read:  lookup   → memtable and relevant SSTables → reconcile results</code></pre>
    <p>On the write path, Cassandra records the mutation in a commit log and updates a memtable. Reads may have to look in memory and across several SSTables on disk. When compaction falls behind, more files may need to be considered. Compaction itself also consumes resources that foreground queries need.</p>
    <p>Discord described taking nodes out of rotation to let them compact, then bringing them back to catch up through hinted handoff. JVM pauses added another source of tail latency. My initial storage-engine explanation covered individual read cost. It missed how more concurrent requests could amplify that cost on the same replica nodes. <a href="https://discord.com/blog/how-discord-stores-trillions-of-messages">Discord’s account of compaction and JVM pauses</a></p>

    <h3>How the slowdown spread</h3>
    <p>With three replicas and quorum reads, the coordinator needs two responses. A single slow replica needn’t hold up every read if the other two answer quickly. Trouble spreads when enough replicas are busy for a read to wait, and when those same machines serve unrelated partitions. More outstanding work builds up while the slow requests are still running. Compaction then has to compete with that foreground work, even though falling behind on compaction can make later reads more expensive. This feedback loop explains why a hot channel could become an on-call problem for much more than that channel.</p>

    <h2>Why consistent hashing mattered for coalescing</h2>
    <p>Discord introduced a Rust data service between its API and database. The first request for a row starts a database query. While it’s in flight, other callers asking for the same row can subscribe to the result.</p>
    <pre><code>Same channel → same data-service instance
                           │
             Same row, overlapping reads
                           │
                  One database query
                           │
                  Result to all callers</code></pre>
    <p>There’s a reason to route by channel ID first. If identical reads land on separate service instances, each instance can start its own query. Consistent hashing makes it more likely that requests for the same row meet in one place. The channel is the routing key. The particular row being fetched is what makes two requests eligible to share a query. Reads for different rows still require work.</p>
    <p>That’s the difference I noticed compared with <a href="../twitter-snowflake/index.html">Snowflake IDs</a>. Any healthy Snowflake worker with a distinct identity can issue the next ID. Here, there’s a reason to give requests affinity to an instance: overlapping callers can share work. Discord reported that hot partitions still occurred after adding this layer, though less frequently. <a href="https://discord.com/blog/how-discord-stores-trillions-of-messages">Discord’s Rust data service and routing design</a></p>

    <h3>What coalescing leaves exposed</h3>
    <p>Imagine a burst of 1,000 reads. If they all ask for the same row while one query is in flight on the same instance, they can share it. If they ask for 1,000 different rows, they can still create 1,000 queries against the same hot partition. Routing by channel can also concentrate work on one service instance. If I were evaluating this design, I’d measure coalescing hit rate, distinct reads in flight per channel, and p99 at both the service and the database. Those measurements would tell me whether I also need a concurrency limit for distinct reads.</p>

    <h2>The question I wish Discord had answered</h2>
    <p><strong>How did Discord ensure read-after-write consistency through the data service?</strong> If my send succeeds and I reload immediately, what ensures the reload includes my message?</p>
    <p>The post says Discord used quorum reads and writes. With three replicas and a quorum of two, a successful write’s acknowledgment set and a subsequent read’s response set must intersect if they use the same replica set. For a completed write followed by a fresh read of the same data, that overlap gives the database a replica that received the write. The blog doesn’t spell out how the application handles a reload that joins an earlier query. <a href="https://discord.com/blog/how-discord-stores-trillions-of-messages">Discord’s discussion of quorum</a> · <a href="https://cassandra.apache.org/doc/stable/cassandra/managing/operating/read_repair.html">Cassandra’s read-repair documentation</a></p>
    <p>Here’s the race I’d test. Assume the requested page should include the new message and that both reads are eligible to share work.</p>
    <pre><code>t1  Reader A starts fetching the page.
t2  The database read observes the page before the new message.
t3  The new message is written and acknowledged.
t4  Reader B reloads and joins A’s still-pending read.
t5  Both readers receive the earlier result.</code></pre>
    <p>This is a hypothetical timeline. Discord didn’t give enough implementation detail to tell whether it can occur there. The important bit is that B arrived after the write, while the database read it joined observed data before the write. The fact that the query is still in flight tells me very little about the freshness of its result.</p>
    <p>If I were building this, I’d first turn the timeline into a test with a controlled pause between the database response and its delivery to subscribers. If the product requires an immediate reload to see the acknowledged write, one option is to bypass reads that began before that acknowledgment on the writer’s next request. I would have liked to see how Discord handled that boundary for sends and edits.</p>

    <h2>What ScyllaDB changed</h2>
    <p>Coalescing reduced duplicate work. Discord still needed to improve how the storage tier handled the requests that reached it. Discord cited ScyllaDB’s shard-per-core design, faster repairs, and avoiding the JVM garbage collection issues it had seen. Reverse scans were initially a blocker. Discord needed efficient scans opposite the table’s normal order, and the ScyllaDB team improved that path before the move. <a href="https://discord.com/blog/how-discord-stores-trillions-of-messages">Discord’s database evaluation</a></p>

    <p>Shard-per-core changes how work is isolated within a database node. Time buckets still decide which data belongs together, and channel-based routing still decides where requests can share work. Even after changing engines, a high-volume channel can make one partition hot. I’d evaluate the new engine with the actual access patterns, including scans in both directions and foreground reads while compaction is running.</p>

    <h2>Why the migration stalled at the end</h2>
    <p>The constraint was to copy trillions of messages while keeping the service online. Discord began dual-writing new data to Cassandra and ScyllaDB. Its initial plan would have routed newer messages to ScyllaDB after a cutoff and migrated older history behind it. That would make reads depend on a time boundary during the transition. The shorter copy estimate made a single cutover practical instead.</p>
    <p>The storage setup changed too. Discord used local SSDs for speed and mirrored them to persistent disks with RAID. That matters when interpreting the before-and-after latency numbers, since the database runtime, disk setup, and traffic reaching storage all changed. <a href="https://discord.com/blog/how-discord-stores-trillions-of-messages">Discord’s migration plan and storage setup</a></p>

    <p>The initial Spark migration estimate was three months. Discord extended its Rust database library to read token ranges, save progress locally in SQLite, and stream records into ScyllaDB. The new estimate was nine days, and Discord reported a peak of up to 3.2 million messages per second.</p>
    <p>At 99.9999% completion, the remaining Cassandra reads timed out on ranges full of tombstones, which are markers for deleted data. Compacting the affected range let the migration finish. Discord sampled reads against both databases and compared results before switching primary traffic in May 2022. I liked this detail because it shows how the source data can bottleneck even a much faster copy pipeline. I’d watch timeouts and progress by token range as well as overall throughput. A nearly complete backfill can still be waiting on its most expensive ranges. Sampled comparisons help detect mismatches before cutover, while edits and deletes during dual writes are cases I’d want to exercise explicitly. <a href="https://discord.com/blog/how-discord-stores-trillions-of-messages">Discord’s migration account</a></p>

    <h2>What Discord measured afterward</h2>
    <p>Discord reported going from 177 Cassandra nodes averaging 4 TB of disk each to 72 ScyllaDB nodes with 9 TB each. It also reported less operational firefighting after cutover. Historical-message read p99 went from 40–125 ms to about 15 ms, and insert p99 went from 5–70 ms to about 5 ms. Discord also showed traffic during the 2022 World Cup final as a real example of bursty load. That graph tracks message sends, so I’d use it to illustrate the workload and look for separate latency and error metrics to assess how well the system handled it. I’d read these as production observations after the combined changes. The write-up gives no controlled comparison that isolates how much of the improvement came from coalescing, ScyllaDB, or the storage configuration. <a href="https://discord.com/blog/how-discord-stores-trillions-of-messages">Discord’s production results</a></p>

    <h2>My takeaway</h2>
    <p>I started with a broad question about why Cassandra was slow. I came away asking where requests concentrate, how many are doing the same work, and which results can safely be shared. Time buckets organize history. Channel-based routing puts related requests together. Coalescing lets matching reads share a query. ScyllaDB changes the cost of the work that remains. The question I’d bring into a design review is whether the read a caller joins is fresh enough for what the caller was promised.</p>
  </article>
</main>
</body>
</html>
`},{slug:`facebook-memcache`,html:`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="How Facebook scaled Memcache, and what its leases, invalidation pipeline, and regional replicas mean for a user reading after a write.">
  <title>How Facebook Scaled Memcache | Harsha Raj Kumar</title>
  <link rel="icon" type="image/svg+xml" href="../../favicon.svg">
  <style>
    body{margin:0;background:#fafbf8;color:#192e27;font:17px/1.7 system-ui,sans-serif}
    main{max-width:690px;margin:auto;padding:36px 22px 60px}
    h1,h2,h3{line-height:1.18;letter-spacing:-.035em}
    h1{font-size:clamp(34px,6vw,55px);margin:.35em 0 .5em}
    h2{font-size:25px;margin-top:1.65em}
    h3{font-size:19px;margin:1.35em 0 .35em}
    h3+p{margin-top:0}
    a{color:#245b45;text-underline-offset:3px}
    .category{color:#245b45;font-weight:650;font-size:14px;margin:34px 0 0}
    .byline{color:#56665e;font-size:15px;margin-bottom:24px}
    pre{overflow:auto;padding:15px 17px;background:#edf1e7;border:1px solid #dce3db;border-radius:6px;font-size:14px;line-height:1.6}
    table{width:100%;border-collapse:collapse}
    th,td{text-align:left;vertical-align:top;padding:9px;border-bottom:1px solid #dce3db}
    .packet-diagram{margin:22px 0 30px}
    .packet-diagram pre{margin-bottom:8px}
    .packet-diagram figcaption{font-size:14px;color:#56665e}
    :focus-visible{outline:3px solid #b66e2d;outline-offset:4px}
  </style>
  <link rel="stylesheet" href="../notebook.css">
  <link rel="stylesheet" href="../../profile-rail.css">
  <script src="../../profile-search.js" defer><\/script>
</head>
<body>
<nav class="profile-rail" aria-label="Quick links"><a href="../../?search" data-portfolio-search aria-label="Search portfolio"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/></svg><span>Search</span></a><a href="https://github.com/harsharajkumar-273" target="_blank" rel="noreferrer"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg><span>GitHub</span></a><a href="https://www.linkedin.com/in/harsharajkumar273/" target="_blank" rel="noreferrer"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/></svg><span>LinkedIn</span></a><a href="https://medium.com/@simplyharsha" target="_blank" rel="noreferrer"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="currentColor"><path d="M13.54 12a6.8 6.8 0 0 1-6.77 6.82A6.8 6.8 0 0 1 0 12a6.8 6.8 0 0 1 6.77-6.82A6.8 6.8 0 0 1 13.54 12zM20.96 12c0 3.54-1.51 6.42-3.38 6.42-1.87 0-3.39-2.88-3.39-6.42s1.52-6.42 3.39-6.42 3.38 2.88 3.38 6.42M24 12c0 3.17-.53 5.75-1.19 5.75-.66 0-1.19-2.58-1.19-5.75s.53-5.75 1.19-5.75C23.47 6.25 24 8.83 24 12z"/></svg><span>Medium</span></a><a href="../../Harsha-Raj-Kumar-Resume.pdf" target="_blank" rel="noreferrer"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8M8 17h6"/></svg><span>Résumé</span></a></nav>
<main>
  <a href="../../#writing">← Back to Writing</a>
  <article>
    <p class="category">Facebook Engineering · My explanation</p>
    <h1>How Facebook Scaled Memcache</h1>
    <p><em>Getting many pieces of a page quickly, and keeping the database from taking every read</em></p>
    <p class="byline">Written by Harsha Raj Kumar</p>

    <p>Opening a social media page looks like one action. Behind it, the application may need a profile, posts, comments, and information about who liked them. Those pieces are connected, and fetching them one after another can make a page slow.</p>
    <p>This article follows the architecture described in Facebook’s NSDI 2013 paper. It is a historical design, and the later COVID discussion uses a separate 2020 source.</p>
    <p>That’s the problem I wanted to explore in Facebook’s Memcache paper. Once a page needs many keys, adding a cache brings its own questions. How do clients fetch those keys efficiently? What happens when lots of requests miss together? And how does the cache catch up when the database changes?</p>

    <h2>What Memcache does in this design</h2>
    <p>Memcached stores key-value entries in memory so applications can avoid repeatedly fetching or computing the same data. Facebook built a distributed cache infrastructure around it, with MySQL holding authoritative data. A cache miss sends the application down the more expensive path to retrieve the value.</p>
    <pre><code>Read → cache lookup
         ├─ hit  → use the cached value
         └─ miss → read the database → fill the cache → return</code></pre>
    <p>The paper describes a common cache interface used by many application teams. That makes it useful beyond one feature, while the deployment can still use separate pools and replication choices for different workloads.</p>

    <p><a href="https://www.usenix.org/system/files/conference/nsdi13/nsdi13-final170.pdf">Request batching, transport, and leases — original paper, section 3</a></p>

    <h2>One page can need many keys</h2>
    <p>The client groups independent lookups into batches and fetches them in parallel. Some lookups depend on earlier results, so the client can only batch the work that is ready. This reduces serial round trips even when the keys live on different cache servers.</p>
    <p>Fetching in parallel also creates a network problem. Many servers can send responses toward one client at the same time. Facebook used a client sliding window to limit outstanding requests and control that incast traffic. This window regulates requests in flight. Eviction decides which cached entries leave memory.</p>

    <h2>Why cache reads used UDP</h2>
    <p>In this architecture, get requests used UDP to reduce connection overhead and latency. Clients treated missing or out-of-order responses as cache misses. The described UDP implementation had no recovery mechanism for those responses, and clients skipped the cache fill after that fallback to avoid adding load. Sets and deletes used TCP through mcrouter, which shared connections.</p>

    <h2>When a miss races with an update</h2>
    <p>A cache can refill with old data even after an update invalidates the previous entry.</p>
    <pre><code>Reader A misses and fetches the old database value.
Writer B commits a change and invalidates the cache key.
Reader A tries to put its old value into the cache.</code></pre>
    <p>Facebook introduced leases for refills. A miss can give a client a token that it presents when setting the value. Invalidation can revoke that token, allowing the cache to reject an older refill. Limiting lease issuance also reduces how many clients simultaneously fetch a missing key from the database.</p>

    <h2>What happens when a cache server fails?</h2>
    <p>Its requests can suddenly become database reads. Facebook used a small fallback pool called Gutter to absorb some of this traffic. A value fetched through that path can temporarily serve subsequent requests for the failed server’s keys, reducing pressure on the database while the failure is handled.</p>

    <p><a href="https://www.usenix.org/system/files/conference/nsdi13/nsdi13-final170.pdf">Gutter and failure handling — original paper, section 3</a></p>

    <h2>Sharding and replication address different pressures</h2>
    <p>Sharding distributes keys across cache servers. Replication can spread read demand across copies. Facebook also divided frontend capacity into clusters and used regional pools for selected data. Keeping copies near each cluster trades memory for lower network cost and latency. Sharing a regional pool can save memory at the cost of crossing cluster boundaries.</p>
    <p>This means related page data can still come from multiple machines. Batching, placement, and replication work together to make those fetches practical.</p>

    <p><a href="https://www.usenix.org/system/files/conference/nsdi13/nsdi13-final170.pdf">Clusters and regional pools — original paper, section 4</a></p>

    <h2>How invalidations follow database writes</h2>
    <p>After an authoritative update commits, the affected cached values need to be invalidated. Facebook’s mcsqueal daemons inspected committed database statements carrying invalidation information and propagated cache deletes to frontend clusters. Batching reduced packet overhead, and the committed logs allowed invalidations to be replayed.</p>
    <p>The application also sent invalidations to its local cluster to reduce the time stale data remained there. Across regions, database replication lag creates another freshness problem. That part needs to be considered alongside local invalidation when evaluating what a user sees after an update.</p>

    <p><a href="https://www.usenix.org/system/files/conference/nsdi13/nsdi13-final170.pdf">Commit-driven invalidations — original paper, section 4</a></p>

    <h2>Why deleting a cached value can be safer than updating it</h2>
    <p>Consider two writers. A commits value 1, then B commits value 2. If their cache updates arrive in reverse order, the cache can end up holding value 1. Invalidating the key makes both writers ask the cache to discard its copy. A later reader fetches the authoritative value. The stale-refill race described earlier still needs protection, which is why leases matter alongside invalidation.</p>
    <p>These mechanisms protect different boundaries. Database commit establishes authoritative state. Invalidation discards a cached copy. A lease lets the cache decide whether a particular refill is still eligible. Treating those as separate steps makes it easier to identify what happens when one is delayed.</p>

    <h2>Why replication lag complicates invalidation</h2>
    <p>The paper describes a primary database region and regions with read-only database replicas. Local invalidation cannot make an asynchronous replica catch up. Sections 4 and 5 describe how the invalidation stream follows committed database work, and how remote markers help direct reads during replication lag.</p>
    <pre><code>Primary database: value 2 committed
Replica database: still has value 1

If the replica cache is invalidated too early:
  cache miss → read local replica → refill with value 1</code></pre>
    <p>The problem is the order in which a region sees the write and the invalidation. If the invalidation is processed before the database change is available locally, the cache can refill with the older value. A fresh cache miss tells us the cache has no answer. It says little about whether the selected database replica has the latest answer.</p>

    <h3>What a remote marker means</h3>
    <p>For a write originating in a replica region, Facebook described setting a local remote marker, writing at the primary, and deleting the local cached value. On a later miss, that marker directs the reader to the primary. When the write reaches the local database replica, its invalidation stream removes the cached key and the marker. The paper explicitly describes limitations under concurrent updates and marker eviction. This is a mechanism for reducing stale reads within a system offering best-effort eventual consistency.</p>
    <p>This creates another failure case to examine. A marker is a piece of coordination state. If it disappears early, a reader may select a replica that is still behind. I’d want the consistency discussion to cover the marker’s lifecycle along with the cached value’s lifecycle.</p>

    <p><a href="https://www.usenix.org/system/files/conference/nsdi13/nsdi13-final170.pdf">Regional replication and remote markers — original paper, section 5</a></p>

    <h2>A cold cache is another database-load event</h2>
    <p>Section 4.3 describes warming a cold cluster from an existing warm cluster, with a short hold-off on adds after invalidation to reduce stale refills. The paper acknowledges that unusually delayed invalidations can still create inconsistencies.</p>
    <p>Imagine moving traffic to an empty cache. Requests that previously hit memory now go to the backend, so a deployment or recovery can create the same database pressure as a cache failure. Copying from a warm cache reduces that load, but also introduces another possible source of old values.</p>
    <pre><code>Cold cluster receives an update and invalidates key k.
Warm cluster still holds the older value for k.
A cold-cluster miss fetches that older value from the warm cluster.</code></pre>
    <p>A hold-off period helps if the invalidation delay is shorter than that period. It is a timing assumption that should be visible in the design. When the attempted add is rejected during the hold-off, the client fetches from the database. The remaining question is how often invalidations exceed the expected delay.</p>

    <p><a href="https://www.usenix.org/system/files/conference/nsdi13/nsdi13-final170.pdf">Cold-cluster warmup — original paper, section 4</a></p>

    <h2>Eviction, request windows, and spare capacity</h2>
    <p>These solve different resource problems. The request window limits simultaneous network work. Eviction frees cache memory. Gutter supplies a temporary fallback during failures. Adding capacity in one place doesn’t necessarily relieve pressure in another.</p>
    <p>The paper’s memory discussion includes LRU eviction within slab classes and an adaptive slab allocator. A memory pool can have room allocated to one object size while another size class experiences eviction pressure. That is a reason to inspect allocation as well as total memory usage.</p>

    <p><a href="https://www.usenix.org/system/files/conference/nsdi13/nsdi13-final170.pdf">Memory allocation and eviction — original paper, section 6</a></p>

    <h2>Questions to carry into an implementation review</h2>
    <ul>
      <li><strong>Freshness.</strong> After an acknowledged write, which source will the writer’s next read use? What prevents an earlier refill from restoring old data?</li>
      <li><strong>Concurrency.</strong> When many clients miss on the same key, who is allowed to refill? What do the other callers do while they wait?</li>
      <li><strong>Failure.</strong> How much fallback capacity is available, and what happens when it fills? Does retrying increase pressure on the same failing component?</li>
      <li><strong>Recovery.</strong> Can invalidations be replayed, and how much backend capacity is needed to warm a replacement cluster?</li>
    </ul>
    <p>Useful measurements would include page-level fetch latency, backend reads caused by misses, lease contention, fallback hit rate, and invalidation delay. A high aggregate cache hit rate can hide a small family of expensive misses or a hot key that dominates user-visible latency.</p>

    <h2>My understanding and tradeoffs</h2>
    <p>While learning system design, I spent a lot of time thinking about scaling databases. This paper made me ask what happens when the cache itself gets large. A page can avoid expensive database work and still be slow because it needs too many network round trips, its cache servers are overloaded, or its refills race with updates.</p>
    <h3>The question that took me back to COVID</h3>
    <p>During COVID, I sometimes spent close to half a day on social media. I remember how quickly things loaded and started wondering how that worked for millions of people doing the same thing. How much of the experience depended on caching? How did the system decide what to keep and when to discard it?</p>
    <p>The paper answers part of that question. It describes invalidation after database commits and least-recently-used (LRU) eviction within slab classes. Invalidation handles a cached value that may be outdated. Eviction makes room in memory. They can both cause a later miss, but they happen for different reasons.</p>
    <p>The 2013 design can’t explain the exact cache policies used during the pandemic. Facebook’s March 2020 update says its teams were monitoring demand, improving efficiency, and adding capacity. That gives me a better answer than assuming the existing system handled the surge without intervention. <a href="https://about.fb.com/news/2020/03/keeping-our-apps-stable-during-covid-19/">Facebook’s COVID-19 reliability update</a></p>
    <h3>Was all of it stored on my phone?</h3>
    <p>I also wondered why the experience could be fast without the app taking up an enormous amount of phone storage. A phone can retain a limited set of recent responses and media while fetching more as I scroll. Server-side caches and media delivery caches can help those fetches. Looking at the storage on my phone alone doesn’t tell me how much caching happened elsewhere, or establish the particular policy Instagram used.</p>
    <h3>What happens when I travel to another region?</h3>
    <p>If I update a profile, fly somewhere else, and open the app, I’d expect to see my update. A long flight usually gives replication time to catch up. A sharper test is an immediate region switch after the write is acknowledged. What ensures the next read includes that write if the local database replica is still behind? The remote-marker mechanism shows one way the paper reduces stale reads by directing some misses to the primary region. That can add network latency. Eventual consistency leaves me with a practical question about how long I might wait and what the interface shows during that wait.</p>
    <p>The paper describes regional replication and routing mechanisms. It doesn’t establish where my particular phone request would be served after a flight. That’s a question I’d carry into a discussion of the full request-routing architecture.</p>
    <h3>What I learned about UDP—and what I still can’t infer</h3>
    <p>I thought about being on a hill with a weak connection and watching Instagram photos appear in a different order. Independent image requests can finish at different times because of size, scheduling, or connection conditions. That visible order alone doesn’t reveal whether the app used TCP or a protocol built over UDP.</p>
    <p>The UDP choice in this paper concerns communication between web servers and Memcache inside Facebook’s infrastructure. It helped me understand why connection overhead matters, but it doesn’t explain the transport used to deliver photos to my phone. To answer that, I’d need evidence about the media delivery path.</p>

    <p>The mechanisms and historical behavior described here refer to the NSDI 2013 paper. The review questions and illustrative failure timelines are explanations built from that design. The original paper also covers single-server optimizations and workload measurements in more detail.</p>
    <p><a href="https://www.usenix.org/system/files/conference/nsdi13/nsdi13-final170.pdf">Scaling Memcache at Facebook — original NSDI 2013 paper</a></p>
    <p><a href="https://engineering.fb.com/2013/04/15/core-infra/scaling-memcache-at-facebook/">Facebook Engineering’s introduction</a></p>
  </article>
</main>
</body>
</html>
`},{slug:`https-with-curl`,html:`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="Follow a real curl trace from name resolution through TCP, TLS, and an HTTP response.">
  <title>What happens when curl connects to an HTTPS server? | Harsha Raj Kumar</title>
  <link rel="icon" type="image/svg+xml" href="../../favicon.svg">
  <style>
    body{margin:0;background:#fafbf8;color:#192e27;font:17px/1.7 system-ui,sans-serif}
    main{max-width:690px;margin:auto;padding:36px 22px 60px}
    h1,h2,h3{line-height:1.18;letter-spacing:-.035em}
    h1{font-size:clamp(34px,6vw,55px);margin:.35em 0 .5em}
    h2{font-size:25px;margin-top:1.65em}
    h3{font-size:19px;margin:1.35em 0 .35em}
    h3+p{margin-top:0}
    a{color:#245b45;text-underline-offset:3px}
    .category{color:#245b45;font-weight:650;font-size:14px;margin:34px 0 0}
    .byline{color:#56665e;font-size:15px;margin-bottom:24px}
    pre{overflow:auto;padding:15px 17px;background:#edf1e7;border:1px solid #dce3db;border-radius:6px;font-size:14px;line-height:1.6}
    table{width:100%;border-collapse:collapse}
    th,td{text-align:left;vertical-align:top;padding:9px;border-bottom:1px solid #dce3db}
    .packet-diagram{margin:22px 0 30px}
    .packet-diagram pre{margin-bottom:8px}
    .packet-diagram figcaption{font-size:14px;color:#56665e}
    :focus-visible{outline:3px solid #b66e2d;outline-offset:4px}
  </style>
  <link rel="stylesheet" href="../notebook.css">
  <link rel="stylesheet" href="../../profile-rail.css">
  <script src="../../profile-search.js" defer><\/script>
</head>
<body>
<nav class="profile-rail" aria-label="Quick links"><a href="../../?search" data-portfolio-search aria-label="Search portfolio"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/></svg><span>Search</span></a><a href="https://github.com/harsharajkumar-273" target="_blank" rel="noreferrer"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg><span>GitHub</span></a><a href="https://www.linkedin.com/in/harsharajkumar273/" target="_blank" rel="noreferrer"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/></svg><span>LinkedIn</span></a><a href="https://medium.com/@simplyharsha" target="_blank" rel="noreferrer"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="currentColor"><path d="M13.54 12a6.8 6.8 0 0 1-6.77 6.82A6.8 6.8 0 0 1 0 12a6.8 6.8 0 0 1 6.77-6.82A6.8 6.8 0 0 1 13.54 12zM20.96 12c0 3.54-1.51 6.42-3.38 6.42-1.87 0-3.39-2.88-3.39-6.42s1.52-6.42 3.39-6.42 3.38 2.88 3.38 6.42M24 12c0 3.17-.53 5.75-1.19 5.75-.66 0-1.19-2.58-1.19-5.75s.53-5.75 1.19-5.75C23.47 6.25 24 8.83 24 12z"/></svg><span>Medium</span></a><a href="../../Harsha-Raj-Kumar-Resume.pdf" target="_blank" rel="noreferrer"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8M8 17h6"/></svg><span>Résumé</span></a></nav>
<main>
  <a href="../../#writing">← Back to Writing</a>
  <article>
    <p class="category">Essentials of System Design</p>
    <h1>What happens when <code>curl</code> connects to an HTTPS server?</h1>
    <p class="byline">Written by Harsha Raj Kumar</p>
    <p>If <code>curl</code> says it connected to port 443, has the server seen your HTTP request yet? The easiest way to see the gap is to watch a single request in verbose mode.</p>

    <h2>Run one request</h2>
    <pre><code>curl -v --http1.1 https://example.com/ -o /dev/null</code></pre>
    <p><code>-v</code> shows connection details. <code>--http1.1</code> gives us a repeatable example over TCP, and <code>-o /dev/null</code> keeps the response body out of the terminal. The excerpts below come from one run. Your resolved addresses and TLS details may differ.</p>

    <h2>1. Resolve the name and connect</h2>
    <pre><code>* Host example.com:443 was resolved.
*   Trying [2606:4700:10::6814:179a]:443...
* Connected to example.com (2606:4700:10::6814:179a) port 443</code></pre>
    <p>The name resolved to several addresses, and this run connected over IPv6. The <code>Connected</code> line tells us the TCP connection opened. To see the actual SYN, SYN-ACK, and ACK packets, you’d use a packet capture. TCP gives the application a reliable, ordered stream of bytes. <a href="https://www.rfc-editor.org/rfc/rfc9293">TCP specification</a></p>

    <h2>2. Negotiate TLS</h2>
    <pre><code>* ALPN: curl offers http/1.1
* (304) (OUT), TLS handshake, Client hello (1):
* (304) (IN), TLS handshake, Server hello (2):
* ALPN: server accepted http/1.1
* SSL certificate verify ok.</code></pre>
    <p>The trace reported TLS 1.3. During the handshake, the client and server establish encryption keys. Curl checks that the server certificate is trusted and valid for <code>example.com</code>. ALPN is how they agree to speak HTTP/1.1 over this connection. At this point, we still haven’t reached the <code>GET</code>.</p>

    <h2>3. Send the request and read the response</h2>
    <pre><code>&gt; GET / HTTP/1.1
&gt; Host: example.com
&lt; HTTP/1.1 200 OK</code></pre>
    <p><code>&gt;</code> marks what curl sent and <code>&lt;</code> marks what it received. Curl displays those lines in readable form because it sits at the client endpoint. On the wire, TLS encrypts the HTTP message.</p>

    <h2>The seven OSI layers, from the request to the wire</h2>
    <p>The OSI model describes networking as seven layers. Each layer answers a different question, from what the message means to how a signal moves across a link. The curl trace gives us clues about several of those layers. For the rest, we can follow what happens to the bytes after curl hands them to the operating system. <a href="https://www.itu.int/rec/T-REC-X.200-199407-I/en">OSI Basic Reference Model</a></p>

    <h3>7. Application — What does the message mean?</h3>
    <p>HTTP defines what <code>GET /</code> asks for and what <code>200 OK</code> means. Curl is the program using the protocol. Name resolution happens earlier in the example. DNS is also an application-layer protocol when a DNS lookup is needed, although this trace doesn’t show whether the resolver sent a query or used a cached answer.</p>

    <h3>6. Presentation — How is the data represented?</h3>
    <p>The receiver needs to know how to interpret the bytes. An HTTP response might declare <code>Content-Type: text/html; charset=utf-8</code>, which tells the client the document format and character encoding. Compression is another example of a transformation that endpoints need to agree on. The OSI model gives data representation its own layer. In Internet software, HTTP metadata and application libraries often handle that work directly.</p>

    <h3>5. Session — How is an ongoing exchange coordinated?</h3>
    <p>The OSI session layer describes managing a dialogue between endpoints, including whose turn it is to send and where an interrupted exchange can resume if the protocol supports checkpoints. A web application may instead maintain continuity across many HTTP requests with a session cookie. That is a familiar example of session state, implemented at the application level. This curl request has no separate OSI session protocol to point to.</p>

    <h3>4. Transport — Which connection gets these bytes?</h3>
    <p>TCP connects a local port to port 443 at the remote address. It numbers bytes so the receiver can put them in order and uses acknowledgments and retransmissions to recover from loss. Flow control keeps the sender from overrunning the receiver. The <code>Connected</code> line marks the point where curl has a transport connection it can use for TLS.</p>

    <h3>3. Network — Where is the destination?</h3>
    <p>IP supplies source and destination addresses. The operating system uses its routing table to select an outgoing interface and next hop. Routers then forward the packet toward its destination. The IPv6 address in curl’s <code>Trying</code> line is the remote destination for this connection.</p>

    <h3>2. Data Link — How does the packet reach the next hop?</h3>
    <p>On Ethernet, the IP packet rides inside a frame addressed to a device on the local link. For a remote server, that local destination is usually the default gateway. A router removes the incoming link-layer frame and sends the forwarded IP packet in a new frame on the outgoing link. So the first Ethernet frame can be addressed to the gateway’s MAC while the IP packet inside is addressed to the remote server.</p>

    <h3>1. Physical — How do the bits travel?</h3>
    <p>The hardware sends bits as signals suited to the medium, such as electrical signals on copper, pulses of light in fiber, or radio waves over Wi-Fi. Curl can report that the connection worked. To check a physical link, start with the interface’s link status or radio signal, since curl cannot tell you which medium carried each hop.</p>

    <h2>Encapsulation — What gets wrapped around what?</h2>
    <p>For an Ethernet hop in this example, the HTTP message is encrypted into TLS records. TCP carries those bytes in segments, IP carries the segments in packets, and Ethernet carries the packets in frames with a header and an error-detection trailer. The physical link transmits the frame as signals. At the receiving endpoint, those steps are reversed so the HTTP server can read the request. One HTTP message can span multiple segments and frames.</p>

    <figure class="packet-diagram">
      <pre><code>curl ────── home router ────── … ────── server
     first Ethernet hop

     Ethernet dst: home router’s MAC
     └─ IP dst: server’s IP address
        └─ TCP dst: port 443
           └─ TLS data: encrypted HTTP request</code></pre>
      <figcaption>On a home Ethernet connection, the first frame goes to the router. The IP packet inside is addressed to the server.</figcaption>
    </figure>

    <h2>Where OSI maps to TCP/IP</h2>
    <table>
      <thead><tr><th scope="col">OSI reference layers</th><th scope="col">TCP/IP equivalent</th></tr></thead>
      <tbody>
        <tr><td>7 Application, 6 Presentation, 5 Session</td><td>Application</td></tr>
        <tr><td>4 Transport</td><td>Transport</td></tr>
        <tr><td>3 Network</td><td>Internet</td></tr>
        <tr><td>2 Data Link, 1 Physical</td><td>Link</td></tr>
      </tbody>
    </table>
    <p>The mapping is approximate. For this request, HTTP runs over TLS, TLS uses TCP, and TCP travels over IP. The link layer carries traffic on each local hop. On an Ethernet network, a request to a remote server can have the router’s MAC address as its first-hop destination while the IP packet is still addressed to the remote server. The curl trace shows the IP address. A packet capture can show the local frame. <a href="https://www.rfc-editor.org/rfc/rfc1122">Internet host communication layers</a></p>
    <p>For debugging, look for the last line that succeeded. <code>Connected</code> gets you through TCP. <code>SSL certificate verify ok.</code> gets you past certificate verification. An HTTP status means you received an HTTP response. If you try HTTP/3, the transport looks different because HTTP/3 uses QUIC over UDP. <a href="https://www.rfc-editor.org/rfc/rfc9114">HTTP/3 specification</a></p>
  </article>
</main>
</body>
</html>
`},{slug:`safe-retries`,html:`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="How idempotency keys help APIs handle timeouts, double taps, and page reloads.">
  <title>Safe Retries: What If the Server Already Did It? | Harsha Raj Kumar</title>
  <link rel="icon" type="image/svg+xml" href="../../favicon.svg">
  <style>
    body{margin:0;background:#fafbf8;color:#192e27;font:17px/1.7 system-ui,sans-serif}
    main{max-width:690px;margin:auto;padding:36px 22px 60px}
    h1,h2,h3{line-height:1.18;letter-spacing:-.035em}
    h1{font-size:clamp(34px,6vw,55px);margin:.35em 0 .5em}
    h2{font-size:25px;margin-top:1.65em}
    h3{font-size:19px;margin:1.35em 0 .35em}
    h3+p{margin-top:0}
    a{color:#245b45;text-underline-offset:3px}
    .category{color:#245b45;font-weight:650;font-size:14px;margin:34px 0 0}
    .byline{color:#56665e;font-size:15px;margin-bottom:24px}
    pre{overflow:auto;padding:15px 17px;background:#edf1e7;border:1px solid #dce3db;border-radius:6px;font-size:14px;line-height:1.6}
    table{width:100%;border-collapse:collapse}
    th,td{text-align:left;vertical-align:top;padding:9px;border-bottom:1px solid #dce3db}
    .packet-diagram{margin:22px 0 30px}
    .packet-diagram pre{margin-bottom:8px}
    .packet-diagram figcaption{font-size:14px;color:#56665e}
    :focus-visible{outline:3px solid #b66e2d;outline-offset:4px}
  </style>
  <link rel="stylesheet" href="../notebook.css">
  <link rel="stylesheet" href="../../profile-rail.css">
  <script src="../../profile-search.js" defer><\/script>
</head>
<body>
<nav class="profile-rail" aria-label="Quick links"><a href="../../?search" data-portfolio-search aria-label="Search portfolio"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/></svg><span>Search</span></a><a href="https://github.com/harsharajkumar-273" target="_blank" rel="noreferrer"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg><span>GitHub</span></a><a href="https://www.linkedin.com/in/harsharajkumar273/" target="_blank" rel="noreferrer"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/></svg><span>LinkedIn</span></a><a href="https://medium.com/@simplyharsha" target="_blank" rel="noreferrer"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="currentColor"><path d="M13.54 12a6.8 6.8 0 0 1-6.77 6.82A6.8 6.8 0 0 1 0 12a6.8 6.8 0 0 1 6.77-6.82A6.8 6.8 0 0 1 13.54 12zM20.96 12c0 3.54-1.51 6.42-3.38 6.42-1.87 0-3.39-2.88-3.39-6.42s1.52-6.42 3.39-6.42 3.38 2.88 3.38 6.42M24 12c0 3.17-.53 5.75-1.19 5.75-.66 0-1.19-2.58-1.19-5.75s.53-5.75 1.19-5.75C23.47 6.25 24 8.83 24 12z"/></svg><span>Medium</span></a><a href="../../Harsha-Raj-Kumar-Resume.pdf" target="_blank" rel="noreferrer"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8M8 17h6"/></svg><span>Résumé</span></a></nav>
<main>
  <a href="../../#writing">← Back to Writing</a>
  <article>
    <p class="category">Essentials of System Design</p>
    <h1>Safe Retries: What If the Server Already Did It?</h1>
    <p><em>How idempotency keys help APIs handle timeouts, double taps, and page reloads</em></p>
    <p class="byline">Written by Harsha Raj Kumar</p>
    <p>A post has 1,000 likes. I double-tap to like it, but the number stays the same. I try again. This time it jumps to 1,002.</p>
    <p>I only meant to like the post once. The first request may have worked even though the app never showed me the result. The same problem is more serious at checkout. I click <strong>Pay</strong>, the page times out, and I try again. If the first payment went through, that retry could charge me twice.</p>
    <p>You’ve probably seen this warning at checkout: <strong>“Please don’t refresh this page while your payment is being processed.”</strong> I used to wonder what refreshing could change. If the payment is already in progress, reloading can leave the browser unsure which attempt to resume. That’s the case I want the API to handle safely.</p>
    <p>The question I wanted to understand was simple. <strong>How can I retry an operation when I don’t know whether it already happened?</strong></p>

    <h2>A timeout leaves the outcome unknown</h2>
    <p>A request can time out because it never reached the server, because it’s still running, or because the server finished and the response never came back. All three can look the same on the screen.</p>
    <pre><code>Client                              Server
  | ─── POST /payments ───────────────► |
  |                                    | Payment succeeds
  |       Response never arrives       |
  | ─── Retry POST /payments ─────────► |
  |                                    | Retry or new payment?</code></pre>
    <p>The second request might have the same amount and recipient. Someone could also intentionally send two $50 payments to the same person. The server needs a way to distinguish two attempts at one payment from two separate payments.</p>

    <h2>What idempotency means here</h2>
    <p>In mathematics, an operation is idempotent if applying it again has the same effect as applying it once. <code>abs(-5)</code> gives <code>5</code>, and applying <code>abs</code> to <code>5</code> still gives <code>5</code>.</p>
    <p>For the likes example, compare incrementing a counter with setting my like on the post to true. Repeat the increment and the count goes up again. Repeat the second operation and I still have one like. I’d model the like as a relationship between a user and a post, with a unique constraint on that pair. If I maintain a counter, I’d increment it only when a new like is inserted.</p>
    <p>HTTP uses the same idea for the intended effect of methods like <code>PUT</code> and <code>DELETE</code>. A repeated <code>DELETE</code> can return <code>404</code> after an initial success while leaving the resource in the same state. A <code>POST /payments</code> needs an explicit retry contract. <a href="https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2.2">HTTP semantics, RFC 9110</a></p>

    <h2>Give each payment attempt a key</h2>
    <p>Before sending the payment request, the client generates and saves an <strong>idempotency key</strong> for that attempt. It sends the key with the request and reuses it if it retries the same operation.</p>
    <pre><code>POST /payments HTTP/1.1
Host: api.example.com
Idempotency-Key: 9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d
Content-Type: application/json

{"checkout_id":"checkout_42","amount":5000,"currency":"usd"}</code></pre>
    <p>The client sends the operation and key together. The server checks the key while handling that request.</p>
    <ul>
      <li><strong>New key.</strong> Atomically claim it and start processing. Two requests can reach different server instances at the same time.</li>
      <li><strong>Same key, still processing.</strong> Follow the API’s documented behavior. It might return an in-progress response or let the caller check the operation’s status.</li>
      <li><strong>Same key, completed.</strong> Return the recorded outcome or a reference to the existing payment.</li>
      <li><strong>Same key, different payment details.</strong> Reject the request. Changing the amount from $50 to $500 should never silently reuse the result of the $50 payment.</li>
    </ul>
    <p>I’d scope the lookup to the authenticated account and operation and record the fields that define the payment so the server can recognize a changed request. <a href="https://docs.stripe.com/api/idempotent_requests">Stripe’s idempotency documentation</a></p>

    <p>Stripe’s engineering write-up walks through the same problem from the API designer’s side, including a request that succeeds but loses its response. <a href="https://stripe.com/blog/idempotency">Designing robust and predictable APIs with idempotency</a></p>

    <h2>What if the page reloads or I open another tab?</h2>
    <p>I initially thought of this as a session problem. If the browser refreshes after a timeout and generates a fresh key, the server can treat the retry as a new payment. Telling the user to stay on the same page would make the design depend on that page surviving the failure.</p>
    <p>I’d tie the key to the <strong>checkout attempt</strong>. If the app can recover that attempt after a reload, it can recover the same key. A user can make two intentional purchases in one browser session, and one payment attempt can span a reconnect or a new tab.</p>
    <pre><code>Pay for checkout_42           → key A
Timeout, reload, retry        → key A
Resume attempt in another tab → key A
Start a separate purchase     → key B</code></pre>
    <p>If two tabs independently create different keys for the same checkout, deduplication by key sees two requests. If the business rule is one successful payment per checkout, I’d enforce that on the server too. The key identifies retries of an attempt. The checkout rule protects the business outcome even when the client mishandles its keys.</p>

    <h2>The crash window a Redis lock can’t close on its own</h2>
    <pre><code>1. Claim the idempotency key in Redis.
2. Commit the business operation.
3. Save the result under that key.
4. Return the response.</code></pre>
    <p>Stop the server after step 2. The change has committed, but Redis still says the request is in progress. If the lock expires and a retry takes over, the new worker could perform the operation again. The lock handled concurrent requests while it was held. Recovering the committed outcome requires a durable record.</p>
    <p>If the change lives entirely in one database, I’d commit the change and its completed idempotency record in the <strong>same transaction</strong>. A retry can then distinguish a transaction that rolled back from one that committed before the response was lost.</p>
    <p>For an external payment, I’d persist the attempt before calling the provider, reuse a stable provider idempotency key on retries, and reconcile uncertain outcomes against the provider before attempting a new charge. I’d document how long the API remembers keys. A delayed retry can outlive that window, which makes the durable checkout or payment record important. <a href="https://docs.stripe.com/api/idempotent_requests">Stripe’s key retention and retry behavior</a></p>

    <h2>What I’d test</h2>
    <p>I’d let the operation succeed, drop the response, reload the client, and retry. Then I’d check that there’s still only one business effect. I’d also send two copies concurrently, reuse the key with a changed amount, and crash the worker after the provider succeeds but before the application records the result. In that last case, I’d verify that recovery finds the original payment. A <code>200 OK</code> on the retry tells me very little unless I also check how many payments happened.</p>

    <h2>My takeaway</h2>
    <p>I started out thinking a retry should stay in the same session. What I’d preserve now is the <strong>same intent</strong>, even if the page or connection changes. The client needs to remember which operation it was trying to complete. The server needs to recognize that operation and recover its outcome across failures.</p>
    <p><strong>If the operation succeeds and the process dies before telling anyone, what will the next request find?</strong></p>
  </article>
</main>
</body>
</html>
`},{slug:`twitter-snowflake`,html:`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="A worked example of how Twitter Snowflake combines a timestamp, worker number, and sequence into a 64-bit ID.">
  <title>Why Twitter Built Snowflake IDs | Harsha Raj Kumar</title>
  <link rel="icon" type="image/svg+xml" href="../../favicon.svg">
  <style>
    body{margin:0;background:#fafbf8;color:#192e27;font:17px/1.7 system-ui,sans-serif}
    main{max-width:690px;margin:auto;padding:36px 22px 60px}
    h1,h2,h3{line-height:1.18;letter-spacing:-.035em}
    h1{font-size:clamp(34px,6vw,55px);margin:.35em 0 .5em}
    h2{font-size:25px;margin-top:1.65em}
    h3{font-size:19px;margin:1.35em 0 .35em}
    h3+p{margin-top:0}
    a{color:#245b45;text-underline-offset:3px}
    .category{color:#245b45;font-weight:650;font-size:14px;margin:34px 0 0}
    .byline{color:#56665e;font-size:15px;margin-bottom:24px}
    pre{overflow:auto;padding:15px 17px;background:#edf1e7;border:1px solid #dce3db;border-radius:6px;font-size:14px;line-height:1.6}
    table{width:100%;border-collapse:collapse}
    th,td{text-align:left;vertical-align:top;padding:9px;border-bottom:1px solid #dce3db}
    .packet-diagram{margin:22px 0 30px}
    .packet-diagram pre{margin-bottom:8px}
    .packet-diagram figcaption{font-size:14px;color:#56665e}
    :focus-visible{outline:3px solid #b66e2d;outline-offset:4px}
  </style>
  <link rel="stylesheet" href="../notebook.css">
  <link rel="stylesheet" href="../../profile-rail.css">
  <script src="../../profile-search.js" defer><\/script>
</head>
<body>
<nav class="profile-rail" aria-label="Quick links"><a href="../../?search" data-portfolio-search aria-label="Search portfolio"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/></svg><span>Search</span></a><a href="https://github.com/harsharajkumar-273" target="_blank" rel="noreferrer"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg><span>GitHub</span></a><a href="https://www.linkedin.com/in/harsharajkumar273/" target="_blank" rel="noreferrer"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/></svg><span>LinkedIn</span></a><a href="https://medium.com/@simplyharsha" target="_blank" rel="noreferrer"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="currentColor"><path d="M13.54 12a6.8 6.8 0 0 1-6.77 6.82A6.8 6.8 0 0 1 0 12a6.8 6.8 0 0 1 6.77-6.82A6.8 6.8 0 0 1 13.54 12zM20.96 12c0 3.54-1.51 6.42-3.38 6.42-1.87 0-3.39-2.88-3.39-6.42s1.52-6.42 3.39-6.42 3.38 2.88 3.38 6.42M24 12c0 3.17-.53 5.75-1.19 5.75-.66 0-1.19-2.58-1.19-5.75s.53-5.75 1.19-5.75C23.47 6.25 24 8.83 24 12z"/></svg><span>Medium</span></a><a href="../../Harsha-Raj-Kumar-Resume.pdf" target="_blank" rel="noreferrer"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8M8 17h6"/></svg><span>Résumé</span></a></nav>
<main>
  <a href="../../#writing">← Back to Writing</a>
  <article>
    <p class="category">Industry-Grade Systems · Twitter Engineering</p>
    <h1>Why Twitter Built Snowflake IDs</h1>
    <p class="byline">Written by Harsha Raj Kumar</p>
    <p>Imagine two database shards each insert a tweet and assign it ID <code>42</code>. Both inserts succeed. Now a client asks for tweet <code>42</code>. Which one does it mean?</p>
    <p>This is my take on Twitter’s original Snowflake design. The bit layout left me with a few questions. What happens when the timestamp runs out? Where do the photos and videos go if the ID is only 64 bits? And if one worker gets overloaded, would I use consistent hashing to route requests? Those questions helped me see where the ID generator’s job ends and the rest of the system takes over.</p>
    <p>In 2010, Twitter described moving many systems toward Cassandra or horizontally sharded MySQL. It needed compact IDs that workers could generate independently and that would sort roughly by creation time. <a href="https://blog.x.com/en/engineering/announcing-snowflake">Twitter’s original announcement</a></p>

    <h2>Three fields make the ID</h2>
    <p>Snowflake fits a timestamp, a worker identity, and a local sequence into a signed 64-bit integer. In the archived implementation, the worker identity is split into a datacenter number and a worker number. The top bit stays clear within the supported timestamp range.</p>
    <pre><code> 1 bit     41 bits               5 bits       5 bits    12 bits
[   0   ][ ms since epoch    ][ datacenter ][ worker ][ sequence ]</code></pre>
    <p>The timestamp separates different milliseconds. The datacenter and worker fields distinguish generators operating in the same millisecond. The sequence distinguishes requests handled by one generator during that millisecond. The 41-bit timestamp field covers roughly 69.7 years from the chosen epoch. <a href="https://github.com/twitter-archive/snowflake/blob/snowflake-2010/src/main/scala/com/twitter/service/snowflake/IdWorker.scala">Archived worker code</a></p>

    <h2>What if three tweets arrive in one millisecond?</h2>
    <p>Say both workers are in datacenter 2, and the elapsed time since the epoch is 1000 milliseconds. Worker 7 handles two requests. Worker 8 handles one.</p>
    <table>
      <thead><tr><th scope="col">Timestamp</th><th scope="col">Worker</th><th scope="col">Sequence</th><th scope="col">Packed ID</th></tr></thead>
      <tbody>
        <tr><td>1000</td><td>7</td><td>0</td><td>4194594816</td></tr>
        <tr><td>1000</td><td>7</td><td>1</td><td>4194594817</td></tr>
        <tr><td>1000</td><td>8</td><td>0</td><td>4194598912</td></tr>
      </tbody>
    </table>
    <p>Worker 7 changes the sequence for its second request. Worker 8 can use sequence 0 because its worker field is different. You can reproduce the first number with a few shifts and bitwise ORs. The <code>n</code> suffix makes the values JavaScript BigInts so the same calculation also works for IDs beyond the safe integer range of <code>Number</code>.</p>
    <pre><code>(1000n &lt;&lt; 22n) | (2n &lt;&lt; 17n) | (7n &lt;&lt; 12n) | 0n
// 4194594816n</code></pre>
    <p>The timestamp is the most significant field, so a larger encoded timestamp sorts later. Look at the last two rows, though. If worker 8 handled its request first, its ID still sorts after worker 7’s IDs. Inside the same millisecond, the worker field decides the order. Clock skew can also put IDs from different workers out of creation order.</p>

    <h2>Can the ID itself be the cursor?</h2>
    <p>If I want a feed ordered by Snowflake ID, I only need the last ID from the previous page. IDs are unique, so there is no tie to break. A timestamp alone can skip rows when a page ends in the middle of a group with the same <code>created_at</code>.</p>
    <pre><code>SELECT * FROM tweets
WHERE id &lt; :last_id
ORDER BY id DESC
LIMIT 20;</code></pre>
    <p>This query assumes a feed ordered by ID, which is roughly chronological. PostgreSQL can use a B-tree primary-key index for the range and order. A feed filtered by another field, such as author, may benefit from a composite index that also includes that field. If the cursor crosses a JSON API, I’d send the ID as a string to preserve all its digits in JavaScript clients. <a href="https://www.postgresql.org/docs/current/indexes-ordering.html">PostgreSQL index ordering</a></p>

    <h2>Where the workers still need coordination</h2>
    <p>Twitter described using ZooKeeper to choose worker numbers at startup, with a configuration override. Once the worker’s identity is assigned, it can generate IDs using its clock and local sequence. Two active generators using the same datacenter and worker pair could generate the same ID if their timestamps and sequences line up. <a href="https://blog.x.com/en/engineering/announcing-snowflake">Twitter’s startup and ordering design</a></p>

    <h2>What happens when the clock misbehaves?</h2>
    <p>Twelve sequence bits give a worker 4,096 values per millisecond. If those values run out, the archived worker waits for a later millisecond. If the clock reports a time earlier than the last timestamp the worker used, the worker rejects the request. Reusing an earlier timestamp could repeat a sequence value it had already issued. A backward clock correction can make that worker unavailable until its clock catches up. <a href="https://github.com/twitter-archive/snowflake/blob/snowflake-2010/src/main/scala/com/twitter/service/snowflake/IdWorker.scala">Overflow and rollback handling in the archived worker</a></p>
    <h2>What happens after 69 years?</h2>
    <p>Existing tweets keep their IDs. The limit is on generating new IDs in the same format. The 41-bit field can represent roughly 69.7 years of milliseconds after the chosen epoch. Using the epoch in Twitter’s archived code, the timestamp reaches the sign bit on July 10, 2080 UTC. The archived code shifts the timestamp into place without an explicit rollover check, so this is the limit of the nonnegative ID range. <a href="https://github.com/twitter-archive/snowflake/blob/snowflake-2010/src/main/scala/com/twitter/service/snowflake/IdWorker.scala">Epoch and field layout in the archived worker</a></p>
    <ul>
      <li><strong>Trade worker slots for time.</strong> Giving one bit to the timestamp doubles its range to roughly 139 years and cuts the worker identities from 1,024 to 512. This changes how the bits are decoded, so old and new IDs need a way to coexist.</li>
      <li><strong>Start a new epoch with a distinct version.</strong> Resetting the timestamp alone can recreate old IDs. A version field or a separate namespace gives the new IDs a distinct interpretation. With a version bit, the design has to budget that bit and preserve compatibility with existing IDs.</li>
      <li><strong>Move to a wider ID.</strong> UUIDv7 and ULID each use a 48-bit millisecond timestamp in a 128-bit format. That provides a much longer window and means updating storage, indexes, and APIs that currently expect 64-bit IDs. <a href="https://www.rfc-editor.org/rfc/rfc9562#section-5.7">UUIDv7 specification</a> · <a href="https://github.com/ulid/spec">ULID specification</a></li>
    </ul>

    <h3>Would storing the date separately solve it?</h3>
    <p>My first thought was that if every tweet already has a <code>created_at</code> column, I can still sort by date after changing the ID format. That works for sorting. The part I missed was that two different timestamps can pack into the same integer when the layout changes.</p>
    <pre><code>Same epoch, with worker and sequence bits set to zero:

Old layout: (2⁴⁰ milliseconds) &lt;&lt; 22 = 2⁶²
New layout: (2⁴¹ milliseconds) &lt;&lt; 21 = 2⁶²</code></pre>
    <p>Even though those records were created decades apart, they have the same numeric ID. If <code>id</code> is the primary key, a different <code>created_at</code> value won’t let the second row use that key.</p>
    <p>My approach would be to give the new IDs a namespace that cannot overlap with the old one. I’d keep <code>created_at</code> for time-based queries. If the numeric order changes across formats and I still want a chronological feed, I’d sort by <code>created_at DESC, id DESC</code> and carry both values in the cursor. The next page can filter with <code>WHERE (created_at, id) &lt; (:last_created_at, :last_id)</code>, so tweets with the same timestamp still have a stable order. If a client only has an ID and needs to decode its timestamp, the ID or its namespace also needs to tell the client which format to use.</p>

    <h2>Where do the text, photos, and videos go?</h2>
    <p>The ID identifies the tweet. In a typical design, a tweet record stores its text and references to attached media. An object store can hold the photo or video bytes. For example, a record for tweet <code>142536789012345678</code> might reference an image stored under the object key <code>media/7f3c.jpg</code>. This is an illustrative schema.</p>
    <p>The same 64-bit ID can identify a short text post or a post with a large video. Its size stays fixed. Fetching and serving the content still depends on the database, the media store, and how much data the client requests.</p>

    <h2>What if one worker gets overloaded?</h2>
    <p>Suppose worker 7 has used all 4,096 sequence values for the current millisecond. Its next request waits for the clock to advance. Worker 8 has its own sequence and can still issue IDs during that millisecond. If a worker is overloaded for longer, new requests can go to a healthy worker with spare capacity. Round robin is one possible starting point. Routing based on outstanding requests can help when workers handle uneven loads. These are design options for a Snowflake-style service.</p>

    <h2>Would I use consistent hashing here?</h2>
    <p>I wouldn’t start with it. If I’m looking up a tweet, I may need to reach the shard that owns it. If I’m creating a tweet and need a fresh ID, any healthy generator with a distinct worker identity can issue one. Sending every request for the same user to one generator would give that user an affinity the ID format doesn’t need, and a busy user could concentrate load on one worker.</p>
    <p>Consistent hashing helps when a storage or cache layer needs stable placement as nodes come and go. Snowflake workers each keep their own timestamp and sequence, but a caller can switch workers because the worker identity is encoded in the result. That’s what makes the requests interchangeable from the caller’s point of view.</p>

    <h2>My takeaway</h2>
    <p>The useful part of Snowflake is where it puts the coordination. Give each worker a distinct identity up front, then let it allocate IDs using its own clock and counter. That keeps a shared counter out of the request path and lets callers spread load across workers. In exchange, you have to manage worker identities, handle clock rollback, and accept that sorting the IDs gives approximate time order.</p>
  </article>
</main>
</body>
</html>
`}],l=o(),u=c.map(e=>{let t=new DOMParser().parseFromString(e.html,`text/html`);return{id:`writing-${e.slug}`,kind:`Writing`,title:t.querySelector(`h1`)?.textContent||e.slug,summary:t.querySelector(`meta[name="description"]`)?.content||`Engineering notes`,text:t.querySelector(`article`)?.textContent||``,href:`/writing/${e.slug}/index.html`}});function d({entries:e,onClose:t,onNavigate:o}){let c=(0,s.useRef)(null),d=(0,s.useRef)(null),f=(0,s.useRef)(null),[p,m]=(0,s.useState)(()=>new URLSearchParams(location.search).get(`search`)||``),h=(0,s.useMemo)(()=>[...e,...u],[e]),g=(0,s.useMemo)(()=>n(h,p),[h,p]);(0,s.useEffect)(()=>{let e=document.activeElement,t=document.body.style.overflow,n=c.current;return n.showModal(),document.body.style.overflow=`hidden`,d.current.focus(),()=>{n.close(),document.body.style.overflow=t,e?.focus()}},[]);function _(e,t=-1){if(e.nativeEvent.isComposing)return;let n=f.current?.querySelectorAll(`button, a`)||[];e.key===`ArrowDown`&&(e.preventDefault(),n[Math.min(t+1,n.length-1)]?.focus()),e.key===`ArrowUp`&&(e.preventDefault(),t<=0?d.current.focus():n[t-1]?.focus()),e.key===`Enter`&&t===-1&&n.length&&(e.preventDefault(),n[0].click())}return(0,l.jsx)(`dialog`,{className:`portfolio-search`,ref:c,"aria-labelledby":`portfolio-search-title`,onCancel:e=>{e.preventDefault(),t()},onClick:e=>{e.target===e.currentTarget&&t()},children:(0,l.jsxs)(`div`,{className:`search-shell`,children:[(0,l.jsxs)(`div`,{className:`search-heading`,children:[(0,l.jsx)(`h2`,{id:`portfolio-search-title`,children:`Search the portfolio`}),(0,l.jsx)(`button`,{onClick:t,"aria-label":`Close search`,children:(0,l.jsx)(r,{size:20})})]}),(0,l.jsxs)(`div`,{className:`search-field`,children:[(0,l.jsx)(i,{size:21,"aria-hidden":`true`}),(0,l.jsx)(`input`,{ref:d,type:`search`,"aria-label":`Search projects, skills, and writing`,placeholder:`Projects, technologies, or engineering topics…`,value:p,onChange:e=>m(e.target.value),onKeyDown:_}),p&&(0,l.jsx)(`button`,{onClick:()=>{m(``),d.current.focus()},"aria-label":`Clear search`,children:(0,l.jsx)(r,{size:16})})]}),!p.trim()&&(0,l.jsxs)(`div`,{className:`search-suggestions`,children:[(0,l.jsx)(`span`,{children:`Try`}),[`Kafka`,`C++`,`PyTorch`,`cache`].map(e=>(0,l.jsx)(`button`,{onClick:()=>{m(e),d.current.focus()},children:e},e))]}),(0,l.jsx)(`p`,{className:`search-count`,role:`status`,children:p.trim()?`${g.length} result${g.length===1?``:`s`}`:`Explore projects and experience`}),(0,l.jsx)(`ul`,{className:`search-results`,ref:f,"aria-label":`Search results`,children:g.slice(0,30).map((e,n)=>{let r=(0,l.jsxs)(l.Fragment,{children:[(0,l.jsx)(`span`,{className:`search-result-kind`,children:e.kind}),(0,l.jsx)(`strong`,{children:e.title}),(0,l.jsx)(`span`,{className:`search-excerpt`,children:a(e,p)})]});return(0,l.jsx)(`li`,{children:e.href?(0,l.jsx)(`a`,{href:e.href,onClick:t,onKeyDown:e=>_(e,n),children:r}):(0,l.jsx)(`button`,{onClick:()=>o(e),onKeyDown:e=>_(e,n),children:r})},e.id)})}),p.trim()&&!g.length&&(0,l.jsxs)(`div`,{className:`search-empty`,children:[(0,l.jsx)(`h3`,{children:`No matches yet`}),(0,l.jsx)(`p`,{children:`Try a project name, technology, or shorter phrase.`})]}),(0,l.jsxs)(`footer`,{className:`search-footer`,children:[(0,l.jsx)(`span`,{children:`↑ ↓ navigate · Enter open · Esc close`}),(0,l.jsx)(`span`,{children:`⌘K / Ctrl+K`})]})]})})}export{d as default};
(() => {
  const photos = {};
  photos.codegraph = 'screens/hero-codegraph.webp';
  photos.pulsestream = 'screens/hero-pulsestream.webp';
  photos.proofdesk = 'screens/hero-proofdesk.webp';
  const $ = (s) => document.querySelector(s),
    all = (s) => Array.from(document.querySelectorAll(s));
  const gh = 'https://github.com/harsharajkumar-273/';
  const projects = [
    [
      'Powercut',
      'PYTHON / LINUX / PTRACE',
      'What survives a mid-write crash?',
      'Powercut stops a Python process at each point where it writes to storage. It then restarts the application and checks whether previously committed records are still readable.',
      'In a TinyDB 4.8.2 test, shrinking a JSON snapshot passed without interruption. Two of six simulated process crashes left the file unreadable.',
      'powercut',
      'Read the case study',
      gh + 'powercut/blob/main/docs/upstream.md',
      '',
      'Recorded results from six separate crash tests. Select a point to inspect the outcome.',
    ],
    [
      'CodeGraph',
      'TYPESCRIPT / TREE-SITTER',
      'What could this edit break?',
      'I built a browser explorer and CLI that follow imports and function calls across TypeScript, JavaScript, Python and Go. The graph marks uncertain connections so developers can judge them.',
      'Across 10 repositories, 98–100% of resolved edges matched the reference tools.',
      'CodeGraph',
      'Open explorer',
      'https://codegraph-eta.vercel.app/',
      'codegraph',
      'CodeGraph tracing the callers of Flask’s url_for function.',
    ],
    [
      'PulseStream',
      'KAFKA / POSTGRESQL',
      'Can a retry lose an event?',
      'I separated ingestion from persistence. The API confirms publication to Kafka, and the consumer commits its offset only after PostgreSQL commits the transaction.',
      'All 12,945 acknowledged events reached the database in a 30-second local benchmark.',
      'PulseStream',
      'Benchmark',
      gh + 'PulseStream#benchmark',
      'pulsestream',
      'The telemetry monitor shows ingestion and persistence in real time.',
    ],
    [
      'Proofdesk',
      'REACT / Y.JS / DOCKER',
      'Edit together. Preview instantly.',
      'I led development of a textbook editor used at Vanderbilt. Authors preview changes in the browser while isolated workers handle full builds.',
      'A commit-keyed cache cut the median time to reopen a book from 18.0 to 1.3 seconds in 50 test runs.',
      'Proofdesk',
      'Live app',
      'https://proofdesk.duckdns.org/',
      'proofdesk',
      'PreTeXt source and the textbook preview inside Proofdesk.',
    ],
    [
      'LSM-Tree',
      'C++17 / LINUX / IO_URING',
      'Which writes survive a crash?',
      'I designed a key-value store with two ways to acknowledge writes. Async returns on submission. Durable waits until the write-ahead log has been synced.',
      'The test suite kills the process at 20 points and checks recovery after each restart.',
      'lsm_tree',
      'Durability model',
      gh + 'lsm_tree/blob/main/DURABILITY.md',
      '',
      'Durable writes wait for a disk sync before acknowledgement.',
    ],
  ];
  const diagram =
    '<svg viewBox="0 0 640 360" role="img" aria-label="A durable write goes from a put operation to a write-ahead log and disk sync before acknowledgement"><defs><pattern id="dotmap" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#87bbcc" opacity=".24"/></pattern></defs><rect width="640" height="360" fill="url(#dotmap)"/><g fill="none" stroke="#7ddec8" stroke-width="2"><path d="M114 179H520"/><path d="M311 178V96H151" opacity=".6" stroke-dasharray="5 7"/></g><g font-family="monospace" font-size="16" text-anchor="middle" fill="#d8f6f8"><text x="160" y="74">Async ACK</text><text x="510" y="249">Durable ACK</text>' +
    ['Put', 'WAL', 'fdatasync', 'ACK']
      .map(
        (v, i) =>
          '<rect x="' +
          (44 + i * 151) +
          '" y="152" width="110" height="55" rx="8" fill="#11333d" stroke="#68aea9"/><text x="' +
          (99 + i * 151) +
          '" y="185">' +
          v +
          '</text>',
      )
      .join('') +
    '</g></svg>';
  const tabs = all('.picker button');
  projects.sort(
    (a, b) =>
      tabs.findIndex((t) => t.dataset.name === a[0]) - tabs.findIndex((t) => t.dataset.name === b[0]),
  );
  const points = all('.point');
  function inspectPoint(i) {
    points.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)));
    const failed = i === 2 || i === 3;
    const status = $('.pc-output strong');
    status.textContent =
      'Point 0' + (i + 1) + '  /  ' + (failed ? 'Recovery failed' : 'Recovery passed');
    status.style.color = failed ? '#ffb297' : '#9fefdc';
    $('.pc-output div').textContent = failed
      ? 'The shorter JSON left bytes from the old snapshot. TinyDB couldn’t read the file on restart.'
      : 'After restart the stored records satisfied the recovery check.';
  }
  points.forEach((b, i) => (b.onclick = () => inspectPoint(i)));
  function show(i) {
    const [name, stack, headline, body, metric, repo, cta, url, img, caption] = projects[i];
    tabs.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)));
    const key = { 'LSM-Tree': 'lsm', CodeGraph: 'codegraph', Proofdesk: 'proof', PulseStream: 'pulse' }[
      name
    ];
    const design = key
      ? '<a class="walk" href="design.html?' + key + '">System design &amp; demo →</a>'
      : '';
    $('#project-copy').innerHTML =
      '<div class="tag">' +
      name +
      ' · ' +
      stack +
      '</div><h3>' +
      headline +
      '</h3><p>' +
      body +
      '</p><p class="evidence">' +
      metric +
      '</p><div class="rowlinks">' +
      design +
      '<a target="_blank" rel="noreferrer" href="' +
      url +
      '">' +
      cta +
      ' ↗</a><a target="_blank" rel="noreferrer" href="' +
      gh +
      repo +
      '">GitHub ↗</a></div>';
    const demo = $('#demo');
    const pc = name === 'Powercut';
    demo.hidden = pc;
    $('#powercut-demo').hidden = !pc;
    if (pc) inspectPoint(2);
    demo.href = url;
    demo.setAttribute('aria-label', cta + ' · ' + name);
    demo.target = '_blank';
    demo.rel = 'noopener noreferrer';
    demo.innerHTML = pc ? '' : img ? '<img alt="' + caption + '" src="' + photos[img] + '">' : diagram;
    $('#work figcaption').textContent = caption;
    $('.arch').hidden = name !== 'CodeGraph';
    if (name !== 'CodeGraph') $('.arch').open = false;
    const panel = $('.showcase');
    panel.classList.remove('enter');
    void panel.offsetWidth;
    panel.classList.add('enter');
  }
  const hashes = projects.map((p) => '#work/' + p[0].toLowerCase());
  function routeProject() {
    const i = hashes.indexOf(location.hash);
    show(Math.max(0, i));
    if (i >= 0) $('#work').scrollIntoView({ behavior: 'instant' });
  }
  tabs.forEach(
    (b, i) =>
      (b.onclick = () => {
        if (location.hash !== hashes[i]) history.pushState(null, '', hashes[i]);
        show(i);
        const list = $('.picker');
        if (
          list.getBoundingClientRect().bottom > innerHeight * 0.56 ||
          list.getBoundingClientRect().top < 0
        )
          list.scrollIntoView({ block: 'start' });
      }),
  );
  function handleHash() {
    const aliases = {
      '#project-lsm': 'lsm-tree',
      '#project-proof': 'proofdesk',
      '#project-pulse': 'pulsestream',
      '#project-codegraph': 'codegraph',
    };
    const key = aliases[location.hash];
    if (key) history.replaceState(null, '', '#work/' + key);
    if (location.hash.startsWith('#work') || !$('#project-copy').childElementCount) routeProject();
    if (location.hash === '#about') {
      $('#about').open = true;
      $('#about').scrollIntoView({ block: 'center' });
    }
  }
  window.addEventListener('hashchange', handleHash);
  handleHash();
  all('[data-topic]').forEach((a) => {
    let topic = a.dataset.topic;
    a.href =
      'https://mail.google.com/mail/?view=cm&fs=1&' +
      new URLSearchParams({
        to: 'harsharajkumar273@gmail.com',
        su: 'Suggestion on ' + topic,
        body: [
          'Hi Harsha,',
          '',
          'I read about your work on ' + topic + ' and wanted to share a suggestion.',
          '',
          'My suggestion is ',
        ].join(String.fromCharCode(10)),
      });
  });
  all('a[href^="https:"]').forEach((a) => {
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
  });
  const rings = $('#rings');
  for (let i = 0; i < 22; i++) {
    let e = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
    Object.entries({
      cx: 320,
      cy: 220,
      rx: 246,
      ry: 54 + i * 3,
      transform: 'rotate(' + (-49 + i * 4.8) + ' 320 220)',
    }).forEach(([k, v]) => e.setAttribute(k, v));
    rings.append(e);
  }
  const hero = $('#hrk-edge'),
    map = $('#hrk-edge .map'),
    navLinks = all('.jump a'),
    sections = navLinks.map((a) => $(a.hash)),
    jobs = $('.jobs'),
    progress = $('.progress'),
    motion = matchMedia('(prefers-reduced-motion: reduce)'),
    graphic = $('#contact .orbit'),
    copy = $('#hrk-edge .copy');
  const clamp = (x) => Math.max(0, Math.min(1, x));
  let frame = 0,
    selected = -1;
  function scrollFrame() {
    frame = 0;
    const top = window.scrollY,
      h = window.innerHeight,
      doc = document.documentElement,
      range = Math.max(1, doc.scrollHeight - h),
      amount = clamp(top / range),
      exit = clamp(top / hero.offsetHeight);
    const offsets = sections.map((s) => s.getBoundingClientRect().top),
      j = jobs.getBoundingClientRect();
    const idx =
      amount > 0.997
        ? sections.length - 1
        : offsets.reduce((n, v, i) => (v < Math.min(h * 0.36, 260) ? i : n), -1);
    progress.style.transform = 'scaleX(' + amount + ')';
    if (idx !== selected) {
      navLinks.forEach((a, i) => {
        a.classList.toggle('current', i === idx);
        if (i === idx) a.setAttribute('aria-current', 'location');
        else a.removeAttribute('aria-current');
      });
      selected = idx;
    }
    if (!motion.matches) {
      map.style.setProperty('--zoom', 1 - exit * 0.18);
      map.style.setProperty('--lag', exit * 57 + 'px');
      map.style.setProperty('--fade', 1 - clamp((exit - 0.17) * 1.34));
      copy.style.setProperty('--shift', exit * 20 + 'px');
      jobs.style.setProperty('--grow', clamp((h * 0.8 - j.top) / j.height));
      graphic.style.transform = 'rotate(' + (-24 + clamp((h - offsets[5]) / h) * 45) + 'deg)';
    }
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(scrollFrame);
  }
  if (!motion.matches && 'IntersectionObserver' in window) {
    const appear = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('seen');
            appear.unobserve(e.target);
          }
        }),
      { threshold: 0, rootMargin: '0px 0px -5% 0px' },
    );
    all('[data-rise]').forEach((el) => appear.observe(el));
    document.documentElement.classList.add('motion');
  }
  motion.addEventListener('change', () => {
    document.documentElement.classList.remove('motion');
    if (motion.matches) {
      map.removeAttribute('style');
      copy.removeAttribute('style');
      graphic.removeAttribute('style');
    }
    schedule();
  });
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  new ResizeObserver(schedule).observe(document.body);
  scrollFrame();
})();

(() => {
  const root = document.getElementById('hrk-pr'),
    q = (s) => root.querySelector(s),
    flow = q('.flow'),
    box = q('.drawing'),
    cv = q('canvas'),
    g = cv.getContext('2d'),
    pause = q('.foot button'),
    detail = q('.detail');
  const data = [
    {
      id: 201758,
      name: 'TorchElastic',
      title: 'Fresh stores on restart',
      problem: 'Restarted workers could read stale addresses and hang.',
      fix: 'I proposed starting a fresh TCPStore each round and publishing its new port.',
      lines: [
        '+ self._shared_tcp_store_server = self._create_tcp_store_server(',
        '+     self._this_node.addr, server_port',
        '  )',
        '+ server_port = self._shared_tcp_store_server.port',
      ],
      url: 'https://github.com/pytorch/pytorch/pull/201758',
      state: 'open',
    },
    {
      id: 202783,
      name: 'NCCL',
      title: 'An async barrier that could hang',
      problem:
        'The barrier ignored asyncOp. A stream waiting for a callback could block the very code that registered it.',
      fix: 'I passed the caller’s async setting through to the barrier and added a multi-GPU test.',
      lines: [
        '- return barrierImpl(/*async_op=*/false, operationTimeout(opts.timeout));',
        '+ return barrierImpl(opts.asyncOp, operationTimeout(opts.timeout));',
      ],
      url: 'https://github.com/pytorch/pytorch/pull/202783',
      state: 'landed',
    },
    {
      id: 200585,
      name: 'all_gather',
      title: 'Distinct empty outputs',
      problem:
        'Two empty tensors can both have null pointers. Comparing those pointers made distinct outputs look like one shared buffer.',
      fix: 'I proposed checking element counts and the pointer before comparing addresses.',
      lines: [
        '- bool aliased = outputList.size() > 1 &&',
        '+ bool aliased = outputList.size() > 1 && outputList[0].numel() > 0 &&',
        '+ outputList[1].numel() > 0 && outputList[0].data_ptr() != nullptr &&',
      ],
      url: 'https://github.com/pytorch/pytorch/pull/200585',
      state: 'landed',
    },
    {
      id: 200508,
      name: 'DTensor',
      title: 'Sharding with a dtype override',
      problem:
        'The norm operation received a list of tensor metadata where the sharding code expected a single entry.',
      fix: 'I proposed reading the first entry for a list or tuple and added a float64 test.',
      lines: ['+ if isinstance(input_meta, (list, tuple)):', '+     input_meta = input_meta[0]'],
      url: 'https://github.com/pytorch/pytorch/pull/200508',
      state: 'closed',
    },
    {
      id: 190630,
      name: 'Autograd',
      title: 'Average gradients across workers',
      problem: 'An average reduction worked on the forward pass, then failed during backpropagation.',
      fix: 'I allowed avg alongside sum in the backward pass and added a gradient test.',
      lines: ['- if reduce_op != "sum":', '+ if reduce_op not in ["sum", "avg"]:'],
      url: 'https://github.com/pytorch/pytorch/pull/190630',
      state: 'closed',
    },
    {
      id: 190697,
      name: 'Checkpoint',
      title: 'Handling a failed disk sync',
      problem:
        'Some file systems raise OSError when a checkpoint calls fsync. A separate lint step could also fail on a missing build folder.',
      fix: 'I proposed warning on the sync error and reporting the missing directory explicitly.',
      lines: [
        '- except (AttributeError, UnsupportedOperation) as e:',
        '+ except (AttributeError, UnsupportedOperation, OSError) as e:',
      ],
      url: 'https://github.com/pytorch/pytorch/pull/190697',
      state: 'closed',
    },
    {
      id: 200506,
      name: 'RMSprop',
      title: 'Checking the smoothing factor',
      problem: 'The optimizer rejected negative alpha values but accepted values above one.',
      fix: 'I proposed checking both limits and testing values outside the range.',
      lines: ['- if not 0.0 <= alpha:', '+ if not 0.0 <= alpha <= 1.0:'],
      url: 'https://github.com/pytorch/pytorch/pull/200506',
      state: 'open',
    },
    {
      id: 191092,
      name: 'Indexing',
      title: 'A clearer shape error',
      problem: 'A nonempty index tensor cannot refer to a shape with a zero-length dimension.',
      fix: 'I added an explicit check while keeping the empty-index case valid.',
      lines: ['+ torch._check_value(', '+ all(dim > 0 for dim in shape) or indices.numel() == 0,'],
      url: 'https://github.com/pytorch/pytorch/pull/191092',
      state: 'landed',
    },
    {
      id: 191091,
      name: 'CPU BLAS',
      title: 'Sizing large matrix buffers',
      problem:
        'Multiplying the matrix dimensions as 32-bit integers could overflow before the temporary buffer was allocated.',
      fix: 'I proposed widening the operands before multiplication and using wider offsets.',
      lines: [
        '- int c_size = n_ * m_;',
        '+ size_t c_size = static_cast<size_t>(n) * static_cast<size_t>(m);',
      ],
      url: 'https://github.com/pytorch/pytorch/pull/191091',
      state: 'closed',
    },
    {
      id: 190515,
      name: 'LAPACK',
      title: 'Checking matrix limits early',
      problem: 'Large CPU decompositions can exceed the integer limits of the LAPACK interface.',
      fix: 'I added checks before QR, SVD, eigenvalue and least-squares operations.',
      lines: ['+ m <= std::numeric_limits<int>::max() && n <= std::numeric_limits<int>::max(),'],
      url: 'https://github.com/pytorch/pytorch/pull/190515',
      state: 'closed',
    },
    {
      id: 190006,
      name: 'linalg.eigh',
      title: 'Explaining a workspace overflow',
      problem:
        'An eigenvector calculation can require more workspace than a 32-bit LAPACK call can describe.',
      fix: 'I proposed checking the required size and explaining how to handle oversized matrices.',
      lines: ['+ lwork_required <= std::numeric_limits<int>::max(),'],
      url: 'https://github.com/pytorch/pytorch/pull/190006',
      state: 'closed',
    },
    {
      id: 194623,
      name: 'FileStore',
      title: 'Closing a leaked file descriptor',
      problem: 'Creating a temporary rendezvous file left its file descriptor open.',
      fix: 'I kept the file path, closed the descriptor immediately and added a regression test.',
      lines: ['- _, path = tempfile.mkstemp()', '+ fd, path = tempfile.mkstemp()', '+ os.close(fd)'],
      url: 'https://github.com/pytorch/pytorch/pull/194623',
      state: 'closed',
    },
  ];
  const mint = '#83ffcf',
    blue = '#73bcd5',
    white = '#f2ffff',
    tau = Math.PI * 2,
    { sin, cos, min, max } = Math;
  let t = 0,
    hot = -1,
    sel = -1,
    last,
    frame,
    active = true,
    paused = matchMedia('(prefers-reduced-motion: reduce)').matches,
    x = 0,
    y = 0,
    tx = 0,
    ty = 0,
    back;
  let seed = 314;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const stars = Array.from({ length: 440 }, () => [rand() * 700, rand() * 650, rand(), rand() * tau]);
  const nodes = data.map((p, i) => {
    const btn = document.createElement('button'),
      s = document.createElement('span');
    btn.className = 'pr';
    s.textContent = p.name;
    btn.append(s);
    box.append(btn);
    btn.setAttribute('aria-label', p.name + ' #' + p.id + ' ' + p.state + ' — ' + p.title);
    btn.onpointerenter = btn.onfocus = () => highlight(i);
    btn.onpointerleave = btn.onblur = () => {
      if (hot === i) highlight(-1);
    };
    btn.onclick = () => openPR(i, btn);
    return { btn, s, a: (i * tau) / 12 - Math.PI / 2, open: p.state === 'landed' };
  });
  function highlight(i) {
    hot = i;
    const p = data[i];
    q('.readout').textContent = p ? p.title : 'My PyTorch pull requests';
    q('.metrics').textContent = p
      ? '#' + p.id + '  /  ' + p.name + '  /  ' + p.state
      : '12 pull requests  ·  3 landed';
    draw();
  }
  function openPR(i, b) {
    if (b) back = b;
    sel = (i + 12) % 12;
    const p = data[sel];
    q('.state').textContent = '#' + p.id + ' · ' + p.name + ' · ' + p.state;
    q('h2').textContent = p.title;
    q('.problem').textContent = p.problem;
    q('.proposal').textContent = p.fix;
    q('.source').href = p.url;
    q('.diff').href = p.url + '/files';
    q('.patch').replaceChildren(
      ...p.lines.map((line) => {
        let el = document.createElement('div');
        el.style.color = line[0] === '-' ? '#ffa4bc' : mint;
        el.textContent = line;
        return el;
      }),
    );
    q('.overview').inert = true;
    flow.classList.add('inspect');
    detail.hidden = false;
    detail.scrollTop = 0;
    if (b) q('.close').focus({ preventScroll: true });
    play();
  }
  function close() {
    detail.hidden = true;
    flow.classList.remove('inspect');
    q('.overview').inert = false;
    sel = -1;
    back.focus({ preventScroll: true });
    play();
  }
  q('.close').onclick = close;
  q('.next').onclick = () => openPR(sel + 1);
  q('.prev').onclick = () => openPR(sel - 1);
  q('.fail').onclick = () => openPR(0, q('.fail'));
  flow.onkeydown = (e) => {
    if (sel >= 0) {
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') openPR(sel + 1);
      if (e.key === 'ArrowLeft') openPR(sel - 1);
    }
  };
  box.onpointermove = (e) => {
    let r = box.getBoundingClientRect();
    tx = (2 * (e.clientX - r.left)) / r.width - 1;
    ty = (2 * (e.clientY - r.top)) / r.height - 1;
  };
  box.onpointerleave = () => {
    tx = ty = 0;
  };
  function dot(u, v, r, c, alpha) {
    g.globalAlpha = alpha;
    g.fillStyle = c;
    g.beginPath();
    g.arc(u, v, r, 0, tau);
    g.fill();
  }
  function ring(u, v, r, c, alpha, w = 1.2) {
    g.globalAlpha = alpha;
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    g.arc(u, v, r, 0, tau);
    g.stroke();
  }
  function draw() {
    if (!cv.width) return;
    g.clearRect(0, 0, 700, 650);
    const yaw = 0.11 * sin(t * 0.45) + x * 0.38,
      pitch = 0.1 * cos(t * 0.36) + y * 0.32,
      ox = 350 + x * 13,
      oy = 320 + y * 11;
    for (let [u, v, k, p] of stars)
      dot(
        u + sin(t * 0.27 + p) * 6 + x * k * 20,
        v + cos(t * 0.38 + p) * 8 + y * k * 16,
        k * 1.5 + 0.4,
        blue,
        0.23 + 0.2 * sin(t + p),
      );
    g.globalCompositeOperation = 'lighter';
    nodes.forEach(({ a, open, btn, s }, i) => {
      let h = i === hot,
        angle = a + 0.035 * sin(t * 0.55),
        u = cos(angle) * 251,
        v = sin(angle) * 235,
        z = sin(3 * a + t * 0.47) * 43;
      let Z = z * cos(yaw) - u * sin(yaw),
        k = 1600 / (1600 - Z * cos(pitch) - v * sin(pitch)),
        dx = (u * cos(yaw) + z * sin(yaw)) * k,
        dy = (v * cos(pitch) - Z * sin(pitch)) * k;
      let px = max(76, min(624, 350 + dx)),
        py = max(79, min(561, 320 + dy));
      btn.style.left = px / 7 + '%';
      btn.style.top = py / 6.5 + '%';
      let scale = box.clientWidth / 700;
      s.style.transform =
        'translate(' +
        max(55 - px * scale, min(0, (700 - px) * scale - 55)) +
        'px,' +
        (sin(a) < -0.24 ? -1 : 1) * max(18, 35 * scale) +
        'px)';
      let c = h || open ? mint : blue,
        power = hot < 0 ? 1 : h ? 1.45 : 0.35;
      const rx = px - ox,
        ry = py - oy,
        bend = 0.28 + 0.065 * sin(t * 0.74 + i);
      for (let j = 0; j < 168; j++) {
        let f = (j / 168 + t * (0.145 + 0.012 * (i % 4))) % 1,
          amp = f * (1 - f),
          offset = amp * (bend + 0.17 * sin(j * 3.4 + i + t + f * 6) + 0.06 * sin(j * 0.6));
        let strength = (1 + cos(t * 3.1 - f * tau * 2 + i)) * 0.5;
        dot(
          ox + rx * f - ry * offset,
          oy + ry * f + rx * offset,
          0.75 + strength * 1.05,
          c,
          min(1, power * (0.21 + strength * 0.42)),
        );
      }
      for (let j = 0; j < 19; j++) {
        let f = (t * (h ? 0.84 : 0.4) + i * 0.37 - j * 0.007 + 2) % 1,
          o = f * (1 - f) * bend;
        dot(
          ox + rx * f - ry * o,
          oy + ry * f + rx * o,
          3.2 - j * 0.13,
          j < 3 ? white : c,
          min(1, (1 - j / 19) * power),
        );
      }
      let r = (h ? 19 : 13) * k;
      for (let j = 0; j < 84; j++) {
        let b = j * 2.399 + t,
          rho = r * (1.28 + 0.21 * cos(3 * b + t + j * 0.21));
        dot(px + cos(b) * rho, py + sin(b) * rho, 1.3, c, 0.54);
      }
      ring(px, py, r, c, 0.9, 2);
      dot(px, py, r * 0.55, c, 0.9);
      dot(px, py, r * 0.29, white, 0.95);
      if (h || open) {
        let f = (t * 0.63 + i / 7) % 1;
        ring(px, py, r * (1.4 + f * 1.22), c, 1 - f);
      }
    });
    g.globalCompositeOperation = 'source-over';
    const cy = oy - 13;
    dot(ox, cy, 88, '#101537', 0.97);
    for (let j = 0; j < 730; j++) {
      let a = j * 2.4 + t * 0.25,
        r = 95 + 6 * sin(a * 4 + t + j * 0.1) + 4 * cos(j * 7 + t);
      dot(ox + r * cos(a), cy + r * sin(a), 1.32, j % 3 ? blue : mint, 0.63);
    }
    g.save();
    g.translate(ox, cy - 8);
    g.rotate(x * 0.1);
    g.shadowBlur = 13;
    g.shadowColor = '#83ffcf66';
    g.lineWidth = 11;
    g.strokeStyle = mint;
    g.lineCap = 'butt';
    g.globalAlpha = 1;
    g.beginPath();
    g.arc(0, 0, 46, -Math.PI / 4, Math.PI * 1.25);
    g.lineTo(1, -66);
    g.stroke();
    dot(20, -46, 7, mint, 1);
    g.restore();
    g.globalAlpha = 1;
    g.font = '600 23px Helvetica Neue, Arial';
    g.textAlign = 'center';
    g.fillStyle = white;
    g.fillText('PyTorch', ox, cy + 69);
  }
  function tick(now) {
    t += min(0.05, (now - last) / 1000);
    last = now;
    x += (tx - x) * 0.085;
    y += (ty - y) * 0.085;
    draw();
    frame = requestAnimationFrame(tick);
  }
  function play() {
    cancelAnimationFrame(frame);
    last = performance.now();
    pause.textContent = paused ? '▶ Play' : 'Ⅱ Pause';
    if (!paused && active && sel < 0) frame = requestAnimationFrame(tick);
  }
  function size() {
    let d = min(2, devicePixelRatio || 1);
    cv.width = box.clientWidth * d;
    cv.height = box.clientHeight * d;
    g.setTransform(cv.width / 700, 0, 0, cv.height / 650, 0, 0);
    draw();
  }
  pause.onclick = () => {
    paused = !paused;
    play();
  };
  new ResizeObserver(size).observe(box);
  new IntersectionObserver(([e]) => {
    active = e.isIntersecting;
    play();
  }).observe(flow);
  size();
  highlight(-1);
  play();
})();

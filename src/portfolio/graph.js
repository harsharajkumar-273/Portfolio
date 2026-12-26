(() => {
  const root = document.getElementById('hrk-graph2'),
    q = (s) => root.querySelector(s),
    stage = q('.stage'),
    cv = q('canvas'),
    g = cv.getContext('2d'),
    trace = q('.trace'),
    pause = q('.foot button');
  const { sin, cos, min, max, PI } = Math,
    ice = () => (document.documentElement.dataset.mode==='dark'?'#ecede8':'#192e24'),
    mint = () => (document.documentElement.dataset.mode==='dark'?'#a5c8aa':'#216147'),
    violet = () => (document.documentElement.dataset.mode==='dark'?'#ecb182':'#98421a'),
    blue = () => (document.documentElement.dataset.mode==='dark'?'#a5c8aa':'#416456');
  let t = 0,
    start = 0,
    x = 0,
    y = 0,
    tx = 0,
    ty = 0,
    hot = -1,
    pick = -1,
    depth = [],
    paused = matchMedia('(prefers-reduced-motion: reduce)').matches,
    active = true,
    frame,
    last;
  const model = [
    ['core', 232, 103, 64, [], 'Defines the graph and its types'],
    ['parser', 515, 82, -60, [], 'Turns source code into syntax trees'],
    ['analysis', 131, 288, -45, [0], 'Traces callers and change impact'],
    ['extractors', 406, 268, 85, [0, 1], 'Resolves symbols across files'],
    ['cli', 263, 468, 44, [0, 2, 3], 'Runs analysis from the terminal'],
    ['web', 555, 453, -30, [0, 1, 2, 3], 'Explores dependencies in the browser'],
  ];
  const links = [];
  const nodes = model.map(([name, u, v, z, deps, role], i) => {
    let b = document.createElement('button'),
      s = document.createElement('span');
    s.textContent = name;
    b.append(s);
    stage.append(b);
    b.className = 'chip';
    b.setAttribute('aria-label', 'Trace changes to ' + name);
    b.onpointerenter = b.onfocus = () => {
      hot = i;
      report();
      draw();
    };
    b.onpointerleave = b.onblur = () => {
      if (hot === i) {
        hot = -1;
        report();
        draw();
      }
    };
    b.onclick = () => select(pick === i ? -1 : i);
    for (let j of deps) links.push([j, i]);
    return { name, u, v, z, b, role, users: [] };
  });
  links.forEach(([i, j]) => nodes[i].users.push(j));
  function report() {
    let msg = '6 packages  ·  10 connections';
    if (pick >= 0) {
      let n = depth.filter((d) => d > 0).length;
      msg = n
        ? nodes[pick].name + ' → ' + n + ' dependent package' + (n === 1 ? '' : 's')
        : 'No downstream packages in this view';
    } else if (hot >= 0) msg = nodes[hot].role;
    q('.result').textContent = msg;
  }
  function select(i) {
    pick = i;
    start = t;
    depth = [];
    if (i >= 0) {
      const list = [i];
      depth[i] = 0;
      for (let k of list)
        for (let j of nodes[k].users)
          if (depth[j] == null) {
            depth[j] = depth[k] + 1;
            list.push(j);
          }
    }
    nodes.forEach((n, k) => n.b.setAttribute('aria-pressed', String(i === k)));
    trace.textContent = i < 0 ? 'What if core changes? →' : 'Show all connections ↺';
    report();
    draw();
  }
  function line(points, c, w = 1, alpha = 1, fill = false) {
    g.globalAlpha = alpha;
    g.beginPath();
    for (let i = 0; i < points.length; i++) {
      let p = points[i];
      if (i) g.lineTo(...p);
      else g.moveTo(...p);
    }
    if (fill) {
      g.closePath();
      g.fillStyle = c;
      g.fill();
    } else {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.stroke();
    }
  }
  function dot(u, v, r, c, o = 1) {
    g.globalAlpha = o;
    g.fillStyle = c;
    g.beginPath();
    g.arc(u, v, r, 0, 2 * PI);
    g.fill();
  }
  function halo(u, v, r, c, o) {
    let gr = g.createRadialGradient(u, v, 0, u, v, r);
    gr.addColorStop(0, c);
    gr.addColorStop(1, c + '00');
    g.globalAlpha = o;
    g.fillStyle = gr;
    g.fillRect(u - r, v - r, r * 2, r * 2);
  }
  function glyph(i) {
    g.save();
    g.scale(1, 0.75);
    g.lineJoin = 'round';
    g.lineCap = 'round';
    let l = (...p) => line(p, ice(), 4);
    if (i === 0) {
      l([-23, -8], [0, -22], [23, -8], [0, 6], [-23, -8]);
      for (let h of [2, 12]) l([-23, h], [0, h + 13], [23, h]);
    }
    if (i === 1) {
      l([-12, -15], [-27, 0], [-12, 15]);
      l([12, -15], [27, 0], [12, 15]);
      l([5, -22], [-5, 22]);
    }
    if (i === 2) {
      l([-19, 12], [0, -16], [20, 10], [-19, 12]);
      for (let [a, b] of [
        [-19, 12],
        [0, -16],
        [20, 10],
      ]) {
        dot(a, b, 7, ice());
        dot(a, b, 3, (document.documentElement.dataset.mode==='dark'?'#272c29':'#e9eee6'));
      }
    }
    if (i === 3) {
      l([-20, -14], [0, 0], [22, -15]);
      l([0, 0], [0, 18]);
      for (let [a, b] of [
        [-20, -14],
        [22, -15],
        [0, 18],
      ])
        dot(a, b, 6, ice());
    }
    if (i === 4) {
      l([-23, -14], [-7, 0], [-23, 14]);
      l([0, 14], [21, 14]);
    }
    if (i === 5) {
      l([-23, -17], [23, -17], [23, 17], [-23, 17], [-23, -17]);
      l([-22, -5], [22, -5]);
      dot(-16, -11, 2, ice());
    }
    g.restore();
  }
  function chip(n, i) {
    const focus = pick === i || hot === i,
      dim = pick >= 0 && depth[i] == null && !focus,
      c = focus || i === 0 || depth[i] === 1 ? mint() : depth[i] > 1 ? violet() : blue();
    const pulse =
      pick >= 0 && depth[i] != null && !paused
        ? max(0, 1 - Math.abs(t - start - depth[i] * 0.78 - 0.06) * 2)
        : 0;
    g.save();
    g.translate(n.x, n.y);
    let size = (i === 0 ? 1.09 : 0.94) + n.lift * 0.08;
    g.scale(size, size);
    if (!dim) halo(0, 9, 108, c, 0.23 + pulse * 0.36 + n.lift * 0.18);
    for (let k = 2; k >= 0; k--) {
      let v = k * (10 + 4 * n.lift) - 8;
      let edge = [
        [0, v - 36],
        [70, v],
        [0, v + 36],
        [-70, v],
        [0, v - 36],
      ];
      line(
        [
          [-70, v],
          [0, v + 36],
          [70, v],
          [70, v + 7],
          [0, v + 43],
          [-70, v + 7],
        ],
        dim ? (document.documentElement.dataset.mode==='dark'?'#202321':'#f8f7f2') : (document.documentElement.dataset.mode==='dark'?'#272c29':'#e9eee6'),
        1,
        1,
        true,
      );
      line(
        [
          [-70, v + 6],
          [0, v + 42],
          [70, v + 6],
        ],
        c,
        1.5,
        dim ? 0.18 : 0.56,
      );
      if (!k)
        for (let a = -5; a <= 5; a++)
          line(
            [
              [a * 8, v + 37 - Math.abs(a) * 4.1],
              [a * 8, v + 41 - Math.abs(a) * 4.1],
            ],
            ice(),
            1.7,
            0.8,
          );
      let grad = g.createLinearGradient(-44, v - 30, 50, v + 36);
      grad.addColorStop(0, dim ? (document.documentElement.dataset.mode==='dark'?'#272c29':'#e9eee6') : i === 0 ? (document.documentElement.dataset.mode==='dark'?'#859488':'#638a71') : (document.documentElement.dataset.mode==='dark'?'#859488':'#638a71'));
      grad.addColorStop(1, (document.documentElement.dataset.mode==='dark'?'#202321':'#f8f7f2'));
      line(edge, grad, 1, 1, true);
      line(edge, c, k ? 1.25 : 2, dim ? 0.25 : 0.95);
    }
    g.translate(0, -8);
    glyph(i);
    g.restore();
  }
  window.addEventListener('themechange',()=>draw());
  function draw() {
    if (!cv.width) return;
    g.clearRect(0, 0, 720, 610);
    let spin = x * 0.27 + 0.05 * sin(t * 0.48),
      pitch = y * 0.24 + 0.05 * cos(t * 0.52);
    for (let i = -18; i <= 18; i++)
      for (let j = -18; j <= 18; j++) {
        let u = (i - j) * 15,
          v = (i + j) * 8.8,
          d = 1 - (u / 346) ** 2 - (v / 298) ** 2;
        if (d > 0) dot(360 + u + x * 11, 303 + v + y * 9, 1.24, blue(), 0.37 * d);
      }
    nodes.forEach((n, i) => {
      let a = n.u - 360,
        b = n.v - 291;
      n.x = 360 + a * cos(spin) + n.z * sin(spin);
      n.y =
        291 +
        b * cos(pitch) +
        (n.z * cos(spin) - a * sin(spin)) * sin(pitch) +
        sin(t * 1.15 + i) * 3 -
        n.lift * 10;
      n.b.style.left = n.x / 7.2 + '%';
      n.b.style.top = (n.y + 13) / 6.1 + '%';
    });
    g.globalCompositeOperation = 'lighter';
    links.forEach(([i, j], k) => {
      let a = nodes[i],
        b = nodes[j],
        on = pick >= 0 ? depth[i] != null : hot < 0 || hot === i || hot === j;
      let c = pick >= 0 ? (depth[i] === 0 ? mint() : violet()) : hot === i || i === 0 ? mint() : blue();
      let f = on ? (hot < 0 && pick < 0 ? 0.77 : 1) : 0.095;
      let u = a.x,
        v = a.y,
        w = b.x,
        h = b.y;
      let route = { '04': [-205, -100], '05': [200, 150], 15: [152, 145], 25: [-10, -55] }[
        '' + i + j
      ] || [0, 0];
      let curve = (s, lane = 0) => {
        let r = 1 - s,
          p = 3 * s * r;
        return [
          u + (w - u) * s * s * (3 - 2 * s) + p * (r * route[0] + s * route[1] + lane),
          v + (h - v) * s + sin(s * PI) * lane * 0.53,
        ];
      };
      for (let m = -3; m <= 3; m++) {
        let pts = [];
        for (let j = 0; j <= 32; j++) pts.push(curve(j / 32, m * 4.5 + sin(t + k) * 3));
        line(pts, c, m === 0 ? 1.8 : 0.84, f * (m === 0 ? 0.52 : 0.19));
      }
      if (!on) return;
      let age = t - start,
        lead = pick < 0 ? (t * 0.36 + k * 0.317) % 1 : (age / 0.78 - depth[i] + 12) % 4;
      for (let v = 0; v < 130; v++) {
        let s = (v / 130 + t * 0.145 + k * 0.19) % 1;
        let [px, py] = curve(s, 15 * sin(v * 2.4 + t + k) + 4 * cos(v * t * 0.003));
        dot(px, py, 0.75 + (v % 4) * 0.24, c, f * (0.26 + 0.18 * sin(s * 7 + t + k)));
      }
      for (let m = 0; m < 24; m++) {
        let s = lead - m * 0.007;
        if (s < 0 || s > 1) continue;
        const [px, py] = curve(s, 3 * sin(t + k));
        if (!m) halo(px, py, 19, c, 0.69);
        dot(px, py, 3.7 - m * 0.13, m < 3 ? ice() : c, 1 - m / 24);
      }
    });
    g.globalCompositeOperation = 'source-over';
    nodes.forEach(chip);
  }
  nodes.forEach((n) => (n.lift = 0));
  function tick(now) {
    let dt = min(0.05, (now - last) / 1000);
    t += dt;
    last = now;
    x += (tx - x) * 0.082;
    y += (ty - y) * 0.082;
    nodes.forEach((n, i) => (n.lift += ((i === hot || i === pick ? 1 : 0) - n.lift) * 0.14));
    draw();
    frame = requestAnimationFrame(tick);
  }
  function play() {
    cancelAnimationFrame(frame);
    last = performance.now();
    pause.textContent = paused ? '▶ Play' : 'Ⅱ Pause';
    if (active && !paused) frame = requestAnimationFrame(tick);
  }
  function size() {
    let d = min(2, devicePixelRatio || 1);
    cv.width = stage.clientWidth * d;
    cv.height = stage.clientHeight * d;
    g.setTransform(cv.width / 720, 0, 0, cv.height / 610, 0, 0);
    draw();
  }
  stage.onpointermove = (e) => {
    let r = stage.getBoundingClientRect();
    tx = (2 * (e.clientX - r.left)) / r.width - 1;
    ty = (2 * (e.clientY - r.top)) / r.height - 1;
  };
  stage.onpointerleave = () => {
    tx = ty = 0;
  };
  stage.onclick = (e) => {
    if (e.target === cv) select(-1);
  };
  q('.map').onkeydown = (e) => {
    if (e.key === 'Escape') select(-1);
  };
  trace.onclick = () => select(pick < 0 ? 0 : -1);
  pause.onclick = () => {
    paused = !paused;
    play();
  };
  new ResizeObserver(size).observe(stage);
  new IntersectionObserver(([e]) => {
    active = e.isIntersecting;
    play();
  }).observe(stage);
  size();
  select(-1);
  play();
})();

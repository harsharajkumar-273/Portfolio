(() => {
  const root = document.getElementById('hrk-edge'),
    q = (s) => root.querySelector(s),
    stage = q('.stage'),
    canvas = q('canvas'),
    g = canvas.getContext('2d'),
    pause = q('.foot button'),
    action = q('.trace');
  const { PI, sin, cos, min, max } = Math,
    rad = PI / 180,
    tau = 2 * PI,
    R = 269,
    X = 360,
    Y = 318,
    blue = '#8deaff',
    gold = '#ffc276',
    red = '#ff9085',
    white = '#ecfbff';
  const coast = [
    [
      -170, 66, -150, 71, -137, 69, -126, 70, -114, 68, -108, 70, -96, 68, -90, 72, -85, 68, -94, 60,
      -84, 55, -80, 51, -77, 56, -80, 62, -70, 58, -65, 60, -56, 51, -66, 49, -60, 46, -64, 44, -70, 44,
      -74, 40, -75, 35, -81, 31, -80, 25, -83, 27, -84, 30, -89, 29, -95, 29, -98, 22, -94, 18, -91, 19,
      -90, 22, -86, 21, -88, 16, -83, 15, -83, 10, -78, 8, -77, 7, -81, 7, -86, 11, -92, 14, -101, 17,
      -105, 20, -110, 27, -115, 32, -122, 37, -124, 45, -123, 49, -131, 54, -138, 59, -148, 61, -160, 55,
      -168, 58,
    ],
    [
      -80, 9, -76, 8, -73, 12, -69, 11, -62, 10, -59, 7, -51, 4, -49, 0, -44, -2, -35, -6, -35, -10, -39,
      -15, -41, -22, -48, -25, -52, -32, -58, -38, -63, -41, -66, -47, -69, -52, -65, -55, -74, -53, -75,
      -46, -73, -39, -71, -30, -70, -18, -76, -13, -81, -5, -79, 1,
    ],
    [
      -52, 59, -58, 64, -54, 69, -62, 76, -73, 78, -65, 82, -35, 84, -15, 82, -20, 76, -23, 71, -36, 65,
      -43, 60,
    ],
    [
      -17, 15, -16, 22, -10, 29, -6, 35, 1, 36, 10, 37, 12, 33, 22, 32, 32, 31, 35, 24, 42, 12, 51, 12,
      48, 5, 42, -1, 39, -12, 35, -17, 35, -23, 27, -33, 19, -35, 13, -27, 11, -17, 13, -10, 9, 1, 9, 5,
      1, 5, -6, 4, -11, 7,
    ],
    [43, -13, 50, -12, 47, -24, 44, -26, 43, -20],
    [
      -9, 36, -9, 43, -2, 44, -5, 48, 1, 50, 8, 54, 12, 55, 14, 53, 20, 55, 27, 59, 30, 60, 25, 62, 24,
      66, 30, 70, 52, 69, 61, 73, 75, 74, 90, 71, 116, 73, 120, 53, 104, 23, 94, 17, 83, 23, 77, 8, 69,
      23, 57, 25, 50, 30, 55, 20, 44, 13, 36, 27, 33, 32, 26, 36, 28, 41, 36, 42, 31, 46, 23, 44, 23, 38,
      20, 37, 16, 44, 12, 45, 18, 40, 16, 38, 9, 44, 4, 43, 0, 40, -3, 36,
    ],
    [5, 58, 10, 63, 17, 68, 28, 71, 31, 69, 22, 65, 18, 60, 13, 55, 11, 59],
    [-6, 50, 1, 51, 0, 54, -3, 56, -3, 59, -7, 58, -5, 54],
    [-10, 51, -6, 52, -6, 55, -10, 54],
    [-24, 64, -16, 63, -13, 66, -22, 67],
    [-85, 22, -80, 23, -74, 20, -78, 20],
    [-74, 19, -68, 19, -70, 17],
    [-60, 47, -55, 51, -53, 47],
    [-81, 72, -67, 63, -62, 67, -77, 76],
  ];
  function land(l, b) {
    return coast.some((p) => {
      let yes = false;
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2)
        if (
          p[i + 1] > b != p[j + 1] > b &&
          l < ((p[j] - p[i]) * (b - p[i + 1])) / (p[j + 1] - p[i + 1]) + p[i]
        )
          yes = !yes;
      return yes;
    });
  }
  const points = [];
  for (let b = -67; b < 84; b += 1.39)
    for (let l = -153; l < 100; l += 1.39 / cos(b * rad))
      if (land(l, b))
        points.push([
          sin(l * rad) * cos(b * rad),
          sin(b * rad),
          cos(l * rad) * cos(b * rad),
          0.61 + 0.38 * sin(l * 47 + b * 91),
        ]);
  let time = 0,
    leader = 0,
    candidate = -1,
    phase = 'steady',
    since = 0,
    hot = -1,
    px = 0,
    py = 0,
    x = 0,
    y = 0,
    prev,
    frame,
    visible = true,
    paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cities = [
    ['Virginia', -77.5, 39],
    ['Dublin', -6, 53],
    ['Lagos', 3, 6.5],
    ['Nuuk', -51.7, 64.2],
    ['Cape Town', 18.4, -34],
  ].map(([name, l, b], i) => {
    const btn = document.createElement('button'),
      s = document.createElement('span');
    s.textContent = name;
    btn.append(s);
    stage.append(btn);
    btn.className = 'node';
    btn.onclick = () => toggle(i);
    btn.onpointerenter = btn.onfocus = () => {
      hot = i;
      report();
      draw();
    };
    btn.onpointerleave = btn.onblur = () => {
      hot = -1;
      report();
      draw();
    };
    return { name, btn, s, l: l * rad, b: b * rad, up: true };
  });
  const mint = '#84ffca',
    purple = '#deb3ff',
    online = () => cities.filter((n) => n.up).length;
  let edge = 1,
    traffic = [],
    nextTime = 0,
    serial = 0,
    lastElection = -10,
    details = false;
  const places = [
    ['Lima', -77, -12],
    ['São Paulo', -46.6, -23.5],
    ['San Juan', -66.1, 18.5],
    ['Dakar', -17.4, 14.7],
  ].map(([name, l, b], i) => {
    const btn = document.createElement('button'),
      s = document.createElement('span');
    btn.className = 'node';
    btn.append(s);
    stage.append(btn);
    s.textContent = i ? name + ' CDN' : 'You · Lima';
    btn.onclick = () => {
      if (i) edge = i;
      send(true);
      report();
      draw();
    };
    return { name, l: l * rad, b: b * rad, btn, warm: false };
  });
  function report() {
    cities.forEach(({ btn, s, name, up }, i) => {
      const role = !up
        ? 'offline'
        : i === leader
          ? 'leader'
          : i === candidate
            ? 'candidate'
            : 'follower';
      btn.dataset.role = role;
      s.textContent = name + (role === 'leader' ? ' ★' : '');
      btn.setAttribute('aria-label', name + ' ' + role + ' · ' + (up ? 'Disconnect' : 'Restore'));
    });
    places.forEach(({ btn, name }, i) => {
      btn.dataset.role = i === 0 ? 'viewer' : i === edge ? 'selected' : 'edge';
      btn.setAttribute('aria-label', i ? 'Route via ' + name + ' CDN' : 'Send request from Lima');
    });
    const queued = traffic.filter((p) => p.stage === 4).length;
    const headline =
      phase === 'lost'
        ? 'No majority · Restore servers'
        : phase === 'wait'
          ? 'Leader offline · Holding requests'
          : phase === 'vote'
            ? cities[candidate].name + ' requests votes'
            : phase === 'reply'
              ? 'Counting votes for ' + cities[candidate].name
              : time - lastElection < 4
                ? 'Rerouted to ' + cities[leader].name
                : 'Lima → ' + places[edge].name + ' CDN → ' + cities[leader].name;
    const detail =
      leader < 0
        ? queued + ' waiting · ' + online() + '/5 online'
        : cities[leader].name + ' leads · ' + online() + '/5 online';
    const link = q('.route'),
      line = q('.scope');
    if (link.textContent !== headline) link.textContent = headline;
    if (line.textContent !== detail) line.textContent = detail;
    action.textContent =
      leader >= 0
        ? 'Take leader offline →'
        : phase === 'lost'
          ? 'Restore servers ↺'
          : 'Electing leader…';
    q('.guide').textContent =
      phase === 'lost'
        ? 'A majority needs three online servers.'
        : leader < 0
          ? 'Requests wait while servers vote.'
          : time - lastElection < 4
            ? 'Queued requests now follow the new leader.'
            : 'Take the leader offline to watch requests reroute.';
    action.disabled = leader < 0 && phase !== 'lost';
  }
  function send(force = false) {
    if (traffic.length >= 26) return;
    const id = ++serial;
    traffic.push({ id, edge, stage: 0, age: 0, target: -1, live: force || id % 2 === 1, hit: false });
    nextTime = time + 2.12;
  }
  function release() {
    let offset = 0;
    for (const p of traffic)
      if (p.stage === 4) {
        p.stage = 1;
        p.age = -offset;
        offset += 0.24;
        p.target = leader;
      }
    lastElection = time;
    send(true);
  }
  function reconcile() {
    if (leader >= 0 && cities[leader].up && online() >= 3) {
      report();
      draw();
      return;
    }
    leader = candidate = -1;
    phase = online() < 3 ? 'lost' : 'wait';
    since = time;
    for (const p of traffic)
      if (p.stage === 1 || p.stage === 2) {
        p.stage = 4;
        p.target = -1;
        p.age = 0;
      }
    if (phase === 'wait' && !traffic.some((p) => p.stage === 4)) send(true);
    report();
    draw();
  }
  function toggle(i) {
    cities[i].up = !cities[i].up;
    hot = -1;
    reconcile();
  }
  function restore() {
    cities.forEach((n) => (n.up = true));
    reconcile();
  }
  action.onclick = () => (leader >= 0 ? toggle(leader) : restore());
  q('.more').onclick = () => {
    details = !details;
    q('.extra').hidden = !details;
    q('.map').classList.toggle('expanded', details);
    q('.more').setAttribute('aria-expanded', String(details));
    q('.more').textContent = details ? 'Less −' : 'More +';
  };
  q('.send').onclick = () => {
    send(true);
    if (paused && leader >= 0)
      q('.route').textContent = 'Lima → ' + places[edge].name + ' CDN → ' + cities[leader].name;
  };
  q('.restore').onclick = restore;
  q('.clear').onclick = () => {
    places.forEach((p) => (p.warm = false));
    send();
    traffic.at(-1).live = false;
  };
  function update(dt) {
    const age = time - since;
    if (phase === 'wait' && age >= 0.85) {
      candidate = cities.findIndex((n) => n.up);
      phase = 'vote';
      since = time;
      report();
    } else if (phase === 'vote' && age >= 1) {
      phase = 'reply';
      since = time;
      report();
    } else if (phase === 'reply' && age >= 1 && online() >= 3) {
      leader = candidate;
      candidate = -1;
      phase = 'steady';
      since = time;
      release();
      report();
    }
    if (time >= nextTime) {
      if (traffic.length < 18) send();
      else {
        if (places[edge].warm && traffic.length < 26) {
          send();
          traffic.at(-1).live = false;
        }
        nextTime = time + 2.12;
      }
    }
    for (const p of traffic) {
      if (p.stage === 4) continue;
      p.age += dt;
      const duration = p.stage === 0 || p.stage === 3 ? 1.23 : 1.85;
      if (p.age < duration) continue;
      p.age -= duration;
      if (p.stage === 0) {
        p.hit = !p.live && places[p.edge].warm;
        p.stage = p.hit ? 3 : leader < 0 ? 4 : 1;
        p.target = leader;
        if (p.stage === 4) report();
      } else if (p.stage === 1) p.stage = 2;
      else if (p.stage === 2) {
        if (!p.live) places[p.edge].warm = true;
        p.stage = 3;
      } else p.stage = 5;
    }
    traffic = traffic.filter((p) => p.stage !== 5);
    if (leader >= 0 && time - lastElection >= 4 && time - lastElection - dt < 4) report();
  }
  function place(n, project) {
    [n.x, n.y] = project(n.l, n.b);
    n.btn.style.transform =
      'translate3d(' + ((n.x * viewW) / 720 - 22) + 'px,' + ((n.y * viewH) / 643 - 22) + 'px,0)';
  }
  let viewW = 0,
    viewH = 0;
  function route(a, b, bend) {
    const dx = b.x - a.x,
      dy = b.y - a.y,
      len = max(1, Math.hypot(dx, dy)),
      height = min(84, len * 0.225) * bend;
    const u = (-dy / len) * height,
      v = (dx / len) * height;
    return (f) => {
      const c = 4 * f * (1 - f);
      return [a.x + dx * f + u * c, a.y + dy * f + v * c];
    };
  }
  function wire(path, c, alpha, w) {
    g.beginPath();
    for (let j = 0; j <= 40; j++) g.lineTo(...path(j / 40));
    g.strokeStyle = c;
    g.globalAlpha = alpha;
    g.lineWidth = w;
    g.stroke();
  }
  function comet(path, f, color, back) {
    if (f < 0) return;
    const motion = (s) => s - (0.68 * sin(tau * s)) / tau;
    const loc = (s) => path(back ? 1 - motion(s) : motion(s));
    const k = min(1, f * 10, (1 - f) * 10);
    g.lineCap = 'round';
    let a = loc(f);
    for (let j = 1; j <= 26; j++) {
      let u = f - j * 0.0075;
      if (u < 0) break;
      const b = loc(u),
        r = 1 - j / 27;
      g.beginPath();
      g.moveTo(...a);
      g.lineTo(...b);
      g.globalAlpha = (0.12 + 0.86 * r) * k;
      g.strokeStyle = color;
      g.lineWidth = 1 + 7 * r * r;
      g.stroke();
      a = b;
    }
    const [cx, cy] = loc(f);
    glow(cx, cy, 32, color, 0.92 * k);
    dot(cx, cy, 8.7, color, 0.92 * k);
    dot(cx, cy, 5.7, white, k);
    g.lineCap = 'butt';
  }
  function drawTraffic(project) {
    places.forEach((p) => place(p, project));
    const user = places[0];
    const leg = (i, j) =>
      j < 0
        ? route(user, places[i], i === 2 ? -1 : -1.15)
        : route(places[i], cities[j], i === 1 ? 1 : -1);
    const paths = [leg(edge, -1)];
    if (leader >= 0) paths.push(leg(edge, leader));
    for (const path of paths) {
      wire(path, '#02121a', 0.65, 5);
      wire(path, mint, 0.53, 2);
    }
    for (const p of traffic) {
      if (p.stage === 4) {
        const a = places[p.edge];
        ring(a.x, a.y, 24 + 5 * sin(time * 3.5), gold, 0.62, 2);
        continue;
      }
      const first = p.stage === 0 || p.stage === 3,
        path = leg(p.edge, first ? -1 : p.target),
        reverse = p.stage >= 2,
        f = p.age / (first ? 1.23 : 1.85),
        color = reverse ? '#ffcc7a' : mint;
      if (p.edge !== edge) wire(path, color, 0.3, 1.8);
      comet(path, f, color, reverse);
    }
    places.forEach(({ x, y, warm }, i) => {
      let c = i === 0 ? white : i === edge ? mint : blue,
        r = i === 0 ? 21 : i === edge ? 15 : 9;
      glow(x, y, 29, c, 0.45);
      if (!i) {
        dot(x, y, r, '#091a28', 1);
        ring(x, y, r, c, 1, 2);
        dot(x, y - 6, 6, c, 1);
        g.beginPath();
        g.arc(x, y + 12, 11, PI, tau);
        g.lineWidth = 3;
        g.strokeStyle = c;
        g.stroke();
      } else {
        g.save();
        g.translate(x, y);
        g.rotate(PI / 4);
        g.globalAlpha = 1;
        g.fillStyle = '#051d2a';
        g.strokeStyle = c;
        g.lineWidth = 3;
        g.fillRect(-r * 0.75, -r * 0.75, r * 1.5, r * 1.5);
        g.strokeRect(-r * 0.75, -r * 0.75, r * 1.5, r * 1.5);
        if (warm) dot(0, 0, 5, mint, 1);
        g.restore();
      }
    });
  }
  function dot(a, b, r, c, f) {
    g.globalAlpha = f;
    g.fillStyle = c;
    g.beginPath();
    g.arc(a, b, r, 0, tau);
    g.fill();
  }
  function ring(a, b, r, c, f, w = 1) {
    g.globalAlpha = f;
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    g.arc(a, b, r, 0, tau);
    g.stroke();
  }
  function glow(a, b, r, c, f) {
    let grad = g.createRadialGradient(a, b, 0, a, b, r);
    grad.addColorStop(0, c);
    grad.addColorStop(1, c + '00');
    g.globalAlpha = f;
    g.fillStyle = grad;
    g.fillRect(a - r, b - r, 2 * r, 2 * r);
  }
  function draw() {
    if (!canvas.width) return;
    g.clearRect(0, 0, 720, 643);
    const lon = (-32 + 4.5 * sin(time * 0.21) + 10 * x) * rad,
      lat = (14 + 2 * cos(time * 0.16) - 6 * y) * rad,
      cl = cos(lon),
      sl = sin(lon),
      cc = cos(lat),
      ss = sin(lat);
    function project(l, b) {
      let u = cos(b) * sin(l - lon),
        v = cos(b) * cos(l - lon);
      return [X + R * u, Y - R * (sin(b) * cc - v * ss)];
    }
    glow(X, Y, 319, '#4fb3ce', 0.19);
    const ocean = g.createRadialGradient(228, 153, 23, X, Y, R);
    ocean.addColorStop(0, '#143743');
    ocean.addColorStop(0.63, '#09232e');
    ocean.addColorStop(0.89, '#06161e');
    ocean.addColorStop(0.98, '#102c36');
    ocean.addColorStop(1, '#1b4350');
    dot(X, Y, R, ocean, 1);
    ring(X, Y, R, blue, 0.36, 1.5);
    g.save();
    g.translate(X, Y);
    g.lineWidth = 1;
    g.strokeStyle = blue;
    g.globalAlpha = 0.115;
    for (let b = -75; b <= 75; b += 15) {
      g.beginPath();
      let on = false;
      for (let l = -150; l <= 100; l += 2) {
        if (sin(b * rad) * ss + cos(b * rad) * cos(l * rad - lon) * cc <= 0) {
          on = false;
          continue;
        }
        let [u, v] = project(l * rad, b * rad);
        if (on) g.lineTo(u - X, v - Y);
        else g.moveTo(u - X, v - Y);
        on = true;
      }
      g.stroke();
    }
    for (let l = -135; l < 90; l += 15) {
      g.beginPath();
      let on = false;
      for (let b = -89; b < 90; b += 2) {
        if (sin(b * rad) * ss + cos(b * rad) * cos(l * rad - lon) * cc <= 0) {
          on = false;
          continue;
        }
        let [u, v] = project(l * rad, b * rad);
        if (on) g.lineTo(u - X, v - Y);
        else g.moveTo(u - X, v - Y);
        on = true;
      }
      g.stroke();
    }
    g.restore();
    g.fillStyle = '#89ccdb';
    for (const [u, v, w, f] of points) {
      let z = u * sl + w * cl,
        k = z * cc + v * ss;
      if (k < 0.015) continue;
      const sx = u * cl - w * sl,
        sy = v * cc - z * ss;
      g.globalAlpha = (0.24 + f * 0.3) * min(1, k * 4) * (0.81 + 0.17 * (sy - sx));
      let r = 1.45 + k * 1.74;
      g.fillRect(X + R * sx - r * 0.5, Y - R * sy - r * 0.5, r, r);
    }
    cities.forEach((n) => place(n, project));
    const id = leader >= 0 ? leader : candidate;
    if (id >= 0)
      cities.forEach((n, i) => {
        if (i === id || !n.up) return;
        let path = route(cities[id], n, -0.8),
          normal = phase === 'steady';
        let c = normal ? blue : phase === 'vote' ? purple : gold;
        wire(path, c, normal ? (hot === i ? 0.64 : 0.26) : 0.7, normal ? 1.25 : 2.1);
        let u = normal ? ((time - since) * 0.38 + i * 0.18) % 1 : min(1, time - since);
        if (normal) {
          const [a, b] = path(u);
          dot(a, b, 2.8, c, 0.76 * sin(PI * u));
        } else comet(path, u, c, phase === 'reply');
      });
    drawTraffic(project);
    cities.forEach((n, i) => {
      let c = !n.up ? red : leader === i ? gold : candidate === i ? purple : blue;
      const r = i === hot ? 13 : i === leader || i === candidate ? 11 : 8;
      glow(n.x, n.y, 31, c, i === leader ? 0.63 : 0.28);
      if (i === leader || i === hot || i === candidate) {
        let p = (time * 0.44 + i * 0.17) % 1;
        ring(n.x, n.y, r + 24 * p, c, 0.62 * (1 - p), 1.7);
      }
      dot(n.x, n.y, r, '#06111a', 1);
      ring(n.x, n.y, r, c, 1, 2.25);
      if (n.up) dot(n.x, n.y, r * 0.5, c, 1);
      else {
        g.beginPath();
        g.moveTo(n.x - 4, n.y - 4);
        g.lineTo(n.x + 4, n.y + 4);
        g.moveTo(n.x + 4, n.y - 4);
        g.lineTo(n.x - 4, n.y + 4);
        g.stroke();
      }
    });
  }
  const limited = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
  let vx = 0,
    vy = 0,
    interval = limited ? 1000 / 30 : 1000 / 60,
    cost = 0;
  function tick(now) {
    if (now - prev < interval - 1) {
      frame = requestAnimationFrame(tick);
      return;
    }
    const costStart = performance.now();
    const dt = max(0, min(0.08, (now - prev) / 1000));
    prev = now;
    time += dt;
    const rate = 9,
      decay = Math.exp(-rate * dt);
    const ax = vx + rate * (x - px),
      ay = vy + rate * (y - py);
    x = px + (x - px + ax * dt) * decay;
    y = py + (y - py + ay * dt) * decay;
    vx = (vx - rate * ax * dt) * decay;
    vy = (vy - rate * ay * dt) * decay;
    update(dt);
    draw();
    cost = 0.92 * cost + 0.08 * (performance.now() - costStart);
    if (cost > 8) interval = 1000 / 30;
    frame = requestAnimationFrame(tick);
  }
  function resize() {
    viewW = stage.clientWidth;
    viewH = stage.clientHeight;
    let d = min(devicePixelRatio || 1, limited ? 1.25 : 1.75);
    canvas.width = viewW * d;
    canvas.height = viewH * d;
    g.setTransform(canvas.width / 720, 0, 0, canvas.height / 643, 0, 0);
    draw();
  }
  function settle() {
    if (!paused) return;
    for (let n = 0; n < 3 && ['wait', 'vote', 'reply'].includes(phase); n++) {
      time += 1.1;
      update(1.1);
    }
    report();
    draw();
  }
  stage.closest('.map').addEventListener('click', () => {
    if (paused) queueMicrotask(settle);
  });
  function play() {
    cancelAnimationFrame(frame);
    settle();
    pause.textContent = paused ? '▶ Play' : 'Ⅱ Pause';
    prev = performance.now();
    if (visible && !paused && !document.hidden) frame = requestAnimationFrame(tick);
  }
  document.addEventListener('visibilitychange', play);
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (e) => {
    paused = e.matches;
    play();
  });
  stage.onpointermove = (e) => {
    let r = stage.getBoundingClientRect();
    px = (2 * (e.clientX - r.left)) / r.width - 1;
    py = (2 * (e.clientY - r.top)) / r.height - 1;
  };
  stage.onpointerleave = () => {
    px = py = 0;
  };
  pause.onclick = () => {
    paused = !paused;
    play();
  };
  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    play();
  }).observe(stage);
  send(true);
  traffic[0].age = 0.62;
  resize();
  report();
  play();
})();

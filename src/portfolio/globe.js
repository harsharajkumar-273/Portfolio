import earth from './earth.json';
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
    blue = () => (document.documentElement.dataset.mode==='dark'?'#a5c8aa':'#246048'),
    gold = () => (document.documentElement.dataset.mode==='dark'?'#ecb182':'#a35119'),
    red = () => (document.documentElement.dataset.mode==='dark'?'#f3977c':'#b32121'),
    white = () => (document.documentElement.dataset.mode==='dark'?'#ecede8':'#163e31');
  // Sampled on an equal-distance grid from Natural Earth 1:50m land polygons.
  const points=[];
  for(let i=0;i<earth.length;i+=2) {
    const l=earth[i]*rad/100,b=earth[i+1]*rad/100;
    points.push([sin(l)*cos(b),sin(b),cos(l)*cos(b),.61+.38*sin(i*31.92)]);
  }
  let yaw=0,pitch=0,drag=null,spin=0,tilt=0,returning=false;
  const reset=q('.home-view');
  const clampPitch=a=>max(-104,min(76,a));
  function home(){
    spin=tilt=px=py=0;
    returning=true;
    yaw=((yaw+180)%360+360)%360-180;
    if(paused){yaw=pitch=x=y=0;returning=false;draw()}
  }
  reset.onclick=home;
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
  const mint = () => (document.documentElement.dataset.mode==='dark'?'#ecb182':'#c45014'),
    purple = () => (document.documentElement.dataset.mode==='dark'?'#f2c48c':'#793a5c'),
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
    ['Tokyo',139.7,35.7],['Singapore',103.8,1.3],['Sydney',151.2,-33.9],['Honolulu',-157.8,21.3],['Mumbai',72.9,19.1],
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
    [n.x,n.y,n.z]=project(n.l,n.b);
    n.front=n.z>.045;
    if(n.btn.hidden===n.front)n.btn.hidden=!n.front;
    if(!n.front)return;
    n.btn.style.transform =
      'translate3d(' + ((n.x * viewW) / 720 - 22) + 'px,' + ((n.y * viewH) / 643 - 22) + 'px,0)';
  }
  let viewW = 0,
    viewH = 0;
  function route(a, b, bend) {
    const x1=(a.x-X)/R,y1=(a.y-Y)/R,x2=(b.x-X)/R,y2=(b.y-Y)/R;
    const theta=Math.acos(max(-1,min(1,x1*x2+y1*y2+a.z*b.z)));
    const scale=1/max(.00001,sin(theta));
    return f=>{
      const u=sin(theta*(1-f))*scale,v=sin(theta*f)*scale;
      const z=a.z*u+b.z*v;
      const h=1+sin(PI*f)*min(.12,theta*.095)*Math.abs(bend);
      return [X+R*(x1*u+x2*v)*h,Y+R*(y1*u+y2*v)*h,z];
    };
  }
  function wire(path, c, alpha, w) {
    g.beginPath();
    let on=false;
    for(let j=0;j<=54;j++){
      const [x,y,z]=path(j/54);
      if(z<=0){on=false;continue}
      if(on)g.lineTo(x,y);else g.moveTo(x,y);
      on=true
    }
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
    let a = loc(f); if(a[2]<=0)return;
    for (let j = 1; j <= 26; j++) {
      let u = f - j * 0.0075;
      if (u < 0) break;
      const b = loc(u),
        r = 1 - j / 27; if(b[2]<=0)break;
      g.beginPath();
      g.moveTo(...a);
      g.lineTo(...b);
      g.globalAlpha = (0.12 + 0.86 * r) * k;
      g.strokeStyle = color;
      g.lineWidth = 1.2 + 9 * r * r;
      g.stroke();
      a = b;
    }
    const [cx, cy] = loc(f);
    glow(cx, cy, 26, color, 0.64 * k);
    dot(cx, cy, 10.2, color, 1 * k);
    dot(cx, cy, 4.4, "#fffaf0", k);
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
      wire(path, (document.documentElement.dataset.mode==='dark'?'#181a19':'#fcfcf7'), 0.65, 5);
      wire(path, mint(), 0.78, 2.6);
    }
    for (const p of traffic) {
      if (p.stage === 4) {
        const a = places[p.edge];
        if(a.front)ring(a.x, a.y, 24 + 5 * sin(time * 3.5), gold(), 0.62, 2);
        continue;
      }
      const first = p.stage === 0 || p.stage === 3,
        path = leg(p.edge, first ? -1 : p.target),
        reverse = p.stage >= 2,
        f = p.age / (first ? 1.23 : 1.85),
        color = reverse ? (document.documentElement.dataset.mode==='dark'?'#b4dbba':'#146344') : mint();
      if (p.edge !== edge) wire(path, color, 0.3, 1.8);
      comet(path, f, color, reverse);
    }
    places.forEach(({ x, y, warm,front }, i) => { if(!front)return;
      let c = i === 0 ? white() : i === edge ? mint() : blue(),
        r = i === 0 ? 21 : i === edge ? 15 : 9;
      glow(x, y, 29, c, 0.45);
      if (!i) {
        dot(x, y, r, (document.documentElement.dataset.mode==='dark'?'#202321':'#fffaf0'), 1);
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
        g.fillStyle = (document.documentElement.dataset.mode==='dark'?'#202321':'#fffaf0');
        g.strokeStyle = c;
        g.lineWidth = 3;
        g.fillRect(-r * 0.75, -r * 0.75, r * 1.5, r * 1.5);
        g.strokeRect(-r * 0.75, -r * 0.75, r * 1.5, r * 1.5);
        if (warm) dot(0, 0, 5, mint(), 1);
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
    if(document.documentElement.dataset.mode==='dark'){if(r>300)return; f*=.32;r*=.77}
    let grad = g.createRadialGradient(a, b, 0, a, b, r);
    grad.addColorStop(0, c);
    grad.addColorStop(1, c + '00');
    g.globalAlpha = f;
    g.fillStyle = grad;
    g.fillRect(a - r, b - r, 2 * r, 2 * r);
  }
  window.addEventListener('themechange',()=>draw());
  function draw() {
    if (!canvas.width) return;
    g.clearRect(0, 0, 720, 643);
    const lon = (-32 + yaw + 2 * sin(time * 0.21) + 5 * x) * rad,
      lat = max(-90,min(90,14+pitch+1.5*cos(time*.16)-3*y)) * rad,
      cl = cos(lon),
      sl = sin(lon),
      cc = cos(lat),
      ss = sin(lat);
    function project(l, b) {
      let u = cos(b) * sin(l - lon),
        v = cos(b) * cos(l - lon);
      return [X + R * u, Y - R * (sin(b) * cc - v * ss),sin(b)*ss+v*cc];
    }
    glow(X, Y, 319, (document.documentElement.dataset.mode==='dark'?'#667e6b':'#96b39d'), 0.19);
    const ocean = g.createRadialGradient(228, 153, 23, X, Y, R);
    ocean.addColorStop(0, (document.documentElement.dataset.mode==='dark'?'#40554a':'#fffffc'));
    ocean.addColorStop(0.63, (document.documentElement.dataset.mode==='dark'?'#2e3b34':'#e6eee4'));
    ocean.addColorStop(0.89, (document.documentElement.dataset.mode==='dark'?'#1e2722':'#cadacb'));
    ocean.addColorStop(0.98, (document.documentElement.dataset.mode==='dark'?'#2e3b34':'#96b19e'));
    ocean.addColorStop(1, (document.documentElement.dataset.mode==='dark'?'#667e6b':'#357058'));
    dot(X, Y, R, ocean, 1);
    ring(X, Y, R, blue(), 0.36, 1.5);
    g.save();
    g.translate(X, Y);
    g.lineWidth = 1;
    g.strokeStyle = blue();
    g.globalAlpha = 0.115;
    for (let b = -75; b <= 75; b += 15) {
      g.beginPath();
      let on = false;
      for (let l = -180; l <= 180; l += 2) {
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
    for (let l = -180; l < 180; l += 15) {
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
    g.fillStyle = (document.documentElement.dataset.mode==='dark'?'#b4ceac':'#205d40');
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
        let c = normal ? blue() : phase === 'vote' ? purple() : gold();
        wire(path, c, normal ? (hot === i ? 0.86 : 0.47) : 0.7, normal ? 1.7 : 2.1);
        let u = normal ? ((time - since) * 0.38 + i * 0.18) % 1 : min(1, time - since);
        if (normal) {
          const [a,b,z] = path(u);if(z<=0)return;
          dot(a, b, 2.8, c, 0.76 * sin(PI * u));
        } else comet(path, u, c, phase === 'reply');
      });
    drawTraffic(project);
    cities.forEach((n, i) => {
      if(!n.front)return;let c = !n.up ? red() : leader === i ? gold() : candidate === i ? purple() : blue();
      const r = i === hot ? 13 : i === leader || i === candidate ? 11 : 8;
      glow(n.x, n.y, 31, c, i === leader ? 0.63 : 0.28);
      if (i === leader || i === hot || i === candidate) {
        let p = (time * 0.44 + i * 0.17) % 1;
        ring(n.x, n.y, r + 24 * p, c, 0.62 * (1 - p), 1.7);
      }
      dot(n.x, n.y, r, (document.documentElement.dataset.mode==='dark'?'#181a19':'#fffaf0'), 1);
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
    if(returning){
      const ease=Math.exp(-8*dt);
      yaw*=ease;pitch*=ease;
      if(Math.abs(yaw)+Math.abs(pitch)<.04){yaw=pitch=0;returning=false}
    }else if(!drag){
      yaw+=spin*dt;pitch=clampPitch(pitch+tilt*dt);
      spin*=Math.exp(-5.7*dt);tilt*=Math.exp(-5.7*dt);
    }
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
  const surface=q('canvas');
  surface.onpointerdown=e=>{
    if(e.button!==0||drag)return;
    surface.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp};
    returning=false;spin=tilt=px=py=0;
    surface.classList.add('held');
  };
  stage.onpointermove=e=>{
    const r=stage.getBoundingClientRect();
    if(drag){
      if(drag.id!==e.pointerId)return;
      const dt=max(8,e.timeStamp-drag.t);
      const dx=(drag.x-e.clientX)*178/r.width,dy=(e.clientY-drag.y)*152/r.height;
      yaw+=dx;pitch=clampPitch(pitch+dy);
      spin=spin*.55+.45*max(-260,min(260,dx*1000/dt));
      tilt=tilt*.55+.45*max(-165,min(165,dy*1000/dt));
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp};
      if(paused)draw();
    }else if(e.pointerType==='mouse'&&!returning){
      px=2*(e.clientX-r.left)/r.width-1;py=2*(e.clientY-r.top)/r.height-1;
    }
  };
  surface.onlostpointercapture=surface.onpointerup=surface.onpointercancel=e=>{
    if(!drag||drag.id!==e.pointerId)return;
    if(paused||e.timeStamp-drag.t>80||e.type==='pointercancel')spin=tilt=0;
    drag=null;surface.classList.remove('held');
  };
  surface.onkeydown=e=>{
    if(e.key==='Home'){e.preventDefault();home();return}
    if(!['ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(e.key))return;
    e.preventDefault();spin=tilt=0;returning=false;
    const step=e.shiftKey?45:15;
    yaw+=step*((e.key==='ArrowRight')-(e.key==='ArrowLeft'));
    pitch=clampPitch(pitch+step*((e.key==='ArrowUp')-(e.key==='ArrowDown')));
    draw()
  };
  action.addEventListener('click',()=>{if(Math.abs(yaw)+Math.abs(pitch)>18)home()});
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

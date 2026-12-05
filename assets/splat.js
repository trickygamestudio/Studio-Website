// Paint splats on the hero floor. Tap or click to add one.
(function () {
  var canvas = document.getElementById('splat-floor');
  if (!canvas || !canvas.getContext) return;
  var hero = canvas.parentElement;
  var ctx = canvas.getContext('2d');
  var COLORS = ['#EF476F', '#FFD166', '#06D6A0', '#118AB2'];
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var splats = [];
  var MAX = 70;
  var w = 0, h = 0, colorIndex = 0, animating = false;

  function rng(seed) {
    return function () {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
  }

  // Each splat stores its shape once so redraws stay identical.
  function makeSplat(x, y, size, color, seed) {
    var r = rng(seed);
    var n = 40, edge = [];
    var a1 = r() * 6, a2 = r() * 6;
    for (var i = 0; i < n; i++) {
      var t = (i / n) * Math.PI * 2;
      edge.push(1 + 0.1 * Math.sin(5 * t + a1) + 0.07 * Math.sin(9 * t + a2) + (r() - 0.5) * 0.08);
    }
    var drops = [];
    var count = 6 + Math.floor(r() * 7);
    for (var j = 0; j < count; j++) {
      var ang = r() * Math.PI * 2;
      var dist = 1.15 + r() * 0.75;
      drops.push({ a: ang, d: dist, s: 0.05 + r() * 0.13, stretch: r() < 0.35 });
    }
    return { x: x, y: y, size: size, color: color, edge: edge, drops: drops, born: performance.now() };
  }

  function easeOutBack(t) {
    var c = 1.6;
    return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
  }

  function drawSplat(s, now) {
    var t = reduce ? 1 : Math.min(1, (now - s.born) / 260);
    var k = reduce ? 1 : easeOutBack(t);
    var base = Math.min(w, h);
    var R = s.size * base * k;
    var cx = s.x * w, cy = s.y * h;
    ctx.fillStyle = s.color;
    ctx.beginPath();
    for (var i = 0; i <= s.edge.length; i++) {
      var idx = i % s.edge.length;
      var a = (idx / s.edge.length) * Math.PI * 2;
      var px = cx + Math.cos(a) * R * s.edge[idx];
      var py = cy + Math.sin(a) * R * s.edge[idx];
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    for (var j = 0; j < s.drops.length; j++) {
      var d = s.drops[j];
      var dr = R * d.s;
      var dx = cx + Math.cos(d.a) * R * d.d;
      var dy = cy + Math.sin(d.a) * R * d.d;
      ctx.beginPath();
      if (d.stretch) {
        ctx.ellipse(dx, dy, dr * 2.2, dr * 0.8, d.a, 0, Math.PI * 2);
      } else {
        ctx.arc(dx, dy, dr, 0, Math.PI * 2);
      }
      ctx.fill();
    }
    return t < 1;
  }

  function render() {
    var now = performance.now();
    ctx.clearRect(0, 0, w, h);
    var busy = false;
    for (var i = 0; i < splats.length; i++) {
      if (now >= splats[i].born && drawSplat(splats[i], now)) busy = true;
      if (now < splats[i].born) busy = true;
    }
    if (busy) requestAnimationFrame(render); else animating = false;
  }

  function kick() {
    if (!animating) { animating = true; requestAnimationFrame(render); }
  }

  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = hero.clientWidth; h = hero.clientHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    kick();
  }

  function nextColor() {
    var c = COLORS[colorIndex % COLORS.length];
    colorIndex++;
    return c;
  }

  function add(x, y, size, delay) {
    var s = makeSplat(x, y, size, nextColor(), Math.floor(Math.random() * 1e9));
    s.born += delay || 0;
    splats.push(s);
    if (splats.length > MAX) splats.shift();
    kick();
  }

  // Opening layout: splats around the edges, clear of the headline.
  var wide = [
    [0.86, 0.24, 0.13], [0.72, 0.64, 0.07], [0.94, 0.82, 0.10],
    [0.60, 0.12, 0.05], [0.80, 0.47, 0.04], [0.46, 0.90, 0.03]
  ];
  var narrow = [[0.96, 0.24, 0.15], [0.94, 0.88, 0.11], [0.72, 0.10, 0.05]];
  resize();
  var opening = w < 640 ? narrow : wide;
  opening.forEach(function (p, i) { add(p[0], p[1], p[2], reduce ? 0 : 150 + i * 140); });

  hero.addEventListener('pointerdown', function (e) {
    if (e.target.closest('a, button')) return;
    var rect = hero.getBoundingClientRect();
    add((e.clientX - rect.left) / w, (e.clientY - rect.top) / h, 0.05 + Math.random() * 0.06, 0);
  });

  var t;
  window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(resize, 120); });
})();

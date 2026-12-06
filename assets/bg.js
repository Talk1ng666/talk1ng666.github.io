/* 动态背景：星云渐变 + 粒子网络。
   纯 canvas，无依赖；低功耗（可见时 60fps，隐藏标签页自动暂停），
   系统开启"减少动态效果"时完全不启动。 */

(function () {
  'use strict';

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;

  var canvas = document.getElementById('bg');
  if (!canvas) return;

  var ctx = canvas.getContext('2d');
  if (!ctx) return;

  var TEAL = '78, 201, 176';
  var BLUE = '88, 166, 255';

  var dpr = Math.min(2, window.devicePixelRatio || 1);
  var W = 0;
  var H = 0;
  var particles = [];
  var running = true;
  var rafId = 0;
  var last = 0;
  var t = 0;

  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    build();
  }

  function build() {
    var small = W < 720;
    var count = small ? 26 : 54;
    particles = [];
    for (var i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.16,
        vy: (Math.random() - 0.5) * 0.16,
        r: Math.random() * 1.6 + 0.6
      });
    }
  }

  function nebula(x, y, rx, ry, color, alpha) {
    var g = ctx.createRadialGradient(x, y, 0, x, y, Math.max(rx, ry));
    g.addColorStop(0, 'rgba(' + color + ',' + alpha + ')');
    g.addColorStop(1, 'rgba(' + color + ',0)');
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, ry / Math.max(rx, ry));
    ctx.translate(-x, -y);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, Math.max(rx, ry), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function frame(now) {
    if (!running) return;
    if (!last) last = now;
    var dt = Math.min(48, now - last);
    last = now;
    t += dt / 1000;

    ctx.clearRect(0, 0, W, H);

    /* 缓慢漂移的两团星云 */
    nebula(
      W * (0.22 + 0.05 * Math.sin(t * 0.13)),
      H * (0.18 + 0.04 * Math.cos(t * 0.11)),
      W * 0.55, H * 0.45, TEAL, 0.075
    );
    nebula(
      W * (0.80 + 0.045 * Math.cos(t * 0.09)),
      H * (0.30 + 0.05 * Math.sin(t * 0.12)),
      W * 0.5, H * 0.42, BLUE, 0.065
    );

    /* 粒子 */
    var linkDist = W < 720 ? 96 : 132;
    var i;
    for (i = 0; i < particles.length; i++) {
      var p = particles[i];
      p.x += p.vx * (dt / 16);
      p.y += p.vy * (dt / 16);
      if (p.x < -20) p.x = W + 20;
      if (p.x > W + 20) p.x = -20;
      if (p.y < -20) p.y = H + 20;
      if (p.y > H + 20) p.y = -20;
    }

    /* 连线 */
    ctx.lineWidth = 1;
    for (i = 0; i < particles.length; i++) {
      for (var j = i + 1; j < particles.length; j++) {
        var a = particles[i];
        var b = particles[j];
        var dx = a.x - b.x;
        var dy = a.y - b.y;
        var d2 = dx * dx + dy * dy;
        if (d2 > linkDist * linkDist) continue;
        var alpha = (1 - Math.sqrt(d2) / linkDist) * 0.16;
        ctx.strokeStyle = 'rgba(' + TEAL + ',' + alpha.toFixed(3) + ')';
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }

    /* 点 */
    for (i = 0; i < particles.length; i++) {
      var q = particles[i];
      ctx.fillStyle = 'rgba(' + TEAL + ',0.55)';
      ctx.beginPath();
      ctx.arc(q.x, q.y, q.r, 0, Math.PI * 2);
      ctx.fill();
    }

    rafId = window.requestAnimationFrame(frame);
  }

  function start() {
    if (running) return;
    running = true;
    last = 0;
    rafId = window.requestAnimationFrame(frame);
  }

  function stop() {
    running = false;
    window.cancelAnimationFrame(rafId);
  }

  window.addEventListener('resize', function () {
    window.clearTimeout(resize._t);
    resize._t = window.setTimeout(resize, 180);
  }, { passive: true });

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stop();
    else start();
  });

  resize();
  rafId = window.requestAnimationFrame(frame);
})();

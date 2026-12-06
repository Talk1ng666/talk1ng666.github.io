/* 动态背景：旋转螺旋涡流（参考 Steam 个人资料的红黑螺旋）。
   纯 canvas、无依赖；标签页隐藏时暂停；系统开启"减少动态效果"时不启动。 */

(function () {
  'use strict';

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;

  var canvas = document.getElementById('bg');
  if (!canvas) return;
  var ctx = canvas.getContext('2d');
  if (!ctx) return;

  /* 两条臂用两种色，靠中轴混合出红 → 橙的过渡 */
  var ARM_COLORS = ['255, 62, 84', '255, 128, 74', '214, 40, 96'];

  var dpr = Math.min(2, window.devicePixelRatio || 1);
  var W = 0, H = 0, cx = 0, cy = 0, maxR = 0;
  var running = true, rafId = 0, last = 0, t = 0;

  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx = W * 0.5;
    cy = H * 0.44;
    maxR = Math.hypot(W, H) * 0.62;
  }

  function frame(now) {
    if (!running) return;
    if (!last) last = now;
    var dt = Math.min(48, now - last);
    last = now;
    t += dt / 1000;

    ctx.clearRect(0, 0, W, H);

    /* 中心光晕，缓慢呼吸 */
    var pulse = 0.10 + 0.03 * Math.sin(t * 0.6);
    var g = ctx.createRadialGradient(cx, cy, 0, cx, cy, maxR * 0.62);
    g.addColorStop(0, 'rgba(255, 62, 84,' + pulse.toFixed(3) + ')');
    g.addColorStop(0.45, 'rgba(214, 40, 96,' + (pulse * 0.45).toFixed(3) + ')');
    g.addColorStop(1, 'rgba(120, 10, 40, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    /* 螺旋臂 */
    var small = W < 720;
    var arms = 3;
    var perArm = small ? 90 : 150;
    var spin = t * 0.12;

    ctx.globalCompositeOperation = 'lighter';

    for (var a = 0; a < arms; a++) {
      var color = ARM_COLORS[a % ARM_COLORS.length];
      var offset = (Math.PI * 2 / arms) * a;
      for (var i = 0; i < perArm; i++) {
        var k = i / perArm;
        var theta = k * Math.PI * 5.2;
        var r = 14 * Math.exp(0.115 * theta);
        if (r > maxR) break;
        var ang = theta + offset + spin;
        var x = cx + Math.cos(ang) * r;
        var y = cy + Math.sin(ang) * r * 0.86;
        var falloff = 1 - r / maxR;
        var alpha = falloff * falloff * 0.30;
        var size = 0.8 + falloff * 2.1;
        ctx.fillStyle = 'rgba(' + color + ',' + alpha.toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.globalCompositeOperation = 'source-over';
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

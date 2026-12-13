/* 轻量交互层：滚动揭示、进度条、卡片聚光。无依赖，约 3KB。 */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 标记：只有 JS 可用时才做入场动画，避免脚本失败导致空白 */
  if (!reduce) root.classList.add('js-anim');

  /* ---------- 顶部滚动进度条 ---------- */
  var bar = document.createElement('div');
  bar.className = 'scroll-progress';
  document.body.appendChild(bar);

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      var h = document.documentElement;
      var max = h.scrollHeight - h.clientHeight;
      var ratio = max > 0 ? Math.min(1, h.scrollTop / max) : 0;
      bar.style.transform = 'scaleX(' + ratio + ')';
      if (nav) nav.classList.toggle('scrolled', h.scrollTop > 12);
      ticking = false;
    });
  }

  var nav = document.querySelector('.nav');
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- 滚动揭示 ---------- */
  var targets = document.querySelectorAll(
    '.hero, .section, .card, .portal-card, .track, .log li, .paths li, .today-row'
  );

  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    targets.forEach(function (el, i) {
      el.classList.add('reveal');
      /* 同一组内的元素错开一点点 */
      var delay = (i % 4) * 70;
      el.style.transitionDelay = delay + 'ms';
      io.observe(el);
    });
  }

  /* ---------- 卡片聚光：鼠标位置写入 CSS 变量 ---------- */
  if (!reduce) {
    document.querySelectorAll('.card, .portal-card, .track').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var rect = el.getBoundingClientRect();
        el.style.setProperty('--mx', (e.clientX - rect.left) + 'px');
        el.style.setProperty('--my', (e.clientY - rect.top) + 'px');
      }, { passive: true });
    });
  }

  /* ---------- 复制邮箱等 ---------- */
  document.querySelectorAll('a.copy').forEach(function (el) {
    el.addEventListener('click', function (e) {
      e.preventDefault();
      var text = el.getAttribute('data-copy');
      var label = el.getAttribute('data-label') || el.textContent;
      var done = function () {
        el.textContent = '已复制 ✓';
        setTimeout(function () { el.textContent = label; }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, done);
      } else {
        var ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); } catch (err) {}
        ta.remove();
        done();
      }
    });
  });

  /* ---------- 数字滚动 ---------- */
  var counters = document.querySelectorAll('[data-count]');
  if (!reduce && counters.length && 'IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        cio.unobserve(el);
        var target = parseInt(el.getAttribute('data-count'), 10) || 0;
        var t0 = 0;
        var dur = 900;
        var frame = function (now) {
          if (!t0) t0 = now;
          var p = Math.min(1, (now - t0) / dur);
          var eased = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(target * eased);
          if (p < 1) window.requestAnimationFrame(frame);
        };
        window.requestAnimationFrame(frame);
      });
    }, { threshold: 0.4 });

    counters.forEach(function (c) { cio.observe(c); });
  }

  /* ---------- 首屏打字机 ---------- */
  if (!reduce) {
    document.querySelectorAll('[data-type]').forEach(function (el) {
      var full = el.getAttribute('data-type') || '';
      if (!full) return;

      var textNode = document.createTextNode('');
      var caret = document.createElement('span');
      caret.className = 'caret';
      el.textContent = '';
      el.appendChild(textNode);
      el.appendChild(caret);

      var i = 0;
      var speed = 38;
      setTimeout(function () {
        var timer = setInterval(function () {
          i += 1;
          textNode.nodeValue = full.slice(0, i);
          if (i >= full.length) {
            clearInterval(timer);
            caret.classList.add('done');
          }
        }, speed);
      }, 320);
    });
  }

  /* ---------- 本机路径：点一下全选 ---------- */
  document.querySelectorAll('.paths code').forEach(function (code) {
    code.title = '点击全选';
    code.addEventListener('click', function () {
      var r = document.createRange();
      r.selectNodeContents(code);
      var s = window.getSelection();
      s.removeAllRanges();
      s.addRange(r);
    });
  });

  /* ---------- 角落看板娘 ---------- */
  if (localStorage.getItem('dsh-mascot') !== 'off') {
    var mascot = document.createElement('div');
    mascot.className = 'mascot';
    mascot.innerHTML =
      '<div class="mascot-bubble" role="status"></div>' +
      '<img src="assets/mascot.webp" alt="看板娘" width="320" height="320" loading="lazy">' +
      '<button class="mascot-close" type="button" aria-label="关闭看板娘">×</button>';
    document.body.appendChild(mascot);

    var bubble = mascot.querySelector('.mascot-bubble');
    var closeBtn = mascot.querySelector('.mascot-close');
    var img = mascot.querySelector('img');
    var lines = [
      '咖啡要凉了哦。',
      '今天也把代码跑通了吗？',
      'STM32 的寄存器，再翻一遍？',
      '困了就去睡，别硬撑。',
      '四级单词还没背吧？',
      '写不出来就先画个流程图。'
    ];
    var idx = 0;
    var hideTimer = 0;

    function speak(text) {
      bubble.textContent = text;
      mascot.classList.add('talking');
      window.clearTimeout(hideTimer);
      hideTimer = window.setTimeout(function () {
        mascot.classList.remove('talking');
      }, 5000);
    }

    img.addEventListener('click', function () {
      speak(lines[idx % lines.length]);
      idx += 1;
    });

    closeBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      mascot.remove();
      localStorage.setItem('dsh-mascot', 'off');
    });

    if (!reduce) {
      window.setTimeout(function () {
        speak('我是看板娘，点我一下试试。');
      }, 4200);
    }
  }

  /* ---------- 点击涟漪 ---------- */
  if (!reduce) {
    document.querySelectorAll('.card, .portal-card, .track, .stat, .btn').forEach(function (el) {
      if (window.getComputedStyle(el).position === 'static') el.style.position = 'relative';
      el.addEventListener('pointerdown', function (e) {
        var rect = el.getBoundingClientRect();
        var size = Math.max(rect.width, rect.height) * 1.7;
        var span = document.createElement('span');
        span.className = 'ripple';
        span.style.width = size + 'px';
        span.style.height = size + 'px';
        span.style.left = (e.clientX - rect.left - size / 2) + 'px';
        span.style.top = (e.clientY - rect.top - size / 2) + 'px';
        el.appendChild(span);
        window.setTimeout(function () { span.remove(); }, 700);
      });
    });
  }

  /* ---------- 时钟（只影响门户页） ---------- */
  var clock = document.getElementById('clock');
  var dateEl = document.getElementById('today-date');
  if (clock || dateEl) {
    var days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    var now = new Date();
    var pad = function (n) { return n < 10 ? '0' + n : '' + n; };
    var h = now.getHours();
    var greeting = h < 6 ? '还没睡' : h < 11 ? '早上好' : h < 14 ? '中午好' : h < 18 ? '下午好' : h < 23 ? '晚上好' : '该收工了';

    var h1 = document.querySelector('.portal-hero h1');
    if (h1) h1.innerHTML = greeting + '，<span class="accent">田奥林</span>。';

    if (clock) {
      clock.textContent = now.getFullYear() + '.' + pad(now.getMonth() + 1) + '.' + pad(now.getDate()) +
        ' ' + days[now.getDay()] + ' ' + pad(h) + ':' + pad(now.getMinutes());
    }
    if (dateEl) {
      dateEl.textContent = now.getFullYear() + ' 年 ' + (now.getMonth() + 1) + ' 月 ' + now.getDate() + ' 日 · ' + days[now.getDay()];
    }
  }

  /* ---------- 代码对照切换 ---------- */
  var langBtns = document.querySelectorAll('.lang-btn');
  if (langBtns.length) {
    var panes = document.querySelectorAll('.code-pane, .bitmap');
    var pick = function (lang) {
      langBtns.forEach(function (b) {
        var on = b.getAttribute('data-lang') === lang;
        b.classList.toggle('is-on', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      panes.forEach(function (p) {
        p.hidden = p.getAttribute('data-pane') !== lang;
      });
    };
    langBtns.forEach(function (b) {
      b.addEventListener('click', function () { pick(b.getAttribute('data-lang')); });
    });
    pick('std');
  }

})();

/* =========================================================
   Shalu's New Year 2027 — app
   Vanilla JS. Reads window.SITE_CONFIG from js/config.js
   ========================================================= */
(function () {
  'use strict';
  var C = window.SITE_CONFIG;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var host = $('#stage-host');
  var nav = $('#nav');
  var dotsWrap = $('#dots');
  var prevBtn = $('#prevBtn');
  var nextBtn = $('#nextBtn');
  var toastEl = $('#toast');

  /* ---------- helpers ---------- */
  function pad2(n) { return n < 10 ? '0' + n : '' + n; }
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { toastEl.classList.remove('show'); }, 2400);
  }
  var PALETTE = ['#ff5c8a', '#ff8fb1', '#ffd28a', '#f3c27a', '#fff3e4', '#c77dff', '#ffb3c9'];

  /* ---------- FX canvas (ambient hearts + bursts) ---------- */
  var fx = (function () {
    var cv = $('#fx'), g = cv.getContext('2d');
    var W = 0, H = 0, DPR = 1;
    var parts = [];
    var lastAmb = 0;
    function resize() {
      DPR = Math.min(2, window.devicePixelRatio || 1);
      W = window.innerWidth; H = window.innerHeight;
      cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
      cv.style.width = W + 'px'; cv.style.height = H + 'px';
      g.setTransform(DPR, 0, 0, DPR, 0, 0);
    }
    window.addEventListener('resize', resize);
    resize();

    function heartPath(c, x, y, s, rot) {
      c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
      c.beginPath();
      c.moveTo(0, 0.32);
      c.bezierCurveTo(0, -0.05, -0.5, -0.3, -0.72, 0.0);
      c.bezierCurveTo(-1.02, 0.36, -0.5, 0.78, 0, 1.1);
      c.bezierCurveTo(0.5, 0.78, 1.02, 0.36, 0.72, 0.0);
      c.bezierCurveTo(0.5, -0.3, 0, -0.05, 0, 0.32);
      c.closePath(); c.fill(); c.restore();
    }
    function spawnAmbient() {
      if (parts.length > 42) return;
      parts.push({
        kind: 'heart', amb: true,
        x: Math.random() * W, y: H + 24,
        vx: (Math.random() - 0.5) * 0.25, vy: -(0.28 + Math.random() * 0.45),
        g: 0, drag: 1, size: 6 + Math.random() * 11,
        rot: (Math.random() - 0.5) * 0.6, vr: (Math.random() - 0.5) * 0.01,
        sway: 0.3 + Math.random() * 0.8, phase: Math.random() * 6.28,
        color: ['#ff8fb1', '#ffb3c9', '#ffd28a', '#ffe1ec'][(Math.random() * 4) | 0],
        alpha: 0.10 + Math.random() * 0.20, life: 0, maxLife: 99999
      });
    }
    function burst(x, y, opt) {
      opt = opt || {};
      var n = opt.count || 46;
      var kind = opt.kind || 'confetti';
      var colors = opt.colors || PALETTE;
      var power = opt.power || 1;
      for (var i = 0; i < n; i++) {
        var a = Math.random() * Math.PI * 2;
        var sp = (kind === 'firework' ? 2.2 + Math.random() * 6.4 : 1.5 + Math.random() * 7.5) * power;
        parts.push({
          kind: kind === 'firework' ? (Math.random() < 0.35 ? 'heart' : 'dot') : kind,
          amb: false,
          x: x, y: y,
          vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - (kind === 'firework' ? 0.6 : 1.6),
          g: kind === 'firework' ? 0.055 : 0.16, drag: kind === 'firework' ? 0.972 : 0.987,
          size: kind === 'firework' ? 2.5 + Math.random() * 4 : (kind === 'hearts' ? 6 + Math.random() * 8 : 4 + Math.random() * 6),
          rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.3,
          color: colors[(Math.random() * colors.length) | 0],
          alpha: 1, life: 0, maxLife: kind === 'firework' ? 55 + Math.random() * 55 : 55 + Math.random() * 65,
          sway: 0, phase: 0
        });
      }
    }
    function loop() {
      requestAnimationFrame(loop);
      var now = performance.now();
      if (now - lastAmb > 780) { lastAmb = now; spawnAmbient(); }
      g.clearRect(0, 0, W, H);
      for (var i = parts.length - 1; i >= 0; i--) {
        var p = parts[i];
        p.life++;
        p.vy += p.g;
        p.vx *= p.drag; p.vy *= p.drag;
        if (p.amb) { p.x += Math.sin(p.life * 0.012 + p.phase) * p.sway + p.vx; p.y += p.vy; }
        else { p.x += p.vx; p.y += p.vy; }
        p.rot += p.vr;
        var a = p.alpha;
        if (!p.amb) {
          a = p.alpha * Math.max(0, 1 - p.life / p.maxLife);
          if (p.life >= p.maxLife || p.y > H + 80) { parts.splice(i, 1); continue; }
        } else if (p.y < -40) { parts.splice(i, 1); continue; }
        g.globalAlpha = a;
        if (p.kind === 'heart') {
          g.fillStyle = p.color;
          heartPath(g, p.x, p.y, p.size, p.rot);
        } else if (p.kind === 'dot') {
          g.fillStyle = p.color;
          g.beginPath(); g.arc(p.x, p.y, p.size, 0, 6.283); g.fill();
        } else { // confetti rect
          g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.fillStyle = p.color;
          g.fillRect(-p.size, -p.size * 0.55, p.size * 2, p.size * 1.1); g.restore();
        }
      }
      g.globalAlpha = 1;
    }
    requestAnimationFrame(loop);
    return {
      burst: burst,
      hearts: function (x, y, n) { burst(x, y, { kind: 'hearts', count: n || 18, power: 1.1 }); },
      fireworks: function (x, y) { burst(x, y, { kind: 'firework', count: 54 }); },
      show: function () {
        var w = window.innerWidth, h = window.innerHeight;
        var pts = [[0.25, 0.3], [0.75, 0.26], [0.5, 0.42], [0.35, 0.55], [0.68, 0.52]];
        pts.forEach(function (pt, i) {
          setTimeout(function () {
            burst(w * pt[0], h * pt[1], { kind: 'firework', count: 50 + (i % 2) * 18 });
            setTimeout(function () { burst(w * pt[0], h * pt[1], { kind: 'firework', count: 34, colors: ['#ffd28a', '#fff3e4', '#ff8fb1'] }); }, 220);
          }, i * 260);
        });
      }
    };
  })();

  /* ---------- toast helper for months ---------- */
  var MONTH_LINES = {
    Jan: 'naya saal, purani thakan 😐', Feb: 'bas guzar raha tha', Mar: 'thoda thoda thaka hua',
    Apr: 'aadha mann, aadhi umeed', May: 'kuch khaas nahi', Jun: 'garmi aur thakan',
    Jul: 'bas…', Aug: 'thoda better, thoda nahi', Sep: 'kaam, sochna, repeat',
    Oct: 'thoda sannata', Nov: 'bas December ka intezaar'
  };

  /* ---------- STAGES ---------- */
  var STAGES = [];

  /* 0 — Greeting */
  STAGES.push({
    build: function () {
      return '<section class="stage" data-i="0"><div class="stage-inner greet">' +
        '<div class="eyebrow">' + C.greet.dateLine + '</div>' +
        '<h1 class="hero-title">Happy New Year,<br><span class="script-big">' + C.herName + '</span> <span class="bow">🎀</span></h1>' +
        '<div class="hero-script script">' + C.greet.script + '</div>' +
        '<p class="lead">' + C.greet.lead + '</p>' +
        '<div class="hero-pill">for ' + C.herName + ' — from someone whose December you made beautiful</div>' +
        '<p class="fine">' + C.greet.sub + '</p>' +
        '<button class="btn primary" data-next>Next →</button>' +
        '</div></section>';
    },
    onEnter: function () {
      fx.show();
    }
  });

  /* 1 — Love question (Yes / dodging No) */
  STAGES.push({
    build: function () {
      return '<section class="stage" data-i="1"><div class="stage-inner center">' +
        '<div class="eyebrow">Ek chhota sawaal</div>' +
        '<h2 class="stage-title">' + C.question.title + '</h2>' +
        '<div class="q-orb">💌</div>' +
        '<p class="lead">' + C.question.text + '</p>' +
        '<div class="q-yn" id="qYn">' +
        '<button class="btn primary q-yes" id="qYes">' + C.question.yes + '</button>' +
        '<button class="btn ghost q-no" id="qNo">' + C.question.no[0] + '</button>' +
        '</div>' +
        '<p class="fine q-note" id="qNote"></p>' +
        '</div></section>';
    },
    onEnter: function (root) {
      var yes = $('#qYes', root), no = $('#qNo', root), wrap = $('#qYn', root), note = $('#qNote', root);
      var tries = 0, done = false, lastTs = 0;
      var msgs = C.question.no;
      yes.addEventListener('click', function () {
        if (done) return;
        done = true;
        var r = yes.getBoundingClientRect();
        fx.hearts(r.left + r.width / 2, r.top + r.height / 2, 20);
        fx.burst(r.left + r.width / 2, r.top + r.height / 2, { kind: 'confetti', count: 36 });
        toast(C.question.yesToast);
        yes.style.transform = 'scale(1.08)';
        setTimeout(function () { api.next(); }, 750);
      });
      function dodge() {
        if (done) return;
        var now = Date.now();
        if (now - lastTs < 260) return;
        lastTs = now;
        tries++;
        no.textContent = msgs[Math.min(tries, msgs.length - 1)];
        var wr = wrap.getBoundingClientRect();
        var nr = no.getBoundingClientRect();
        var scale = Math.max(0.55, 1 - tries * 0.055);
        var maxX = Math.max(0, wr.width - nr.width);
        var dx = (Math.random() * 2 - 1) * Math.min(maxX, wr.width * 0.36);
        var dy = (Math.random() * 2 - 1) * Math.min(34, Math.max(0, wr.height - nr.height) * 0.4);
        no.style.setProperty('--dx', dx.toFixed(0) + 'px');
        no.style.setProperty('--dy', dy.toFixed(0) + 'px');
        no.style.setProperty('--scale', scale.toFixed(2));
        yes.style.transform = 'scale(' + (1 + Math.min(tries, 6) * 0.05).toFixed(2) + ')';
        if (tries === 2) note.textContent = '…No button thoda dara hua hai 👀';
        if (tries >= msgs.length - 1) note.textContent = 'Dekha? No bola hi nahi jaa raha 😌';
      }
      no.addEventListener('pointerenter', dodge);
      no.addEventListener('pointerdown', function (e) { dodge(); });
      no.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); dodge(); });
    }
  });

  /* 2 — My 2026 */
  STAGES.push({
    build: function () {
      return '<section class="stage" data-i="2"><div class="stage-inner">' +
        '<div class="eyebrow">My 2026</div>' +
        '<h2 class="stage-title">' + C.months.title + '</h2>' +
        '<p class="lead">' + C.months.lead + '</p>' +
        '<div class="months">' +
        '<button class="mchip dec" id="decChip"><span>Dec</span><small>' + C.months.decemberHint + '</small></button>' +
        '</div>' +
        '<div class="dec-reveal" id="decReveal">' +
        '<div class="dec-burst">✨</div>' +
        '<h3 class="script dec-title">' + C.months.revealTitle + '</h3>' +
        '<p>' + C.months.revealText + '</p>' +
        '<div class="counter"><span class="cnt-num" id="cntDays">–</span><span class="cnt-lbl">' + C.months.counterLabel + '</span><span class="cnt-suf">' + C.months.counterSuffix + '</span></div>' +
        '<button class="btn primary" data-next>Next →</button>' +
        '</div>' +
        '</div></section>';
    },
    onEnter: function (root) {
      var sec = root;
      var dec = $('#decChip', root);
      var src = $('#decReveal', root);
      var startTs = new Date(C.startedDecember).getTime();
      $('#cntDays', root).textContent = Math.max(1, Math.floor((Date.now() - startTs) / 86400000) + 1);
      if (!dec._wired) {
        dec._wired = true;
        dec.addEventListener('click', function () {
          var r = dec.getBoundingClientRect();
          fx.fireworks(r.left + r.width / 2, r.top + r.height / 2);
          setTimeout(function () { fx.fireworks(window.innerWidth * 0.5, window.innerHeight * 0.32); }, 240);
          sec.classList.add('dec-open');
          var start = new Date(C.startedDecember).getTime();
          var days = Math.max(1, Math.floor((Date.now() - start) / 86400000) + 1);
          $('#cntDays', root).textContent = days;
          setTimeout(function () { src.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, 250);
        });
      }
    }
  });

  /* 3 — Letter */
  STAGES.push({
    build: function () {
      var ps = C.letter.paragraphs.map(function (t, i) {
        var cls = i === 0 ? 'lp first' : (i === C.letter.paragraphs.length - 1 ? 'lp last' : 'lp');
        return '<p class="' + cls + '" style="--d:' + (0.15 + i * 0.16) + 's">' + t + '</p>';
      }).join('');
      return '<section class="stage" data-i="3"><div class="stage-inner">' +
        '<div class="eyebrow">💌</div>' +
        '<h2 class="stage-title">' + C.letter.title + '</h2>' +
        '<p class="sub">' + C.letter.sub + '</p>' +
        '<div class="letter-paper" id="letterPaper">' + ps + '</div>' +
        '<div class="center-row"><button class="btn primary" data-next>Next →</button></div>' +
        '</div></section>';
    },
    onEnter: function (root) {
      var paper = $('#letterPaper', root);
      paper.classList.remove('run');
      void paper.offsetWidth;
      paper.classList.add('run');
    }
  });

  /* 4 — Reasons */
  STAGES.push({
    build: function () {
      var cards = C.reasons.items.map(function (it, i) {
        return '<button class="flip" data-f="' + i + '"><div class="flip-in">' +
          '<div class="flip-face front"><span class="fnum">#' + (i + 1) + '</span><span class="ficon">' + it.icon + '</span><span class="fhint">tap to open</span></div>' +
          '<div class="flip-face back"><p>' + it.text + '</p></div>' +
          '</div></button>';
      }).join('');
      return '<section class="stage" data-i="4"><div class="stage-inner">' +
        '<div class="eyebrow">Reasons</div>' +
        '<h2 class="stage-title">' + C.reasons.title + '</h2>' +
        '<p class="lead">' + C.reasons.lead + '</p>' +
        '<div class="flip-grid" id="flipGrid">' + cards + '</div>' +
        '<p class="done-note" id="reasonsDone">' + C.reasons.doneNote + '</p>' +
        '<div class="center-row"><button class="btn primary" data-next>Next →</button></div>' +
        '</div></section>';
    },
    onEnter: function (root) {
      var grid = $('#flipGrid', root), done = $('#reasonsDone', root);
      var total = C.reasons.items.length;
      function upd() {
        var n = $$('.flip.open', grid).length;
        if (n === total) done.classList.add('show');
      }
      $$('.flip', grid).forEach(function (f) {
        if (f._w) return; f._w = true;
        f.addEventListener('click', function () {
          f.classList.toggle('open');
          if (f.classList.contains('open')) {
            var r = f.getBoundingClientRect();
            fx.hearts(r.left + r.width / 2, r.top + r.height / 2, 8);
          }
          upd();
        });
      });
      upd();
    }
  });

  /* 5 — Photos */
  STAGES.push({
    build: function () {
      var slides = C.photos.slides.map(function (s, i) {
        var media = s.video
          ? '<video src="' + s.src + '" poster="' + (s.poster || '') + '" muted loop playsinline preload="metadata"></video>'
          : '<img src="' + s.src + '" alt="' + C.herName + '" loading="lazy" draggable="false">';
        var cls = s.video ? 'ph video' : 'ph';
        return '<figure class="slide"><div class="polaroid"><div class="' + cls + '">' + media + '</div>' +
          '<figcaption class="script">' + s.caption + '</figcaption></div></figure>';
      }).join('');
      var dots = C.photos.slides.map(function (_, i) { return '<span class="cdot' + (i === 0 ? ' on' : '') + '" data-s="' + i + '"></span>'; }).join('');
      return '<section class="stage" data-i="5"><div class="stage-inner">' +
        '<div class="eyebrow">Photo Memories</div>' +
        '<h2 class="stage-title">' + C.photos.title + '</h2>' +
        '<p class="lead">' + C.photos.lead + '</p>' +
        '<div class="carousel" id="carousel">' +
        '<div class="car-track" id="carTrack">' + slides + '</div>' +
        '<button class="car-btn left" aria-label="previous">‹</button>' +
        '<button class="car-btn right" aria-label="next">›</button>' +
        '</div>' +
        '<div class="car-dots" id="carDots">' + dots + '</div>' +
        '<p class="fine">swipe karo ya arrows dabao ✨ (photo pe tap = bada karke dekho)</p>' +
        '<div class="center-row"><button class="btn primary" data-next>Next →</button></div>' +
        '</div></section>';
    },
    onEnter: function (root) {
      var car = $('#carousel', root), track = $('#carTrack', root), dots = $$('.cdot', root);
      var n = C.photos.slides.length, idx = 0;
      function show(i, animate) {
        idx = (i + n) % n;
        track.style.transition = animate === false ? 'none' : '';
        track.style.transform = 'translateX(' + (-idx * 100) + '%)';
        dots.forEach(function (d, k) { d.classList.toggle('on', k === idx); });
        $$('video', track).forEach(function (v, k) {
          var si = C.photos.slides.findIndex(function (s) { return s.video; });
          if (k === 0) { if (si === idx) { try { v.play(); } catch (e) {} } else { v.pause(); } }
        });
      }
      if (!car._w) {
        car._w = true;
        root.querySelector('.car-btn.left').addEventListener('click', function () { show(idx - 1); });
        root.querySelector('.car-btn.right').addEventListener('click', function () { show(idx + 1); });
        dots.forEach(function (d) { d.addEventListener('click', function () { show(+d.getAttribute('data-s')); }); });
        var sx = null, sy = null;
        car.addEventListener('pointerdown', function (e) { sx = e.clientX; sy = e.clientY; });
        car.addEventListener('pointerup', function (e) {
          if (sx === null) return;
          var dx = e.clientX - sx, dy = e.clientY - sy;
          if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.4) show(idx + (dx < 0 ? 1 : -1));
          sx = null;
        });
        car.addEventListener('pointercancel', function () { sx = null; });
        $$('.slide .ph img', track).forEach(function (img) {
          img.addEventListener('click', function () { openLightbox(img.getAttribute('src')); });
        });
        $$('video', track).forEach(function (v) {
          v.addEventListener('click', function () { if (v.paused) v.play(); else v.pause(); });
        });
      }
      car._show = show;
      show(idx, false);
    }
  });

  /* 7 — Play zone */
  STAGES.push({
    build: function () {
      var tabs = C.play.tabs.map(function (t, i) {
        return '<button class="play-tab' + (i === 0 ? ' on' : '') + '" data-tab="' + i + '">' + t + '</button>';
      }).join('');
      var wheelLabels = C.play.wheel.slices.map(function (s, i) {
        var a = i * 60 + 30;
        return '<span class="wl" style="transform: translate(-50%,-50%) rotate(' + a + 'deg) translateY(-104px) rotate(0deg)">' + s.label + '</span>';
      }).join('');
      return '<section class="stage" data-i="6"><div class="stage-inner">' +
        '<div class="eyebrow">Play Zone</div>' +
        '<h2 class="stage-title">' + C.play.title + '</h2>' +
        '<p class="lead">' + C.play.lead + '</p>' +
        '<div class="play-tabs" id="playTabs">' + tabs + '</div>' +

        '<div class="play-panel on" data-panel="0">' +
        '<p class="fine">' + C.play.scratch.hint + '</p>' +
        '<div class="scratch-wrap" id="scratchWrap"><div class="scratch-reveal" id="scratchMsg"></div><canvas id="scratchCv"></canvas></div>' +
        '<button class="btn ghost small" id="scratchAgain">' + C.play.scratch.again + '</button>' +
        '</div>' +

        '<div class="play-panel" data-panel="1">' +
        '<div class="wheel-wrap">' +
        '<div class="wheel-pointer">▼</div>' +
        '<div class="wheel" id="wheel"><div class="wheel-face" id="wheelFace"></div>' + wheelLabels + '</div>' +
        '<button class="wheel-btn" id="wheelSpin">' + C.play.wheel.spin + '</button>' +
        '</div>' +
        '<p class="wheel-fortune" id="wheelFortune"></p>' +
        '</div>' +

        '<div class="play-panel" data-panel="2">' +
        '<p class="fine">' + C.play.hearts.hint + '</p>' +
        '<div class="catch-hud"><span>' + C.play.hearts.scoreLabel + ' <b id="catchScore">0</b>/' + C.play.hearts.goal + '</span><span id="catchTime">' + C.play.hearts.seconds + 's</span></div>' +
        '<div class="catch-box" id="catchBox"><div class="catch-overlay" id="catchOverlay"><button class="btn primary small" id="catchStart">' + C.play.hearts.start + '</button></div></div>' +
        '<p class="catch-msg" id="catchMsg"></p>' +
        '</div>' +

        '<div class="center-row"><button class="btn primary" data-next>Next →</button></div>' +
        '</div></section>';
    },
    onEnter: function (root) {
      var tabs = $$('.play-tab', root), panels = $$('.play-panel', root);
      if (!root._w) {
        root._w = true;
        tabs.forEach(function (t) {
          t.addEventListener('click', function () {
            var k = t.getAttribute('data-tab');
            tabs.forEach(function (x) { x.classList.toggle('on', x === t); });
            panels.forEach(function (p) { p.classList.toggle('on', p.getAttribute('data-panel') === k); });
            if (k === '0') initScratch();
          });
        });
      }
      if ($('.play-tab.on', root).getAttribute('data-tab') === '0') setTimeout(initScratch, 60);

      /* ----- scratch card ----- */
      var sWrap = $('#scratchWrap', root), sCv = $('#scratchCv', root), sMsg = $('#scratchMsg', root);
      var scratching = false, sDone = false, sLast = null, sMove = 0, sMsgIdx = -1;
      function pickScratchMsg() {
        var msgs = C.play.scratch.messages;
        var i = (sMsgIdx + 1 + ((Math.random() * (msgs.length - 1)) | 0)) % msgs.length;
        sMsgIdx = i; return msgs[i];
      }
      function initScratch() {
        if (!sWrap || sWrap.clientWidth === 0) return;
        sDone = false; scratching = false; sMove = 0;
        sWrap.classList.remove('scratched');
        sMsg.textContent = pickScratchMsg();
        var rect = sWrap.getBoundingClientRect();
        var dpr = Math.min(2, window.devicePixelRatio || 1);
        sCv.width = Math.round(rect.width * dpr); sCv.height = Math.round(rect.height * dpr);
        sCv.style.width = rect.width + 'px'; sCv.style.height = rect.height + 'px';
        var c = sCv.getContext('2d');
        c.setTransform(dpr, 0, 0, dpr, 0, 0);
        var gr = c.createLinearGradient(0, 0, rect.width, rect.height);
        gr.addColorStop(0, '#ff9fbd'); gr.addColorStop(0.35, '#f6c48a'); gr.addColorStop(0.7, '#d58ad6'); gr.addColorStop(1, '#ff8fb1');
        c.globalCompositeOperation = 'source-over';
        c.fillStyle = gr; c.fillRect(0, 0, rect.width, rect.height);
        // foil texture + text
        c.globalAlpha = 0.18;
        for (var i = 0; i < 26; i++) {
          c.fillStyle = i % 2 ? '#fff' : '#7a2a5e';
          c.beginPath();
          c.arc((i * 97.3) % rect.width, (i * 53.7) % rect.height, 2 + (i % 4) * 2.2, 0, 6.283);
          c.fill();
        }
        c.globalAlpha = 1;
        c.fillStyle = 'rgba(70,20,50,.92)';
        c.font = '700 26px Poppins, Segoe UI, sans-serif';
        c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText('Scratch me! 🪙', rect.width / 2, rect.height / 2 - 10);
        c.font = '500 13px Poppins, Segoe UI, sans-serif';
        c.fillStyle = 'rgba(70,20,50,.7)';
        c.fillText('(ungli ya mouse se)', rect.width / 2, rect.height / 2 + 22);
        sCv.style.opacity = '1';
        sCv.style.pointerEvents = 'auto';
        c.globalCompositeOperation = 'destination-out';
      }
      function sPos(e) {
        var rect = sCv.getBoundingClientRect();
        var dpr = sCv.width / rect.width;
        return { x: (e.clientX - rect.left) * dpr, y: (e.clientY - rect.top) * dpr };
      }
      function scratchLine(a, b) {
        var c = sCv.getContext('2d');
        c.lineCap = 'round'; c.lineJoin = 'round';
        c.lineWidth = 46 * (sCv.width / sCv.getBoundingClientRect().width);
        c.beginPath();
        if (sLast) { c.moveTo(sLast.x, sLast.y); c.lineTo(a.x, a.y); c.stroke(); }
        c.beginPath(); c.arc(a.x, a.y, c.lineWidth / 2, 0, 6.283); c.fill();
        sLast = a;
      }
      function checkScratch() {
        if (sDone) return;
        try {
          var c = sCv.getContext('2d');
          var d = c.getImageData(0, 0, sCv.width, sCv.height).data;
          var total = 0, clear = 0, step = Math.max(4, Math.floor(8 * (sCv.width / sCv.getBoundingClientRect().width)));
          for (var i = 3; i < d.length; i += 4 * step) { total++; if (d[i] < 24) clear++; }
          if (clear / total > 0.46) {
            sDone = true;
            sCv.style.transition = 'opacity .55s';
            sCv.style.opacity = '0';
            sCv.style.pointerEvents = 'none';
            sWrap.classList.add('scratched');
            var r = sWrap.getBoundingClientRect();
            fx.hearts(r.left + r.width / 2, r.top + r.height / 2, 18);
          }
        } catch (err) {}
      }
      if (!sCv._w) {
        sCv._w = true;
        sCv.addEventListener('pointerdown', function (e) {
          if (sDone) return;
          scratching = true; sLast = null;
          try { sCv.setPointerCapture(e.pointerId); } catch (err) {}
          var p = sPos(e); scratchLine(p, p);
          e.preventDefault();
        });
        sCv.addEventListener('pointermove', function (e) {
          if (!scratching || sDone) return;
          var p = sPos(e); scratchLine(p, p);
          if (++sMove % 10 === 0) checkScratch();
          e.preventDefault();
        });
        function endScratch() { if (!scratching) return; scratching = false; sLast = null; checkScratch(); }
        sCv.addEventListener('pointerup', endScratch);
        sCv.addEventListener('pointercancel', endScratch);
        $('#scratchAgain', root).addEventListener('click', function () { initScratch(); });
      }

      /* ----- wheel ----- */
      var wheel = $('#wheel', root), face = $('#wheelFace', root), spinBtn = $('#wheelSpin', root), fortune = $('#wheelFortune', root);
      var spinning = false, wRot = 0;
      function initWheel() {
        var cols = ['#ff6f9c', '#8e3d78', '#ffb46b', '#b363a5', '#ff8fb1', '#6d2a63'];
        var segs = [];
        cols.forEach(function (c, i) { segs.push(c + ' ' + (i * 60) + 'deg ' + ((i + 1) * 60) + 'deg'); });
        face.style.background = 'conic-gradient(from 0deg, ' + segs.join(', ') + ')';
        if (wheel._w) return;
        wheel._w = true;
        spinBtn.addEventListener('click', function () {
          if (spinning) return;
          spinning = true; spinBtn.textContent = C.play.wheel.spinning; spinBtn.disabled = true;
          fortune.classList.remove('show'); fortune.textContent = '';
          var slice = (Math.random() * C.play.wheel.slices.length) | 0;
          var segA = 360 / C.play.wheel.slices.length;
          var targetInCircle = (360 - (slice * segA + segA / 2)) % 360;
          var cur = ((wRot % 360) + 360) % 360;
          var delta = (targetInCircle - cur + 360) % 360;
          wRot += 360 * 5 + delta;
          wheel.style.transition = 'transform 4.1s cubic-bezier(.15,.72,.12,1)';
          wheel.style.transform = 'rotate(' + wRot + 'deg)';
          setTimeout(function () {
            spinning = false; spinBtn.textContent = C.play.wheel.spin; spinBtn.disabled = false;
            fortune.textContent = C.play.wheel.slices[slice].fortune;
            fortune.classList.add('show');
            var r = wheel.getBoundingClientRect();
            fx.burst(r.left + r.width / 2, r.top + r.height / 2, { kind: 'confetti', count: 36 });
          }, 4250);
        });
      }

      /* ----- catch hearts ----- */
      var box = $('#catchBox', root), overlay = $('#catchOverlay', root), startBtn = $('#catchStart', root);
      var scoreEl = $('#catchScore', root), timeEl = $('#catchTime', root), cMsg = $('#catchMsg', root);
      var cActive = false, cScore = 0, cLeft = C.play.hearts.seconds, cSpawn = null, cTick = null;
      var HEART_SVG = '<svg viewBox="0 0 32 30" width="100%" height="100%"><path d="M16 29C16 29 1 19.6 1 9.9 1 4.9 5 1 9.9 1c2.6 0 4.9 1.2 6.1 3.1C17.2 2.2 19.5 1 22.1 1 27 1 31 4.9 31 9.9 31 19.6 16 29 16 29z"/></svg>';
      function stopCatch() {
        cActive = false;
        clearInterval(cSpawn); clearInterval(cTick);
        box.classList.remove('playing');
      }
      function endCatch(win) {
        stopCatch();
        $$('.catch-heart', box).forEach(function (h) { h.remove(); });
        overlay.classList.remove('hide');
        overlay.innerHTML = '<p class="catch-result">' + (win ? C.play.hearts.win : C.play.hearts.lose) + '</p>' +
          '<button class="btn primary small" id="catchAgain">' + C.play.hearts.again + '</button>';
        $('#catchAgain', overlay).addEventListener('click', startCatch);
        if (win) {
          var r = box.getBoundingClientRect();
          fx.hearts(r.left + r.width / 2, r.top + r.height / 2, 22);
        }
      }
      function spawnHeart() {
        if (!cActive) return;
        var h = document.createElement('button');
        h.className = 'catch-heart';
        h.innerHTML = HEART_SVG;
        var colors = ['#ff5c8a', '#ff8fb1', '#ffd28a', '#ffb3c9', '#c77dff'];
        h.style.color = colors[(Math.random() * colors.length) | 0];
        h.style.left = (8 + Math.random() * 78) + '%';
        h.style.setProperty('--dur', (2.3 + Math.random() * 1.2) + 's');
        h.style.setProperty('--dx', ((Math.random() - 0.5) * 80) + 'px');
        h.style.setProperty('--sc', (0.75 + Math.random() * 0.4).toFixed(2));
        h.addEventListener('pointerdown', function (e) {
          e.preventDefault();
          if (!cActive || h.classList.contains('caught')) return;
          h.classList.add('caught');
          cScore++; scoreEl.textContent = cScore;
          var r = h.getBoundingClientRect();
          fx.hearts(r.left + r.width / 2, r.top + r.height / 2, 5);
          setTimeout(function () { h.remove(); }, 220);
          if (cScore >= C.play.hearts.goal) setTimeout(function () { endCatch(true); }, 120);
        });
        h.addEventListener('animationend', function () { h.remove(); });
        box.appendChild(h);
      }
      function startCatch() {
        stopCatch();
        $$('.catch-heart', box).forEach(function (h) { h.remove(); });
        cActive = true; cScore = 0; cLeft = C.play.hearts.seconds;
        scoreEl.textContent = '0'; timeEl.textContent = cLeft + 's'; cMsg.textContent = '';
        overlay.classList.add('hide');
        box.classList.add('playing');
        cSpawn = setInterval(spawnHeart, 620);
        spawnHeart(); spawnHeart();
        cTick = setInterval(function () {
          cLeft--; timeEl.textContent = Math.max(0, cLeft) + 's';
          if (cLeft <= 0) endCatch(false);
        }, 1000);
      }
      if (!startBtn._w) {
        startBtn._w = true;
        startBtn.addEventListener('click', startCatch);
      }
      initWheel();
      root._resetCatch = function () { stopCatch(); };
    }
  });

  /* 8 — Promise wall */
  STAGES.push({
    build: function () {
      var notes = C.promises.items.map(function (p, i) {
        return '<button class="note ' + p.color + '" data-p="' + i + '"><span class="note-pin">🤍</span><span class="note-txt">' + p.text + '</span><span class="note-stamp">sealed 🫂</span></button>';
      }).join('');
      return '<section class="stage" data-i="7"><div class="stage-inner">' +
        '<div class="eyebrow">Promise Wall</div>' +
        '<h2 class="stage-title">' + C.promises.title + '</h2>' +
        '<p class="lead">' + C.promises.lead + '</p>' +
        '<div class="notes" id="notes">' + notes + '</div>' +
        '<p class="promise-counter"><b id="promCnt">0</b>/' + C.promises.items.length + ' ' + C.promises.counterSuffix + '</p>' +
        '<div class="center-row"><button class="btn primary" data-next>Next →</button></div>' +
        '</div></section>';
    },
    onEnter: function (root) {
      var cnt = $('#promCnt', root);
      function upd() { cnt.textContent = $$('.note.sealed', root).length; }
      $$('.note', root).forEach(function (n) {
        if (n._w) return; n._w = true;
        n.addEventListener('click', function () {
          if (n.classList.contains('sealed')) return;
          n.classList.add('sealed');
          var r = n.getBoundingClientRect();
          fx.hearts(r.left + r.width / 2, r.top + 10, 6);
          upd();
          if ($$('.note.sealed', root).length === C.promises.items.length) {
            setTimeout(function () { fx.burst(window.innerWidth / 2, window.innerHeight / 2, { kind: 'confetti', count: 60 }); }, 180);
          }
        });
      });
      upd();
    }
  });

  /* 9 — Bucket list */
  STAGES.push({
    build: function () {
      var items = C.bucket.items.map(function (t, i) {
        return '<button class="wish" data-w="' + i + '"><span class="wbox"></span><span class="wtxt">' + t + '</span></button>';
      }).join('');
      return '<section class="stage" data-i="8"><div class="stage-inner">' +
        '<div class="eyebrow">2027 Bucket List</div>' +
        '<h2 class="stage-title">' + C.bucket.title + '</h2>' +
        '<p class="lead">' + C.bucket.lead + '</p>' +
        '<div class="wishes" id="wishes">' + items + '</div>' +
        '<p class="promise-counter"><b id="wishCnt">0</b>/' + C.bucket.items.length + ' promised</p>' +
        '<p class="done-note" id="wishesDone">' + C.bucket.doneNote + '</p>' +
        '<div class="center-row"><button class="btn primary" data-next>Next →</button></div>' +
        '</div></section>';
    },
    onEnter: function (root) {
      var cnt = $('#wishCnt', root), done = $('#wishesDone', root);
      function upd() {
        var n = $$('.wish.done', root).length;
        cnt.textContent = n;
        done.classList.toggle('show', n === C.bucket.items.length);
      }
      $$('.wish', root).forEach(function (w) {
        if (w._w) return; w._w = true;
        w.addEventListener('click', function () {
          w.classList.toggle('done');
          if (w.classList.contains('done')) {
            var r = w.getBoundingClientRect();
            fx.hearts(r.left + 26, r.top + r.height / 2, 4);
          }
          upd();
        });
      });
      upd();
    }
  });

  /* 10 — Final declaration */
  STAGES.push({
    build: function () {
      return '<section class="stage" data-i="9"><div class="stage-inner center">' +
        '<div class="eyebrow">Declaration</div>' +
        '<h2 class="stage-title">' + C.final.title + '</h2>' +
        '<p class="lead">' + C.final.lead + '</p>' +
        '<div class="hold-zone" id="holdZone">' +
        '<button class="hold-heart" id="holdHeart" aria-label="hold the heart">' +
        '<svg class="ring" viewBox="0 0 120 120"><circle cx="60" cy="60" r="54" class="ring-bg"/><circle cx="60" cy="60" r="54" class="ring-fg" id="ringFg"/></svg>' +
        '<span class="hold-emoji">❤️</span>' +
        '</button>' +
        '<p class="hold-hint" id="holdHint">hold me 🫶</p>' +
        '</div>' +
        '<div class="final-card" id="finalCard">' +
        '<div class="script final-name">' + C.final.name + '</div>' +
        '<p class="final-line1">' + C.final.line1 + '</p>' +
        '<p class="final-line2">' + C.final.line2 + '</p>' +
        '<div class="final-hearts">🎀 ✨ 🫂 ✨ 🎀</div>' +
        '<p class="final-sign script">' + C.final.sign + '</p>' +
        '<button class="btn ghost small" id="replayBtn">' + C.final.replay + '</button>' +
        '</div>' +
        '</div></section>';
    },
    onEnter: function (root) {
      var sec = root;
      var btn = $('#holdHeart', root), ring = $('#ringFg', root), hint = $('#holdHint', root);
      var circ = 2 * Math.PI * 54;
      ring.style.strokeDasharray = circ;
      ring.style.strokeDashoffset = circ;
      var holding = false, start = 0, raf = null, done = false, DUR = 2400;
      function step(t) {
        if (!holding) return;
        var p = Math.min(1, (t - start) / DUR);
        ring.style.strokeDashoffset = circ * (1 - p);
        btn.style.setProperty('--p', p.toFixed(3));
        if (p >= 1) { holding = false; complete(); return; }
        raf = requestAnimationFrame(step);
      }
      function complete() {
        if (done) return; done = true;
        sec.classList.add('finale');
        var f = C.final;
        $('#holdZone', root).classList.add('hide');
        var card = $('#finalCard', root); card.classList.add('show');
        var cx = window.innerWidth / 2, cy = window.innerHeight * 0.4;
        fx.burst(cx, cy, { kind: 'hearts', count: 40, power: 1.3 });
        fx.show();
        setTimeout(function () { fx.burst(window.innerWidth * 0.5, window.innerHeight * 0.62, { kind: 'confetti', count: 80 }); }, 400);
        try { if (navigator.vibrate) navigator.vibrate([40, 60, 80]); } catch (e) {}
        setTimeout(function () { card.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 150);
      }
      function down(e) {
        if (done) return;
        e.preventDefault();
        holding = true; start = performance.now();
        btn.classList.add('holding');
        raf = requestAnimationFrame(step);
        try { btn.setPointerCapture(e.pointerId); } catch (err) {}
      }
      function up() {
        if (!holding) return;
        holding = false; cancelAnimationFrame(raf);
        if (!done) {
          btn.classList.remove('holding');
          ring.style.strokeDashoffset = circ;
          btn.style.setProperty('--p', 0);
          hint.textContent = C.final.holdHint;
          hint.classList.add('wob');
          setTimeout(function () { hint.classList.remove('wob'); }, 500);
        }
      }
      if (!btn._w) {
        btn._w = true;
        btn.addEventListener('pointerdown', down);
        btn.addEventListener('pointerup', up);
        btn.addEventListener('pointercancel', up);
        btn.addEventListener('pointerleave', up);
        btn.addEventListener('contextmenu', function (e) { e.preventDefault(); });
        $('#replayBtn', root).addEventListener('click', function () {
          sec.classList.remove('finale');
          $('#holdZone', root).classList.remove('hide');
          $('#finalCard', root).classList.remove('show');
          done = false; holding = false;
          ring.style.strokeDashoffset = circ;
          btn.style.setProperty('--p', 0);
          hint.textContent = 'hold me 🫶';
          api.go(0);
        });
      }
      if (!sec.classList.contains('finale')) {
        $('#holdZone', root).classList.remove('hide');
        $('#finalCard', root).classList.remove('show');
      }
    }
  });

  /* ---------- build stages ---------- */
  var html = STAGES.map(function (s) { return s.build(); }).join('');
  host.innerHTML = html;
  var stageEls = $$('.stage', host);
  STAGES.forEach(function (s, i) {
    var root = stageEls[i];
    root._enter = function () { if (s.onEnter) s.onEnter(root); if (s.onLeave) s.onLeave(root); };
  });
  dotsWrap.innerHTML = STAGES.map(function (_, i) { return '<button class="dot" data-d="' + i + '" aria-label="stage ' + (i + 1) + '"></button>'; }).join('');
  var dotEls = $$('.dot', dotsWrap);

  /* ---------- navigation ---------- */
  var cur = -1;
  var api = {
    go: function (i) {
      i = Math.max(0, Math.min(STAGES.length - 1, i));
      if (i === cur) return;
      var old = cur;
      cur = i;
      stageEls.forEach(function (el, k) { el.classList.toggle('active', k === i); });
      dotEls.forEach(function (d, k) { d.classList.toggle('on', k === i); });
      prevBtn.disabled = i === 0;
      nextBtn.disabled = i === STAGES.length - 1;
      nextBtn.textContent = i === STAGES.length - 1 ? '💌' : 'Next →';
      if (old >= 0) {
        $$('video', stageEls[old]).forEach(function (v) { try { v.pause(); } catch (e) {} });
        if (stageEls[old]._resetCatch) stageEls[old]._resetCatch();
        if (STAGES[old].onLeave) STAGES[old].onLeave(stageEls[old]);
      }
      stageEls[i].scrollTop = 0;
      STAGES[i].onEnter && STAGES[i].onEnter(stageEls[i]);
      window.scrollTo(0, 0);
    },
    next: function () { api.go(cur + 1); },
    prev: function () { api.go(cur - 1); }
  };
  window.__api = api;
  prevBtn.addEventListener('click', function () { api.prev(); });
  nextBtn.addEventListener('click', function () { api.next(); });
  dotEls.forEach(function (d) { d.addEventListener('click', function () { api.go(+d.getAttribute('data-d')); }); });
  host.addEventListener('click', function (e) {
    var b = e.target.closest('[data-next]');
    if (b) { api.next(); }
  });
  // keyboard arrows for desktop
  document.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') api.next();
    else if (e.key === 'ArrowLeft') api.prev();
    else if (e.key === 'Escape') closeLightbox();
  });

  /* ---------- lightbox ---------- */
  var lb = $('#lightbox'), lbImg = $('#lightbox img');
  function openLightbox(src) {
    lbImg.src = src;
    lb.classList.add('show');
  }
  function closeLightbox() { lb.classList.remove('show'); }
  lb.addEventListener('click', function (e) { if (e.target !== lbImg) closeLightbox(); });
  $('#lbClose').addEventListener('click', closeLightbox);

  /* ---------- music ---------- */
  var bgm = $('#bgm'), mBtn = $('#musicBtn'), mIcon = $('#musicIcon');
  var musicOn = false, volTimer = null;
  bgm.volume = 0;
  function fadeTo(target, ms) {
    clearInterval(volTimer);
    var from = bgm.volume, t0 = performance.now();
    volTimer = setInterval(function () {
      var p = Math.min(1, (performance.now() - t0) / ms);
      try { bgm.volume = Math.max(0, Math.min(1, from + (target - from) * p)); } catch (e) {}
      if (p >= 1) clearInterval(volTimer);
    }, 30);
  }
  function startMusic() {
    bgm.play().then(function () {
      musicOn = true; fadeTo(0.55, 1600);
      mIcon.textContent = '🎵'; mBtn.classList.add('playing');
    }).catch(function () {});
  }
  function toggleMusic() {
    if (musicOn) {
      fadeTo(0, 350);
      setTimeout(function () { if (!musicOn) return; bgm.pause(); mIcon.textContent = '🔇'; mBtn.classList.remove('playing'); }, 380);
      musicOn = false;
    } else {
      bgm.play().then(function () { musicOn = true; fadeTo(0.55, 700); mIcon.textContent = '🎵'; mBtn.classList.add('playing'); }).catch(function () {});
    }
  }
  mBtn.addEventListener('click', toggleMusic);

  /* ---------- cover (envelope) ---------- */
  var cover = $('#cover');
  var opened = false;
  function openCover() {
    if (opened) return; opened = true;
    cover.classList.add('open');
    startMusic();
    try { if (navigator.vibrate) navigator.vibrate(30); } catch (e) {}
    setTimeout(function () {
      cover.classList.add('gone');
      api.go(0);
    }, 950);
    setTimeout(function () {
      fx.burst(window.innerWidth * 0.5, window.innerHeight * 0.42, { kind: 'confetti', count: 70 });
    }, 900);
  }
  api.openCover = openCover;
  cover.addEventListener('click', openCover);
  cover.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') openCover(); });

  // set first stage visible behind the cover; api.go(0) runs on cover open
  stageEls.forEach(function (el, k) { el.classList.toggle('active', k === 0); });
  dotEls.forEach(function (d, k) { d.classList.toggle('on', k === 0); });
  cur = -1;
  prevBtn.disabled = true;
})();

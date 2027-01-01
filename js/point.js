/* =========================================================
   Point & Quote mode — for reporting problems on the site
   Opens with ?point=1 (or ?fix=1 / #point). Not active otherwise,
   so the site Shalu sees is untouched.
   Tap/click any element on a stage: you get a pointer code like
   "S4 · letter · para 3", its quoted text, and a box to write
   what's wrong — Copy button copies everything ready to paste.
   ========================================================= */
(function () {
  'use strict';
  var qs = location.search + location.hash;
  if (!/[?&#](point|fix)(=|&|#|$)/.test(qs)) return;

  var STAGE_NAMES = ['Greet', 'Sawaal', 'My 2026', 'Letter', 'Reasons', 'Photos',
    'Play Zone', 'Promise Wall', 'Bucket List', 'Final'];
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function idxOf(all, el) { return all.indexOf(el); }
  function clean(t) { return (t || '').replace(/\s+/g, ' ').trim(); }
  function clip(t, n) { t = clean(t); return t.length > n ? t.slice(0, n - 1) + '…' : t; }

  /* ---------- inject styles ---------- */
  var st = document.createElement('style');
  st.id = 'point-styles';
  st.textContent = [
    '#pointHl{position:fixed;left:0;top:0;width:0;height:0;z-index:9997;pointer-events:none;border:2px dashed #45e0ff;background:rgba(69,224,255,.10);border-radius:8px;display:none;box-shadow:0 0 0 4px rgba(69,224,255,.14);}',
    '#pointBar{position:fixed;left:50%;top:calc(8px + env(safe-area-inset-top));transform:translateX(-50%);z-index:9999;display:flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:center;max-width:96vw;padding:6px 8px;border-radius:14px;background:rgba(8,12,16,.9);border:1px solid rgba(69,224,255,.55);color:#dffbff;font:500 11.5px/1.3 Poppins,system-ui,sans-serif;backdrop-filter:blur(10px);box-shadow:0 8px 24px rgba(0,0,0,.5);}',
    '#pointBar b{color:#45e0ff;font-weight:600;}',
    '#pointBar button{font:600 11px/1 Poppins,system-ui,sans-serif;color:#06222b;background:#45e0ff;border:0;border-radius:8px;padding:6px 9px;cursor:pointer;}',
    '#pointBar button.ghost{background:rgba(255,255,255,.12);color:#dffbff;}',
    '#pointBar button:active{transform:scale(.95);}',
    '#pointPanel{position:fixed;left:50%;bottom:calc(78px + env(safe-area-inset-bottom));transform:translateX(-50%);width:min(94vw,520px);z-index:9999;display:none;flex-direction:column;gap:8px;padding:13px 14px;border-radius:18px;background:rgba(8,12,16,.95);border:1px solid rgba(69,224,255,.55);color:#e8fbff;font:400 12.5px/1.45 Poppins,system-ui,sans-serif;backdrop-filter:blur(12px);box-shadow:0 18px 50px rgba(0,0,0,.65);}',
    '#pointPanel.show{display:flex;}',
    '#ppHead{display:flex;align-items:flex-start;justify-content:space-between;gap:8px;}',
    '#ppCode{font:700 13px/1.35 ui-monospace,Consolas,monospace;color:#45e0ff;word-break:break-word;}',
    '#ppClose{background:rgba(255,255,255,.12);border:0;color:#fff;border-radius:8px;width:26px;height:26px;flex:0 0 26px;cursor:pointer;font-size:13px;}',
    '#ppQuote{font-style:italic;color:#cfeff5;background:rgba(69,224,255,.08);border-left:3px solid #45e0ff;border-radius:0 8px 8px 0;padding:6px 9px;max-height:74px;overflow:auto;word-break:break-word;}',
    '#ppInput{width:100%;box-sizing:border-box;resize:vertical;min-height:42px;max-height:110px;border-radius:10px;border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.07);color:#fff;font:400 12.5px/1.4 Poppins,system-ui,sans-serif;padding:8px 10px;outline:none;}',
    '#ppInput:focus{border-color:#45e0ff;}',
    '#ppRow{display:flex;align-items:center;gap:8px;}',
    '#ppCopy{flex:0 0 auto;border:0;border-radius:10px;padding:9px 13px;font:600 12px/1 Poppins,system-ui,sans-serif;color:#06222b;background:linear-gradient(135deg,#45e0ff,#7df5c0);cursor:pointer;}',
    '#ppCopy:active{transform:scale(.96);}',
    '#ppStatus{font-size:11.5px;color:#9df2b8;opacity:0;transition:opacity .25s;}',
    '#ppStatus.show{opacity:1;}'
  ].join('\n');
  document.head.appendChild(st);

  /* ---------- DOM ---------- */
  var hl = document.createElement('div'); hl.id = 'pointHl';
  var bar = document.createElement('div'); bar.id = 'pointBar';
  bar.innerHTML = '<b>🎯 Point mode</b>' +
    '<button class="ghost" id="ppPrev" title="previous stage">◀</button>' +
    '<button class="ghost" id="ppNext" title="next stage">▶</button>' +
    '<button class="ghost" id="ppOpen" title="open the envelope">Open</button>' +
    '<button id="ppToggle">Turn off</button>';
  var panel = document.createElement('div'); panel.id = 'pointPanel';
  panel.innerHTML =
    '<div id="ppHead"><div id="ppCode">Tap anything on the page…</div><button id="ppClose" title="clear">✕</button></div>' +
    '<div id="ppQuote">Kisi bhi cheez pe tap karo — pointer code yahan aayega, aur main usi naam se usko theek kar dunga.</div>' +
    '<textarea id="ppInput" placeholder="What\'s wrong here? (optional — e.g. change this text, cut ho raha hai, remove this…)"></textarea>' +
    '<div id="ppRow"><button id="ppCopy">📋 Copy pointer + problem</button><span id="ppStatus">Copied ✓ — chat mein paste kar do</span></div>';
  var ui = document.createElement('div'); ui.id = 'pointUI';
  ui.appendChild(bar); ui.appendChild(panel);
  function mountUI() { if (!ui.parentNode) document.body.appendChild(ui); if (!hl.parentNode) document.body.appendChild(hl); }
  mountUI();

  var enabled = true;
  var current = null; // { code, snippet, el }
  var lastQuote = '';
  window.__lastQuote = '';

  /* ---------- describe() ---------- */
  function stageOf(el) {
    var st = el.closest('.stage');
    if (!st) return null;
    return st;
  }
  function partOf(el, stage) {
    var i, all;
    var p = el.closest('.lp');
    if (p) { all = $$('.lp', stage); return 'para ' + (idxOf(all, p) + 1) + ' of ' + all.length; }
    p = el.closest('.flip');
    if (p) { all = $$('.flip', stage); return 'flip card ' + (idxOf(all, p) + 1) + ' of ' + all.length; }
    p = el.closest('.slide');
    if (p) {
      all = $$('.slide', stage); i = idxOf(all, p) + 1;
      if (el.closest('figcaption')) return 'caption of photo ' + i;
      if (el.closest('.ph')) return 'photo ' + i;
      return 'photo slide ' + i + ' of ' + all.length;
    }
    p = el.closest('.note');
    if (p) { all = $$('.note', stage); return 'promise note ' + (idxOf(all, p) + 1) + ' of ' + all.length; }
    p = el.closest('.wish');
    if (p) { all = $$('.wish', stage); return 'bucket item ' + (idxOf(all, p) + 1) + ' of ' + all.length; }
    p = el.closest('.tl-item');
    if (p) { all = $$('.tl-item', stage); return 'timeline item ' + (idxOf(all, p) + 1) + ' of ' + all.length; }
    p = el.closest('.mchip');
    if (p) return p.classList.contains('dec') ? 'December chip (tap karo)' : 'month chip ' + clean(p.textContent);
    p = el.closest('#qYes');
    if (p) return 'Yes button';
    p = el.closest('#qNo');
    if (p) return 'dodging No button (label: ' + clip(p.textContent, 28) + ')';
    if (el.closest('#qNote')) return 'No-button hint line';
    p = el.closest('.q-opt');
    if (p) return 'answer button "' + clip(p.textContent, 30) + '"';
    p = el.closest('.play-tab');
    if (p) return 'play tab "' + clip(p.textContent, 30) + '"';
    p = el.closest('[data-next]');
    if (p) return 'Next button';
    if (el.closest('#decReveal')) return 'December reveal';
    if (el.closest('.counter')) return 'days-since-December counter';
    if (el.closest('#scratchWrap')) return 'scratch card';
    if (el.closest('#scratchAgain')) return 'scratch "again" button';
    if (el.closest('.wheel-wrap')) return 'fortune wheel';
    if (el.closest('#wheelFortune')) return 'fortune text';
    if (el.closest('.catch-box')) return 'catch-hearts game box';
    if (el.closest('#catchStart') || el.closest('#catchAgain')) return 'catch-hearts start/again button';
    if (el.closest('.catch-hud')) return 'catch-hearts score bar';
    if (el.closest('#holdHeart')) return 'hold-the-heart button';
    if (el.closest('#holdZone')) return 'hold-the-heart area';
    if (el.closest('#finalCard')) return 'final declaration card';
    if (el.closest('#replayBtn')) return 'replay button';
    if (el.closest('.letter-paper')) return 'letter paper';
    if (el.closest('.hero-title')) return 'main title';
    if (el.closest('.hero-script')) return 'script subtitle';
    if (el.closest('.hero-pill')) return 'pill note';
    if (el.closest('.stage-title')) return 'section heading';
    if (el.closest('.eyebrow')) return 'eyebrow label';
    if (el.closest('.lead')) return 'intro line';
    if (el.closest('.sub')) return 'subtitle note';
    if (el.closest('.fine')) return 'small hint line';
    if (el.closest('.done-note')) return 'completion note';
    if (el.closest('.promise-counter')) return 'counter line';
    if (el.closest('figcaption')) return 'caption';
    if (el.closest('.polaroid')) return 'polaroid card';
    if (el.closest('.q-orb')) return 'envelope icon';
    return '';
  }
  function quoteOf(el, part) {
    var p = el.closest('figcaption');
    if (p) return clip(p.textContent, 220);
    p = el.closest('.lp, .flip, .slide, .note, .wish, .tl-item, .mchip, .q-opt, .play-tab, .wish, .hero-title, .stage-title, .lead, .sub, .fine, .done-note, .promise-counter, .eyebrow, .hero-pill, .hero-script');
    if (p) {
      var media = p.querySelector('img, video');
      if (media && clean(p.textContent) === '') return media.tagName === 'VIDEO' ? 'video ' + (media.getAttribute('src') || '') : 'photo ' + (media.getAttribute('src') || '');
      var t = clean(p.textContent);
      if (t) return clip(t, 220);
    }
    if (el.tagName === 'IMG') return 'photo ' + (el.getAttribute('src') || '');
    if (el.tagName === 'VIDEO') return 'video ' + (el.getAttribute('src') || '');
    var t2 = clean(el.textContent);
    return clip(t2 || (part || 'element'), 220);
  }
  function describeCover(el) {
    var part = '', target = el;
    if (el.closest('.cover-name')) { part = 'her name "Shalu"'; target = el.closest('.cover-name'); }
    else if (el.closest('.cover-eyebrow')) { part = 'top line'; target = el.closest('.cover-eyebrow'); }
    else if (el.closest('.seal')) { part = 'wax seal "S"'; target = el.closest('.seal'); }
    else if (el.closest('.envelope')) { part = 'envelope'; target = el.closest('.envelope'); }
    else if (el.closest('.cover-hint')) { part = 'hint line'; target = el.closest('.cover-hint'); }
    else if (el.closest('.cover-sub')) { part = 'date line'; target = el.closest('.cover-sub'); }
    else { part = 'cover'; target = el.closest('.cover-inner') || el; }
    var snip = clip(target.textContent || 'tap the seal to open 🎀', 220);
    return { code: 'COVER · ' + part, snippet: snip, el: target };
  }
  function describe(el) {
    if (el.closest('#cover')) return describeCover(el);
    var stage = stageOf(el);
    if (!stage) return null;
    var si = +stage.getAttribute('data-i');
    if (isNaN(si) || !STAGE_NAMES[si]) return null;
    var part = partOf(el, stage);
    var code = 'S' + (si + 1) + ' · ' + STAGE_NAMES[si] + (part ? ' · ' + part : '');
    return { code: code, snippet: quoteOf(el, part), el: semanticEl(el) };
  }
  var SEM = '.lp,.flip,.slide,.note,.wish,.tl-item,.mchip,.q-opt,.play-tab,#decReveal,.counter,#scratchWrap,.wheel-wrap,.catch-box,#holdHeart,#finalCard,.letter-paper,.hero-title,.stage-title,.lead,.sub,.fine,.eyebrow,.hero-pill,.done-note,.promise-counter,.polaroid,.btn,.link-btn,#qYes,#qNo,#qNote';
  function semanticEl(el) {
    if (el.closest('#nav,#musicBtn,#cover')) return el;
    var s = el.closest(SEM);
    return s || el;
  }

  /* ---------- highlight ---------- */
  function highlight(target) {
    if (!target || !enabled) { hl.style.display = 'none'; return; }
    var r = target.getBoundingClientRect();
    if (!r.width || !r.height) { hl.style.display = 'none'; return; }
    hl.style.display = 'block';
    hl.style.left = Math.max(0, r.left - 3) + 'px';
    hl.style.top = Math.max(0, r.top - 3) + 'px';
    hl.style.width = (r.width + 6) + 'px';
    hl.style.height = (r.height + 6) + 'px';
  }

  /* ---------- pointing ---------- */
  function handlePoint(el) {
    var d = describe(el);
    if (!d) {
      $('#ppCode').textContent = 'Not on a stage — open the envelope / go to a stage with ▶ and tap something there.';
      panel.classList.add('show');
      return;
    }
    current = d;
    lastQuote = d.code;
    $('#ppCode').textContent = d.code;
    $('#ppQuote').textContent = '"' + d.snippet + '"';
    $('#ppStatus').classList.remove('show');
    panel.classList.add('show');
    highlight(d.el);
  }
  function onDown(e) {
    if (!enabled) return;
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.closest('#pointUI,#nav,#musicBtn,#lightbox')) return;
    e.stopPropagation();
  }
  function onClick(e) {
    if (!enabled) return;
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.closest('#pointUI,#nav,#musicBtn,#lightbox')) return;
    e.stopPropagation();
    e.preventDefault();
    handlePoint(t);
  }
  function onMove(e) {
    if (!enabled) return;
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.closest('#pointUI,#nav,#musicBtn,#lightbox')) { highlight(null); return; }
    if (t.closest('#cover')) {
      var cov = document.getElementById('cover');
      if (cov && cov.classList.contains('open')) { highlight(null); return; }
      highlight(describeCover(t).el); return;
    }
    if (!t.closest('.stage')) { highlight(null); return; }
    highlight(semanticEl(t));
  }
  document.addEventListener('pointerdown', onDown, true);
  document.addEventListener('click', onClick, true);
  document.addEventListener('mousemove', onMove, true);
  window.addEventListener('scroll', function () { if (current) highlight(current.el); }, true);

  /* ---------- copy ---------- */
  function fallbackCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;';
      document.body.appendChild(ta);
      ta.select(); ta.setSelectionRange(0, ta.value.length);
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (err) { return false; }
  }
  function copyText(text) {
    return new Promise(function (resolve) {
      function done(ok) { resolve(ok); }
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(fallbackCopy(text)); });
      } else { done(fallbackCopy(text)); }
    });
  }
  function buildQuoteText() {
    if (!current) return '';
    var problem = clean($('#ppInput').value);
    var out = '▸ POINTER: ' + current.code + '\n';
    out += '  QUOTE: "' + current.snippet + '"\n';
    out += '  PROBLEM: ' + (problem || '(write what to change)');
    return out;
  }
  $('#ppCopy').addEventListener('click', function () {
    if (!current) { $('#ppStatus').textContent = 'Pehle koi cheez point karo 🙂'; $('#ppStatus').classList.add('show'); return; }
    var text = buildQuoteText();
    window.__lastQuote = text;
    copyText(text).then(function (ok) {
      var s = $('#ppStatus');
      s.textContent = ok ? 'Copied ✓ — chat mein paste kar do' : 'Copy block ho gaya — text select karke manually copy karo';
      s.classList.add('show');
      if (!ok) {
        // show selectable text as fallback
        $('#ppQuote').textContent = text;
      }
    });
  });
  $('#ppInput').addEventListener('input', function () {
    if (current) window.__lastQuote = buildQuoteText();
  });
  $('#ppClose').addEventListener('click', function () {
    current = null; panel.classList.remove('show'); highlight(null);
  });

  /* ---------- bar controls ---------- */
  function coverOpen() {
    var c = document.getElementById('cover');
    return !c || c.classList.contains('gone') || c.classList.contains('open');
  }
  function openCoverIfNeeded() {
    if (!coverOpen() && window.__api && window.__api.openCover) { window.__api.openCover(); return true; }
    return false;
  }
  $('#ppPrev').addEventListener('click', function () {
    if (openCoverIfNeeded()) return;
    if (window.__api) window.__api.prev();
  });
  $('#ppNext').addEventListener('click', function () {
    if (openCoverIfNeeded()) return;
    if (window.__api) window.__api.next();
  });
  $('#ppOpen').addEventListener('click', function () {
    // bring the cover back for pointing at it? not possible after open — just open if still closed
    openCoverIfNeeded();
  });
  $('#ppToggle').addEventListener('click', function () {
    enabled = !enabled;
    $('#ppToggle').textContent = enabled ? 'Turn off' : 'Turn on';
    bar.style.borderColor = enabled ? 'rgba(69,224,255,.55)' : 'rgba(255,255,255,.25)';
    if (!enabled) { highlight(null); }
    else if (current) highlight(current.el);
  });
})();

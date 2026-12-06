/* Colabor.ia · camada de efeitos (v2). Só roda com a classe .fx no <html>. */
(function () {
  var root = document.documentElement;
  if (!root.classList.contains('fx')) return;
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var $ = function (s) { return document.querySelector(s); };
  var fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  var clamp = function (v) { return Math.min(1, Math.max(0, v)); };
  var ease = function (t) { return 1 - Math.pow(1 - t, 3); };

  /* ---- quebra o texto em palavras (para subir uma a uma) ---- */
  function split(el) {
    var i = 0;
    (function walk(n) {
      Array.prototype.slice.call(n.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var f = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { f.appendChild(document.createTextNode(' ')); return; }
            var w = document.createElement('span'); w.className = 'w';
            var s = document.createElement('span'); s.textContent = p; s.style.setProperty('--i', i++);
            w.appendChild(s); f.appendChild(w);
          });
          n.replaceChild(f, c);
        } else if (c.nodeType === 1 && c.tagName !== 'BR') walk(c);
      });
    })(el);
    return i;
  }
  var h1 = $('.abertura h1'); if (h1) { split(h1); h1.classList.add('fx-h1'); }
  var lit = $('.intro h2'); if (lit) { split(lit); lit.classList.add('fx-lit'); }
  var h2s = $$('h2').filter(function (h) { return h !== lit; });
  h2s.forEach(function (h) { split(h); h.classList.add('fx-h2'); });

  /* ---- faixa de pedidos ---- */
  var frases = $$('.degrau li').concat($$('.cmd code')).map(function (e) { return e.textContent.trim(); });
  var tudo = document.getElementById('tudo');
  if (frases.length > 6 && tudo) {
    var meio = Math.ceil(frases.length / 2);
    var linha = function (arr, inv) {
      var h = arr.map(function (t) { return '<span>' + t.replace(/[&<>]/g, '') + '</span>'; }).join('');
      return '<div class="fx-marq-t' + (inv ? ' inv' : '') + '">' + h + h + '</div>';
    };
    var m = document.createElement('div'); m.className = 'fx-marq'; m.setAttribute('aria-hidden', 'true');
    m.innerHTML = linha(frases.slice(0, meio)) + linha(frases.slice(meio), true);
    tudo.parentNode.insertBefore(m, tudo);
  }

  /* ---- vídeo ganha um palco com perspectiva ---- */
  var vcx = $('.video-cx'), vwrap = null;
  if (vcx) { vwrap = document.createElement('div'); vwrap.className = 'fx-persp'; vcx.parentNode.insertBefore(vwrap, vcx); vwrap.appendChild(vcx); }

  /* ---- blocos que entram com a rolagem ---- */
  var RV = ['.sec-top>p', '.ciclo', '.etapa', '.degrau', '.frase', '.vcap', '.video-txt>p', '.fx-persp', '.intro p', '.cap', '.cel-sec>div>p', '.cmd', '.mini-cel .msg', '.ps', '.seg li', 'details', '.final p', '.final .ab-acoes'];
  var rv = $$(RV.join(','));
  rv.forEach(function (e) { e.setAttribute('data-rv', ''); });
  rv.forEach(function (e) {
    var irm = Array.prototype.filter.call(e.parentNode.children, function (x) { return x.hasAttribute('data-rv'); });
    e.style.setProperty('--i', irm.indexOf(e));
  });
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -7% 0px' });
  rv.concat(h2s).forEach(function (e) { io.observe(e); });

  /* ---- rolagem: barra, palco 3D, palavra gigante, texto que acende ---- */
  var bar = $('.fx-bar'), giga = $('.fx-giga'), stage = $('.fx-stage'), demo = $('.fx-stage .demo');
  var tilts = [];
  if (stage && demo) tilts.push({ ref: stage, el: demo, span: 0.9 });
  if (vwrap) tilts.push({ ref: vwrap, el: vcx, span: 0.8 });
  var litW = lit ? $$('.w>span', lit) : [], litN = -1, tick = false;
  function frame() {
    tick = false;
    var vh = innerHeight, sy = scrollY, max = root.scrollHeight - vh;
    if (bar) bar.style.setProperty('--p', max > 0 ? (sy / max).toFixed(4) : 0);
    tilts.forEach(function (t) {
      var r = t.ref.getBoundingClientRect();
      if (r.bottom < -300 || r.top > vh + 300) return;
      t.el.style.setProperty('--tp', ease(clamp((vh - r.top) / (vh * t.span))).toFixed(3));
    });
    if (giga && sy < 2600) giga.style.setProperty('--gx', (-sy * 0.42).toFixed(1) + 'px');
    if (lit) {
      var lr = lit.getBoundingClientRect();
      var n = Math.round(clamp((vh * 0.9 - lr.top) / (vh * 0.55)) * litW.length);
      if (n !== litN) { litN = n; litW.forEach(function (w, i) { w.classList.toggle('on', i < n); }); }
    }
  }
  function pede() { if (!tick) { tick = true; requestAnimationFrame(frame); } }
  addEventListener('scroll', pede, { passive: true });
  addEventListener('resize', pede);
  frame();

  /* ---- mouse (só no computador) ---- */
  if (fine) {
    var glow = $('.fx-glow');
    addEventListener('pointermove', function (e) {
      if (glow) { glow.style.setProperty('--x', e.clientX + 'px'); glow.style.setProperty('--y', e.clientY + 'px'); }
      if (demo) { demo.style.setProperty('--mx', (e.clientX / innerWidth * 2 - 1).toFixed(3)); demo.style.setProperty('--my', (e.clientY / innerHeight * 2 - 1).toFixed(3)); }
    }, { passive: true });
    $$('.cap,.degrau,.vcap').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        el.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); el.style.setProperty('--my', (y * 100).toFixed(1) + '%');
        el.style.transform = 'perspective(900px) rotateX(' + ((0.5 - y) * 7).toFixed(2) + 'deg) rotateY(' + ((x - 0.5) * 7).toFixed(2) + 'deg)';
      });
      el.addEventListener('pointerleave', function () { el.style.transform = ''; });
    });
    $$('.btn.pri').forEach(function (b) {
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect();
        b.style.translate = ((e.clientX - r.left - r.width / 2) * 0.22).toFixed(1) + 'px ' + ((e.clientY - r.top - r.height / 2) * 0.3).toFixed(1) + 'px';
      });
      b.addEventListener('pointerleave', function () { b.style.translate = ''; });
    });
  }

  /* ---- partículas ligadas por linhas no fundo da abertura ---- */
  var cv = $('.fx-cv');
  if (cv && cv.getContext) {
    var ctx = cv.getContext('2d'), W = 0, H = 0, pts = [], roda = true, dpr = Math.min(window.devicePixelRatio || 1, 2), mx = -999, my = -999;
    var CORES = ['139,123,255', '79,141,248', '34,211,176'];
    var mede = function () {
      W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(72, W / 17)); pts = [];
      for (var i = 0; i < n; i++) pts.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - 0.5) * 0.28, vy: (Math.random() - 0.5) * 0.28, r: Math.random() * 1.5 + 0.6, c: CORES[i % 3] });
    };
    var desenha = function () {
      if (roda) {
        ctx.clearRect(0, 0, W, H);
        for (var i = 0; i < pts.length; i++) {
          var p = pts[i]; p.x += p.vx; p.y += p.vy;
          if (p.x < 0) p.x = W; else if (p.x > W) p.x = 0;
          if (p.y < 0) p.y = H; else if (p.y > H) p.y = 0;
          ctx.fillStyle = 'rgba(' + p.c + ',.75)'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.fill();
          for (var j = i + 1; j < pts.length; j++) {
            var q = pts[j], dx = p.x - q.x, dy = p.y - q.y, d = dx * dx + dy * dy;
            if (d < 14400) { ctx.strokeStyle = 'rgba(' + p.c + ',' + ((1 - d / 14400) * 0.2).toFixed(3) + ')'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
          }
          var ex = p.x - mx, ey = p.y - my, ed = ex * ex + ey * ey;
          if (ed < 32400) { ctx.strokeStyle = 'rgba(255,255,255,' + ((1 - ed / 32400) * 0.35).toFixed(3) + ')'; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mx, my); ctx.stroke(); }
        }
      }
      requestAnimationFrame(desenha);
    };
    mede(); addEventListener('resize', mede);
    if (fine) addEventListener('pointermove', function (e) { var r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; }, { passive: true });
    new IntersectionObserver(function (es) { roda = es[0].isIntersecting; }).observe(cv);
    requestAnimationFrame(desenha);
  }
})();

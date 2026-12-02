/* ============================================================
   Blue Glass: icon motion (GSAP MorphSVG + DrawSVG).
   Loaded by theme.js when the browser is idle, after
   vendor/gsap/gsap.min.js and its two plugins. Never loaded under
   prefers-reduced-motion or on FA pages (see theme.js).

     1  Light / Dark: the sun morphs into the moon and back
     2  Checklist tick: the tick draws itself into the box
     3  Strand steps: when every item for a step is ticked, the
        step number becomes a drawn check (strand workspace only)

   Approved exception (CLAUDE.md): small icons may morph their
   shape and draw their stroke, 500ms or less.
   ============================================================ */
(function(){
  var g = window.gsap;
  if(!g || !window.MorphSVGPlugin || !window.DrawSVGPlugin) return;
  try {
    if(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    g.registerPlugin(window.MorphSVGPlugin, window.DrawSVGPlugin);
  } catch(e){ return; }

  var NS = 'http://www.w3.org/2000/svg';
  var EASE = 'power3.inOut';

  function el(name, attrs){
    var n = document.createElementNS(NS, name);
    for(var k in attrs){ if(attrs.hasOwnProperty(k)) n.setAttribute(k, attrs[k]); }
    return n;
  }
  function icon24(size, cls){
    return el('svg', { viewBox: '0 0 24 24', width: size, height: size, fill: 'none', stroke: 'currentColor',
      'stroke-width': '1.8', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true',
      focusable: 'false', 'class': cls });
  }
  function drop(n){ if(n && n.parentNode) n.parentNode.removeChild(n); }
  function closest(n, sel){
    while(n && n.nodeType === 1){
      if((n.matches || n.msMatchesSelector || n.webkitMatchesSelector).call(n, sel)) return n;
      n = n.parentNode;
    }
    return null;
  }

  /* ---------- 1  sun <-> moon ---------- */
  // Lucide sun (core circle as a path, plus eight rays) and Lucide moon
  var SUN = 'M12 8a4 4 0 1 1 0 8a4 4 0 1 1 0-8z';
  var MOON = 'M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z';
  var RAYS = ['M12 2v2', 'M12 20v2', 'm4.93 4.93 1.41 1.41', 'm17.66 17.66 1.41 1.41',
              'M2 12h2', 'M20 12h2', 'm6.34 17.66-1.41 1.41', 'm19.07 4.93-1.41 1.41'];

  function morphTheme(btn, toDark){
    var ic = btn.querySelector('.myp-icon');
    if(!ic) return;
    var size = ic.offsetWidth || 20;
    var s = icon24(size, 'myp-morph');
    var core = el('path', { d: toDark ? SUN : MOON });
    var rays = el('g', {});
    RAYS.forEach(function(d){ rays.appendChild(el('path', { d: d })); });
    s.appendChild(rays);
    s.appendChild(core);
    s.style.flex = '0 0 ' + size + 'px';
    ic.style.display = 'none';
    btn.insertBefore(s, ic);

    function done(){ drop(s); ic.style.display = ''; }
    var tl = g.timeline({ onComplete: done, onInterrupt: done });
    var rs = rays.childNodes;
    if(toDark){
      tl.to(rs, { scale: 0, opacity: 0, svgOrigin: '12 12', duration: 0.22, stagger: 0.018, ease: 'power2.in' }, 0)
        .to(core, { morphSVG: MOON, duration: 0.42, ease: EASE }, 0.06)
        .fromTo(s, { rotation: 40 }, { rotation: 0, svgOrigin: '12 12', duration: 0.48, ease: 'back.out(1.7)' }, 0);
    } else {
      g.set(rs, { scale: 0, opacity: 0, svgOrigin: '12 12' });
      tl.to(core, { morphSVG: SUN, duration: 0.36, ease: EASE }, 0)
        .to(rs, { scale: 1, opacity: 1, svgOrigin: '12 12', duration: 0.24, stagger: 0.018, ease: 'back.out(2.2)' }, 0.16)
        .fromTo(s, { rotation: -60 }, { rotation: 0, svgOrigin: '12 12', duration: 0.48, ease: 'power3.out' }, 0);
    }
  }

  // capture phase: runs before theme.js flips aria-pressed
  document.addEventListener('click', function(e){
    try {
      var b = closest(e.target, '[data-theme-set]');
      if(!b || b.getAttribute('aria-pressed') === 'true') return;
      morphTheme(b, b.getAttribute('data-theme-set') === 'dark');
    } catch(err){}
  }, true);

  /* ---------- 2  checklist tick ---------- */
  var TICK = 'M5 12.5l4.5 4.5L19 7.5';

  function drawTick(inp){
    var row = closest(inp, '.ck');
    if(!row) return;
    var size = inp.offsetWidth || 20;
    var s = el('svg', { viewBox: '0 0 24 24', width: size, height: size, fill: 'none', stroke: 'currentColor',
      'stroke-width': '3.2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true',
      focusable: 'false', 'class': 'ck-draw' });
    var p = el('path', { d: TICK });
    s.appendChild(p);
    s.style.left = inp.offsetLeft + 'px';
    s.style.top = inp.offsetTop + 'px';
    inp.classList.add('ck-drawing');
    row.appendChild(s);
    function done(){ inp.classList.remove('ck-drawing'); drop(s); }
    g.timeline({ onComplete: done, onInterrupt: done })
      .fromTo(inp, { scale: 0.8 }, { scale: 1, duration: 0.42, ease: 'back.out(3)', clearProps: 'transform' }, 0)
      .fromTo(s, { scale: 0.8 }, { scale: 1, transformOrigin: '50% 50%', duration: 0.42, ease: 'back.out(3)' }, 0)
      .fromTo(p, { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.3, ease: 'power2.out' }, 0.05);
  }

  function untick(inp){
    g.fromTo(inp, { scale: 0.88 }, { scale: 1, duration: 0.3, ease: 'back.out(2)', clearProps: 'transform' });
  }

  /* ---------- 3  step number -> check ---------- */
  function badge(st){
    var b = st.querySelector('.sw-step__done');
    if(b) return b;
    var n = st.querySelector('.sw-step__n');
    if(!n) return null;
    b = el('svg', { viewBox: '0 0 28 28', width: 28, height: 28, fill: 'none', stroke: 'currentColor',
      'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true',
      focusable: 'false', 'class': 'sw-step__done' });
    b.appendChild(el('circle', { cx: 14, cy: 14, r: 12 }));
    b.appendChild(el('path', { d: 'M9 14.5l3.4 3.4L19.5 10.5' }));
    n.parentNode.insertBefore(b, n.nextSibling);
    // screen readers hear "done" on the step title
    var sr = document.createElement('span');
    sr.className = 'sw-sr sw-step__sr';
    sr.textContent = ' (all items ticked)';
    var h3 = st.querySelector('.sw-step__ttl h3');
    if(h3) h3.appendChild(sr);
    return b;
  }

  function syncSteps(panel, animate){
    var groups = panel.querySelectorAll('.clgroup');
    for(var i = 0; i < groups.length; i++){
      var h = groups[i].querySelector('h3');
      var m = h && /^\s*Step\s+(\d+)/i.exec(h.textContent || '');
      if(!m) continue;
      var st = panel.querySelector('.sw-step[data-step="' + m[1] + '"]');
      if(!st) continue;
      var boxes = groups[i].querySelectorAll('.ck input');
      var all = boxes.length > 0;
      for(var j = 0; j < boxes.length; j++){ if(!boxes[j].checked){ all = false; break; } }
      var was = st.classList.contains('sw-step--done');
      if(all === was) continue;
      var b = badge(st);
      if(!b) continue;
      st.classList.toggle('sw-step--done', all);
      var sr = st.querySelector('.sw-step__sr');
      if(sr) sr.hidden = !all;
      if(all && animate && !st.classList.contains('is-open')){
        var parts = b.childNodes;
        g.timeline()
          .fromTo(b, { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, transformOrigin: '50% 50%', duration: 0.36, ease: 'back.out(2.4)' }, 0)
          .fromTo(parts[0], { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.4, ease: 'power2.out' }, 0)
          .fromTo(parts[1], { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.24, ease: 'power2.out' }, 0.26);
      }
    }
  }

  function syncAll(){
    var panels = document.querySelectorAll('.sw-main [data-panel]');
    for(var i = 0; i < panels.length; i++){ try { syncSteps(panels[i], false); } catch(e){} }
  }

  // only a student's own click animates; ticks restored by progress.js just appear
  document.addEventListener('change', function(e){
    var t = e.target;
    if(!t || t.type !== 'checkbox' || !closest(t, '.ck')) return;
    try {
      if(e.isTrusted){
        if(t.checked) drawTick(t);
        else untick(t);
      }
      var panel = closest(t, '[data-panel]');
      if(panel && closest(panel, '.sw-main')) syncSteps(panel, e.isTrusted);
    } catch(err){}
  });

  syncAll();
  // saved ticks can arrive after load
  setTimeout(syncAll, 1500);
  setTimeout(syncAll, 4000);
})();

/* ============================================================
   Blue Glass: icon motion (GSAP MorphSVG + DrawSVG).
   Loaded by theme.js when the browser is idle, after
   vendor/gsap/gsap.min.js and its two plugins. Never loaded under
   prefers-reduced-motion or on FA pages (see theme.js).

     1  theme switch: the sun morphs into the moon and back as the knob slides
     2  Checklist tick: the tick draws itself into the box
     3  Strand steps: when every item for a step is ticked, the
        step number becomes a drawn check (strand workspace only)
     4  Save card: when a student connects, the save icon morphs
        into the green circle-check beside "Progress connected"
     5  Back to top: the scroll ring closes, becomes an arrow and
        lifts off as the page scrolls up
     6  Strand complete: when a student's tick completes a strand,
        its check in the sidebar draws itself (strand workspace only)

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
    // the knob holds a sun and a moon; CSS shows the one for the current theme
    var icons = btn.querySelectorAll('.myp-icon'), ic = null, i;
    for(i = 0; i < icons.length; i++){ if(icons[i].offsetWidth){ ic = icons[i]; break; } }
    if(!ic) return;
    var size = ic.offsetWidth || 20;
    var s = icon24(size, 'myp-morph');
    var core = el('path', { d: toDark ? SUN : MOON });
    var rays = el('g', {});
    RAYS.forEach(function(d){ rays.appendChild(el('path', { d: d })); });
    s.appendChild(rays);
    s.appendChild(core);
    s.style.flex = '0 0 ' + size + 'px';
    for(i = 0; i < icons.length; i++) icons[i].style.display = 'none';
    btn.insertBefore(s, ic);

    function done(){
      drop(s);
      for(var k = 0; k < icons.length; k++) icons[k].style.display = '';
    }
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

  // capture phase: runs before theme.js switches the theme, so the icon
  // starts from the current one while the knob slides across (glass.css)
  document.addEventListener('click', function(e){
    try {
      var b = closest(e.target, '[data-theme-toggle]');
      if(!b) return;
      var knob = b.querySelector('.myp-theme-switch__knob') || b;
      morphTheme(knob, !document.documentElement.classList.contains('dark'));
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

  /* ---------- 6  strand complete: the sidebar numeral becomes a drawn check ---------- */
  // strand.js swaps the numeral for a check (.is-done); this draws it in when a
  // student's own tick completes the strand
  var strandDone = {};
  function strandItems(){ return document.querySelectorAll('.sw-strands > [data-s]'); }
  function noteStrands(){
    var its = strandItems();
    for(var i = 0; i < its.length; i++) strandDone[its[i].getAttribute('data-s')] = its[i].classList.contains('is-done');
  }
  function drawStrand(it){
    var ok = it.querySelector('.sw-strands__ok');
    if(!ok || !ok.offsetWidth) return;
    var s = icon24(16, 'sw-strands__draw');
    var ring = el('circle', { cx: 12, cy: 12, r: 10 });
    var tick = el('path', { d: CHECK });
    s.appendChild(ring); s.appendChild(tick);
    s.style.flex = '0 0 16px';
    s.style.color = 'var(--myp-ok)';
    ok.style.display = 'none';
    it.insertBefore(s, ok);
    function done(){ drop(s); ok.style.display = ''; }
    g.timeline({ onComplete: done, onInterrupt: done })
      .fromTo(s, { scale: 0.6 }, { scale: 1, svgOrigin: '12 12', duration: 0.4, ease: 'back.out(2.4)' }, 0)
      .fromTo(ring, { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.36, ease: 'power2.out' }, 0)
      .fromTo(tick, { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.22, ease: 'power2.out' }, 0.24);
  }
  document.addEventListener('change', function(e){
    var t = e.target;
    if(!t || t.type !== 'checkbox' || !closest(t, '.ck')) return;
    try {
      var pn = closest(t, '[data-panel]');
      var mine = pn ? pn.getAttribute('data-panel') : null;
      var its = strandItems();
      for(var i = 0; i < its.length; i++){
        var k = its[i].getAttribute('data-s'), now = its[i].classList.contains('is-done');
        // only the strand this tick belongs to; others (restored codes) just catch up
        if(now && !strandDone[k] && e.isTrusted && k === mine) drawStrand(its[i]);
        strandDone[k] = now;
      }
    } catch(err){}
  });

  syncAll();
  noteStrands();
  // saved ticks can arrive after load
  setTimeout(function(){ syncAll(); noteStrands(); }, 1500);
  setTimeout(function(){ syncAll(); noteStrands(); }, 4000);

  /* ---------- 4  save -> circle-check, when a student connects ---------- */
  // Lucide save (body, slot, label) and Lucide circle-check
  var SAVE_BODY = 'M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z';
  var SAVE_SLOT = 'M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7';
  var SAVE_LABEL = 'M7 3v4a1 1 0 0 0 1 1h7';
  var RING = 'M12 2a10 10 0 1 1 0 20a10 10 0 1 1 0-20z';
  var CHECK = 'm9 12 2 2 4-4';

  function morphSave(card){
    var title = card.querySelector('.myp-sync__on .myp-sync__title');
    if(!title || !title.offsetWidth) return;
    var s = icon24(20, 'myp-save-morph');
    var body = el('path', { d: SAVE_BODY });
    var slot = el('path', { d: SAVE_SLOT });
    var label = el('path', { d: SAVE_LABEL });
    s.appendChild(body); s.appendChild(slot); s.appendChild(label);
    card.classList.add('myp-sync--morph');
    title.insertBefore(s, title.firstChild);
    function done(){ drop(s); card.classList.remove('myp-sync--morph'); }
    g.timeline({ onComplete: done, onInterrupt: done })
      .to(label, { opacity: 0, scale: 0.4, svgOrigin: '11 5', duration: 0.16, ease: 'power2.in' }, 0)
      .to(body, { morphSVG: RING, duration: 0.42, ease: EASE }, 0)
      .to(slot, { morphSVG: CHECK, duration: 0.36, ease: EASE }, 0.08)
      .fromTo(s, { scale: 0.85 }, { scale: 1, svgOrigin: '12 12', duration: 0.46, ease: 'back.out(2.2)' }, 0);
  }

  var cards = document.querySelectorAll('.myp-sync');
  if(window.MutationObserver){
    for(var c = 0; c < cards.length; c++){
      (function(card){
        var was = card.classList.contains('myp-sync--on');
        new MutationObserver(function(){
          var now = card.classList.contains('myp-sync--on');
          if(now && !was){ try { morphSave(card); } catch(e){} }
          was = now;
        }).observe(card, { attributes: true, attributeFilter: ['class'] });
      })(cards[c]);
    }
  }

  /* ---------- 5  back to top: the ring closes, becomes an arrow, and lifts off ---------- */
  var CIRCLE = 'M26 7a19 19 0 1 1 0 38a19 19 0 1 1 0-38z';
  var ARROW = 'M26 35V17M18 25l8-8 8 8';

  document.addEventListener('click', function(e){
    var btn = closest(e.target, '#totop');
    if(!btn || btn.querySelector('.myp-totop-morph')) return;
    try {
      var ring = btn.querySelector('svg');
      var prg = btn.querySelector('.prg');
      var arw = btn.querySelector('.arw');
      // how much of the ring was filled, so the overlay starts where it is
      var frac = 1;
      try {
        var len = prg.getTotalLength();
        var off = parseFloat(window.getComputedStyle(prg).strokeDashoffset) || 0;
        frac = Math.max(0.02, Math.min(1, 1 - off / len));
      } catch(err){}
      var s = el('svg', { viewBox: '0 0 52 52', width: 52, height: 52, fill: 'none', stroke: 'currentColor',
        'stroke-width': '3', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true',
        focusable: 'false', 'class': 'myp-totop-morph' });
      var lift = el('g', {});
      var p = el('path', { d: CIRCLE });
      lift.appendChild(p);
      s.appendChild(lift);
      btn.appendChild(s);
      if(ring) ring.style.visibility = 'hidden';
      if(arw) arw.style.visibility = 'hidden';
      function done(){
        drop(s);
        if(ring) ring.style.visibility = '';
        if(arw) arw.style.visibility = '';
      }
      g.set(p, { drawSVG: '0% ' + (frac * 100) + '%' });
      g.timeline({ onComplete: done, onInterrupt: done })
        .to(p, { drawSVG: '0% 100%', duration: 0.08, ease: 'none' }, 0)
        .set(p, { drawSVG: '100%', clearProps: 'strokeDasharray,strokeDashoffset' }, 0.08)
        .to(p, { morphSVG: ARROW, duration: 0.26, ease: EASE }, 0.08)
        .to(lift, { y: -12, opacity: 0, duration: 0.14, ease: 'power2.in' }, 0.34);
    } catch(err){}
  });
})();

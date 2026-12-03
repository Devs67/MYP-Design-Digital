/* ============================================================
   Design cycle on the year pages: pinned on wide screens, steps
   A to D as you scroll (glass.css section 18). Linked before
   theme.js and glide.js on myp1-2/, myp3/ and myp4-5/.
   ============================================================ */
(function(){
  var sec = document.querySelector('[data-cycle]');
  if(!sec) return;
  var stick = sec.querySelector('.myp-cyc__stick');
  var arc = sec.querySelector('.myp-cyc__arc');
  var nav = sec.querySelector('.myp-cyc__nav');
  var steps = sec.querySelectorAll('.myp-cyc__step');
  var bigs = sec.querySelectorAll('.myp-cyc__big');
  var btns = nav ? nav.querySelectorAll('button') : [];
  if(!stick || !arc || !nav || steps.length !== 4 || bigs.length !== 4) return;
  var wide = window.matchMedia ? window.matchMedia('(min-width:900px) and (min-height:600px)') : null;
  var still = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var cur = -1, queued = false;

  function mark(list, i){
    for(var k = 0; k < list.length; k++){
      list[k].classList.toggle('is-on', k === i);
      list[k].classList.toggle('is-past', k < i);
    }
  }
  function show(i){
    if(i === cur) return;
    cur = i;
    mark(steps, i);
    mark(bigs, i);
    arc.style.transform = 'rotate(' + (i * 90) + 'deg)';
    for(var k = 0; k < btns.length; k++){
      if(k === i) btns[k].setAttribute('aria-current', 'step');
      else btns[k].removeAttribute('aria-current');
    }
  }
  // how far through the pinned run the page is, 0 to 1
  function run(){
    var r = sec.getBoundingClientRect();
    var top = parseFloat(getComputedStyle(stick).top) || 0;
    var len = r.height - stick.offsetHeight;
    return { top: r.top, len: len, at: len > 0 ? (top - r.top) / len : 0, stickTop: top };
  }
  function update(){
    queued = false;
    if(!sec.classList.contains('is-pinned')) return;
    var p = Math.max(0, Math.min(0.9999, run().at));
    show(Math.floor(p * 4));
  }
  function queue(){
    if(queued) return;
    queued = true;
    if(window.requestAnimationFrame) window.requestAnimationFrame(update); else setTimeout(update, 16);
  }
  function layout(){
    var on = !wide || wide.matches;
    sec.classList.toggle('is-pinned', on);
    nav.hidden = !on;
    if(on){ cur = -1; update(); }
    else {
      // the list shows all four: clear the stepping classes
      for(var k = 0; k < steps.length; k++){ steps[k].classList.remove('is-on', 'is-past'); }
      cur = -1;
    }
  }
  // a step button scrolls to the middle of that step's stretch of the run
  for(var b = 0; b < btns.length; b++){
    btns[b].addEventListener('click', function(){
      var i = parseInt(this.getAttribute('data-i'), 10) || 0;
      var m = run();
      var y = window.pageYOffset + m.top - m.stickTop + m.len * (i + 0.5) / 4;
      try { window.scrollTo({ top: y, behavior: still && still.matches ? 'auto' : 'smooth' }); }
      catch(e){ window.scrollTo(0, y); }
    });
  }
  // opening a criterion: its letter flies to the A to D pill on the next page (glass.css section 17)
  window.addEventListener('pageswap', function(e){
    try {
      if(!e.viewTransition || !e.activation || !e.activation.entry || cur < 0) return;
      var link = steps[cur].querySelector('.myp-cyc__go');
      if(!link || link.href !== e.activation.entry.url) return;
      var el = bigs[cur];
      el.style.viewTransitionName = 'myp-crit-pill';
      e.viewTransition.finished.then(function(){ el.style.viewTransitionName = ''; }, function(){ el.style.viewTransitionName = ''; });
    } catch(err){}
  });
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  if(wide){
    if(wide.addEventListener) wide.addEventListener('change', layout);
    else if(wide.addListener) wide.addListener(layout);
  }
  layout();
})();

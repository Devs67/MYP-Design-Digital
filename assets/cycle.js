/* ============================================================
   Design cycle (glass.css section 18). Linked before theme.js
   and glide.js.
   1. Year pages (myp1-2/, myp3/, myp4-5/): pinned on wide
      screens, steps A to D as you scroll.
   2. Home: plays A to D on its own; the letter morphs.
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

/* 2. Home: the ring plays A to D on its own while it is on screen.
   Hover or focus pauses it; a click on A to D stops it for good, because
   the student has taken over. Under reduced motion it never plays.
   The letter is a path: with GSAP MorphSVG (loaded by theme.js when the
   page is idle) it morphs into the next one, otherwise it just swaps. */
(function(){
  var box = document.querySelector('[data-cycle-home]');
  if(!box) return;
  var letter = box.querySelector('.myp-hcyc__letter');
  var arc = box.querySelector('.myp-cyc__arc');
  var nav = box.querySelector('.myp-cyc__nav');
  var steps = box.querySelectorAll('.myp-hcyc__step');
  var btns = nav ? nav.querySelectorAll('button') : [];
  if(!letter || !arc || !nav || steps.length !== 4 || btns.length !== 4) return;
  // Tinos Bold outlines (Apache 2.0; it matches Times New Roman), centred in the 640 ring
  var D = ["M261.7 441.9 L261.7 455.4 L186 455.4 L186 441.9 L204.6 436.9 L293.1 204.6 L346.9 204.6 L435 436.9 L454 441.9 L454 455.4 L343.2 455.4 L343.2 441.9 L372 436.9 L348.2 372.5 L252.6 372.5 L229.8 436.9 L261.7 441.9ZM301.3 242.1 L260.3 352.1 L341.2 352.1 L301.3 242.1Z", "M358.3 266.5 C358.3 252 355.2 241.5 348.9 235.1 C342.7 228.7 332.4 225.4 318.1 225.4 L292.3 225.4 L292.3 312.1 L319.5 312.1 C332.8 312.1 342.5 308.6 348.9 301.7 C355.2 294.8 358.3 283 358.3 266.5ZM377.1 381.3 C377.1 364.9 372.9 352.6 364.6 344.6 C356.5 336.5 343 332.5 324.4 332.5 L292.3 332.5 L292.3 433.4 C310.1 434.2 324.1 434.6 334.4 434.6 C348.9 434.6 359.6 430.2 366.5 421.4 C373.5 412.6 377.1 399.2 377.1 381.3ZM201.7 453.9 L201.7 440.3 L233.8 435.3 L233.8 223.4 L201.7 218.6 L201.7 205 L322.5 205 C355.5 205 379.9 209.5 395.6 218.4 C411.3 227.2 419.2 241.5 419.2 261.3 C419.2 276.1 414.5 288.9 405.3 299.7 C396 310.4 383.5 317.5 368 320.8 C391.1 323.2 408.6 329.5 420.5 339.7 C432.3 349.9 438.3 363.7 438.3 381.3 C438.3 405.4 429.4 423.7 411.6 436.2 C393.8 448.7 368.2 455 334.9 455 L250.3 453.9 L201.7 453.9Z", "M339.2 457.7 C297.5 457.7 265 446.6 241.6 424.4 C218.2 402.3 206.5 371.6 206.5 332.4 C206.5 289.9 217.7 257.6 239.9 235.6 C262.3 213.4 295.4 202.3 339 202.3 C367.8 202.3 397.7 206.5 428.6 214.8 L429.8 274.5 L413.1 274.5 L407.9 238.5 C391.5 227.4 372.5 221.8 350.9 221.8 C322.2 221.8 301.2 230.8 288 248.7 C274.8 266.5 268.1 294.3 268.1 331.9 C268.1 366.6 275.1 393.1 288.9 411.3 C302.8 429.5 322.9 438.5 349.4 438.5 C363.4 438.5 375.6 436.7 386 433 C396.5 429.3 404.7 424.9 410.6 419.8 L416.6 379 L433.5 379 L432.3 442.1 C421.2 446.4 406.7 450.1 388.9 453.2 C371.1 456.2 354.5 457.7 339.2 457.7Z", "M383 329.7 C383 293.8 376.4 267.6 363.3 250.9 C350.2 234 328.9 225.6 299.3 225.6 L285.6 225.6 L285.6 432.9 C297.5 433.9 308.2 434.4 317.9 434.4 C333.9 434.4 346.6 430.9 355.9 424 C365.3 417.1 372.2 406.2 376.5 391.5 C380.8 376.7 383 356.1 383 329.7ZM313.6 205.2 C358.3 205.2 391.2 215.4 412.5 235.6 C433.9 255.8 444.6 286.7 444.6 328.2 C444.6 370.9 434.4 402.7 414 423.6 C393.6 444.4 362.7 454.8 321.4 454.8 L238.1 454 L195.4 454 L195.4 440.5 L227.3 435.5 L227.3 223.6 L195.4 218.8 L195.4 205.2 L313.6 205.2Z"];
  var still = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var cur = 0, turn = 0, stopped = false, hover = false, focus = false, seen = true, registered = false;

  function morph(){
    var g = window.gsap;
    if(!g || !window.MorphSVGPlugin || (still && still.matches)) return null;
    if(!registered){ try{ g.registerPlugin(window.MorphSVGPlugin); registered = true; }catch(e){ return null; } }
    return g;
  }
  function show(i){
    if(i === cur) return;
    turn += ((i - cur + 4) % 4) * 90;   // always clockwise
    cur = i;
    arc.style.transform = 'rotate(' + turn + 'deg)';
    for(var k = 0; k < 4; k++){
      steps[k].classList.toggle('is-on', k === i);
      steps[k].classList.toggle('is-past', k !== i);
      if(k === i) btns[k].setAttribute('aria-current', 'step');
      else btns[k].removeAttribute('aria-current');
    }
    var g = morph();
    try{
      if(g){ g.killTweensOf(letter); g.to(letter, {duration: .5, ease: 'power2.inOut', morphSVG: D[i]}); }
      else letter.setAttribute('d', D[i]);
    }catch(e){ letter.setAttribute('d', D[i]); }
  }
  function tick(){
    if(stopped || hover || focus || !seen || document.hidden || (still && still.matches)) return;
    show((cur + 1) % 4);
  }

  box.classList.add('is-live');
  nav.hidden = false;
  btns[0].setAttribute('aria-current', 'step');
  for(var b = 0; b < btns.length; b++){
    btns[b].addEventListener('click', function(){
      stopped = true;
      show(parseInt(this.getAttribute('data-i'), 10) || 0);
    });
  }
  box.addEventListener('mouseenter', function(){ hover = true; });
  box.addEventListener('mouseleave', function(){ hover = false; });
  box.addEventListener('focusin', function(){ focus = true; });
  box.addEventListener('focusout', function(){ focus = false; });
  if('IntersectionObserver' in window){
    try{
      new IntersectionObserver(function(es){ seen = es[0].isIntersecting; }, {threshold: .4}).observe(box);
    }catch(e){}
  }
  setInterval(tick, 2600);
})();

/* ============================================================
   Strand workspace (design/BUILD-BRIEF.md, step 10, rolled out).

   Turns a criterion page into the workspace layout from the pilot:
   header row, sidebar (criterion switch, strands, "On this strand",
   progress), and in each strand panel a hero, a step strip, the
   steps as an accordion and a right rail with the command terms and
   the open step's example.

   Opt in with <body data-sw-crits="a b c d"> (the criteria that have
   a page in this folder) and link this after the page's own script
   and theme.js, before glide.js and progress.js:
     <link rel="stylesheet" href="../assets/strand.css">  (after glass.css)
     <script src="../assets/strand.js"></script>

   It only moves and labels what is already on the page. No wording
   is rewritten, and checklist <span>s are never touched, so their
   IDs (progress.js) do not change. Strand tabs still work through
   the page's own .tab buttons, which stay in the page, hidden.
   Without this script the page shows as it always has.
   ============================================================ */
(function(){
  var body = document.body;
  var root = document.documentElement;
  if(!body || !body.hasAttribute('data-sw-crits')) return;
  if(!document.querySelector || !root.classList || !Array.prototype.forEach) return;

  function $(sel, el){ return (el || document).querySelector(sel); }
  function $$(sel, el){ return Array.prototype.slice.call((el || document).querySelectorAll(sel)); }
  function make(tag, cls, html){
    var e = document.createElement(tag);
    if(cls) e.className = cls;
    if(html != null) e.innerHTML = html;
    return e;
  }
  function text(el){ return el ? el.textContent.replace(/\s+/g, ' ').trim() : ''; }
  function icon(name){ return '<span class="myp-icon myp-icon--' + name + '" aria-hidden="true"></span>'; }
  function two(n){ return (n < 10 ? '0' : '') + n; }
  function esc(s){ return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  var main = $('#main');
  var tabsNav = $('nav.tabs');
  if(!main) return;

  try {

  root.classList.add('sw-js');
  body.classList.add('sw-page');

  // Building the workspace moves sections, and a moved iframe loads even when it
  // is lazy and its strand is hidden (megabytes of sample PDFs and slides).
  // Hold back each lazy iframe's address until its strand is the one showing.
  var parked = $$('iframe[loading="lazy"][src]', main);
  parked.forEach(function(f){
    f.setAttribute('data-sw-src', f.getAttribute('src'));
    f.removeAttribute('src');
  });
  function unpark(all){
    parked = parked.filter(function(f){
      var hid = false;
      for(var el = f.parentNode; el && el !== main && !hid; el = el.parentNode){
        if(el.hasAttribute && el.hasAttribute('data-panel') && el.hidden) hid = true;
      }
      if(hid && !all) return true;
      f.setAttribute('src', f.getAttribute('data-sw-src'));
      f.removeAttribute('data-sw-src');
      return false;
    });
  }

  var crit = (body.getAttribute('data-crit') || '').toLowerCase();
  var CRIT = crit.toUpperCase();
  var crits = (body.getAttribute('data-sw-crits') || '').split(/\s+/);
  var heroTitle = $('.myp-hero .myp-title', main);
  var critName = text(heroTitle).replace(/^Criterion\s+[A-D]\s*[—–-]\s*/, '');
  var gradeLink = $('.topbar__grades [aria-current]');
  var year = text(gradeLink) || 'MYP';
  var homeHref = (gradeLink && gradeLink.getAttribute('href')) || './';
  var brand = $('.topbar__brand');
  var tools = $('nav.myp-tools');
  var tabs = tabsNav ? $$('.tab', tabsNav) : [];

  /* ---------- header row ---------- */
  var top = make('header', 'sw-top');
  top.innerHTML =
    '<a class="sw-brand" href="' + esc(brand ? brand.getAttribute('href') : '../') + '">' + icon('layout-grid') + 'MYP Design</a>' +
    '<nav class="sw-crumbs" aria-label="Breadcrumb">' +
      '<a href="' + esc(homeHref) + '">' + esc(year) + '</a>' +
      '<span>Criterion ' + esc(CRIT) + '</span>' +
      '<span aria-current="page" data-sw-crumb>Strand i</span>' +
    '</nav>' +
    '<div class="sw-top__tools"></div>';
  var topTools = $('.sw-top__tools', top);
  // move the page's own controls, so theme.js's listeners come with them
  if(tools){
    var search = $('[data-search-open]', tools);
    if(search){ search.className = 'sw-search'; topTools.appendChild(search); }
    $$('a.myp-tool', tools).forEach(function(a){
      if(/teacher(\.html)?([?#]|$)/.test(a.getAttribute('href') || '')){ a.className = 'sw-toplink'; topTools.appendChild(a); }
    });
    var toggle = $('.myp-theme-switch', tools);
    if(toggle) topTools.appendChild(toggle);
  }
  var oldTop = $('header.topbar');
  body.insertBefore(top, oldTop || body.firstChild);
  if(oldTop) oldTop.hidden = true;
  if(tools) tools.hidden = true;

  /* ---------- shell and sidebar ---------- */
  var shell = make('div', 'sw-shell');
  shell.id = 'swShell';
  main.parentNode.insertBefore(shell, main);
  var side = make('aside', 'sw-side');
  side.id = 'swSide';
  side.setAttribute('aria-label', 'Strand navigation');

  var critHtml = '';
  ['a', 'b', 'c', 'd'].forEach(function(k){
    var K = k.toUpperCase(), sr = '<span class="sw-sr">Criterion </span>';
    if(k === crit) critHtml += '<span aria-current="true">' + sr + K + '</span>';
    else if(crits.indexOf(k) !== -1) critHtml += '<a href="criterion-' + k + '">' + sr + K + '</a>';
    else critHtml += '<span class="is-off" aria-disabled="true" title="Coming">' + sr + K + '<span class="sw-sr"> (Coming)</span></span>';
  });

  side.innerHTML =
    '<div class="sw-side__head">' +
      '<a class="sw-back" href="' + esc(homeHref) + '">' + icon('arrow-left') + 'All criteria</a>' +
      '<p class="eyebrow">' + esc(year) + '</p>' +
      '<p class="sw-side__crit">' + esc(critName) + '</p>' +
    '</div>' +
    '<nav class="sw-crit" aria-label="Criterion" data-glide>' + critHtml + '</nav>' +
    '<p class="sw-side__lbl" id="swStrandsLbl">Strands</p>' +
    '<nav class="sw-strands" aria-labelledby="swStrandsLbl"></nav>' +
    '<p class="sw-side__lbl" id="swJumpLbl">On this strand</p>' +
    '<nav class="sw-jump" aria-labelledby="swJumpLbl"></nav>' +
    '<div class="sw-prog" hidden>' +
      '<p class="sw-prog__t">Your progress</p>' +
      '<p class="sw-prog__n" id="swCount"></p>' +
      '<span class="sw-prog__bar" aria-hidden="true"><span></span></span>' +
      '<a class="sw-btn sw-btn--primary" href="#" id="swSave">Save progress</a>' +
      '<p class="sw-prog__hint">Use your code on any device.</p>' +
    '</div>';
  shell.appendChild(side);

  var collapse = make('button', 'sw-collapse',
    icon('chevron-down') + '<span class="sw-sr" data-collapse-label>Hide the sidebar</span>');
  collapse.type = 'button';
  collapse.id = 'swCollapse';
  collapse.setAttribute('aria-expanded', 'true');
  collapse.setAttribute('aria-controls', 'swSide');
  shell.appendChild(collapse);

  shell.appendChild(main);
  main.classList.add('sw-main');
  // the footer reads as the end of the column
  var foot = $('footer.myp-footer');
  if(foot) main.appendChild(foot);

  var pageHero = $('.myp-hero', main);
  if(pageHero) pageHero.hidden = true;
  if(tabsNav) tabsNav.hidden = true;

  /* ---------- strands in the sidebar ---------- */
  var strandNav = $('.sw-strands', side);
  tabs.forEach(function(t){
    var s = t.getAttribute('data-s') || '';
    var label = text(t);
    var num = s || (label.match(/\b(i{1,3}|iv)\b/) || ['', ''])[1];
    var off = t.disabled || t.classList.contains('todo');
    var item;
    if(off){
      item = make('span', 'is-off', '<i>' + esc(num) + '</i>' + esc(label) + '<span class="sw-sr"> (Coming)</span>');
      item.setAttribute('aria-disabled', 'true');
    } else {
      // the numeral gives way to a check once every item in the strand is ticked (refreshCount)
      item = make('a', '', '<i>' + esc(num) + '</i>' + icon('circle-check').replace('myp-icon ', 'myp-icon sw-strands__ok ') +
        esc(label) + '<span class="sw-sr sw-strands__sr" hidden> (all items ticked)</span>');
      item.href = s ? '#' + s : '#';
      item.addEventListener('click', function(e){
        e.preventDefault();
        if(!t.classList.contains('on')) t.click();
      });
    }
    item.setAttribute('data-s', s);
    strandNav.appendChild(item);
  });
  if(!tabs.length){ strandNav.hidden = true; $('#swStrandsLbl', side).hidden = true; }

  /* ---------- each strand panel ---------- */
  var panels = $$('[data-panel]', main);
  var openers = {};            // panel key -> show(step) for its accordion
  var JUMP_ICONS = [
    [/worked|response|example|portfolio|sample/i, 'book-open'],
    [/framework|tool/i, 'layout-grid'],
    [/clarification|level|band/i, 'file-text'],
    [/checklist/i, 'circle-check'],
    [/slide/i, 'eye']
  ];

  function sectionOf(el){
    while(el && el !== main){
      if(el.classList && el.classList.contains('sec')) return el;
      el = el.parentNode;
    }
    return null;
  }
  // a section whose content has all been moved out is removed
  function dropIfEmpty(sec){
    if(!sec || !sec.parentNode) return;
    var left = $$('*', sec).filter(function(n){
      if(/^(H2|P|DIV|NAV|BUTTON|SPAN)$/.test(n.tagName) && !n.children.length && !text(n)) return false;
      return !n.matches || !n.matches('.wrap,.sechead,.hgroup,.secbody,.eyebrow,h2,.sub,.flownote');
    });
    if(!left.length) sec.parentNode.removeChild(sec);
  }

  panels.forEach(function(panel){
    var p = panel.getAttribute('data-panel');
    var obj = $('.obj', panel);
    var ctbox = $('.ctbox', panel);
    var flow = $('.flow', panel);
    var steps = $$('article.step', panel);
    var tpl = $('.tplwrap', panel);
    // only the template that comes before the steps is the strand's own
    if(tpl && flow && (tpl.compareDocumentPosition(flow) & Node.DOCUMENT_POSITION_PRECEDING)) tpl = null;

    // where things were, so emptied sections can be dropped afterwards
    var oldSecs = [obj ? sectionOf(obj) : null, tpl ? sectionOf(tpl) : null];

    /* hero */
    var hero = make('header', 'sw-hero');
    var txt = make('div', 'sw-hero__txt');
    txt.appendChild(make('p', 'eyebrow', 'Criterion ' + esc(CRIT) + ' <span aria-hidden="true">/</span> Strand ' + esc(p)));
    var h1 = make('h1');
    var limit = null;
    if(obj){
      var head = $('.obj__head', obj);
      if(head) limit = $('.pill', head);
      var clone = obj.cloneNode(true);
      var ch = $('.obj__head', clone);
      if(ch) clone.removeChild(ch);
      // some pages label the objective with a bare <b>Strand i — objective</b>
      $$('b,strong,p,span', clone).forEach(function(x){
        if(x.parentNode && /^strand\s+[iv]+\s*[—–-]\s*objective/i.test(text(x))) x.parentNode.removeChild(x);
      });
      if(!limit) limit = $('.pill', obj);
      h1.innerHTML = '<span class="sw-sr">Strand ' + esc(p) + ' objective. </span>' + clone.innerHTML.trim();
    } else {
      h1.textContent = 'Strand ' + p;
    }
    txt.appendChild(h1);
    if(limit) txt.appendChild(make('p', 'sw-hero__limit', esc(text(limit).replace(/\s*[—–-]\s*/, ' · '))));
    hero.appendChild(txt);
    // the template card sits beside the title; its preview opens full width below
    if(tpl){ tpl.classList.add('sw-tpl'); hero.appendChild(tpl); }
    panel.insertBefore(hero, panel.firstChild);
    if(obj) obj.parentNode.removeChild(obj);

    if(!steps.length){
      oldSecs.forEach(dropIfEmpty);
      return;
    }

    /* step strip, from "Four steps, in this order" */
    var fsteps = flow ? $$('.fstep', flow) : [];
    var flowSec = flow ? sectionOf(flow) : null;
    var stripSec = make('section', 'sw-flow');
    var hid = 'sw-' + p + '-flowh';
    stripSec.setAttribute('aria-labelledby', hid);
    stripSec.appendChild(make('h2', 'sw-sr', esc(flowSec ? text($('h2', flowSec)) || 'Steps' : 'Steps')));
    stripSec.firstChild.id = hid;
    var strip = make('div', 'sw-strip');
    var row = make('nav', 'sw-strip__row');
    row.setAttribute('aria-label', 'Steps');
    row.setAttribute('data-glide', '');
    row.style.setProperty('--sw-n', steps.length);
    steps.forEach(function(st, i){
      var n = i + 1, fs = fsteps[i];
      var title = fs ? text($('h4', fs)) : text($('h3', st));
      var a = make('a', 'sw-strip__item',
        '<span class="sw-strip__n" aria-hidden="true">' + two(n) + '</span>' +
        '<span class="sw-strip__t"><span class="sw-sr">Step ' + n + ': </span><b>' + esc(title) + '</b></span>');
      a.href = '#' + p + '-step-' + n;
      a.setAttribute('data-step', n);
      row.appendChild(a);
    });
    strip.appendChild(row);
    // reading line: strand.css fills it as the steps scroll past (scroll-driven, CSS only)
    strip.appendChild(make('span', 'sw-strip__read'));
    strip.lastChild.setAttribute('aria-hidden', 'true');
    // marks where the strip sits in the page, even while it is docked at the top
    var mark = make('div', 'sw-strip__mark');
    mark.setAttribute('aria-hidden', 'true');
    stripSec.appendChild(mark);
    stripSec.appendChild(strip);
    if(flowSec){
      var notes = $$('.sub, .flownote', flowSec).map(function(x){ return x.innerHTML.trim(); }).filter(Boolean);
      if(notes.length) stripSec.appendChild(make('p', 'sw-flownote', notes.join(' ')));
      $$('.sub, .flownote', flowSec).forEach(function(x){ x.parentNode.removeChild(x); });
    }
    // the strip replaces the flow boxes
    if(flow && flow.parentNode) flow.parentNode.removeChild(flow);

    /* steps as an accordion */
    var stepsSec = sectionOf(steps[0]);
    var work = make('div', 'sw-work');
    var list = make('section', 'sw-steps');
    var sid = 'sw-' + p + '-stepsh';
    list.setAttribute('aria-labelledby', sid);
    var lh = make('h2', 'sw-sr', esc(stepsSec ? text($('h2', stepsSec)) || 'Steps' : 'Steps'));
    lh.id = sid;
    list.appendChild(lh);
    var exSub = stepsSec ? $('.sub', stepsSec) : null;

    steps.forEach(function(st, i){
      var n = i + 1, fs = fsteps[i];
      var id = p + '-step-' + n;
      st.classList.add('sw-step');
      st.id = id;
      st.setAttribute('data-step', n);
      var h3 = $('h3', st);
      var label = $('.step__n', st);
      if(label) st.removeChild(label);

      var hd = make('div', 'sw-step__hd');
      hd.innerHTML =
        '<span class="sw-step__n" aria-hidden="true">' + two(n) + '</span>' +
        '<div class="sw-step__ttl"><p class="sw-step__eye">Step ' + n + ' of ' + steps.length + '</p></div>' +
        '<button type="button" class="sw-step__tog" aria-expanded="true" aria-controls="' + id + '-body">' +
          icon('chevron-down') + '<span class="sw-sr">Show or hide step ' + n + '</span></button>';
      if(h3) $('.sw-step__ttl', hd).appendChild(h3);
      var bodyEl = make('div', 'sw-step__body');
      bodyEl.id = id + '-body';
      // the one-line intro from the flow strip, if the flow has one for this step
      var intro = fs ? $('p', fs) : null;
      if(intro && text(intro)) bodyEl.appendChild(make('p', 'sw-step__intro', intro.innerHTML));
      while(st.firstChild) bodyEl.appendChild(st.firstChild);
      // runs of .concepts / .tools notes go in one "Keep in mind" box
      var kids = Array.prototype.slice.call(bodyEl.children), run = null;
      kids.forEach(function(k){
        if(k.matches && k.matches('.concepts,.tools')){
          if(!run){
            run = make('div', 'sw-mind', '<p class="sw-mind__lbl">Keep in mind</p>');
            bodyEl.insertBefore(run, k);
          }
          run.appendChild(k);
        } else {
          run = null;
        }
      });
      st.appendChild(hd);
      st.appendChild(bodyEl);
      list.appendChild(st);
    });
    work.appendChild(list);

    /* right rail: command terms, then the open step's example */
    var rail = make('aside', 'sw-rail');
    rail.setAttribute('aria-label', 'Command terms and example');
    if(ctbox){
      oldSecs.push(sectionOf(ctbox));
      var rows = $$('.ctrow', ctbox);
      // the page's flip-tile script turns the rows into tiles; read them back as rows
      var tiles = $('.ctiles', ctbox);
      if(!rows.length && tiles){
        rows = $$('.ctile', tiles).map(function(tile){
          var r = make('div', 'ctrow');
          r.innerHTML = '<i class="ctband">' + esc(text($('.ctile__front .ctile__band', tile))) + '</i>' +
            '<b>' + esc(text($('.ctile__term', tile))) + '</b>' +
            '<span>' + esc(text($('.ctile__def', tile))) + '</span>';
          return r;
        });
        rows.forEach(function(r){ ctbox.insertBefore(r, tiles); });
      }
      if(rows.length){
        var terms = make('div', 'sw-terms');
        rows[0].parentNode.insertBefore(terms, rows[0]);
        rows.forEach(function(r){ terms.appendChild(r); });
        var lbl = $('.ctbox__lbl', ctbox);
        var rh = make('h2', 'sw-rail__h', 'Command terms');
        if(lbl && lbl.nextSibling) ctbox.insertBefore(rh, lbl.nextSibling);
        else ctbox.insertBefore(rh, terms);
      }
      rail.appendChild(ctbox);
    }
    var exCard = make('div', 'sw-example');
    exCard.hidden = true;
    exCard.innerHTML =
      '<p class="eyebrow">Example · <span data-ex-step>Step 1</span></p>' +
      '<h2 class="sw-rail__h">See it in a portfolio</h2>' +
      (exSub ? '<p class="sw-example__sub">' + exSub.innerHTML + '</p>' : '') +
      '<div data-ex-slot></div>';
    rail.appendChild(exCard);
    work.appendChild(rail);

    hero.parentNode.insertBefore(stripSec, hero.nextSibling);
    // the steps live inside the strip's section, so the strip stays docked
    // at the top for as long as the steps are on screen
    stripSec.appendChild(work);
    oldSecs.push(flowSec, stepsSec);
    oldSecs.forEach(dropIfEmpty);

    if(!ctbox) rail.classList.add('sw-rail--ex');
    wireSteps(panel, p, steps, row, exCard, rail);
  });

  /* ---------- the accordion, the strip and #i-step-n links ---------- */
  var calm = true;
  try { calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch(e){}

  // FLIP: run change(), then slide each element from where it was to where it
  // now is. Transform only, 360ms; skipped under reduced motion or for jumps
  // bigger than the screen (those read better as a cut).
  function glide(els, change){
    if(calm || !els.length || !els[0].animate){ change(); return; }
    var before = els.map(function(el){ return el.getBoundingClientRect().top; });
    change();
    els.forEach(function(el, i){
      var dy = before[i] - el.getBoundingClientRect().top;
      if(Math.abs(dy) < 1 || Math.abs(dy) > window.innerHeight) return;
      try {
        el.animate([{ transform: 'translateY(' + dy + 'px)' }, { transform: 'none' }],
                   { duration: 360, easing: 'cubic-bezier(.22,.61,.36,1)' });
      } catch(e){}
    });
  }

  // where an element sits in the page, ignoring any transform glide() is running
  function docTop(el){
    var y = 0;
    while(el){ y += el.offsetTop; el = el.offsetParent; }
    return y;
  }

  // an eased scroll to y; a wheel, touch or key from the student stops it
  var stopScroll = null;
  function easeScroll(y){
    y = Math.max(0, Math.min(y, root.scrollHeight - window.innerHeight));
    var from = window.pageYOffset || 0, d = y - from;
    if(stopScroll) stopScroll();
    if(Math.abs(d) < 2) return;
    if(calm || !window.requestAnimationFrame){ window.scrollTo(0, y); return; }
    var was = root.style.scrollBehavior, live = true, t0 = null;
    var dur = Math.min(600, Math.max(320, 260 + Math.abs(d) * 0.3));
    var opt = { passive: true };
    root.style.scrollBehavior = 'auto';   // style.css sets smooth; each frame must land exactly
    function stop(){
      if(!live) return;
      live = false;
      stopScroll = null;
      root.style.scrollBehavior = was;
      ['wheel', 'touchstart', 'keydown'].forEach(function(t){ window.removeEventListener(t, stop, opt); });
    }
    ['wheel', 'touchstart', 'keydown'].forEach(function(t){ window.addEventListener(t, stop, opt); });
    function frame(t){
      if(!live) return;
      if(t0 === null) t0 = t;
      var k = Math.min(1, (t - t0) / dur);
      var e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      window.scrollTo(0, from + d * e);
      if(k < 1) window.requestAnimationFrame(frame);
      else stop();
    }
    stopScroll = stop;
    window.requestAnimationFrame(frame);
  }

  function wireSteps(panel, p, steps, row, exCard, rail){
    var items = $$('.sw-strip__item', row);
    var slot = $('[data-ex-slot]', exCard);
    var exLabel = $('[data-ex-step]', exCard);
    var wide = null;
    try { wide = window.matchMedia('(min-width:1240px)'); } catch(e){}
    var homes = steps.map(function(st){ return { ex: $('.ex', st), body: $('.sw-step__body', st) }; });
    var current = 1;
    function stepOf(el){ return Number(el.getAttribute('data-step')); }

    function placeExample(){
      var inRail = !!(wide && wide.matches);
      homes.forEach(function(h, i){
        if(!h.ex || !h.body) return;
        var want = (inRail && i + 1 === current) ? slot : h.body;
        if(h.ex.parentNode !== want) want.appendChild(h.ex);
      });
      exCard.hidden = !(inRail && homes[current - 1] && homes[current - 1].ex);
      // a rail with no command terms only shows while it has an example
      if(rail.classList.contains('sw-rail--ex')) rail.hidden = exCard.hidden;
      if(exLabel) exLabel.textContent = 'Step ' + current;
    }

    // the strip's selected step; glide.js slides its pill to whichever is marked
    var marked = 0;
    function mark(n, smooth){
      if(n === marked) return;
      marked = n;
      items.forEach(function(a){
        if(stepOf(a) === n) a.setAttribute('aria-current', 'step');
        else a.removeAttribute('aria-current');
      });
      // narrow screens scroll the strip sideways: bring the marked step into view
      try {
        var sc = row.parentNode, it = items[n - 1];
        if(it && sc.scrollWidth > sc.clientWidth + 1){
          var left = Math.max(0, it.offsetLeft - (sc.clientWidth - it.offsetWidth) / 2);
          if(sc.scrollTo) sc.scrollTo({ left: left, behavior: (calm || !smooth) ? 'auto' : 'smooth' });
          else sc.scrollLeft = left;
        }
      } catch(e){}
    }

    // scrolling marks the step under the strip, so 01 moves to 02 as you read on
    var spyQueued = false;
    function spy(){
      spyQueued = false;
      if(stopScroll || panel.hidden) return;   // a click's own glide decides where it lands
      // layout positions, not getBoundingClientRect: glide() may be sliding the rows
      var y = window.pageYOffset || 0;
      var strip = row.parentNode;
      var line = docTop(strip) - y + strip.offsetHeight + 40;
      var n = 0;
      for(var i = 0; i < steps.length; i++){
        if(docTop(steps[i]) - y <= line) n = i + 1;
      }
      mark(n || current, true);
    }
    window.addEventListener('scroll', function(){
      if(spyQueued) return;
      spyQueued = true;
      if(window.requestAnimationFrame) window.requestAnimationFrame(spy);
      else setTimeout(spy, 16);
    }, { passive: true });

    function show(n, opts){
      opts = opts || {};
      if(!(n >= 1 && n <= steps.length)) return;
      current = n;
      var openNow = !opts.close;
      function toggle(){
        steps.forEach(function(st){
          var on = openNow && stepOf(st) === n;
          st.classList.toggle('is-open', on);
          var tog = $('.sw-step__tog', st);
          if(tog) tog.setAttribute('aria-expanded', on ? 'true' : 'false');
        });
        placeExample();
      }
      // a student's click slides the rows below; page load and deep links just open
      if(opts.url) glide(steps, toggle);
      else toggle();
      mark(n, !!opts.url);
      if(opts.url){
        try { window.history.replaceState(null, '', window.location.pathname + window.location.search + '#' + p + '-step-' + n); } catch(e){}
      }
      if(opts.reveal){
        try {
          // land the step just below the strip, which stays docked at the top
          var strip = row.parentNode;
          var under = (strip && strip.offsetHeight ? strip.offsetHeight : 0) + 12;
          var at = docTop(steps[n - 1]);
          var t = at - (window.pageYOffset || 0);
          // a click always brings the step up under the strip, so scrolling on keeps it marked
          if(opts.url) easeScroll(at - under);
          else if(t < under || t > window.innerHeight - 160) window.scrollTo(0, Math.max(0, at - under));
        } catch(e){ try { steps[n - 1].scrollIntoView(); } catch(e2){} }
      }
    }

    steps.forEach(function(st){
      var hd = $('.sw-step__hd', st);
      var tog = $('.sw-step__tog', st);
      if(!hd) return;
      hd.addEventListener('click', function(e){
        var k = stepOf(st);
        if(!st.classList.contains('is-open')) show(k, { url: true });
        else if(tog && tog.contains(e.target)) show(k, { close: true });
      });
    });
    items.forEach(function(a, i){
      a.addEventListener('click', function(e){
        e.preventDefault();
        show(stepOf(a), { url: true, reveal: true });
      });
      a.addEventListener('keydown', function(e){
        var to = -1;
        if(e.key === 'ArrowRight' || e.key === 'ArrowDown') to = (i + 1) % items.length;
        else if(e.key === 'ArrowLeft' || e.key === 'ArrowUp') to = (i - 1 + items.length) % items.length;
        else if(e.key === 'Home') to = 0;
        else if(e.key === 'End') to = items.length - 1;
        if(to === -1) return;
        e.preventDefault();
        items[to].focus();
        show(stepOf(items[to]), { url: true });
      });
    });
    if(wide){
      try { wide.addEventListener('change', placeExample); }
      catch(e){ try { wide.addListener(placeExample); } catch(e2){} }
    }
    show(1);
    openers[p] = show;
  }

  /* ---------- worked examples: the notes beside the student's text ----------
     On wide screens (strand.css section 12) each block of a worked example puts
     its "Why this works" / "What is missing" notes in a column beside the text,
     pinned while that block scrolls past; the block being read keeps its notes
     at full strength. Blocks whose notes are not all at the end, and blocks built
     around a table or diagram, keep the full width. Only regroups elements. */
  var anns = [];
  $$('.doc .dblock', main).forEach(function(b){
    var kids = Array.prototype.slice.call(b.children);
    var notes = kids.filter(function(k){ return k.classList.contains('dnote'); });
    if(!notes.length) return;
    var first = kids.indexOf(notes[0]);
    if(kids.slice(first).some(function(k){ return !k.classList.contains('dnote'); })) return;
    var body = kids.slice(0, first).filter(function(k){ return !k.classList.contains('dhd'); });
    var wide = function(k){
      return k.tagName === 'TABLE' || /\b(tabwrap|mm|aspects)\b/.test(k.className) || !!k.querySelector('table,.mm,.aspects');
    };
    if(!body.length || body.some(wide)) return;
    var tw = make('div', 'sw-ann__text'), nw = make('div', 'sw-ann__notes');
    b.insertBefore(tw, body[0]);
    body.forEach(function(k){ tw.appendChild(k); });
    notes.forEach(function(n){ nw.appendChild(n); });
    b.appendChild(nw);
    b.classList.add('sw-ann');
    anns.push(b);
  });
  if(anns.length && 'IntersectionObserver' in window){
    try {
      var annIo = new IntersectionObserver(function(es){
        es.forEach(function(e){
          var b = e.target, nw = $('.sw-ann__notes', b);
          b.classList.toggle('is-reading', e.isIntersecting);
          // notes taller than the window cannot pin: they scroll with the text
          if(e.isIntersecting && nw) b.classList.toggle('sw-ann--tall', nw.offsetHeight > window.innerHeight - 160);
        });
      }, { rootMargin: '-30% 0px -60% 0px' });
      anns.forEach(function(b){ annIo.observe(b); });
    } catch(e){}
  }

  /* ---------- sidebar: current strand, jump list, progress ---------- */
  var jumpNav = $('.sw-jump', side);
  var prog = $('.sw-prog', side);
  var countEl = $('#swCount', side);
  var crumb = $('[data-sw-crumb]', top);

  function openPanel(){
    return $('[data-panel]:not([hidden])', main) || (panels.length ? null : main);
  }

  function refreshCount(){
    // a strand whose every item is ticked shows a check in place of its numeral
    Array.prototype.slice.call(strandNav.children).forEach(function(it){
      var pn = $('[data-panel="' + it.getAttribute('data-s') + '"]', main);
      var bx = pn ? $$('.ck input', pn) : [];
      var full = bx.length > 0 && bx.every(function(b){ return b.checked; });
      it.classList.toggle('is-done', full);
      var sr = $('.sw-strands__sr', it);
      if(sr) sr.hidden = !full;
    });
    var panel = openPanel();
    var boxes = panel ? $$('.ck input', panel) : [];
    // the card belongs to progress codes: no progress.js on the page, no card
    prog.hidden = !boxes.length || !$('script[src*="progress.js"]');
    if(!boxes.length) return;
    var n = boxes.filter(function(b){ return b.checked; }).length;
    var bar = $('.sw-prog__bar > span', prog);
    if(bar) bar.style.transform = 'scaleX(' + (n / boxes.length) + ')';
    prog.classList.toggle('is-done', n === boxes.length);
    // phones fold each section: a closed checklist says what is inside it
    $$('.sec[data-collapsible]', panel).forEach(function(sec){
      var bx = $$('.ck input', sec), hg = $('.sechead .hgroup', sec);
      if(!bx.length || !hg) return;
      var tag = $('.sw-seccount', hg) || hg.appendChild(make('p', 'sw-seccount'));
      tag.textContent = bx.length + ' items · ' + bx.filter(function(b){ return b.checked; }).length + ' ticked';
    });
    var was = countEl.textContent;
    countEl.textContent = n + ' / ' + boxes.length + ' checked';
    // a tick nudges the count: up when it grows, down when it shrinks
    if(!calm && was && was !== countEl.textContent && countEl.animate && n !== lastCount && lastCount !== null){
      try {
        countEl.animate([{ transform: 'translateY(' + (n > lastCount ? 6 : -6) + 'px)', opacity: 0.35 }, { transform: 'none', opacity: 1 }],
                        { duration: 280, easing: 'cubic-bezier(.22,.61,.36,1)' });
      } catch(e){}
    }
    lastCount = n;
  }
  var lastCount = null;

  function refresh(){
    unpark();
    var panel = openPanel();
    var s = panel && panel.getAttribute ? panel.getAttribute('data-panel') : '';
    var on = tabs.filter(function(t){ return t.classList.contains('on'); })[0];
    if(!s && on) s = on.getAttribute('data-s') || '';
    Array.prototype.slice.call(strandNav.children).forEach(function(it){
      var cur = on ? (it.getAttribute('data-s') === (on.getAttribute('data-s') || '') && !it.classList.contains('is-off')) : false;
      if(cur) it.setAttribute('aria-current', 'page');
      else it.removeAttribute('aria-current');
    });
    if(crumb) crumb.textContent = on ? text(on) : 'Strand ' + (s || 'i');

    // "On this strand": every titled section below the steps
    jumpNav.innerHTML = '';
    var secs = panel ? $$('.sec', panel) : [];
    secs.forEach(function(sec, i){
      var h2 = $('h2', sec);
      var t = text(h2);
      if(!t) return;
      if(!sec.id) sec.id = (s || 'x') + '-sec-' + (i + 1);
      var name = 'file-text';
      for(var k = 0; k < JUMP_ICONS.length; k++){ if(JUMP_ICONS[k][0].test(t)){ name = JUMP_ICONS[k][1]; break; } }
      var a = make('a', '', icon(name) + esc(t.length > 34 ? t.slice(0, 32) + '…' : t));
      a.href = '#' + sec.id;
      a.addEventListener('click', function(e){
        e.preventDefault();
        sec.classList.add('open');           // mobile: sections fold, so open this one
        try { sec.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch(err){ sec.scrollIntoView(); }
      });
      jumpNav.appendChild(a);
    });
    jumpNav.hidden = !jumpNav.children.length;
    $('#swJumpLbl', side).hidden = jumpNav.hidden;
    refreshCount();
    if(window.MYPGlide && window.MYPGlide.refresh) window.MYPGlide.refresh();
  }

  // the page's own tab script shows and hides panels; follow it
  tabs.forEach(function(t){ t.addEventListener('click', function(){ setTimeout(refresh, 0); }); });
  main.addEventListener('change', function(e){
    if(e.target && e.target.matches && e.target.matches('.ck input')) refreshCount();
  });
  // ticks restored from a progress code arrive without a click
  if('MutationObserver' in window){
    try {
      panels.forEach(function(panel){
        new MutationObserver(function(){ refreshCount(); }).observe(panel, { attributes: true, subtree: true, attributeFilter: ['class', 'hidden'] });
      });
    } catch(e){}
  }
  var save = $('#swSave', side);
  save.addEventListener('click', function(e){
    e.preventDefault();
    var pr = window.MYPProgress;
    if(pr && pr.open){ pr.open($('.myp-sync--on') ? 'connected' : 'get', save); return; }
    var panel = openPanel();
    var cl = panel ? $('.clbar', panel) : null;
    if(cl) cl.scrollIntoView({ block: 'start' });
  });

  /* ---------- sidebar collapse ---------- */
  collapse.addEventListener('click', function(){
    var closed = shell.classList.toggle('is-collapsed');
    collapse.setAttribute('aria-expanded', closed ? 'false' : 'true');
    var l = $('[data-collapse-label]', collapse);
    if(l) l.textContent = closed ? 'Show the sidebar' : 'Hide the sidebar';
    if(window.MYPGlide && window.MYPGlide.refresh) window.MYPGlide.refresh();
  });

  /* ---------- the step strip docks at the top; the header steps aside ----------
     Once the strip reaches the header, the header slides up and the strip takes
     the top edge of the window. With a mouse, the header comes back while the
     pointer is at the top edge, like an auto-hidden taskbar. On a touch screen
     it comes back when you scroll up. Tabbing into it shows it too. */
  (function(){
    var mouse = false;
    try { mouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches; } catch(e){}
    var away = false, peek = false, lastY = window.pageYOffset || 0, queued = false;

    function curStrip(){ var pn = openPanel(); return pn ? $('.sw-strip', pn) : null; }
    function setPeek(on){
      if(on === peek) return;
      peek = on;
      root.classList.toggle('sw-head-peek', on);
    }
    function setAway(on){
      away = on;
      var pn = openPanel();
      var els = [side, curStrip(), pn ? $('.sw-rail', pn) : null].filter(function(x){ return x && !x.hidden; });
      // the sidebar and rail move up as the header leaves: slide them, do not jump
      glide(els, function(){
        if(on) body.style.setProperty('--sw-dock', '0px');
        else body.style.removeProperty('--sw-dock');
        root.classList.toggle('sw-head-away', on);
      });
      if(!on) setPeek(false);
      setTimeout(queue, 400);   // look again once the slide has settled
    }
    function update(){
      queued = false;
      var y = window.pageYOffset || 0;
      var s = curStrip();
      var mk = s ? s.previousElementSibling : null;
      if(mk && !mk.classList.contains('sw-strip__mark')) mk = null;
      var docked = false;
      try { docked = window.getComputedStyle(top).position === 'sticky'; } catch(e){}
      var want = !!(docked && mk && mk.getBoundingClientRect().top < top.offsetHeight);
      if(want !== away) setAway(want);
      if(away && !mouse){
        if(y < lastY - 8){ setPeek(true); lastY = y; }
        else if(y > lastY + 8){ setPeek(false); lastY = y; }
      } else lastY = y;
      if(s){
        body.style.setProperty('--sw-strip-h', s.offsetHeight + 'px');
        var stick = parseFloat(window.getComputedStyle(s).top) || 0;
        // docked: pulled above its place, but still held at the top (not carried off with the steps)
        s.classList.toggle('is-stuck', !!mk && mk.getBoundingClientRect().top < stick - 0.5 &&
                                       Math.abs(s.getBoundingClientRect().top - stick) < 1);
      } else body.style.removeProperty('--sw-strip-h');
    }
    function queue(){
      if(queued) return;
      queued = true;
      if(window.requestAnimationFrame) window.requestAnimationFrame(update);
      else setTimeout(update, 16);
    }
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    tabs.forEach(function(t){ t.addEventListener('click', function(){ setTimeout(update, 0); }); });

    if(mouse){
      document.addEventListener('mousemove', function(e){
        if(!away) return;
        if(e.clientY <= 12) setPeek(true);
        else if(peek && e.clientY > top.offsetHeight + 8 && !top.contains(e.target)) setPeek(false);
      }, { passive: true });
      document.documentElement.addEventListener('mouseleave', function(e){
        // pointer left the window through the top edge: that counts as the top too
        if(away && e.clientY <= 0) setPeek(true);
      });
    }
    top.addEventListener('focusin', function(){ if(away) setPeek(true); });
    top.addEventListener('focusout', function(){
      setTimeout(function(){ if(!top.contains(document.activeElement) && mouse) setPeek(false); }, 0);
    });
    update();
  })();

  /* ---------- #ii-step-3 opens that strand at that step ---------- */
  function fromHash(){
    var m = /^#(i{1,3}|iv)-step-(\d+)$/.exec(window.location.hash || '');
    if(!m) return;
    var t = tabs.filter(function(x){ return x.getAttribute('data-s') === m[1]; })[0];
    if(t && !t.classList.contains('on')){
      t.click();
      try { window.history.replaceState(null, '', window.location.pathname + window.location.search + m[0]); } catch(e){}
    }
    if(openers[m[1]]) openers[m[1]](Number(m[2]), { reveal: true });
  }
  fromHash();
  window.addEventListener('hashchange', fromHash);
  refresh();

  /* ---------- remember this place for "Continue where you left off" ----------
     Path and #strand-step only: never ?code=, because school iPads are shared. */
  function remember(){
    try {
      var h = window.location.hash || '';
      var m = /^#(i{1,3}|iv)(?:-step-(\d+))?$/.exec(h);
      var on = tabs.filter(function(t){ return t.classList.contains('on'); })[0];
      var label = year + ' · Criterion ' + CRIT + (on ? ' · ' + text(on) : '') + (m && m[2] ? ' · Step ' + m[2] : '');
      window.localStorage.setItem('myp-last', JSON.stringify({ path: window.location.pathname + (m ? h : ''), label: label }));
    } catch(e){}
  }
  remember();
  window.addEventListener('pagehide', remember);
  document.addEventListener('visibilitychange', function(){ if(document.visibilityState === 'hidden') remember(); });

  } catch(err){
    // something unexpected: show the page as it was rather than half built
    try { if(parked) unpark(true); } catch(e){}
    try {
      root.classList.remove('sw-js');
      body.classList.remove('sw-page');
      [oldTop, tools, pageHero, tabsNav].forEach(function(x){ if(x) x.hidden = false; });
      if(top && top.parentNode) top.parentNode.removeChild(top);
      if(shell && shell.parentNode){
        shell.parentNode.insertBefore(main, shell);
        shell.parentNode.removeChild(shell);
      }
      if(window.console && console.error) console.error('strand.js', err);
    } catch(e){}
  }
})();

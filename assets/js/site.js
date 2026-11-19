/* ==================================================================
   Site behaviour. Content (quotes, jokes, CV files, ...) is NOT here:
   it comes from _data/ and _config.yml through the SITE object that
   _layouts/default.html writes into the page at build time.
   ================================================================== */
(function () {
  'use strict';
  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ================= External links open in a new tab ================= */
  document.querySelectorAll('a[href^="http"]').forEach(function (a) {
    if (a.host === location.host) return;
    a.target = '_blank';
    a.rel = 'noopener';
  });

  /* ================= Theme toggle ================= */
  var toggle = document.getElementById('theme-toggle');
  var darkQuery = window.matchMedia('(prefers-color-scheme: dark)');
  function effectiveTheme() {
    var t = root.getAttribute('data-theme');
    return t || (darkQuery.matches ? 'dark' : 'light');
  }
  function syncToggle() {
    var dark = effectiveTheme() === 'dark';
    toggle.dataset.mode = dark ? 'dark' : 'light';
    toggle.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    toggle.title = dark ? 'Light mode' : 'Dark mode';
  }
  toggle.addEventListener('click', function () {
    var next = effectiveTheme() === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (e) {}
    syncToggle();
  });
  if (darkQuery.addEventListener) darkQuery.addEventListener('change', syncToggle);
  syncToggle();

  /* ================= Tabs (hash routing) ================= */
  var pages = document.querySelectorAll('.page');
  var tabs = document.querySelectorAll('.nav a[data-page]');
  var titles = {};
  tabs.forEach(function (a) {
    var id = a.dataset.page;
    titles[id] = id === 'about' ? SITE.title : a.textContent.trim() + ' | ' + SITE.title;
  });
  var aliases = { research: 'publications', resume: 'cv', philosophy: 'about' };

  function route() {
    var id = (location.hash || '#about').slice(1).toLowerCase();
    var wantResume = id === 'resume';
    if (aliases[id]) id = aliases[id];
    if (!titles.hasOwnProperty(id)) id = 'about';
    pages.forEach(function (p) { p.classList.toggle('active', p.dataset.page === id); });
    tabs.forEach(function (a) {
      if (a.dataset.page === id) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    document.title = titles[id];
    closeBubble();
    hideTip();
    if (id === 'cv') showCV(wantResume ? cvFiles[cvFiles.length - 1].id : cv.which);
  }
  window.addEventListener('hashchange', function () { route(); window.scrollTo(0, 0); });

  /* Wrap the first occurrence of `word` inside `container` (outside links) in a new element. */
  function wrapFirst(container, word, make) {
    if (!container || !word) return null;
    var walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) { return n.parentNode.closest('a') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT; }
    });
    var node;
    while ((node = walker.nextNode())) {
      var i = node.data.indexOf(word);
      if (i < 0) continue;
      var rest = node.splitText(i);
      rest.splitText(word.length);
      var el = make();
      el.textContent = word;
      rest.parentNode.replaceChild(el, rest);
      return el;
    }
    return null;
  }

  /* ================= Name meanings ================= */
  var bio = document.getElementById('bio');
  Object.keys(SITE.nameMeanings || {}).forEach(function (word) {
    wrapFirst(bio, word, function () {
      var s = document.createElement('span');
      s.className = 'name-word';
      s.tabIndex = 0;
      s.dataset.meaning = SITE.nameMeanings[word];
      return s;
    });
  });

  var tip = document.getElementById('name-tip');
  var tipTimer = null;
  function showTip(el, x, y) {
    tip.textContent = '';
    var k = document.createElement('span');
    k.className = 'k';
    k.textContent = 'meaning:';
    tip.appendChild(k);
    tip.appendChild(document.createTextNode(el.dataset.meaning));
    tip.hidden = false;
    placeTip(x, y);
  }
  function placeTip(x, y) {
    var w = tip.offsetWidth, h = tip.offsetHeight;
    var nx = Math.min(x + 14, window.innerWidth - w - 8);
    var ny = y + 18;
    if (ny + h > window.innerHeight - 8) ny = y - h - 10;
    tip.style.left = Math.max(8, nx) + 'px';
    tip.style.top = ny + 'px';
  }
  function hideTip() { if (tip) tip.hidden = true; }
  document.querySelectorAll('.name-word').forEach(function (el) {
    el.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') showTip(el, e.clientX, e.clientY); });
    el.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse' && !tip.hidden) placeTip(e.clientX, e.clientY); });
    el.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') hideTip(); });
    el.addEventListener('pointerup', function (e) {
      if (e.pointerType === 'mouse') return;
      var r = el.getBoundingClientRect();
      showTip(el, r.left, r.bottom - 10);
      clearTimeout(tipTimer);
      tipTimer = setTimeout(hideTip, 2500);
    });
    el.addEventListener('focus', function () {
      var r = el.getBoundingClientRect();
      showTip(el, r.left, r.bottom - 10);
    });
    el.addEventListener('blur', hideTip);
  });
  window.addEventListener('scroll', hideTip, { passive: true });

  /* ================= The aside ================= */
  var aside = document.getElementById('aside');
  if (aside) {
    var asideToggle = document.getElementById('aside-toggle');
    var asideHint = aside.querySelector('.aside-hint');
    var setAside = function (open) {
      aside.dataset.open = open ? 'true' : 'false';
      asideToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      asideHint.textContent = open ? 'click to shrink' : 'click to expand';
    };
    asideToggle.addEventListener('click', function (e) {
      e.stopPropagation();
      setAside(aside.dataset.open !== 'true');
    });
    aside.addEventListener('click', function () {
      if (aside.dataset.open !== 'true') setAside(true);
    });
  }

  /* ================= Scrambling word in the aside ================= */
  var rnd = wrapFirst(document.getElementById('aside-body'), SITE.scrambleWord, function () {
    var s = document.createElement('span');
    s.className = 'rnd';
    return s;
  });
  var scrambling = false;
  function scramble() {
    if (scrambling || reduceMotion) return;
    scrambling = true;
    var word = SITE.scrambleWord, frame = 0;
    var timer = setInterval(function () {
      frame++;
      if (frame > 11) {
        clearInterval(timer);
        rnd.textContent = word;
        scrambling = false;
        return;
      }
      var a = word.split('');
      for (var i = a.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var t = a[i]; a[i] = a[j]; a[j] = t;
      }
      rnd.textContent = a.join('');
    }, 55);
  }
  if (rnd) {
    rnd.addEventListener('mouseenter', scramble);
    rnd.addEventListener('click', scramble);
  }

  /* ================= Photo easter egg ================= */
  // Quotes and jokes come from _data/quotes.yml and _data/jokes.yml.
  var pool = [];
  (SITE.quotes || []).forEach(function (q) {
    pool.push({
      kind: q.by ? 'Borrowed wisdom' : 'A thought',
      text: q.text,
      by: q.by ? '— ' + q.by : (q.note || '')
    });
  });
  (SITE.jokes || []).forEach(function (j) {
    pool.push({ kind: 'A joke', text: j.text, by: j.by ? '— ' + j.by : '' });
  });

  var specials = {
    10: 'Ten clicks already. Your exploration is admirable; consider decaying ε.',
    30: 'Thirty clicks. At this point you are not exploring. You are exploiting me.'
  };
  var censusNote = 'You have now sampled the entire population. That is no longer statistics; it is a census. Reshuffling.';
  var bag = [], drawn = 0, rounds = 0, clicks = 0, last = null;

  function refill() {
    bag = pool.slice();
    for (var i = bag.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = bag[i]; bag[i] = bag[j]; bag[j] = t;
    }
    if (bag.length > 1 && bag[bag.length - 1] === last) {
      var tmp = bag[0]; bag[0] = bag[bag.length - 1]; bag[bag.length - 1] = tmp;
    }
    drawn = 0;
    rounds++;
  }
  function nextNote() {
    clicks++;
    if (specials[clicks]) return { kind: 'A notice', text: specials[clicks], by: '', meta: 'click ' + clicks };
    if (!bag.length) {
      var exhausted = rounds > 0;
      refill();
      if (exhausted) return { kind: 'A notice', text: censusNote, by: '', meta: 'round ' + rounds + ' begins' };
    }
    var item = bag.pop();
    last = item;
    drawn++;
    return { kind: item.kind, text: item.text, by: item.by, meta: 'draw ' + drawn + ' of ' + pool.length + ', without replacement' };
  }

  var photo = document.getElementById('photo');
  var hint = document.getElementById('photo-hint');
  var bubble = document.getElementById('bubble');
  var bKind = bubble.querySelector('.bubble-kind');
  var bText = bubble.querySelector('.bubble-text');
  var bBy = bubble.querySelector('.bubble-by');
  var bMeta = bubble.querySelector('.bubble-meta');
  if (SITE.photoHintTouch && window.matchMedia('(hover: none)').matches) hint.textContent = SITE.photoHintTouch;

  function openBubble() {
    if (!pool.length) return;
    var n = nextNote();
    bKind.textContent = n.kind;
    bText.textContent = n.text;
    bBy.textContent = n.by;
    bMeta.textContent = n.meta;
    bubble.hidden = false;
    bubble.classList.remove('show');
    void bubble.offsetWidth; // restart the entrance animation
    bubble.classList.add('show');
  }
  function closeBubble() { if (bubble) bubble.hidden = true; }
  photo.addEventListener('click', openBubble);
  bubble.querySelector('.bubble-close').addEventListener('click', function () { closeBubble(); photo.focus(); });
  document.addEventListener('click', function (e) {
    if (bubble.hidden || bubble.contains(e.target) || photo.contains(e.target)) return;
    closeBubble();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeBubble(); hideTip(); }
  });

  /* ================= CV viewer (PDF.js) ================= */
  // The list of CVs comes from `cv:` in _config.yml.
  var cvFiles = SITE.cv || [];
  var cvById = {};
  cvFiles.forEach(function (c) { cvById[c.id] = c; });
  var cv = { which: cvFiles.length ? cvFiles[0].id : '', docs: {}, token: 0, renderedKey: '', lib: null, loader: null };
  var viewer = document.getElementById('cv-viewer');
  var segButtons = document.querySelectorAll('.seg button');
  var openLink = document.getElementById('cv-open');
  var dlLink = document.getElementById('cv-download');
  function cvUrl(which) { return cvById[which].pdf; }

  function loadPdfjs() {
    if (cv.lib) return Promise.resolve(cv.lib);
    if (cv.loader) return cv.loader;
    cv.loader = new Promise(function (resolve, reject) {
      if (window.pdfjsLib) return resolve(window.pdfjsLib);
      var s = document.createElement('script');
      s.src = SITE.pdfjs;
      s.onload = function () { window.pdfjsLib ? resolve(window.pdfjsLib) : reject(new Error('PDF.js did not load')); };
      s.onerror = function () { reject(new Error('PDF.js did not load')); };
      document.head.appendChild(s);
    }).then(function (lib) {
      lib.GlobalWorkerOptions.workerSrc = SITE.pdfjsWorker;
      cv.lib = lib;
      return lib;
    });
    cv.loader.catch(function () { cv.loader = null; });
    return cv.loader;
  }
  function getDoc(which) {
    if (!cv.docs[which]) {
      cv.docs[which] = cv.lib.getDocument({ url: cvUrl(which), isEvalSupported: false }).promise;
      cv.docs[which].catch(function () { delete cv.docs[which]; });
    }
    return cv.docs[which];
  }

  function showCV(which) {
    if (!cvById[which]) return;
    cv.which = which;
    segButtons.forEach(function (b) { b.setAttribute('aria-selected', b.dataset.cv === which ? 'true' : 'false'); });
    viewer.setAttribute('aria-labelledby', 'tab-' + which);
    openLink.href = cvUrl(which);
    dlLink.href = cvUrl(which);
    renderCV(false);
  }

  function renderCV(force) {
    var width = viewer.clientWidth;
    if (!width) return;
    var key = cv.which + ':' + width;
    if (!force && cv.renderedKey.split(':')[0] === cv.which &&
        Math.abs(+cv.renderedKey.split(':')[1] - width) < 0.15 * width) return;
    var token = ++cv.token;
    var which = cv.which;
    viewer.setAttribute('aria-busy', 'true');
    loadPdfjs().then(function () { return getDoc(which); }).then(function (doc) {
      if (token !== cv.token) return;
      var holder = document.createDocumentFragment();
      var shells = [];
      for (var i = 1; i <= doc.numPages; i++) {
        var shell = document.createElement('div');
        shell.className = 'cv-page';
        shell.setAttribute('role', 'img');
        shell.setAttribute('aria-label', cvById[which].label + ', page ' + i + ' of ' + doc.numPages);
        holder.appendChild(shell);
        shells.push(shell);
      }
      viewer.textContent = '';
      viewer.appendChild(holder);
      var chain = Promise.resolve();
      shells.forEach(function (shell, idx) {
        chain = chain.then(function () {
          if (token !== cv.token) return;
          return doc.getPage(idx + 1).then(function (page) { return drawPage(page, shell, width, token); });
        });
      });
      return chain.then(function () {
        if (token === cv.token) { cv.renderedKey = key; viewer.removeAttribute('aria-busy'); }
      });
    }).catch(function (err) {
      if (token !== cv.token) return;
      console.error(err);
      viewer.removeAttribute('aria-busy');
      cv.renderedKey = '';
      viewer.textContent = '';
      // Fall back to the browser's own PDF viewer.
      var f = document.createElement('iframe');
      f.className = 'cv-iframe';
      f.src = cvUrl(which);
      f.title = cvById[which].label + ' (PDF)';
      viewer.appendChild(f);
    });
  }

  function drawPage(page, shell, width, token) {
    var base = page.getViewport({ scale: 1 });
    var scale = width / base.width;
    var viewport = page.getViewport({ scale: scale });
    var dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    var canvas = document.createElement('canvas');
    canvas.width = Math.floor(viewport.width * dpr);
    canvas.height = Math.floor(viewport.height * dpr);
    shell.style.aspectRatio = base.width + ' / ' + base.height;
    shell.appendChild(canvas);
    return page.render({
      canvasContext: canvas.getContext('2d'),
      viewport: viewport,
      transform: dpr !== 1 ? [dpr, 0, 0, dpr, 0, 0] : null
    }).promise.then(function () {
      if (token !== cv.token) return;
      return page.getAnnotations().then(function (annots) {
        var v = page.view, W = v[2] - v[0], H = v[3] - v[1];
        annots.forEach(function (a) {
          if (a.subtype !== 'Link' || !a.url) return;
          var x1 = Math.min(a.rect[0], a.rect[2]), x2 = Math.max(a.rect[0], a.rect[2]);
          var y1 = Math.min(a.rect[1], a.rect[3]), y2 = Math.max(a.rect[1], a.rect[3]);
          var link = document.createElement('a');
          link.className = 'cv-link';
          link.href = a.url;
          if (!/^mailto:/i.test(a.url)) { link.target = '_blank'; link.rel = 'noopener'; }
          link.setAttribute('aria-label', a.url.replace(/^mailto:/i, ''));
          link.style.left = ((x1 - v[0]) / W * 100) + '%';
          link.style.top = ((v[3] - y2) / H * 100) + '%';
          link.style.width = ((x2 - x1) / W * 100) + '%';
          link.style.height = ((y2 - y1) / H * 100) + '%';
          shell.appendChild(link);
        });
      });
    });
  }

  segButtons.forEach(function (b) {
    b.addEventListener('click', function () { showCV(b.dataset.cv); });
  });
  var resizeTimer = null;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      if (document.getElementById('page-cv').classList.contains('active')) renderCV(false);
    }, 200);
  });

  route();
})();

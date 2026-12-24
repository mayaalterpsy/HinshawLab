/* =====================================================================
   HINSHAW LAB WEBSITE - SCRIPT
   Most people never need to change this file. It handles: the menu button on phones,
   the title fade on the home page, bio pop-ups, "read all" buttons, fade-in on scroll,
   and edit mode (add ?edit to any page address).
   ===================================================================== */

// ---------- Menu bar: phone menu button, solid bar after scrolling, current page ----------
(function () {
  var bar = document.getElementById('topbar');
  var btn = document.getElementById('menuToggle');
  var menu = document.getElementById('menu');
  if (!bar) return;
  if (btn) {
    btn.addEventListener('click', function () {
      var open = bar.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) { bar.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); } });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { bar.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); } });
    window.addEventListener('resize', function () { if (window.innerWidth > 1020) { bar.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); } });
  }
})();

// ---------- Home page: the big title fades out while "Hinshaw Lab" fades in at the top left ----------
(function () {
  if (!document.body.classList.contains('home')) return;
  var bar = document.getElementById('topbar');
  var hero = document.getElementById('top');
  var text = document.getElementById('heroText');
  var cue = hero && hero.querySelector('.scroll-cue');
  var root = document.documentElement;
  var ticking = false;
  function update() {
    ticking = false;
    var h = hero ? hero.offsetHeight : window.innerHeight;
    var y = window.pageYOffset || 0;
    var p = Math.max(0, Math.min(1, y / (h * 0.45)));
    root.style.setProperty('--logo-o', p.toFixed(3));
    if (text) text.style.opacity = (1 - p).toFixed(3);
    if (cue) cue.style.opacity = (1 - p).toFixed(3);
    bar.classList.toggle('solid', y > h * 0.7);
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  window.addEventListener('resize', update);
  update();
})();

// ---------- Fade sections in as they scroll into view ----------
(function () {
  var items = document.querySelectorAll('.reveal');
  if (!items.length) return;
  if (!('IntersectionObserver' in window)) { items.forEach(function (e) { e.classList.add('in'); }); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
  items.forEach(function (e) { io.observe(e); });
  // safety: never leave anything invisible
  setTimeout(function () { items.forEach(function (e) { if (!e.classList.contains('in') && e.getBoundingClientRect().top < window.innerHeight) e.classList.add('in'); }); }, 1200);
})();

// ---------- Side pictures: find the uploaded image (jpg, jpeg, png, or webp) or hide the space if there is none ----------
(function () {
  document.querySelectorAll('.side-art img[data-base]').forEach(function (img) {
    var base = img.getAttribute('data-base').replace(/\.(jpe?g|png|webp)$/i, ''), exts = ['jpg', 'jpeg', 'png', 'webp'], i = 0;
    img.addEventListener('error', function () {
      i++;
      if (i < exts.length) img.src = base + '.' + exts[i];
      else img.parentNode.hidden = true;
    });
    img.src = base + '.' + exts[0];
  });
})();

// ---------- Bio pop-ups (Team and Alumni pages) ----------
(function () {
  var cards = document.querySelectorAll('.person-card');
  if (!cards.length) return;
  var dlg = document.createElement('dialog');
  dlg.className = 'bio-dialog';
  dlg.setAttribute('aria-label', 'Biography');
  dlg.innerHTML = '<div class="bio-inner"><button class="bio-close" type="button" aria-label="Close">&times;</button>' +
    '<div class="bio-head"><div class="bio-photo"></div><div><h3 class="bio-name"></h3><p class="bio-title"></p></div></div>' +
    '<div class="bio-body"></div></div>';
  document.body.appendChild(dlg);
  var photo = dlg.querySelector('.bio-photo'), nm = dlg.querySelector('.bio-name'), tt = dlg.querySelector('.bio-title'), bd = dlg.querySelector('.bio-body');
  function open(card) {
    var data = card.parentNode.querySelector('.bio-data');
    var img = card.querySelector('img');
    photo.innerHTML = '';
    if (img) { var c = document.createElement('img'); c.src = img.getAttribute('src'); c.alt = img.alt; photo.appendChild(c); } else { photo.textContent = '[Photo]'; }
    nm.textContent = card.querySelector('.p-name').textContent;
    var t = card.querySelector('.p-title'), y = card.querySelector('.p-years');
    tt.textContent = (t ? t.textContent : '') + (y ? '  ·  ' + y.textContent : '');
    bd.innerHTML = data ? data.innerHTML : '';
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    document.body.classList.add('modal-open');
    dlg.querySelector('.bio-inner').scrollTop = 0;
  }
  function close() { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); }
  cards.forEach(function (c) { c.addEventListener('click', function () { open(c); }); });
  dlg.querySelector('.bio-close').addEventListener('click', close);
  dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); });
  dlg.addEventListener('close', function () { document.body.classList.remove('modal-open'); });
})();

// ---------- "Read all press" / "Show all presentations" ----------
(function () {
  document.querySelectorAll('.press-block[data-limit]').forEach(function (block, n) {
    var list = block.querySelector('.feed');
    var limit = parseInt(block.getAttribute('data-limit'), 10) || 5;
    var items = Array.prototype.slice.call(list.children);
    if (items.length <= limit) return;
    var wrap = document.createElement('div'); wrap.className = 'extra-wrap'; wrap.id = 'extra-' + n;
    var inner = document.createElement('div');
    var more = document.createElement('ul'); more.className = 'feed';
    items.slice(limit).forEach(function (li) { more.appendChild(li); });
    inner.appendChild(more); wrap.appendChild(inner);
    list.parentNode.insertBefore(wrap, list.nextSibling);
    var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'btn ghost expander';
    var moreTxt = block.getAttribute('data-more') || 'Show all', lessTxt = block.getAttribute('data-less') || 'Show fewer';
    btn.textContent = moreTxt; btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', wrap.id);
    wrap.parentNode.insertBefore(btn, wrap.nextSibling);
    // The button belongs to the same box as the extra list so the arrow can turn over.
    var box = document.createElement('div'); box.className = 'expand-box';
    block.insertBefore(box, list.nextSibling);
    box.appendChild(wrap); box.appendChild(btn);
    box.insertBefore(wrap, btn);
    btn.addEventListener('click', function () {
      var on = box.classList.toggle('expanded');
      btn.textContent = on ? lessTxt : moreTxt; btn.setAttribute('aria-expanded', on ? 'true' : 'false');
    });
  });
})();


// ---------------------------------------------------------------------
// EDIT MODE
// Add ?edit to the end of any page address (for example about.html?edit)
// to open the edit panel: sliders for corners, spacing, sizes, text and
// fonts, color pickers, click-to-edit text, and move/hide/shade controls
// for page sections. Changes show only on your screen until you copy them
// into style.css or send them to Claude. Add ?edit=off to leave edit mode.
// ---------------------------------------------------------------------
(function () {
  var KEY = { on: 'hlEditMode', vals: 'hlEditValues', text: 'hlEditText', lay: 'hlEditLayout' };
  var params = new URLSearchParams(window.location.search);

  var store = {
    get: function (k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { window.localStorage.setItem(k, v); } catch (e) {} },
    del: function (k) { try { window.localStorage.removeItem(k); } catch (e) {} },
    json: function (k) { try { return JSON.parse(window.localStorage.getItem(k) || '{}') || {}; } catch (e) { return {}; } }
  };

  if (params.get('edit') === 'off') { Object.keys(KEY).forEach(function (k) { store.del(KEY[k]); }); return; }
  if (params.has('edit')) store.set(KEY.on, '1');
  if (!params.has('edit') && store.get(KEY.on) !== '1') return;

  var root = document.documentElement;
  var MAX_ROUND = 40; // slider position that means "fully round" (999px)
  var page = window.location.pathname.split('/').pop() || 'index.html';

  var FONTS = [
    { label: 'Clean sans-serif (current)', css: '"Avenir Next", "Segoe UI", "Helvetica Neue", Arial, sans-serif' },
    { label: 'Classic serif (current headings)', css: '"Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif' },
    { label: 'Georgia (serif)', css: 'Georgia, "Times New Roman", serif' },
    { label: 'Palatino (book style)', css: '"Palatino Linotype", Palatino, "Book Antiqua", serif' },
    { label: 'Arial', css: 'Arial, Helvetica, sans-serif' },
    { label: 'Trebuchet', css: '"Trebuchet MS", Helvetica, sans-serif' },
    { label: 'Verdana (wide)', css: 'Verdana, Geneva, sans-serif' },
    { label: 'Typewriter', css: '"Courier New", Courier, monospace' }
  ];
  function fontOpts(v) {
    return FONTS.map(function (f) { var o = { label: f.label, vars: {} }; o.vars[v] = f.css; return o; });
  }
  function opt(label, vars) { return { label: label, vars: vars }; }

  var GROUPS = [
    { title: 'Corners', open: true, items: [
      { v: '--radius-button', label: 'Button corners', kind: 'round' },
      { v: '--radius-card',   label: 'Box and map corners', kind: 'round' },
      { v: '--radius-photo',  label: 'Headshot and photo corners (all the way right = circle)', kind: 'round' },
      { v: '--radius-popup',  label: 'Bio pop-up corners', kind: 'round' }
    ]},
    { title: 'Spacing and size', items: [
      { v: '--space-section', label: 'Space between sections', kind: 'num', unit: 'px', min: 20, max: 140, step: 2 },
      { v: '--content-width', label: 'Page width', kind: 'num', unit: 'px', min: 760, max: 1400, step: 20 },
      { v: '--menu-pad',      label: 'Height of the menu bar', kind: 'num', unit: 'px', min: 6, max: 32, step: 1 },
      { v: '--people-gap',    label: 'Space between headshots', kind: 'num', unit: 'px', min: 8, max: 60, step: 2 },
      { v: '--card-pad',      label: 'Space inside boxes', kind: 'num', unit: 'px', min: 8, max: 56, step: 2 },
      { v: '--card-border',   label: 'Box outline thickness', kind: 'num', unit: 'px', min: 0, max: 5, step: 1 },
      { v: '--shadow-strength', label: 'Shadow under boxes', kind: 'num', unit: '', min: 0, max: 0.4, step: 0.02 },
      { v: '--bio-vw',        label: 'Bio pop-up size (% of screen width)', kind: 'num', unit: '', min: 30, max: 90, step: 1 },
      { v: '--bio-photo',     label: 'Headshot size in the bio pop-up', kind: 'num', unit: 'em', min: 6, max: 24, step: 0.5 }
    ]},
    { title: 'Photos', items: [
      { v: '--side-wash',     label: 'Side pictures: white fade over them', kind: 'num', unit: '', min: 0, max: 0.9, step: 0.05 },
      { v: '--side-pos',      label: 'Background photo: stays still or scrolls with the page', kind: 'choice', options: [
          opt('Stays still while you scroll', { '--side-pos': 'fixed' }), opt('Scrolls with the page', { '--side-pos': 'absolute' })] },
      { v: '--page-opacity',  label: 'Center page: how solid it is (lower = see the photo through it)', kind: 'num', unit: '', min: 0, max: 1, step: 0.05 },
      { v: '--side-pan',      label: 'Background photo: slide it left/right (changes what shows at the sides)', kind: 'num', unit: '', min: 0, max: 1, step: 0.05 },
      { v: '--side-zoom',     label: 'Background photo: size (1 = fits the window; bigger = more to slide)', kind: 'num', unit: '', min: 1, max: 2.5, step: 0.05 },
      { v: '--side-focus-y',  label: 'Side pictures: slide the photo up/down', kind: 'num', unit: '%', min: 0, max: 100, step: 5 },
      { v: '--photo-size',    label: 'Headshot size', kind: 'num', unit: 'px', min: 140, max: 340, step: 10 },
      { v: '--photo-ratio',   label: 'Headshot shape', kind: 'choice', options: [
          opt('Square', { '--photo-ratio': '1 / 1' }), opt('Portrait (4:5)', { '--photo-ratio': '4 / 5' }),
          opt('Tall (3:4)', { '--photo-ratio': '3 / 4' }), opt('Wide (4:3)', { '--photo-ratio': '4 / 3' })] },
      { v: '--hero-dim',      label: 'Darkening over the campus photo (helps the title stand out)', kind: 'num', unit: '', min: 0, max: 0.85, step: 0.05 }
    ]},
    { title: 'Text and fonts', items: [
      { v: '--font',          label: 'Body font', kind: 'choice', options: fontOpts('--font') },
      { v: '--heading-font',  label: 'Heading font', kind: 'choice', options: fontOpts('--heading-font') },
      { v: '--heading-weight', label: 'Heading boldness', kind: 'choice', options: [
          opt('Normal', { '--heading-weight': '400' }), opt('Medium', { '--heading-weight': '600' }),
          opt('Bold', { '--heading-weight': '700' }), opt('Extra bold', { '--heading-weight': '800' })] },
      { v: '--font-size',     label: 'Text size (whole site)', kind: 'num', unit: 'px', min: 13, max: 22, step: 1 },
      { v: '--line-height',   label: 'Space between lines', kind: 'num', unit: '', min: 1.2, max: 2.2, step: 0.05 },
      { v: '--h1-size',       label: 'Home title size', kind: 'num', unit: 'rem', min: 2, max: 7, step: 0.1 },
      { v: '--h2-size',       label: 'Section heading size', kind: 'num', unit: 'rem', min: 1.2, max: 3, step: 0.1 },
      { v: '--menu-size',     label: 'Menu text size', kind: 'num', unit: 'rem', min: 0.7, max: 1.3, step: 0.02 }
    ]},
    { title: 'Layout', items: [
      { v: '--head-align', label: 'Title alignment', kind: 'choice', options: [
          opt('Centered', { '--head-align': 'center', '--head-items': 'center' }),
          opt('Left', { '--head-align': 'left', '--head-items': 'flex-start' })] }
    ]},
    { title: 'Colors', items: [
      { v: '--navy',       label: 'Main dark blue (headings, title banner)', kind: 'color' },
      { v: '--menu-bg',    label: 'Menu bar', kind: 'color' },
      { v: '--accent',     label: 'Accent (buttons, links)', kind: 'color' },
      { v: '--accent-dark', label: 'Accent when pointed at', kind: 'color' },
      { v: '--gold',       label: 'Gold', kind: 'color' },
      { v: '--title-accent', label: 'Highlighted word in the home title', kind: 'color' },
      { v: '--menu-text',  label: 'Menu link text', kind: 'color' },
      { v: '--paper',      label: 'Page background', kind: 'color' },
      { v: '--alt',        label: 'Alternating sections', kind: 'color' },
      { v: '--card',       label: 'Boxes and pop-up', kind: 'color' },
      { v: '--line',       label: 'Divider lines and box outlines', kind: 'color' },
      { v: '--ink',        label: 'Main text', kind: 'color' },
      { v: '--muted',      label: 'Softer gray text', kind: 'color' },
      { v: '--photo-bg',   label: 'Behind headshots (placeholder)', kind: 'color' },
      { v: '--footer-bg',  label: 'Footer background', kind: 'color' },
      { v: '--footer-text', label: 'Footer text', kind: 'color' }
    ]}
  ];

  // ----- remember the original page before any edits -----
  var defaults = {};
  var cs = window.getComputedStyle(root);
  GROUPS.forEach(function (g) { g.items.forEach(function (it) {
    defaults[it.v] = cs.getPropertyValue(it.v).trim();
    if (it.kind === 'choice') Object.keys(it.options[0].vars).forEach(function (k) { defaults[k] = cs.getPropertyValue(k).trim(); });
  }); });

  var textEls = Array.prototype.slice.call(document.querySelectorAll(
    'h1,h2,h3,h4,p,li,blockquote,figcaption,dt,dd,.logo,.menu a,.btn,footer .wrap,.p-name,.p-title,.p-years'
  )).filter(function (e) {
    return e.children.length === 0 && e.textContent.trim() && !e.closest('.edit-panel,dialog,.bio-data');
  });
  var textOrig = textEls.map(function (e) { return e.textContent; });

  var sections = Array.prototype.slice.call(document.querySelectorAll('main section'));
  var secNames = sections.map(function (s) {
    var h = s.querySelector('h2');
    return (h ? h.textContent : s.id || 'Section').trim();
  });
  var tintOrig = sections.map(function (s) { return s.classList.contains('alt'); });
  var secParent = sections.length ? sections[0].parentNode : null;
  var secAnchor = sections.length ? sections[sections.length - 1].nextSibling : null;

  // ----- saved edits -----
  var current = store.json(KEY.vals);
  var texts = store.json(KEY.text);   // { page: { index: {o: original, n: new} } }
  var lays = store.json(KEY.lay);     // { page: { names, order, hidden, tint } }
  texts[page] = texts[page] || {};
  var lay = lays[page];
  if (!lay || !lay.order || lay.order.length !== sections.length) {
    lay = lays[page] = { names: secNames, order: sections.map(function (_, i) { return i; }), hidden: [], tint: tintOrig.slice() };
  }
  lay.names = secNames;

  function saveVals() { store.set(KEY.vals, JSON.stringify(current)); }
  function saveText() { store.set(KEY.text, JSON.stringify(texts)); }
  function saveLay() { store.set(KEY.lay, JSON.stringify(lays)); }

  function apply(name, value) { root.style.setProperty(name, value); }
  Object.keys(current).forEach(function (k) { apply(k, current[k]); });

  Object.keys(texts[page]).forEach(function (i) {
    var rec = texts[page][i], el = textEls[i];
    if (el && rec && el.textContent.trim() === String(rec.o).trim()) el.textContent = rec.n;
  });

  function applyLayout() {
    order_reinsert();
    sections.forEach(function (s, i) {
      s.classList.toggle('edit-hidden', lay.hidden.indexOf(i) !== -1);
      s.classList.toggle('alt', !!lay.tint[i]);
    });
  }
  function order_reinsert() {
    if (!secParent) return;
    lay.order.forEach(function (idx) { secParent.insertBefore(sections[idx], secAnchor); });
  }
  applyLayout();

  // ----- panel -----
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }
  function norm(s) { return String(s).replace(/["'\s]/g, '').toLowerCase(); }

  var panel = el('div', 'edit-panel');
  panel.setAttribute('role', 'region');
  panel.setAttribute('aria-label', 'Edit mode');
  var head = el('div', 'edit-head');
  head.appendChild(el('strong', '', 'Edit mode'));
  var toggle = el('button', '', 'Hide'); toggle.type = 'button';
  head.appendChild(toggle);
  panel.appendChild(head);

  var body = el('div', 'edit-body');
  var note = el('p', 'edit-note');
  note.innerHTML = 'Changes show only on your screen. When you like the result, press <b>Copy style settings</b>, then in <b>style.css</b> paste it over the block between the START and END MY SETTINGS lines at the bottom. The other copy button lists your text and section changes.';
  body.appendChild(note);
  panel.appendChild(body);

  // This-page tools
  var tools = el('div', 'edit-tools');
  var textBtn = el('button', '', 'Edit text on this page'); textBtn.type = 'button';
  var secBtn = el('button', '', 'Move, hide, or shade sections'); secBtn.type = 'button';
  tools.appendChild(textBtn); tools.appendChild(secBtn);
  body.appendChild(el('div', 'edit-group', 'This page'));
  body.appendChild(tools);
  var toolNote = el('p', 'edit-note', 'Text editing covers headings, paragraphs, list items, buttons, and the footer. Bios inside the pop-ups are edited in team.html or alumni.html.');
  body.appendChild(toolNote);

  var controls = {};
  function labelFor(it, raw) {
    if (it.kind === 'round') return parseFloat(raw) >= MAX_ROUND ? 'fully round' : parseFloat(raw) + 'px';
    if (it.kind === 'num') return parseFloat(raw) + it.unit;
    return String(raw).toUpperCase();
  }
  function cssFor(it, input) {
    if (it.kind === 'round') return parseFloat(input.value) >= MAX_ROUND ? '999px' : input.value + 'px';
    if (it.kind === 'num') return input.value + it.unit;
    return input.value;
  }
  function setInput(it, input, cssValue) {
    if (it.kind === 'round') input.value = Math.min(MAX_ROUND, parseFloat(cssValue));
    else if (it.kind === 'num') input.value = parseFloat(cssValue);
    else if (it.kind === 'choice') {
      var found = '';
      it.options.forEach(function (o, i) { if (norm(o.vars[it.v]) === norm(cssValue)) found = String(i); });
      if (found === '') {
        if (!input.querySelector('option[value="x"]')) {
          var extra = document.createElement('option'); extra.value = 'x'; extra.textContent = 'Current setting';
          input.insertBefore(extra, input.firstChild);
        }
        found = 'x';
      }
      input.value = found;
    } else {
      var hex = /^#[0-9a-f]{6}$/i.test(cssValue) ? cssValue : '#000000';
      input.value = hex;
    }
  }
  function valueOf(it) { return current[it.v] !== undefined ? current[it.v] : defaults[it.v]; }

  GROUPS.forEach(function (g) {
    var det = el('details', 'edit-details');
    if (g.open) det.open = true;
    det.appendChild(el('summary', '', g.title));
    g.items.forEach(function (it) {
      var row = el('div', 'edit-row');
      var id = 'edit' + it.v.replace(/[^a-z0-9]/gi, '');
      var label = el('label', '', it.label); label.setAttribute('for', id);
      var out = el('output');
      var input;
      if (it.kind === 'color') {
        input = el('input'); input.type = 'color';
      } else if (it.kind === 'choice') {
        input = el('select');
        it.options.forEach(function (o, i) { var op = document.createElement('option'); op.value = String(i); op.textContent = o.label; input.appendChild(op); });
      } else {
        input = el('input'); input.type = 'range';
        input.min = it.kind === 'round' ? 0 : it.min;
        input.max = it.kind === 'round' ? MAX_ROUND : it.max;
        input.step = it.step || 1;
      }
      input.id = id;
      setInput(it, input, valueOf(it));
      out.textContent = it.kind === 'choice' ? '' : labelFor(it, input.value);
      input.addEventListener('input', function () {
        if (it.kind === 'choice') {
          if (input.value === 'x') return;
          var o = it.options[+input.value];
          Object.keys(o.vars).forEach(function (k) { current[k] = o.vars[k]; apply(k, o.vars[k]); });
        } else {
          var css = cssFor(it, input);
          current[it.v] = css; apply(it.v, css);
          out.textContent = labelFor(it, input.value);
        }
        saveVals();
      });
      row.appendChild(label);
      if (it.kind === 'color') { row.appendChild(input); }
      else if (it.kind === 'choice') { input.className = 'edit-select'; row.appendChild(input); }
      else { row.appendChild(out); row.appendChild(input); }
      det.appendChild(row);
      controls[it.v] = { input: input, out: out, item: it };
    });
    body.appendChild(det);
  });

  // ----- buttons -----
  var actions = el('div', 'edit-actions');
  var copyBtn = el('button', 'primary', 'Copy style settings'); copyBtn.type = 'button';
  var copyNotesBtn = el('button', '', 'Copy text and section changes'); copyNotesBtn.type = 'button';
  var resetBtn = el('button', '', 'Reset everything'); resetBtn.type = 'button';
  var exitBtn = el('button', '', 'Exit edit mode'); exitBtn.type = 'button';
  actions.appendChild(copyBtn); actions.appendChild(copyNotesBtn); actions.appendChild(resetBtn); actions.appendChild(exitBtn);
  body.appendChild(actions);
  var status = el('p', 'edit-status'); status.setAttribute('aria-live', 'polite');
  body.appendChild(status);
  var code = el('textarea', 'edit-code'); code.readOnly = true; code.hidden = true;
  body.appendChild(code);

  // ----- click-to-edit text -----
  var textOn = false;
  function onTextInput(e) {
    var i = textEls.indexOf(e.target);
    if (i < 0) return;
    var now = e.target.textContent;
    if (now.trim() === textOrig[i].trim()) delete texts[page][i];
    else texts[page][i] = { o: textOrig[i], n: now };
    saveText();
  }
  function onTextKey(e) { if (e.key === 'Enter' && textEls.indexOf(e.target) >= 0) { e.preventDefault(); e.target.blur(); } }
  function onTextClick(e) { if (e.target.closest && e.target.closest('a') && !e.target.closest('.edit-panel')) e.preventDefault(); }
  function setTextMode(on) {
    textOn = on;
    document.body.classList.toggle('edit-text', on);
    textBtn.classList.toggle('active', on);
    textBtn.textContent = on ? 'Done editing text' : 'Edit text on this page';
    textEls.forEach(function (e) {
      if (on) { try { e.contentEditable = 'plaintext-only'; } catch (x) {} if (e.contentEditable !== 'plaintext-only') e.contentEditable = 'true'; e.spellcheck = true; }
      else e.removeAttribute('contenteditable');
    });
    var m = on ? 'addEventListener' : 'removeEventListener';
    document[m]('input', onTextInput); document[m]('keydown', onTextKey); document[m]('click', onTextClick, true);
    status.textContent = on ? 'Click any text on the page and type. Press Enter when done with a line.' : '';
  }
  textBtn.addEventListener('click', function () { setTextMode(!textOn); });

  // ----- section controls -----
  var secOn = false, bars = [];
  function renderBars() {
    bars.forEach(function (b) { b.remove(); }); bars = [];
    if (!secOn) return;
    sections.forEach(function (s, idx) {
      var bar = el('div', 'edit-sectionbar');
      bar.appendChild(el('span', '', secNames[idx]));
      function b(txt, title, fn) { var x = el('button', '', txt); x.type = 'button'; x.title = title; x.addEventListener('click', fn); bar.appendChild(x); }
      b('↑', 'Move up', function () { move(idx, -1); });
      b('↓', 'Move down', function () { move(idx, 1); });
      b('Shade', 'Switch the background shade', function () { lay.tint[idx] = !lay.tint[idx]; saveLay(); applyLayout(); });
      b(lay.hidden.indexOf(idx) === -1 ? 'Hide' : 'Show', 'Hide or show this section', function () {
        var k = lay.hidden.indexOf(idx);
        if (k === -1) lay.hidden.push(idx); else lay.hidden.splice(k, 1);
        saveLay(); applyLayout(); renderBars();
      });
      s.insertBefore(bar, s.firstChild);
      bars.push(bar);
    });
  }
  function move(idx, d) {
    var k = lay.order.indexOf(idx), j = k + d;
    if (j < 0 || j >= lay.order.length) return;
    var t = lay.order[k]; lay.order[k] = lay.order[j]; lay.order[j] = t;
    saveLay(); applyLayout();
    sections[idx].scrollIntoView({ block: 'center', behavior: 'smooth' });
  }
  function setSecMode(on) {
    secOn = on;
    document.body.classList.toggle('edit-sections', on);
    secBtn.classList.toggle('active', on);
    secBtn.textContent = on ? 'Done with sections' : 'Move, hide, or shade sections';
    renderBars();
  }
  secBtn.addEventListener('click', function () {
    if (!sections.length) { status.textContent = 'This page has no sections to move.'; return; }
    setSecMode(!secOn);
  });

  // ----- copy / reset / exit -----
  // The complete list of every setting, ready to paste into style.css between its START and END lines.
  var FOLLOW = {}; // these follow the main blue unless set to something different
  function liveVal(k) { return current[k] !== undefined ? current[k] : defaults[k]; }
  function styleBlock() {
    var lines = [], seen = {};
    GROUPS.forEach(function (g) { g.items.forEach(function (it) {
      var ks = [it.v];
      if (it.kind === 'choice') Object.keys(it.options[0].vars).forEach(function (k) { if (ks.indexOf(k) < 0) ks.push(k); });
      ks.forEach(function (k) {
        if (seen[k]) return; seen[k] = 1;
        var v = liveVal(k);
        if (v === undefined || v === '') return;
        // Unedited colors that matched the main blue when the page loaded keep following it.
        if (FOLLOW[k] && current[k] === undefined && norm(defaults[k]) === norm(defaults[FOLLOW[k]])) return;
        lines.push('  ' + k + ': ' + v + ';');
      });
    }); });
    return '/* START MY SETTINGS */\n:root {\n' + lines.join('\n') + '\n}\n/* END MY SETTINGS */';
  }
  function allChanges() {
    var out = [];
    Object.keys(texts).forEach(function (p) {
      var ids = Object.keys(texts[p]);
      if (!ids.length) return;
      out.push('TEXT CHANGES on ' + p + '\n' + ids.map(function (i, n) {
        return (n + 1) + '. "' + String(texts[p][i].o).trim() + '"  ->  "' + String(texts[p][i].n).trim() + '"';
      }).join('\n'));
    });
    Object.keys(lays).forEach(function (p) {
      var L = lays[p], ch = [];
      if (!L || !L.order || !L.names) return;
      var moved = L.order.some(function (v, i) { return v !== i; });
      if (moved) ch.push('Order top to bottom: ' + L.order.map(function (i) { return L.names[i]; }).join(' > '));
      if (L.hidden.length) ch.push('Hide: ' + L.hidden.map(function (i) { return L.names[i]; }).join(', '));
      var orig = p === page ? tintOrig : null;
      if (orig) {
        var sh = [];
        L.tint.forEach(function (t, i) { if (!!t !== !!orig[i]) sh.push(L.names[i] + (t ? ' (shaded)' : ' (not shaded)')); });
        if (sh.length) ch.push('Background shade changed: ' + sh.join(', '));
      }
      if (ch.length) out.push('SECTION LAYOUT on ' + p + '\n' + ch.join('\n'));
    });
    return out.length ? out.join('\n\n') : 'No text or section changes yet.';
  }
  function copyOut(text, okMsg) {
    code.value = text; code.hidden = false;
    function showText(msg) { status.textContent = msg; code.focus(); code.select(); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        function () { status.textContent = okMsg; },
        function () { showText('Select the text below and copy it.'); });
    } else { showText('Select the text below and copy it.'); }
  }
  copyBtn.addEventListener('click', function () {
    copyOut(styleBlock(), 'Copied. In style.css, select from the START MY SETTINGS line to the END MY SETTINGS line and paste over it.');
  });
  copyNotesBtn.addEventListener('click', function () {
    copyOut(allChanges(), 'Copied. Paste this to Claude (or type the changes into the HTML yourself).');
  });
  resetBtn.addEventListener('click', function () {
    if (!window.confirm('Undo every edit-mode change on all pages (settings, text, and sections)?')) return;
    store.del(KEY.vals); store.del(KEY.text); store.del(KEY.lay);
    window.location.reload();
  });
  exitBtn.addEventListener('click', function () {
    window.location.href = window.location.pathname + '?edit=off';
  });
  toggle.addEventListener('click', function () {
    var collapsed = panel.classList.toggle('collapsed');
    toggle.textContent = collapsed ? 'Show' : 'Hide';
  });

  document.body.appendChild(panel);
})();

/* Comments for proposal pages.
   A "Comment" button bottom-right turns on comment mode: click anywhere on the page to pin a note
   there. Pins show for everyone who opens the page; Tim answers from /admin/proposals and the
   replies appear in the same thread. Everything is namespaced rmpc- and lives in one container,
   so a failure here never touches the page itself.
   Usage: <script src="/proposals/comments.js" data-proposal="slug" data-page="homepage" defer></script> */
(function () {
  'use strict';
  try {
    var me = document.currentScript;
    var slug = me && me.dataset.proposal, page = me && me.dataset.page;
    if (!slug || !page || !window.fetch) return;
    var API = (me.dataset.api || 'https://invoicing.redmountainphotos.com') + '/api/proposals/comments';
    var ls = function (k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } };
    var isTim = ls('rmp_tim') === '1';
    var vid = ls('rmp_v'); if (!vid) { vid = (window.crypto && crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2)); ls('rmp_v', vid); }

    var C = { red: '#9b1b30', ink: '#1c1a1e', mute: '#625d63', line: '#e4ddd3' };
    var css = '' +
      '.rmpc-root{position:absolute;top:0;left:0;width:0;height:0;z-index:2147483000;font:15px/1.45 Inter,system-ui,-apple-system,sans-serif;color:' + C.ink + '}' +
      '.rmpc-root *{box-sizing:border-box}' +
      '.rmpc-fab{position:fixed;right:20px;bottom:20px;display:flex;align-items:center;gap:8px;height:48px;padding:0 18px 0 15px;border:0;border-radius:24px;background:' + C.ink + ';color:#fff;font:600 14px/1 Inter,system-ui,sans-serif;cursor:pointer;box-shadow:0 10px 30px -8px rgba(0,0,0,.45);z-index:2147483001}' +
      '.rmpc-fab:hover,.rmpc-fab.on{background:' + C.red + '}' +
      '.rmpc-fab b{display:inline-grid;place-items:center;min-width:20px;height:20px;padding:0 6px;border-radius:10px;background:#fff;color:' + C.ink + ';font-size:12px}' +
      '.rmpc-hint{position:fixed;left:50%;top:14px;transform:translateX(-50%);padding:10px 16px;border-radius:8px;background:' + C.ink + ';color:#fff;font-size:14px;box-shadow:0 10px 30px -10px rgba(0,0,0,.5);z-index:2147483001;width:max-content;max-width:calc(100vw - 32px);text-align:center}' +
      'html.rmpc-mode, html.rmpc-mode *{cursor:crosshair!important}' +
      '.rmpc-pin{position:absolute;width:30px;height:30px;margin:-30px 0 0 0;border:2px solid #fff;border-radius:15px 15px 15px 3px;background:' + C.red + ';color:#fff;font:700 13px/26px Inter,system-ui,sans-serif;text-align:center;cursor:pointer!important;box-shadow:0 6px 16px -4px rgba(0,0,0,.45);padding:0}' +
      '.rmpc-pin.tim{background:' + C.ink + '}' +
      '.rmpc-pin.new{background:#e2a93b}' +
      '.rmpc-pop{position:absolute;width:min(320px,calc(100vw - 24px));background:#fff;border:1px solid ' + C.line + ';border-radius:10px;box-shadow:0 24px 60px -20px rgba(0,0,0,.45);padding:14px}' +
      'html.rmpc-mode .rmpc-pop, .rmpc-pop *{cursor:auto}' +
      '.rmpc-msg{padding:0 0 10px;margin:0 0 10px;border-bottom:1px solid ' + C.line + '}' +
      '.rmpc-msg small{display:block;color:' + C.mute + ';font-size:12px;margin-bottom:3px}' +
      '.rmpc-msg small b{color:' + C.ink + ';font-weight:600}' +
      '.rmpc-msg p{margin:0;white-space:pre-wrap;font-size:14px}' +
      '.rmpc-pop input,.rmpc-pop textarea{display:block;width:100%;border:1px solid ' + C.line + ';border-radius:6px;padding:9px 10px;font:inherit;font-size:16px;color:' + C.ink + ';background:#fff;margin:0 0 8px;cursor:text}' +
      '.rmpc-pop textarea{min-height:76px;resize:vertical}' +
      '.rmpc-pop input:focus,.rmpc-pop textarea:focus{outline:2px solid ' + C.red + ';outline-offset:-1px;border-color:transparent}' +
      '.rmpc-row{display:flex;justify-content:flex-end;gap:8px}' +
      '.rmpc-btn{border:0;border-radius:6px;padding:10px 14px;font:600 13px/1 Inter,system-ui,sans-serif;cursor:pointer;background:' + C.red + ';color:#fff}' +
      '.rmpc-btn.ghost{background:none;color:' + C.mute + '}' +
      '.rmpc-btn:disabled{opacity:.5}' +
      '.rmpc-err{color:' + C.red + ';font-size:13px;margin:0 0 8px}' +
      '@media print{.rmpc-root{display:none}}';

    var root, fab, hint = null, pins = [], comments = [], mode = false, pop = null, draft = null, raf = 0;

    function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
    function when(d) { try { return new Date(d).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }); } catch (e) { return ''; } }

    /* ---- anchoring: a path to the clicked element plus where inside it ---- */
    function pathTo(node) {
      var parts = [];
      while (node && node.nodeType === 1 && node !== document.body) {
        if (node.id && !/^rmpc/.test(node.id)) { parts.unshift('#' + CSS.escape(node.id)); return parts.join(' > '); }
        var i = 1, s = node; while ((s = s.previousElementSibling)) i++;
        parts.unshift(node.tagName.toLowerCase() + ':nth-child(' + i + ')');
        node = node.parentElement;
      }
      parts.unshift('body'); return parts.join(' > ');
    }
    function docSize() { var d = document.documentElement; return { w: Math.max(d.scrollWidth, 1), h: Math.max(d.scrollHeight, 1) }; }
    function anchorAt(target, x, y) {
      var r = target.getBoundingClientRect(), d = docSize();
      return {
        sel: pathTo(target),
        ox: r.width ? +((x - r.left) / r.width).toFixed(4) : 0,
        oy: r.height ? +((y - r.top) / r.height).toFixed(4) : 0,
        fx: +((x + scrollX) / d.w).toFixed(4), fy: +((y + scrollY) / d.h).toFixed(4),
      };
    }
    function place(a) {
      var t = null; try { t = a.sel ? document.querySelector(a.sel) : null; } catch (e) {}
      if (t && t.getClientRects().length) {
        var r = t.getBoundingClientRect();
        if (r.width || r.height) return { x: r.left + scrollX + r.width * (a.ox || 0), y: r.top + scrollY + r.height * (a.oy || 0) };
      }
      var d = docSize(); return { x: (a.fx || 0) * d.w, y: (a.fy || 0) * d.h };
    }
    function snippetOf(t) {
      var b = t.closest('h1,h2,h3,h4,p,li,blockquote,figcaption,figure,td,button,a,label') || t;
      var img = b.tagName === 'IMG' ? b : (b.querySelector && b.querySelector('img'));
      var s = (b.innerText || (img && img.alt) || '').replace(/\s+/g, ' ').trim();
      return s.slice(0, 150);
    }
    function clampX(x, w) { return Math.max(scrollX + 12, Math.min(x, scrollX + innerWidth - w - 12)); }

    /* ---- drawing ---- */
    function layout() {
      raf = 0;
      pins.forEach(function (p) { var pt = place(p.anchor); p.node.style.left = pt.x + 'px'; p.node.style.top = pt.y + 'px'; });
      if (draft && draft._a) { var dp = place(draft._a); draft.style.left = dp.x + 'px'; draft.style.top = dp.y + 'px'; }
      if (pop && pop._at) { var pt = pop._at(); pop.style.left = clampX(pt.x + 18, pop.offsetWidth) + 'px'; pop.style.top = (pt.y - 10) + 'px'; }
    }
    function soon() { if (!raf) raf = requestAnimationFrame(layout); }
    function icon() {
      var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      s.setAttribute('width', '18'); s.setAttribute('height', '18'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('fill', 'none');
      s.setAttribute('stroke', 'currentColor'); s.setAttribute('stroke-width', '1.8'); s.setAttribute('aria-hidden', 'true');
      var path = document.createElementNS('http://www.w3.org/2000/svg', 'path'); path.setAttribute('d', 'M4 5h16v11H9l-5 4z'); path.setAttribute('stroke-linejoin', 'round');
      s.appendChild(path); return s;
    }
    function render() {
      pins.forEach(function (p) { p.node.remove(); }); pins = [];
      comments.forEach(function (c, i) {
        var b = el('button', 'rmpc-pin' + (c.isTim ? ' tim' : ''), String(i + 1));
        b.type = 'button'; b.setAttribute('aria-label', 'Comment ' + (i + 1) + ' by ' + c.author);
        b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); openThread(c); });
        root.appendChild(b); pins.push({ node: b, anchor: c.anchor || {} });
      });
      fab.textContent = ''; fab.appendChild(icon());
      fab.appendChild(document.createTextNode(mode ? 'Cancel' : 'Comment'));
      if (comments.length && !mode) fab.appendChild(el('b', null, String(comments.length)));
      layout();
    }

    function closePop() { if (pop) { pop.remove(); pop = null; } if (draft) { draft.remove(); draft = null; } }
    function form(onSend, label) {
      var f = el('form'), err = el('p', 'rmpc-err'), name = null; err.hidden = true;
      if (!isTim && !ls('rmp_name')) { name = el('input'); name.placeholder = 'Your name'; name.required = true; name.autocomplete = 'name'; f.appendChild(name); }
      var ta = el('textarea'); ta.placeholder = label; ta.required = true; f.appendChild(ta); f.appendChild(err);
      var row = el('div', 'rmpc-row'), cancel = el('button', 'rmpc-btn ghost', 'Cancel'), send = el('button', 'rmpc-btn', 'Post');
      cancel.type = 'button'; send.type = 'submit'; row.appendChild(cancel); row.appendChild(send); f.appendChild(row);
      cancel.addEventListener('click', closePop);
      ta.addEventListener('keydown', function (e) { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); send.click(); } });
      f.addEventListener('submit', function (e) {
        e.preventDefault(); var body = ta.value.trim(); if (!body) return;
        var who = isTim ? 'Tim' : (name ? name.value.trim() : ls('rmp_name')); if (!who) { if (name) name.focus(); return; }
        if (name) ls('rmp_name', who);
        send.disabled = true; err.hidden = true;
        onSend({ body: body, author: who }).then(function () { closePop(); load(); }, function () {
          send.disabled = false; err.textContent = 'That didn\u2019t send. Please try again.'; err.hidden = false;
        });
      });
      setTimeout(function () { (name || ta).focus({ preventScroll: true }); }, 30);
      return f;
    }
    function post(data) {
      data.p = slug; data.pg = page; data.v = vid; data.tim = isTim;
      return fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(data) })
        .then(function (r) { if (!r.ok) throw new Error(String(r.status)); return r.json(); });
    }
    function popover(at) {
      if (pop) { pop.remove(); pop = null; }
      pop = el('div', 'rmpc-pop'); pop._at = at; root.appendChild(pop); return pop;
    }

    function openThread(c) {
      setMode(false); closePop();
      var p = popover(function () { return place(c.anchor || {}); });
      [c].concat(c.replies || []).forEach(function (m) {
        var d = el('div', 'rmpc-msg'), s = el('small');
        s.appendChild(el('b', null, m.author)); s.appendChild(document.createTextNode(' \u00b7 ' + when(m.createdAt)));
        d.appendChild(s); d.appendChild(el('p', null, m.body)); p.appendChild(d);
      });
      p.appendChild(form(function (v) { return post({ body: v.body, author: v.author, parentId: c.id }); }, 'Reply'));
      layout();
    }
    function openDraft(target, x, y) {
      var a = anchorAt(target, x, y), snip = snippetOf(target);
      setMode(false); closePop();
      draft = el('div', 'rmpc-pin new', '+'); draft._a = a; root.appendChild(draft);
      var p = popover(function () { return place(a); });
      p.appendChild(form(function (v) { return post({ body: v.body, author: v.author, anchor: a, snippet: snip }); }, 'Your comment'));
      layout();
    }

    function setMode(on) {
      if (on === mode) return;
      mode = on; document.documentElement.classList.toggle('rmpc-mode', on); fab.classList.toggle('on', on);
      if (on) { closePop(); hint = el('div', 'rmpc-hint', 'Click anywhere on the page to leave a comment there. Esc to cancel.'); root.appendChild(hint); }
      else if (hint) { hint.remove(); hint = null; }
      render();
    }

    function load() {
      return fetch(API + '?p=' + encodeURIComponent(slug) + '&pg=' + encodeURIComponent(page))
        .then(function (r) { return r.ok ? r.json() : { comments: [] }; })
        .then(function (d) { comments = d.comments || []; render(); })
        .catch(function () {});
    }

    function start() {
      var st = el('style'); st.textContent = css; document.head.appendChild(st);
      root = el('div', 'rmpc-root'); root.id = 'rmpc-root'; document.body.appendChild(root);
      fab = el('button', 'rmpc-fab'); fab.type = 'button'; fab.setAttribute('aria-label', 'Leave a comment on this page');
      fab.addEventListener('click', function (e) { e.stopPropagation(); setMode(!mode); });
      root.appendChild(fab);
      render();

      // In comment mode the next click anywhere (outside our own UI) pins a comment there
      // instead of doing what it normally does.
      document.addEventListener('click', function (e) {
        if (root.contains(e.target)) return;
        if (mode) { e.preventDefault(); e.stopPropagation(); openDraft(e.target, e.clientX, e.clientY); return; }
        if (pop) closePop();
      }, true);
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { setMode(false); closePop(); } });
      addEventListener('resize', soon);
      addEventListener('load', soon);
      addEventListener('scroll', soon, { passive: true, capture: true });
      if (window.ResizeObserver) new ResizeObserver(soon).observe(document.body);

      load().then(function () {
        var m = /^#c-(.+)$/.exec(location.hash);
        var c = m && comments.filter(function (x) { return x.id === m[1]; })[0];
        if (c) { var pt = place(c.anchor || {}); scrollTo({ top: Math.max(0, pt.y - innerHeight / 3) }); setTimeout(function () { openThread(c); }, 300); }
      });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  } catch (e) { /* comments are optional: never break the page */ }
})();

// Proposal tracking. Reports views, reading depth, time on page, sections seen and
// clicks to the invoicing app, like the delivery pages. Include it with:
//   <script src="/proposals/track.js" data-proposal="<slug>" data-page="proposal" defer></script>
// Open any proposal page once with ?me=tim and this browser is left out of the numbers.
(function () {
  var el = document.currentScript;
  var P = el && el.dataset.proposal, PG = el && el.dataset.page;
  if (!P || !PG) return;
  var API = 'https://invoicing.redmountainphotos.com/api/proposals/e';
  var v, tim = false, sKey = 'rmp_ps_' + P;
  try {
    v = localStorage.getItem('rmp_v');
    if (!v) { v = (crypto.randomUUID && crypto.randomUUID()) || String(Math.random()).slice(2); localStorage.setItem('rmp_v', v); }
    var q = new URLSearchParams(location.search);
    if (q.get('me') === 'tim') {
      localStorage.setItem('rmp_tim', '1');
      q.delete('me');
      history.replaceState(history.state, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash);
    }
    tim = localStorage.getItem('rmp_tim') === '1';
  } catch (e) { v = v || 'anon'; }

  function body(t, m) {
    var s; try { s = sessionStorage.getItem(sKey); } catch (e) {}
    return JSON.stringify({ p: P, pg: PG, v: v, s: s || undefined, tim: tim, t: t, m: m || {}, r: document.referrer || undefined });
  }
  var queue = Promise.resolve();
  function track(t, m, unload) {
    if (unload) { try { navigator.sendBeacon(API, new Blob([body(t, m)], { type: 'text/plain' })); } catch (e) {} return; }
    queue = queue.then(function () {
      return fetch(API, { method: 'POST', body: body(t, m), headers: { 'Content-Type': 'text/plain' }, keepalive: true })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) { if (j && j.s) try { sessionStorage.setItem(sKey, j.s); } catch (e) {} })
        .catch(function () {});
    });
  }

  var t0 = Date.now(), active = 0, last = Date.now(), visible = true;
  track('page_view', { path: location.pathname });

  var marks = {};
  addEventListener('scroll', function () {
    var h = document.documentElement;
    var pct = Math.round(((h.scrollTop + innerHeight) / h.scrollHeight) * 100);
    [25, 50, 75, 100].forEach(function (m) { if (pct >= m && !marks[m]) { marks[m] = 1; track('scroll_depth', { pct: m }); } });
  }, { passive: true });

  // Time counts only while the tab is in front.
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') {
      if (visible) active += Date.now() - last;
      visible = false;
      track('time_on_page', { seconds: Math.round(active / 1000) }, true);
      active = 0;
    } else { visible = true; last = Date.now(); }
  });

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a, button');
    if (!a) return;
    var text = (a.textContent || a.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim().slice(0, 80);
    track('click', { text: text, href: a.getAttribute('href') || undefined });
  }, true);

  addEventListener('DOMContentLoaded', function () {
    if (!('IntersectionObserver' in window)) return;
    var seen = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var h = en.target.querySelector('h2');
        track('section_view', { section: ((h && h.textContent) || en.target.id).replace(/\s+/g, ' ').trim().slice(0, 80) });
        seen.unobserve(en.target);
      });
    }, { threshold: 0.35 });
    document.querySelectorAll('section[id]').forEach(function (s) { seen.observe(s); });
  });
})();

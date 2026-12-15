// Answers page. Open as .../questions/#<feed-bin>.<control-bin>; the bin ids are
// never stored in this public file. Feed data is untrusted: every field is
// coerced before it reaches the page, and only textContent is ever set.
const API = 'https://api.npoint.io/';
const POLL_MS = 1500, CONTROL_MS = 5000, AWAY_MS = 150000, MAX = 50;
{
  const $ = id => document.getElementById(id);
  const [feedId, ctlId] = location.hash.slice(1).split('.').map(s => /^[A-Za-z0-9_-]{6,64}$/.test(s || '') ? s : '');
  const feedUrl = API + (feedId || 'REPLACE_ME'), ctlUrl = ctlId ? API + ctlId : '';
  const calm = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : {matches: true};
  const COLOR = c => c >= 0.85 ? '#22c55e' : c >= 0.6 ? '#f59e0b' : '#ef4444';
  const hhmm = ts => ts ? new Date(ts * 1000).toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'}) : '';
  let last, fails = 0, down = false;

  function norm(d) {
    if (!d || typeof d !== 'object' || Array.isArray(d)) d = {};
    let c = parseFloat(d.confidence);
    c = !isFinite(c) || c < 0 ? 0 : c > 1 ? c / 100 : c;
    const ts = parseFloat(d.ts);
    return {key: d.ts == null ? 'none' : String(d.ts), ts: isFinite(ts) ? ts : 0,
      pos: String(d.pos ?? '').trim().slice(0, 9), answer: String(d.answer ?? '').trim().toUpperCase().charAt(0),
      conf: Math.min(c, 1), q: d.question == null ? '' : String(d.question),
      status: String(d.status ?? '').trim().toUpperCase(), chosen: String(d.chosen ?? '').trim().toUpperCase().slice(0, 3)};
  }

  // History: answers seen on this phone, oldest first; a new answer jumps to newest.
  const KEY = 'sw_hist_' + feedId;
  let hist = [];
  try { hist = (JSON.parse(localStorage.getItem(KEY)) || []).map(norm).filter(r => r.answer).slice(-MAX); } catch (e) {}
  let at = hist.length - 1;
  function remember(r) {
    if (!r.answer || r.status === 'IDLE' || hist.some(h => h.key === r.key)) return;
    hist = hist.concat(r).slice(-MAX);
    try { localStorage.setItem(KEY, JSON.stringify(hist.map(h => ({ts: h.key, pos: h.pos, answer: h.answer,
      confidence: h.conf, question: h.q, status: h.status, chosen: h.chosen})))); } catch (e) {}
  }

  // Views: single answer, or the list beside it (wide screens) / instead of it.
  let view = localStorage.getItem('sw_view') || (innerWidth >= 800 ? 'list' : 'single');
  function setView(v) {
    view = v; try { localStorage.setItem('sw_view', v); } catch (e) {}
    document.body.classList.toggle('list', v === 'list');
    $('viewbtn').textContent = v === 'list' ? 'Single' : 'List';
  }
  function setOff(word) { $('off').textContent = word; document.body.classList.toggle('off', !!word); }

  function paint(r) {
    const idle = !r.answer || r.status === 'IDLE', numbered = /^\d+\/\d+$/.test(r.pos);
    $('lbl').hidden = idle || !numbered;
    $('pos').textContent = idle ? '' : r.pos || hhmm(r.ts);
    $('when').textContent = idle || !r.pos ? '' : hhmm(r.ts);
    $('chip').textContent = r.chosen; $('chip').hidden = idle || r.status !== 'ANSWERED' || !r.chosen;
    $('glyph').textContent = r.answer; $('glyph').style.color = COLOR(r.conf);
    $('conf').textContent = idle ? '' : Math.round(r.conf * 100) + '%';
    $('q').textContent = r.q;
    setOff(idle ? 'IDLE' : '');
    $('nav').hidden = hist.length < 2 || down;
    $('count').textContent = hist.length ? (at + 1) + ' / ' + hist.length : '';
    $('prev').disabled = at <= 0; $('next').disabled = at >= hist.length - 1;
    drawList();
  }
  function drawList() {
    const box = $('list'); box.textContent = '';
    hist.map((h, i) => [h, i]).reverse().forEach(([h, i]) => {
      const row = document.createElement('div'); row.className = 'row' + (i === at ? ' on' : '');
      const n = document.createElement('span'); n.className = 'n'; n.append(h.pos || hhmm(h.ts));
      if (h.pos) { const when = document.createElement('small'); when.textContent = hhmm(h.ts); n.append(when); }
      const b = document.createElement('b'); b.textContent = h.answer; b.style.color = COLOR(h.conf);
      const t = document.createElement('span'); t.className = 't'; t.textContent = h.q;
      row.append(n, b, t);
      row.addEventListener('click', () => { at = i; paint(hist[at]); if (innerWidth < 800) setView('single'); });
      box.append(row);
    });
  }
  function go(step) { if (!down && step && at + step >= 0 && at + step < hist.length) paint(hist[at += step]); }
  function flash() {
    if (!calm.matches) { $('flash').classList.add('on'); setTimeout(() => $('flash').classList.remove('on'), 90); }
  }

  async function getJson(url) {
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 2500);
    try {
      const res = await fetch(url + (url.includes('?') ? '&' : '?') + '_=' + Date.now(), {cache: 'no-store', signal: ctl.signal});
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return await res.json();
    } finally { clearTimeout(timer); }
  }

  // Never throws: three failures in a row show NO LINK.
  async function poll() {
    try {
      const r = norm(await getJson(feedUrl));
      fails = 0;
      if (r.key === last && !down) return;
      const fresh = r.key !== last, first = last === undefined;
      last = r.key; down = false;
      remember(r); at = hist.length - 1;
      paint(hist.length && hist[at].key === r.key ? hist[at] : r);
      if (fresh && !first) flash();
    } catch (e) {
      if (++fails >= 3 && !down) { down = true; setOff('NO LINK'); $('nav').hidden = true; }
    }
  }

  // Status from the Screenwatch app, and the Retry / snapshot buttons.
  async function status() {
    if (!ctlUrl) return;
    let s;
    try { s = ((await getJson(ctlUrl)) || {}).status || {}; } catch (e) { return; }
    const age = Date.now() - (parseFloat(s.ts) || 0), away = age > AWAY_MS, bar = $('status');
    const state = away ? 'away' : ['problem', 'watching', 'stopped'].includes(s.state) ? s.state : 'stopped';
    const txt = v => String(v ?? '').slice(0, 300);
    $('smsg').textContent = away ? 'Screenwatch app is not running' + (s.ts ? ' (last seen ' + hhmm(s.ts / 1000) + ')' : '')
      : state === 'problem' ? 'Needs attention – ' + txt(s.label) + ': ' + txt(s.detail) + '. ' + txt(s.fix)
      : state === 'watching' ? 'Watching' + (s.last ? ' · last: ' + txt(s.last) : '') : 'Screenwatch is stopped';
    bar.className = state; bar.hidden = false;
    $('retry').disabled = $('snap').disabled = away;
  }
  async function command(name, btn) {
    const label = btn.textContent; btn.disabled = true;
    try {
      const doc = (await getJson(ctlUrl)) || {};
      doc.cmd = {name, ts: Date.now()};
      const res = await fetch(ctlUrl, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(doc)});
      btn.textContent = res.ok ? 'Sent ✓' : 'Failed';
    } catch (e) { btn.textContent = 'Failed'; }
    setTimeout(() => { btn.textContent = label; btn.disabled = false; }, 4000);
  }

  $('prev').addEventListener('click', () => go(-1));
  $('next').addEventListener('click', () => go(1));
  $('viewbtn').addEventListener('click', () => setView(view === 'list' ? 'single' : 'list'));
  $('retry').addEventListener('click', e => command('retry', e.currentTarget));
  $('snap').addEventListener('click', e => command('snapshot', e.currentTarget));
  addEventListener('keydown', e => go(e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0));
  let x0 = null;
  $('one').addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, {passive: true});
  $('one').addEventListener('touchend', e => {
    if (x0 !== null && Math.abs(e.changedTouches[0].clientX - x0) > 40) go(e.changedTouches[0].clientX > x0 ? -1 : 1);
    x0 = null;
  });
  setView(view);
  if (hist.length) paint(hist[at]);
  (async function loop() { await poll(); setTimeout(loop, POLL_MS); })();
  (async function ctl() { await status(); setTimeout(ctl, CONTROL_MS); })();
}

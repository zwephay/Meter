(function () {
  const nav = document.querySelector('nav.tabs'), main = document.querySelector('main'), app = document.getElementById('app');
  if (!nav || !main || !app) return;

  const css = document.createElement('style');
  css.textContent = `
  @media (min-width:1000px){
    #app.show{display:grid;grid-template-columns:230px minmax(0,1fr);align-content:start}
    #app.show>*{grid-column:1/-1}
    #app.show>nav.tabs{grid-column:1;align-self:start;position:sticky;top:80px;flex-direction:column;flex-wrap:nowrap!important;margin:0;padding:16px 12px;max-height:calc(100vh - 80px);overflow:auto}
    #app.show>nav.tabs .tab-btn{flex:none;width:100%;text-align:left}
    #app.show>main{grid-column:2;width:100%;max-width:1150px;margin:0 auto}
  }
  #pageDash{container-type:inline-size;color:var(--text)}
  #pageDash h2{margin:0;font-size:22px} #pageDash h3{margin:0 0 14px;font-size:14.5px}
  .db-head{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:8px}
  .db-btn{border:1px solid var(--border);background:var(--card-bg);color:var(--text-muted);border-radius:9px;padding:8px 14px;font:inherit;cursor:pointer}
  .db-btn:hover,.db-btn:focus-visible{border-color:var(--gold);color:var(--gold)}
  .db-prog{height:3px;background:var(--border-soft);border-radius:3px;overflow:hidden;margin-bottom:16px;transition:opacity .6s .5s}
  .db-prog i{display:block;height:100%;width:0;background:var(--gold);transition:width .4s}
  .db-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:14px}
  .db-kpis{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
  .db-card{background:var(--card-bg);border:1px solid var(--border-soft);border-radius:var(--radius);padding:18px;box-shadow:var(--shadow-card);min-width:0}
  .db-lbl{font-size:12.5px;color:var(--text-muted)}
  .db-val{font-size:clamp(18px,3cqw,26px);font-weight:700;margin:6px 0 2px;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
  .db-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;margin-top:16px}
  .db-stats>div{border:1px solid var(--border);border-radius:var(--radius-sm);padding:12px}
  .db-up{color:var(--green-text)} .db-down{color:var(--red)}
  #pageDash svg{display:block;width:100%;overflow:visible;touch-action:pan-y}
  .db-line{stroke-dasharray:1;stroke-dashoffset:1;animation:dbDraw 1.1s ease-out forwards}
  .db-col{transform-box:fill-box;transform-origin:bottom;animation:dbUp .7s cubic-bezier(.2,.8,.2,1) both}
  .db-col:hover,.db-col:focus{filter:brightness(1.15)}
  .db-row{display:grid;grid-template-columns:minmax(70px,auto) 1fr auto;gap:12px;align-items:center;padding:9px 0;font-size:13px;font-variant-numeric:tabular-nums}
  .db-row+.db-row{border-top:1px solid var(--border-soft)}
  .db-row i{display:block;height:8px;border-radius:5px;background:var(--gold-light);transform-origin:left;animation:dbSide .8s cubic-bezier(.2,.8,.2,1) both}
  .db-skel{height:110px;border-radius:10px;background:linear-gradient(90deg,var(--border-soft),var(--card-bg-2),var(--border-soft));background-size:200% 100%;animation:dbShim 1.2s linear infinite}
  .db-tip{position:fixed;z-index:10000;pointer-events:none;background:var(--text);color:var(--card-bg);border-radius:10px;padding:9px 12px;font-size:12.5px;line-height:1.7;white-space:pre;opacity:0;transition:opacity .15s}
  .db-tip.on{opacity:1}
  @keyframes dbDraw{to{stroke-dashoffset:0}} @keyframes dbUp{from{transform:scaleY(0)}} @keyframes dbSide{from{transform:scaleX(0)}} @keyframes dbShim{to{background-position:-200% 0}}
  @container (min-width:760px){ .db-grid{grid-template-columns:repeat(2,minmax(0,1fr))} .db-kpis,.db-wide{grid-column:1/-1} .db-kpis{grid-template-columns:repeat(4,minmax(0,1fr))} }
  @media (prefers-reduced-motion:reduce){ #pageDash *{animation:none!important;stroke-dashoffset:0!important;transition:none!important} }`;
  document.head.appendChild(css);

  const btn = document.createElement('button');
  btn.className = 'tab-btn'; btn.type = 'button'; btn.dataset.perm = 'losses'; btn.textContent = 'Dashboard';
  nav.prepend(btn);
  const page = document.createElement('div');
  page.id = 'pageDash'; page.style.display = 'none';
  const box = (id, title, wide) => `<section class="db-card${wide ? ' db-wide' : ''}"><h3 id="${id}T">${title}</h3><div id="${id}"></div></section>`;
  page.innerHTML = `<div class="db-head"><div><h2>Dashboard</h2><div class="db-lbl" id="dbState"></div></div><button type="button" class="db-btn">↻ Refresh</button></div>
    <div class="db-prog"><i></i></div>
    <div class="db-grid"><div class="db-kpis" id="dbKpi"></div>
      ${box('dbChart', 'လအလိုက် ကောက်ခံရငွေ', true)}
      ${box('dbDays', 'ပြီးခဲ့သောလ ကောက်ခံငွေ အများဆုံးနေ့များ')}
      ${box('dbDebt', 'အကြွေးကျန်ငွေ')}
      ${box('dbZero', 'Zero unit ဖြစ်သည့် ကြိမ်ရေ')}
      ${box('dbTier', 'ယူနစ်အလွှာအလိုက် မီတာ')}
    </div>`;
  main.appendChild(page);
  const tip = document.createElement('div'); tip.className = 'db-tip'; document.body.appendChild(tip);
  const $ = (id) => page.querySelector('#' + id);

  const num = (v) => { const s = String(v ?? '').replace(/,/g, ''); return s === '' || isNaN(Number(s)) ? null : Number(s); };
  const f = (v, d = 1) => v == null ? '—' : v.toLocaleString('en-US', { maximumFractionDigits: d });
  const note = (t) => `<div class="db-lbl">${esc(t)}</div>`;
  const bars = (items) => {
    const max = Math.max(...items.map((x) => x.v), 1);
    return items.length ? items.map((x, i) => `<div class="db-row" data-tip="${esc(x.tip)}"><span>${esc(x.label)}</span><span><i style="width:${x.v / max * 100}%;animation-delay:${i * 60}ms"></i></span><b>${esc(x.text)}</b></div>`).join('') : note('Data မရှိပါ');
  };
  const columns = (items, color) => {
    if (!items.length) return note('Data မရှိပါ');
    const max = Math.max(...items.map((x) => x.v), 1), w = 320 / items.length, step = Math.ceil(items.length / 6);
    return `<svg viewBox="0 0 320 160">${items.map((x, i) => {
      const h = Math.max(x.v / max * 130, 2);
      return `<rect class="db-col" tabindex="0" style="animation-delay:${i * 40}ms" data-tip="${esc(x.tip)}" x="${i * w + w * .18}" y="${135 - h}" width="${w * .64}" height="${h}" rx="3" fill="${color}"/>${i % step ? '' : `<text x="${i * w + w / 2}" y="152" text-anchor="middle" font-size="9" fill="var(--text-muted)">${esc(x.label)}</text>`}`;
    }).join('')}</svg>`;
  };

  function countUp(el, to, unit) {
    const t0 = performance.now();
    (function step(t) {
      const p = Math.max(0, Math.min(1, (t - t0) / 900));
      el.textContent = f(p < 1 ? Math.round(to * (1 - Math.pow(1 - p, 3))) : to) + unit;
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }

  function drawLosses(d) {
    const rows = d.rows.map((r) => {
      const bought = num(r.bought), sold = num(r.sold), paid = num(r.paid), coll = num(r.collected);
      const loss = num(r.losses) ?? (bought !== null && sold !== null ? bought - sold : null);
      return { month: String(r.month), bought, sold, paid, coll, pct: bought && loss !== null ? loss / bought * 100 : null };
    });
    const change = (a, b) => a === null || !b ? null : (a - b) / Math.abs(b) * 100;
    const arrow = (c) => c === null ? '—' : (c >= 0 ? '↑ ' : '↓ ') + Math.abs(c).toFixed(1) + '%';
    const cards = [['ကောက်ခံရငွေ', 'coll', ''], ['ဝယ်ယူနစ်', 'bought', ''], ['ရောင်းယူနစ်', 'sold', ''], ['Losses', 'pct', '%']].map(([label, k, unit]) => {
      const have = rows.filter((r) => r[k] !== null), last = have[have.length - 1], prev = have[have.length - 2];
      const c = last && prev ? change(last[k], prev[k]) : null;
      return { label, unit, v: last ? last[k] : null, month: last ? last.month : '', c, good: c !== null && (k === 'pct' ? c <= 0 : c >= 0) };
    });
    $('dbKpi').innerHTML = cards.map((c) => `<div class="db-card"><div class="db-lbl">${c.label}</div><div class="db-val">—</div><div class="db-lbl">${esc(c.month)} <span class="${c.good ? 'db-up' : 'db-down'}">${c.c === null ? '' : arrow(c.c)}</span></div></div>`).join('');
    $('dbKpi').querySelectorAll('.db-val').forEach((el, i) => { if (cards[i].v !== null) countUp(el, cards[i].v, cards[i].unit); });

    const m = rows.filter((r) => r.coll !== null).slice(-12);
    if (!m.length) { $('dbChart').innerHTML = note('Data မရှိပါ'); return; }
    const W = Math.max($('dbChart').clientWidth, 300), H = 230, L = 8, max = Math.max(...m.map((r) => r.coll), 1);
    const P = m.map((r, i) => [m.length > 1 ? L + i * (W - 2 * L) / (m.length - 1) : W / 2, H - 30 - r.coll / max * (H - 45)]);
    const pts = P.map((p) => p.join(',')).join(' '), step = Math.ceil(m.length / (W < 500 ? 4 : 12));
    const tips = m.map((r, i) => [r.month,
      'ကောက်ခံရငွေ  ' + f(r.coll),
      'ယခင်လထက်  ' + arrow(i ? change(r.coll, m[i - 1].coll) : null),
      'ယူနစ်တစ်ခုလျှင်  ' + f(r.sold ? r.coll / r.sold : null, 2),
      'ကောက်ခံငွေ ÷ ပေးချေငွေ  ' + (r.paid ? f(r.coll / r.paid * 100) + '%' : '—'),
      'Losses  ' + (r.pct === null ? '—' : f(r.pct) + '%')].join('\n'));
    $('dbChart').innerHTML = `<svg viewBox="0 0 ${W} ${H}">
      ${[0, .5, 1].map((g) => `<line x1="0" x2="${W}" y1="${H - 30 - g * (H - 45)}" y2="${H - 30 - g * (H - 45)}" stroke="var(--border-soft)"/>`).join('')}
      <polygon fill="var(--green-bg)" opacity=".7" points="${P[0][0]},${H - 30} ${pts} ${P[P.length - 1][0]},${H - 30}"/>
      <polyline class="db-line" pathLength="1" fill="none" stroke="var(--green-2)" stroke-width="2.5" points="${pts}"/>
      ${P.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="var(--card-bg)" stroke="var(--green-2)" stroke-width="2"/>
        <rect tabindex="0" data-tip="${esc(tips[i])}" x="${p[0] - (W / m.length) / 2}" y="0" width="${W / m.length}" height="${H - 30}" fill="transparent"/>
        ${i % step ? '' : `<text x="${p[0]}" y="${H - 8}" text-anchor="middle" font-size="11" fill="var(--text-muted)">${esc(r_(m[i].month))}</text>`}`).join('')}</svg>`;
  }
  const r_ = (s) => s.length > 8 ? s.slice(0, 8) : s;

  const dmy = (x) => x.getDate() + '/' + (x.getMonth() + 1) + '/' + x.getFullYear();
  async function lastMonthPaid() {
    const n = new Date(), y = n.getFullYear(), m = n.getMonth();
    const range = async (a, b) => {
      const d = await api('daily', { from: dmy(new Date(y, m - 1, a)), to: dmy(new Date(y, m - 1, b)) });
      if (d.error === 'too_many_rows' && a < b) {
        const mid = Math.floor((a + b) / 2), x = await range(a, mid), z = x.error ? x : await range(mid + 1, b);
        return z.error ? z : { rows: x.rows.concat(z.rows) };
      }
      return d;
    };
    return range(1, new Date(y, m, 0).getDate());
  }
  function drawDays(d) {
    const by = {};
    d.rows.forEach((r) => {
      const o = by[r.date] || (by[r.date] = { date: r.date, baht: 0, kyat: 0, n: 0 });
      o[String(r.code).indexOf('15') === 0 ? 'kyat' : 'baht'] += num(r.cost) || 0; o.n++;
    });
    $('dbDays').innerHTML = bars(Object.values(by).sort((a, b) => b.baht - a.baht).slice(0, 7).map((o) => ({
      label: o.date, v: o.baht, text: '฿' + f(o.baht, 0),
      tip: o.date + '\nပေးဆောင်မှု  ' + f(o.n) + '\nဘတ်  ' + f(o.baht) + (o.kyat ? '\nကျပ်  ' + f(o.kyat) : '')
    })));
  }
  function drawDebt(d) {
    const list = d.rows.map((r) => ({ label: r.label || r.seq, v: r.da - r.ca, n: r.dn - r.cn })).filter((r) => r.v > 0);
    $('dbDebtT').textContent = 'အကြွေးကျန်ငွေ စုစုပေါင်း ' + f(list.reduce((a, r) => a + r.v, 0), 0);
    $('dbDebt').innerHTML = columns(list.map((r) => ({ label: r.label, v: r.v, tip: r.label + '\nကျန်ငွေ  ' + f(r.v) + '\nကျန်ဦးရေ  ' + f(r.n) })), 'var(--orange-2)');
  }
  function drawZero(d) {
    $('dbZeroT').textContent = 'Zero unit ဖြစ်ဖူးသော မီတာ ' + f(d.total || 0) + ' လုံး';
    $('dbZero').innerHTML = columns(Object.keys(d.buckets || {}).map(Number).sort((a, b) => a - b).map((n) => ({ label: n + ' ကြိမ်', v: d.buckets[n], tip: n + ' ကြိမ်\n' + f(d.buckets[n]) + ' လုံး' })), 'var(--blue-2)') + zeroStats(d);
  }
  function zeroStats(d) {
    if (!d.total) return '';
    const avg = Object.keys(d.buckets).reduce((a, n) => a + n * d.buckets[n], 0) / d.total;
    return '<div class="db-stats">' + [
      ['Zero ဖြစ်ဖူးသော မီတာ စုစုပေါင်း', f(d.total), 'လုံး၊ အနည်းဆုံး ၁ ကြိမ်', 'var(--green-text)'],
      ['အများဆုံး ကြိမ်ရေ', d.maxN + ' ကြိမ်', f(d.buckets[d.maxN] || 0) + ' လုံး', 'var(--red)'],
      ['ပျမ်းမျှ ကြိမ်ရေ', avg.toFixed(2), 'မီတာတစ်လုံးလျှင်', 'var(--orange-2)']
    ].map(([l, v, sub, c]) => `<div><div class="db-lbl">${l}</div><div class="db-val" style="color:${c}">${v}</div><div class="db-lbl">${sub}</div></div>`).join('') + '</div>';
  }
  function drawTiers(d) {
    $('dbTierT').textContent = 'ယူနစ်အလွှာအလိုက် မီတာ ' + (d.month || '');
    $('dbTier').innerHTML = bars((d.tiers || []).filter((t) => t.n > 0).map((t) => ({ label: t.label, v: t.n, text: f(t.n), tip: t.label + ' ယူနစ်\n' + f(t.n) + ' လုံး\nစုစုပေါင်း ' + f(t.unit) + ' ယူနစ်' })));
  }

  const fail = (ids, msg) => ids.forEach((id) => { $(id).innerHTML = note(msg); });
  async function run(ids, perm, get, draw) {
    if (!hasPerm(perm)) return fail(ids, 'ကြည့်ခွင့် မရှိပါ');
    try {
      const d = await get();
      if (d.error) return fail(ids, errText(d.error));
      if (draw) draw(d);
      return d;
    } catch (e) { console.error(e); fail(ids, 'ချိတ်ဆက်၍ မရပါ'); }
  }

  let busy = false;
  async function load() {
    if (busy) return;
    busy = true;
    ['dbKpi', 'dbChart', 'dbDays', 'dbDebt', 'dbZero', 'dbTier'].forEach((id) => { $(id).innerHTML = '<div class="db-skel"></div>'; });
    $('dbKpi').innerHTML = '<div class="db-card"><div class="db-skel"></div></div>'.repeat(4);
    const jobs = [
      () => run(['dbKpi', 'dbChart'], 'losses', () => api('losses'), drawLosses),
      () => run(['dbDebt'], 'debtSummary', () => api('debtSummary'), drawDebt),
      () => run(['dbZero'], 'zero', () => api('zero'), drawZero).then((d) => d && d.total && hasPerm('zeroMembers') && api('zeroMembers', { n: d.maxN, mode: 'exact', offset: 0, q: '' })),
      () => run(['dbTier'], 'tiers', () => api('tiers', { month: '' }), drawTiers).then((d) => {
        const i = d && d.tiers ? d.tiers.findIndex((t) => t.n > 0) : -1;
        return i >= 0 && hasPerm('tierMembers') && api('tierMembers', { month: d.month, tier: i, offset: 0, q: '' });
      }),
      () => run(['dbDays'], 'daily', lastMonthPaid, drawDays),
      () => hasPerm('simData') && api('simData'),
      () => hasPerm('monthly') && api('monthly').then((d) => d.months && d.months.length && Promise.all([
        api('monthly', { month: d.months[d.months.length - 1] }), api('monthly', { month: '__all__' })]))
    ];
    const bar = page.querySelector('.db-prog'), total = jobs.length;
    let done = 0;
    bar.style.opacity = 1; bar.firstChild.style.width = '0';
    const worker = async () => {
      while (jobs.length) {
        try { await jobs.shift()(); } catch (e) { console.error(e); }
        done++; bar.firstChild.style.width = done / total * 100 + '%';
        $('dbState').textContent = 'Data ယူနေသည် ' + done + ' / ' + total;
      }
    };
    await Promise.all([worker(), worker(), worker()]);
    bar.style.opacity = 0;
    $('dbState').textContent = 'နောက်ဆုံးယူချိန် ' + new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    busy = false;
  }

  const open = () => {
    [...main.children].forEach((el) => { el.style.display = el === page ? '' : 'none'; });
    nav.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
  };
  btn.addEventListener('click', open);
  nav.addEventListener('click', (e) => {
    const b = e.target.closest('.tab-btn');
    if (b && b !== btn) { page.style.display = 'none'; btn.classList.remove('active'); tip.classList.remove('on'); }
  });
  page.querySelector('.db-btn').addEventListener('click', load);

  const show = (e) => {
    const t = e.target.closest('[data-tip]');
    if (!t) { tip.classList.remove('on'); return; }
    const r = t.getBoundingClientRect(), x = e.clientX || r.left + r.width / 2, y = e.clientY || r.top;
    tip.textContent = t.dataset.tip; tip.classList.add('on');
    tip.style.left = Math.max(8, Math.min(x + 14, innerWidth - tip.offsetWidth - 8)) + 'px';
    tip.style.top = Math.max(8, y - tip.offsetHeight - 12) + 'px';
  };
  ['pointermove', 'pointerdown', 'focusin'].forEach((ev) => page.addEventListener(ev, show));
  page.addEventListener('pointerleave', () => tip.classList.remove('on'));
  addEventListener('scroll', () => tip.classList.remove('on'), true);

  let started = false;
  const start = () => {
    if (started || !app.classList.contains('show') || !hasPerm('losses')) return;
    if (!document.getElementById('pwModal') || getComputedStyle(document.getElementById('pwModal')).display === 'none') { started = true; open(); load(); }
  };
  new MutationObserver(() => setTimeout(start)).observe(app, { attributes: true, attributeFilter: ['class'] });
  const modal = document.getElementById('pwModal');
  if (modal) new MutationObserver(() => setTimeout(start, 50)).observe(modal, { attributes: true });
})();

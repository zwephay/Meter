(function () {
  const nav = document.querySelector('nav.tabs'), main = document.querySelector('main');
  if (!nav || !main) return;

  const css = document.createElement('style');
  css.textContent = `
  @media (min-width:1000px){
    #app.show{display:grid;grid-template-columns:230px minmax(0,1fr);align-content:start}
    #app.show>*{grid-column:1/-1}
    #app.show>nav.tabs{grid-column:1;align-self:start;position:sticky;top:80px;flex-direction:column;flex-wrap:nowrap!important;margin:0;padding:16px 12px;max-height:calc(100vh - 80px);overflow:auto}
    #app.show>nav.tabs .tab-btn{flex:none;width:100%;text-align:left}
    #app.show>main{grid-column:2;width:100%;max-width:1100px;margin:0 auto}
  }
  #pageDash{container-type:inline-size}
  #pageDash .db-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:14px}
  #pageDash h2,#pageDash h3{margin:0;color:var(--text)} #pageDash h2{font-size:20px} #pageDash h3{font-size:14px;margin-bottom:12px}
  #pageDash .db-btn{border:1px solid var(--border);background:var(--card-bg);color:var(--text-muted);border-radius:9px;padding:8px 13px;font-family:inherit;cursor:pointer}
  #pageDash .db-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
  #pageDash .db-card{background:var(--card-bg);border:1px solid var(--border);border-radius:var(--radius);padding:16px;box-shadow:var(--shadow-card);min-width:0}
  #pageDash .db-wide{grid-column:1/-1}
  #pageDash .db-lbl{font-size:12.5px;color:var(--text-muted)}
  #pageDash .db-val{font-size:21px;font-weight:700;margin:6px 0 2px;color:var(--text);overflow-wrap:anywhere}
  #pageDash .db-up{color:var(--green-text)} #pageDash .db-down{color:var(--red)}
  #pageDash svg{display:block;width:100%;overflow:visible}
  #pageDash table{width:100%;border-collapse:collapse;font-size:12.5px}
  #pageDash td{padding:8px 4px;border-bottom:1px solid var(--border-soft);color:var(--text)}
  #pageDash td:last-child{text-align:right;white-space:nowrap}
  #pageDash .db-bar{height:8px;border-radius:5px;background:var(--gold-light)}
  @container (min-width:760px){
    #pageDash .db-grid{grid-template-columns:repeat(4,minmax(0,1fr))}
    #pageDash .db-half{grid-column:span 2} #pageDash .db-wide{grid-column:1/-1}
  }`;
  document.head.appendChild(css);

  const btn = document.createElement('button');
  btn.className = 'tab-btn'; btn.type = 'button'; btn.dataset.perm = 'losses'; btn.textContent = 'Dashboard';
  nav.prepend(btn);
  const page = document.createElement('div');
  page.id = 'pageDash'; page.style.display = 'none';
  page.innerHTML = `<div class="db-head"><h2>Dashboard</h2><button type="button" class="db-btn">↻ Refresh</button></div>
    <div class="db-grid">
      <div id="dbKpi" style="display:contents"></div>
      <div class="db-card db-half"><h3>လအလိုက် ကောက်ခံရငွေ</h3><div id="dbChart"></div></div>
      <div class="db-card db-half"><h3 id="dbTierT">ယူနစ်အလွှာအလိုက် မီတာ</h3><div id="dbTier"></div></div>
      <div class="db-card db-half"><h3>နောက်ဆုံး ၇ ရက်အတွင်း ငွေပေးဆောင်မှု</h3><div id="dbRecent"></div></div>
      <div class="db-card db-half"><h3>ကျန်ငွေ အများဆုံး အကြွေးစာရင်း</h3><div id="dbDebt"></div></div>
    </div>`;
  main.appendChild(page);
  const $ = (id) => page.querySelector('#' + id);

  const num = (v) => (v === '' || v === null || v === undefined || isNaN(Number(String(v).replace(/,/g, '')))) ? null : Number(String(v).replace(/,/g, ''));
  const f = (v) => v === null ? '—' : v.toLocaleString('en-US', { maximumFractionDigits: 1 });
  const note = (t) => `<div class="db-lbl">${esc(t)}</div>`;
  const table = (rows) => rows.length ? `<table>${rows.join('')}</table>` : note('Data မရှိပါ');
  const points = (a, w, h) => {
    const max = Math.max(...a, 1), min = Math.min(...a, 0);
    return a.map((v, i) => [a.length > 1 ? i * w / (a.length - 1) : w / 2, h - (v - min) / (max - min || 1) * h]);
  };
  const line = (p) => p.map((x) => x.join(',')).join(' ');

  async function section(id, action, params, draw) {
    $(id).innerHTML = note('ရှာဖွေနေသည်...');
    try {
      const d = await api(action, params);
      if (d.error) { $(id).innerHTML = note(errText(d.error)); return; }
      draw(d);
    } catch (e) { console.error(e); $(id).innerHTML = note('ချိတ်ဆက်၍ မရပါ'); }
  }

  function drawLosses(d) {
    const rows = d.rows.map((r) => {
      const bought = num(r.bought), sold = num(r.sold);
      let loss = num(r.losses);
      if (loss === null && bought !== null && sold !== null) loss = bought - sold;
      return { month: String(r.month), bought, sold, coll: num(r.collected), pct: bought && loss !== null ? loss / bought * 100 : null };
    });
    const card = (label, key, unit, lowerIsBetter) => {
      const have = rows.filter((r) => r[key] !== null), last = have[have.length - 1], prev = have[have.length - 2];
      let delta = '';
      if (last && prev && prev[key]) {
        const c = (last[key] - prev[key]) / Math.abs(prev[key]) * 100;
        delta = `<span class="${(c <= 0) === !!lowerIsBetter ? 'db-up' : 'db-down'}">${c >= 0 ? '↑' : '↓'} ${Math.abs(c).toFixed(1)}%</span>`;
      }
      const spark = have.length > 1 ? `<svg viewBox="0 0 100 28" height="28" preserveAspectRatio="none"><polyline fill="none" stroke="var(--gold)" stroke-width="1.5" vector-effect="non-scaling-stroke" points="${line(points(have.slice(-12).map((r) => r[key]), 100, 28))}"/></svg>` : '';
      return `<div class="db-card"><div class="db-lbl">${label}</div><div class="db-val">${last ? f(last[key]) + unit : '—'}</div><div class="db-lbl">${esc(last ? last.month : '')} ${delta}</div>${spark}</div>`;
    };
    $('dbKpi').innerHTML = card('ကောက်ခံရငွေ', 'coll', '') + card('ဝယ်ယူနစ်', 'bought', '') + card('ရောင်းယူနစ်', 'sold', '') + card('Losses', 'pct', '%', true);

    const m = rows.filter((r) => r.coll !== null).slice(-12);
    if (!m.length) { $('dbChart').innerHTML = note('Data မရှိပါ'); return; }
    const p = points(m.map((r) => r.coll), 300, 130), step = Math.ceil(m.length / 4);
    $('dbChart').innerHTML = `<svg viewBox="-16 -8 332 166">
      <polygon fill="var(--green-bg)" points="${p[0][0]},130 ${line(p)} ${p[p.length - 1][0]},130"/>
      <polyline fill="none" stroke="var(--green-2)" stroke-width="2" points="${line(p)}"/>
      ${p.map((x, i) => `<circle cx="${x[0]}" cy="${x[1]}" r="3.5" fill="var(--green-2)"><title>${esc(m[i].month)}: ${f(m[i].coll)}</title></circle>`).join('')}
      ${m.map((r, i) => i % step ? '' : `<text x="${p[i][0]}" y="150" text-anchor="middle" font-size="10" fill="var(--text-muted)">${esc(r.month)}</text>`).join('')}
    </svg>`;
  }

  function drawTiers(d) {
    $('dbTierT').textContent = 'ယူနစ်အလွှာအလိုက် မီတာ ' + (d.month || '');
    const t = (d.tiers || []).filter((x) => x.n > 0), max = Math.max(...t.map((x) => x.n), 1);
    $('dbTier').innerHTML = table(t.map((x) => `<tr><td>${esc(x.label)}</td><td style="width:45%"><div class="db-bar" style="width:${x.n / max * 100}%"></div></td><td>${f(x.n)} လုံး</td></tr>`));
  }

  function drawRecent(d) {
    $('dbRecent').innerHTML = table(d.rows.slice(-6).reverse().map((r) => {
      const cost = num(r.cost), kyat = String(r.code).indexOf('15') === 0;
      return `<tr><td>${esc(r.code)}</td><td>${esc(r.name)}<div class="db-lbl">${esc(r.date)}</div></td><td>${cost === null ? '—' : kyat ? f(cost) + ' ကျပ်' : '฿' + f(cost)}</td></tr>`;
    }));
  }

  function drawDebt(d) {
    const top = d.rows.map((r) => ({ label: r.label || r.seq, left: r.da - r.ca, n: r.dn - r.cn }))
      .filter((r) => r.left > 0).sort((a, b) => b.left - a.left).slice(0, 6);
    $('dbDebt').innerHTML = table(top.map((r) => `<tr><td>${esc(r.label)}</td><td>${f(r.n)} ဦး</td><td>${f(r.left)}</td></tr>`));
  }

  let loaded = false;
  function load() {
    loaded = true;
    const now = new Date(), dmy = (x) => x.getDate() + '/' + (x.getMonth() + 1) + '/' + x.getFullYear();
    section('dbKpi', 'losses', {}, drawLosses).then(() => {
      if (!$('dbChart').querySelector('svg')) $('dbChart').innerHTML = note('Data မရှိပါ');
    });
    section('dbTier', 'tiers', { month: '' }, drawTiers);
    section('dbRecent', 'daily', { from: dmy(new Date(now - 6 * 86400000)), to: dmy(now) }, drawRecent);
    section('dbDebt', 'debtSummary', {}, drawDebt);
  }

  btn.addEventListener('click', () => {
    [...main.children].forEach((el) => { el.style.display = el === page ? '' : 'none'; });
    nav.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
    if (!loaded) load();
  });
  nav.addEventListener('click', (e) => {
    const b = e.target.closest('.tab-btn');
    if (b && b !== btn) { page.style.display = 'none'; btn.classList.remove('active'); }
  });
  page.querySelector('.db-btn').addEventListener('click', load);
})();

(function () {
  const nav = document.querySelector('nav.tabs'), main = document.querySelector('main');
  if (!nav || !main) return;
  const css = document.createElement('style');
  css.textContent = `
  #pageDaily .dy-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:14px}
  #pageDaily select,#pageDaily input,#pageDaily .dy-b{font:inherit;border:1.5px solid var(--border);border-radius:10px;background:var(--card-bg);color:var(--text);padding:9px 12px}
  #pageDaily .dy-b{cursor:pointer;font-weight:600;font-size:13px}
  #pageDaily [hidden]{display:none}
  #pageDaily .dy-months{display:flex;flex-wrap:wrap;gap:8px;max-height:104px;overflow:auto;width:100%}
  #pageDaily .dy-b.on{background:var(--gold);border-color:var(--gold);color:#fff}
  #pageDaily .dy-b:hover{border-color:var(--gold);color:var(--gold)}
  #pageDaily .panel{margin-bottom:18px;transform:none}
  #pageDaily .dy-pick{cursor:pointer}
  #pageDaily .dy-pick.sel td{background:var(--green-bg)}
  #pageDaily td.t{text-align:left;font-family:'Noto Sans Myanmar',sans-serif}
  #pageDaily tfoot td{font-weight:700;background:var(--orange-bg)}`;
  document.head.appendChild(css);

  const btn = document.createElement('button');
  btn.className = 'tab-btn'; btn.type = 'button'; btn.id = 'tabDaily'; btn.dataset.perm = 'daily';
  btn.textContent = 'နေ့အလိုက် ကောက်ခံရရှိမှု';
  nav.style.flexWrap = 'wrap';
  nav.appendChild(btn);

  const now = new Date();
  let months = [new Date(now.getFullYear(), now.getMonth(), 1)];
  const page = document.createElement('div');
  page.id = 'pageDaily'; page.style.display = 'none';
  page.innerHTML = `
    <div class="dy-bar">
      <div class="dy-months" id="dyMonths"></div>
      <button type="button" class="dy-b" id="dyRefresh">↻ Refresh</button>
      <button type="button" class="dy-b" id="dyFind">🔎 ရှာရန်</button>
    </div>
    <div class="panel orange"><div class="panel-head">တစ်ရက်ချင်း အနှစ်ချုပ်</div>
      <div class="multi-scroll"><table class="mt" id="dyDays"></table></div></div>
    <div class="panel blue" id="dySearch" hidden><div class="panel-head">ရှာရန်</div><div class="panel-body">
      <div class="dy-bar">တစ်ရက် <input type="date" id="dyOne"><button type="button" class="dy-b" id="dyGoOne">ရှာမည်</button></div>
      <div class="dy-bar">ရက်ကြား <input type="date" id="dyFrom"> မှ <input type="date" id="dyTo"> အထိ <button type="button" class="dy-b" id="dyGoRange">ရှာမည်</button></div>
    </div></div>
    <div class="panel green" id="dyResult" hidden><div class="panel-head" id="dyHead">ကောက်ခံရရှိသည့် မီတာများ</div>
      <div class="panel-body"><div class="dy-bar"><span id="dyInfo">ရက်တစ်ရက်ကို နှိပ်ပါ</span><button type="button" class="dy-b" id="dyDown" hidden>Download လုပ်ရန်</button></div></div>
      <div class="multi-scroll"><table class="mt" id="dyRows"></table></div></div>`;
  main.appendChild(page);
  const $ = (id) => page.querySelector('#' + id);

  const dmy = (d) => `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
  const fromIso = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const stamp = (s) => { const [d, m, y] = s.split('/').map(Number); return new Date(y, m - 1, d).getTime(); };
  const num = (v) => Number(String(v ?? '').replace(/,/g, '')) || 0;
  const f = (v) => v.toLocaleString('en-US', { maximumFractionDigits: 2 });
  const isKyat = (code) => String(code).indexOf('15') === 0;
  const sum = (rows) => rows.reduce((t, r) => {
    t.codes.add(r.code); t.unit += num(r.unit); t[isKyat(r.code) ? 'kyat' : 'baht'] += num(r.cost); return t;
  }, { codes: new Set(), unit: 0, baht: 0, kyat: 0 });

  async function fetchRange(a, b) {
    const d = await api('daily', { from: dmy(a), to: dmy(b) });
    const days = Math.round((b - a) / 86400000);
    if (d.error !== 'too_many_rows' || days < 1) return d;
    const mid = new Date(a.getFullYear(), a.getMonth(), a.getDate() + Math.floor(days / 2));
    const x = await fetchRange(a, mid);
    if (x.error) return x;
    const y = await fetchRange(new Date(mid.getFullYear(), mid.getMonth(), mid.getDate() + 1), b);
    return y.error ? y : { rows: x.rows.concat(y.rows) };
  }
  async function getRows(a, b) {
    const d = await fetchRange(a, b);
    if (d.error) throw new Error(errText(d.error));
    return d.rows.filter((r) => { const t = stamp(r.date); return t >= a.getTime() && t <= b.getTime(); });
  }

  let shown = [], label = '', monthReq = 0, detailReq = 0, picked = 0;

  async function summary(first, last) {
    if (hasPerm('dailySummary')) {
      const d = await api('dailySummary', { from: dmy(first), to: dmy(last) });
      if (d.error) throw new Error(errText(d.error));
      if (d.months && d.months.length !== months.length) {
        months = d.months.map((m) => { const [mm, y] = m.split('/').map(Number); return new Date(y, mm - 1, 1); });
        drawMonths();
      }
      return d.days;
    }
    const by = {};
    (await getRows(first, last)).forEach((r) => (by[r.date] = by[r.date] || []).push(r));
    return Object.keys(by).map((date) => { const s = sum(by[date]); return { date, n: s.codes.size, unit: s.unit, baht: s.baht, kyat: s.kyat }; });
  }
  const lastOf = (d) => new Date(d.getFullYear(), d.getMonth() + 1, 0);

  async function loadMonth() {
    const my = ++monthReq, first = months[picked], last = lastOf(first);
    $('dyDays').innerHTML = '<tbody><tr><td>ရှာဖွေနေသည်...</td></tr></tbody>';
    try {
      const days = await summary(first, last);
      if (my !== monthReq) return;
      const by = {}, t = { n: 0, unit: 0, baht: 0, kyat: 0 };
      days.forEach((x) => { by[x.date] = x; Object.keys(t).forEach((k) => { t[k] += x[k] || 0; }); });
      const cells = (x) => ['n', 'unit', 'baht', 'kyat'].map((k) => `<td>${f(x[k] || 0)}</td>`).join('');
      const body = Array.from({ length: last.getDate() }, (_, i) => {
        const day = new Date(first.getFullYear(), first.getMonth(), i + 1);
        return `<tr class="dy-pick" tabindex="0" data-t="${day.getTime()}"><td class="label-cell">${dmy(day)}</td>${cells(by[dmy(day)] || {})}</tr>`;
      }).join('');
      $('dyDays').innerHTML = `<thead><tr><th>ရက်စွဲ</th><th>အလုံးရေ</th><th>ယူနစ်</th><th>ငွေ (ဘတ်)</th><th>ငွေ (ကျပ်)</th></tr></thead><tbody>${body}</tbody><tfoot><tr><td class="label-cell">စုစုပေါင်း</td>${cells(t)}</tr></tfoot>`;
    } catch (e) {
      if (my === monthReq) $('dyDays').innerHTML = `<tbody><tr><td>${esc(e.message)}</td></tr></tbody>`;
    }
  }

  async function showDetail(a, b) {
    const my = ++detailReq;
    if (a > b) [a, b] = [b, a];
    label = a.getTime() === b.getTime() ? dmy(a) : dmy(a) + ' မှ ' + dmy(b);
    $('dyResult').hidden = false;
    $('dyHead').textContent = label;
    $('dyInfo').textContent = 'ရှာဖွေနေသည်...';
    $('dyRows').innerHTML = ''; $('dyDown').hidden = true;
    try {
      const rows = await getRows(a, b);
      if (my !== detailReq) return;
      shown = rows;
      const t = sum(rows);
      $('dyInfo').textContent = rows.length ? `မီတာ ${f(t.codes.size)} လုံး၊ ယူနစ် ${f(t.unit)}၊ ဘတ် ${f(t.baht)}၊ ကျပ် ${f(t.kyat)}` : 'ကောက်ခံရရှိမှု မရှိပါ';
      if (!rows.length) return;
      $('dyDown').hidden = false;
      $('dyRows').innerHTML = `<thead><tr><th>Code</th><th>ရက်စွဲ</th><th>အမည်</th><th>လိပ်စာ</th><th>လိုင်း</th><th>လ</th><th>ယူနစ်</th><th>ငွေ</th></tr></thead><tbody>${rows.map((r) =>
        `<tr><td class="label-cell">${esc(r.code)}</td><td>${esc(r.date)}</td><td class="t">${esc(r.name)}</td><td class="t">${esc(r.addr)}</td><td>${esc(r.line)}</td><td>${esc(r.month)}</td><td>${f(num(r.unit))}</td><td>${isKyat(r.code) ? f(num(r.cost)) + ' ကျပ်' : '฿' + f(num(r.cost))}</td></tr>`).join('')}</tbody>`;
    } catch (e) { if (my === detailReq) $('dyInfo').textContent = e.message; }
  }

  function download() {
    const cell = (v) => {
      let t = String(v ?? '');
      if (/^[=+\-@\t\r]/.test(t)) t = "'" + t;
      return '"' + t.replace(/"/g, '""') + '"';
    };
    const lines = [['Code', 'ရက်စွဲ', 'အမည်', 'လိပ်စာ', 'လိုင်း', 'လ', 'ယူနစ်', 'ငွေ', 'ငွေကြေး']]
      .concat(shown.map((r) => [r.code, r.date, r.name, r.addr, r.line, r.month, num(r.unit), num(r.cost), isKyat(r.code) ? 'ကျပ်' : 'ဘတ်']))
      .map((l) => l.map(cell).join(','));
    const url = URL.createObjectURL(new Blob(['\ufeff' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url; a.download = 'collection-' + label.replace(/\//g, '-').replace(' မှ ', '-to-') + '.csv';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const pick = (e) => {
    const tr = e.target.closest('.dy-pick');
    if (!tr) return;
    page.querySelectorAll('.dy-pick').forEach((x) => x.classList.toggle('sel', x === tr));
    const d = new Date(Number(tr.dataset.t));
    showDetail(d, d);
    $('dyResult').scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  $('dyDays').addEventListener('click', pick);
  $('dyDays').addEventListener('keydown', (e) => { if (e.key === 'Enter') pick(e); });
  function drawMonths() {
    $('dyMonths').innerHTML = months.map((m, i) => `<button type="button" class="dy-b dy-m${i === picked ? ' on' : ''}" data-i="${i}">${m.getMonth() + 1}/${m.getFullYear()}</button>`).join('');
  }
  $('dyMonths').addEventListener('click', (e) => {
    const b = e.target.closest('.dy-m');
    if (!b) return;
    picked = Number(b.dataset.i);
    drawMonths();
    $('dyResult').hidden = true;
    loadMonth();
  });
  drawMonths();
  $('dyFind').addEventListener('click', () => { $('dySearch').hidden = !$('dySearch').hidden; });
  const app = document.getElementById('app');
  let warmed = false;
  new MutationObserver(() => setTimeout(async () => {
    if (warmed || !app.classList.contains('show') || !hasPerm('dailySummary')) return;
    warmed = true;
    for (let i = 0; i < Math.min(months.length, 12); i++) { try { await summary(months[i], lastOf(months[i])); } catch (e) { warmed = false; break; } }
  })).observe(app, { attributes: true, attributeFilter: ['class'] });
  $('dyRefresh').addEventListener('click', loadMonth);
  $('dyGoOne').addEventListener('click', () => { const v = $('dyOne').value; if (v) showDetail(fromIso(v), fromIso(v)); });
  $('dyGoRange').addEventListener('click', () => { const a = $('dyFrom').value, b = $('dyTo').value; if (a && b) showDetail(fromIso(a), fromIso(b)); });
  $('dyDown').addEventListener('click', download);

  let opened = false;
  btn.addEventListener('click', () => {
    [...main.children].forEach((el) => { el.style.display = el === page ? '' : 'none'; });
    nav.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
    if (!opened) { opened = true; loadMonth(); }
  });
  nav.addEventListener('click', (e) => {
    const b = e.target.closest('.tab-btn');
    if (b && b !== btn) { page.style.display = 'none'; btn.classList.remove('active'); }
  });
})();

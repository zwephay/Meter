(function () {
  const nav = document.querySelector('nav.tabs'), main = document.querySelector('main');
  if (!nav || !main) return;
  const css = document.createElement('style');
  css.textContent = `
  #pageTrans .tf-bar{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px}
  #pageTrans .tf-b{font:inherit;font-size:13px;border:1.5px solid var(--border);border-radius:10px;background:var(--card-bg);color:var(--text);padding:8px 13px}
  #pageTrans .tf-b{font-weight:600;cursor:pointer} #pageTrans .tf-b.on{background:var(--gold);border-color:var(--gold);color:#fff}
  #pageTrans .tf-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin-bottom:14px}
  #pageTrans .tf-card{background:var(--card-bg);border:1px solid var(--border);border-radius:var(--radius);padding:14px;box-shadow:var(--shadow-card);margin-bottom:14px;min-width:0}
  #pageTrans .tf-kpis .tf-card{margin:0} #pageTrans .tf-card small{color:var(--text-muted);font-size:12.5px} #pageTrans .tf-card b.big{display:block;font-size:20px;margin-top:4px}
  #pageTrans h3{margin:0 0 10px;font-size:14px}
  #pageTrans .tf-row{display:grid;grid-template-columns:minmax(110px,230px) 1fr 90px;gap:10px;align-items:center;font-size:12px;padding:3px 0}
  #pageTrans .tf-row span:first-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  #pageTrans .tf-row i{display:block;height:11px;border-radius:5px;background:var(--green-2)} #pageTrans .tf-row b{text-align:right}
  #pageTrans .tf-row[data-code]{cursor:pointer;border-radius:8px;padding:5px 6px} #pageTrans .tf-row[data-code]:hover,#pageTrans .tf-row.on{background:rgba(169,120,31,.14)}
  #pageTrans .tf-h{display:grid;grid-template-columns:80px 1fr 90px 1fr 110px;gap:8px;align-items:center;font-size:12px;padding:3px 0}
  #pageTrans .tf-h i{display:block;height:10px;border-radius:5px;background:var(--blue-2)} #pageTrans .tf-h i.c{background:var(--gold)} #pageTrans .tf-h b{text-align:right}
  @media (max-width:600px){#pageTrans .tf-h{grid-template-columns:62px 1fr 70px 1fr 80px;gap:5px;font-size:11px}}`;
  document.head.appendChild(css);

  const btn = document.createElement('button');
  btn.className = 'tab-btn'; btn.type = 'button'; btn.id = 'tabTrans'; btn.dataset.perm = 'counter';
  btn.textContent = 'Transformer များစာရင်း';
  nav.appendChild(btn);
  const page = document.createElement('div');
  page.id = 'pageTrans'; page.style.display = 'none';
  page.innerHTML = `<div class="tf-bar">
      <button type="button" class="tf-b on" data-by="unit">ယူနစ် အများဆုံး ၁၅</button>
      <button type="button" class="tf-b" data-by="mult">မြှောက်ကိန်း အများဆုံး ၁၅</button>
      <button type="button" class="tf-b" data-fresh>↻ Refresh</button>
    </div><div class="tf-bar tf-months"></div><div class="tf-body"></div>`;
  main.appendChild(page);
  const body = page.querySelector('.tf-body'), monthBar = page.querySelector('.tf-months');
  const f = (v) => v == null ? '—' : Number(v).toLocaleString('en-US', { maximumFractionDigits: 2 });
  const note = (t) => `<div class="state-box">${esc(t)}</div>`;
  const isKyat = (r) => r.code.indexOf('15') === 0;
  const money = (r) => r.cost == null ? '—' : isKyat(r) ? f(r.cost) + ' ကျပ်' : '฿' + f(r.cost);
  let data = null, by = 'unit', month = '', seen = {}, loadNo = 0;

  function top() {
    const list = data.rows.filter((r) => r[by] != null).sort((a, b) => b[by] - a[by]).slice(0, 15);
    const max = Math.max(...list.map((r) => r[by]), 1);
    return `<div class="tf-card"><h3>${by === 'unit' ? 'ယူနစ်' : 'မြှောက်ကိန်း'} အများဆုံး ၁၅ လုံး (${esc(data.month)})</h3>${list.map((r, i) =>
      `<div class="tf-row" data-code="${esc(r.code)}" title="နှိပ်၍ history ကြည့်ရန်"><span>${i + 1}. ${esc(r.code)} ${esc(r.name)}</span><span><i style="width:${r[by] / max * 100}%"></i></span><b>${f(r[by])}</b></div>`).join('') || 'Data မရှိပါ'}</div>`;
  }
  const table = (title, heads, rows) => `<div class="panel green"><div class="panel-head">${title} — ${f(rows.length)} လုံး</div><div class="multi-scroll"><table class="mt"><thead><tr>${heads.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map((c) =>
    `<tr>${c.map((v) => `<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`;

  function lists() {
    const rows = data.rows;
    body.querySelector('.tf-lists').innerHTML =
      table('Transformer စာရင်း', ['Code', 'အမည်', 'လိပ်စာ', 'လိုင်း', 'မြှောက်ကိန်း', 'ယူနစ်', 'ငွေ'],
        rows.map((r) => [r.code, r.name, r.addr, r.line, f(r.mult), f(r.unit), money(r)]))
      + (data.month === data.latest ? table('ဒီလ မီတာဘေစာရင်း', ['Code', 'အမည်'].concat(data.currentHeader),
        rows.filter((r) => r.current).map((r) => [r.code, r.name].concat(r.current))) : '');
  }
  function drawMonths() {
    monthBar.innerHTML = (data.months || []).map((m) => `<button type="button" class="tf-b${m === data.month ? ' on' : ''}" data-month="${esc(m)}">${m === data.latest ? 'ယခုလ (' + esc(m) + ')' : esc(m)}</button>`).join('');
  }
  function draw() {
    drawMonths();
    const sum = (fn) => data.rows.reduce((a, r) => a + (fn(r) || 0), 0);
    const cards = [['Transformer အရေအတွက်', f(data.rows.length)], ['ယူနစ် စုစုပေါင်း (' + esc(data.month) + ')', f(sum((r) => r.unit))],
      ['ငွေ (ဘတ်)', '฿' + f(sum((r) => isKyat(r) ? 0 : r.cost))], ['ငွေ (ကျပ်)', f(sum((r) => isKyat(r) ? r.cost : 0))]];
    body.innerHTML = `<div class="tf-kpis">${cards.map(([l, v]) => `<div class="tf-card"><small>${l}</small><b class="big">${v}</b></div>`).join('')}</div>${top()}<div class="tf-hist"></div><div class="tf-lists"></div>`;
    lists();
  }
  let req = 0;
  async function history(code) {
    const my = ++req, box = body.querySelector('.tf-hist');
    box.innerHTML = note('ရှာဖွေနေသည်...');
    box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    try {
      const d = await api('lookup', { code });
      if (my !== req) return;
      if (d.error) { box.innerHTML = note(errText(d.error)); return; }
      const map = (s) => {
        const o = {};
        if (s) s.header.forEach((h, i) => { if (i && s.row[i] !== '' && s.row[i] != null) o[h] = Number(String(s.row[i]).replace(/,/g, '')); });
        return o;
      };
      const unit = map(d.unit), cost = map(d.cost);
      const months = (d.unit ? d.unit.header : d.cost ? d.cost.header : []).slice(1).filter((m) => m in unit || m in cost);
      const mu = Math.max(...Object.values(unit).filter(isFinite), 1), mc = Math.max(...Object.values(cost).filter(isFinite), 1);
      const bar = (v, max, cls) => `<span><i class="${cls}" style="width:${v > 0 ? v / max * 100 : 0}%"></i></span>`;
      const show = (v) => isFinite(v) ? f(v) : '—';
      const info = data.rows.find((r) => r.code === code);
      const kyat = code.indexOf('15') === 0;
      box.innerHTML = `<div class="tf-card"><h3>${esc(code)} ${esc(info ? info.name : '')} — ယူနစ်နှင့် ငွေ history</h3>
        <div class="tf-h"><small>လ</small><small>ယူနစ်</small><small></small><small>ငွေ (${kyat ? 'ကျပ်' : 'ဘတ်'})</small><small></small></div>${months.slice().reverse().map((m) =>
        `<div class="tf-h"><span>${esc(m)}</span>${bar(unit[m], mu, '')}<b>${show(unit[m])}</b>${bar(cost[m], mc, 'c')}<b>${show(cost[m])}</b></div>`).join('') || 'Data မရှိပါ'}</div>`;
    } catch (e) { if (my === req) box.innerHTML = note('ချိတ်ဆက်၍ မရပါ'); }
  }

  // called by the dashboard in the background, so the tab opens with data already here
  window.transPrefetch = async () => {
    if (seen['']) return;
    const d = await api('transformers', { month: '' });
    if (!d.error) seen[''] = seen[d.month] = d;
  };

  async function load(fresh) {
    const no = ++loadNo;
    req++;                       // drop any history still loading
    if (fresh) seen = {};
    if (seen[month]) { data = seen[month]; draw(); return; }
    body.innerHTML = note('ရှာဖွေနေသည်...');
    try {
      const d = await api('transformers', fresh ? { month, fresh: '1' } : { month });
      if (no !== loadNo) return;
      if (d.error) { body.innerHTML = note(errText(d.error)); return; }
      seen[month] = data = d; draw();
    } catch (e) { if (no === loadNo) body.innerHTML = note('ချိတ်ဆက်၍ မရပါ'); }
  }

  page.addEventListener('click', (e) => {
    if (e.target.closest('[data-fresh]')) { load(true); return; }
    const mb = e.target.closest('[data-month]');
    if (mb) {
      month = mb.dataset.month;
      monthBar.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === mb));
      load(false);
      return;
    }
    const row = e.target.closest('[data-code]');
    if (row) {
      page.querySelectorAll('[data-code]').forEach((x) => x.classList.toggle('on', x === row));
      history(row.dataset.code);
      return;
    }
    const b = e.target.closest('[data-by]');
    if (!b) return;
    by = b.dataset.by;
    page.querySelectorAll('[data-by]').forEach((x) => x.classList.toggle('on', x === b));
    if (data) draw();
  });
  btn.addEventListener('click', () => {
    [...main.children].forEach((el) => { el.style.display = el === page ? '' : 'none'; });
    nav.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
    load(false);
  });
  nav.addEventListener('click', (e) => {
    const b = e.target.closest('.tab-btn');
    if (b && b !== btn) { page.style.display = 'none'; btn.classList.remove('active'); }
  });
})();

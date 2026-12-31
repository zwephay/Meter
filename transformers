(function () {
  const nav = document.querySelector('nav.tabs'), main = document.querySelector('main');
  if (!nav || !main) return;
  const css = document.createElement('style');
  css.textContent = `
  #pageTrans .tf-bar{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px}
  #pageTrans .tf-b,#pageTrans input{font:inherit;font-size:13px;border:1.5px solid var(--border);border-radius:10px;background:var(--card-bg);color:var(--text);padding:8px 13px}
  #pageTrans .tf-b{font-weight:600;cursor:pointer} #pageTrans .tf-b.on{background:var(--gold);border-color:var(--gold);color:#fff}
  #pageTrans .tf-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin-bottom:14px}
  #pageTrans .tf-card{background:var(--card-bg);border:1px solid var(--border);border-radius:var(--radius);padding:14px;box-shadow:var(--shadow-card);margin-bottom:14px;min-width:0}
  #pageTrans .tf-kpis .tf-card{margin:0} #pageTrans .tf-card small{color:var(--text-muted);font-size:12.5px} #pageTrans .tf-card b.big{display:block;font-size:20px;margin-top:4px}
  #pageTrans h3{margin:0 0 10px;font-size:14px}
  #pageTrans .tf-row{display:grid;grid-template-columns:minmax(110px,230px) 1fr 90px;gap:10px;align-items:center;font-size:12px;padding:3px 0}
  #pageTrans .tf-row span:first-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  #pageTrans .tf-row i{display:block;height:11px;border-radius:5px;background:var(--green-2)} #pageTrans .tf-row b{text-align:right}`;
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
      <input type="search" placeholder="Code / အမည် / လိုင်း ရှာရန်">
      <button type="button" class="tf-b" data-fresh>↻ Refresh</button>
    </div><div class="tf-body"></div>`;
  main.appendChild(page);
  const body = page.querySelector('.tf-body'), search = page.querySelector('input');
  const f = (v) => v == null ? '—' : Number(v).toLocaleString('en-US', { maximumFractionDigits: 2 });
  const note = (t) => `<div class="state-box">${esc(t)}</div>`;
  const isKyat = (r) => r.code.indexOf('15') === 0;
  const money = (r) => r.cost == null ? '—' : isKyat(r) ? f(r.cost) + ' ကျပ်' : '฿' + f(r.cost);
  let data = null, by = 'unit';

  function top() {
    const list = data.rows.filter((r) => r[by] != null).sort((a, b) => b[by] - a[by]).slice(0, 15);
    const max = Math.max(...list.map((r) => r[by]), 1);
    return `<div class="tf-card"><h3>${by === 'unit' ? 'ယူနစ်' : 'မြှောက်ကိန်း'} အများဆုံး ၁၅ လုံး (${esc(data.month)})</h3>${list.map((r, i) =>
      `<div class="tf-row"><span>${i + 1}. ${esc(r.code)} ${esc(r.name)}</span><span><i style="width:${r[by] / max * 100}%"></i></span><b>${f(r[by])}</b></div>`).join('') || 'Data မရှိပါ'}</div>`;
  }
  const table = (title, heads, rows) => `<div class="panel green"><div class="panel-head">${title} — ${f(rows.length)} လုံး</div><div class="multi-scroll"><table class="mt"><thead><tr>${heads.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map((c) =>
    `<tr>${c.map((v) => `<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`;

  function lists() {
    const q = search.value.trim().toLowerCase();
    const rows = data.rows.filter((r) => !q || (r.code + ' ' + r.name + ' ' + r.line).toLowerCase().includes(q));
    body.querySelector('.tf-lists').innerHTML =
      table('Transformer စာရင်း', ['Code', 'အမည်', 'လိပ်စာ', 'လိုင်း', 'မြှောက်ကိန်း', 'ယူနစ်', 'ငွေ'],
        rows.map((r) => [r.code, r.name, r.addr, r.line, f(r.mult), f(r.unit), money(r)]))
      + table('ဒီလ မီတာဘေစာရင်း', ['Code', 'အမည်'].concat(data.currentHeader),
        rows.filter((r) => r.current).map((r) => [r.code, r.name].concat(r.current)));
  }
  function draw() {
    const sum = (fn) => data.rows.reduce((a, r) => a + (fn(r) || 0), 0);
    const cards = [['Transformer အရေအတွက်', f(data.rows.length)], ['ယူနစ် စုစုပေါင်း (' + esc(data.month) + ')', f(sum((r) => r.unit))],
      ['ငွေ (ဘတ်)', '฿' + f(sum((r) => isKyat(r) ? 0 : r.cost))], ['ငွေ (ကျပ်)', f(sum((r) => isKyat(r) ? r.cost : 0))]];
    body.innerHTML = `<div class="tf-kpis">${cards.map(([l, v]) => `<div class="tf-card"><small>${l}</small><b class="big">${v}</b></div>`).join('')}</div>${top()}<div class="tf-lists"></div>`;
    lists();
  }
  async function load(fresh) {
    if (data && !fresh) return;
    body.innerHTML = note('ရှာဖွေနေသည်...');
    try {
      const d = await api('transformers', fresh ? { fresh: '1' } : {});
      if (d.error) { body.innerHTML = note(errText(d.error)); return; }
      data = d; draw();
    } catch (e) { body.innerHTML = note('ချိတ်ဆက်၍ မရပါ'); }
  }

  page.addEventListener('click', (e) => {
    if (e.target.closest('[data-fresh]')) { load(true); return; }
    const b = e.target.closest('[data-by]');
    if (!b) return;
    by = b.dataset.by;
    page.querySelectorAll('[data-by]').forEach((x) => x.classList.toggle('on', x === b));
    if (data) draw();
  });
  search.addEventListener('input', () => { if (data) lists(); });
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

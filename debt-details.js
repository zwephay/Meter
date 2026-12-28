(function () {
  const host = document.getElementById('pageDebt'), tab = document.getElementById('tabDebt');
  if (!host || !tab) return;
  const css = document.createElement('style');
  css.textContent = `
  #debtDetail{margin-top:22px} #debtDetail .panel{margin-bottom:16px;transform:none}
  #debtDetail .dd-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin:12px 0}
  #debtDetail .dd-kpis div{background:var(--card-bg);border:1px solid var(--border);border-radius:var(--radius-sm);padding:12px;font-size:12.5px;color:var(--text-muted)}
  #debtDetail .dd-kpis b{display:block;font-size:20px;color:var(--text);margin-top:4px}
  #debtDetail .dd-code{cursor:pointer;text-decoration:underline}`;
  document.head.appendChild(css);
  const box = document.createElement('div');
  box.id = 'debtDetail';
  box.innerHTML = `<h3>အကြွေး Detail</h3>
    <div class="search-row"><input id="ddInput" class="mono" inputmode="numeric" maxlength="8" placeholder="Code ဖြင့် ရှာရန်"><button type="button" id="ddGo">ရှာမည်</button></div>
    <div id="ddOne"></div><div id="ddSum"></div>`;
  host.appendChild(box);
  const $ = (id) => box.querySelector('#' + id);
  const f = (v) => Number(v || 0).toLocaleString('en-US', { maximumFractionDigits: 2 });
  const money = (v, code) => String(code).indexOf('15') === 0 ? f(v) + ' ကျပ်' : '฿' + f(v);
  const note = (t) => `<div class="state-box">${esc(t)}</div>`;
  const panel = (title, color, heads, rows) => `<div class="panel ${color}"><div class="panel-head">${title}</div><div class="multi-scroll"><table class="mt"><thead><tr>${heads.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.join('') || `<tr><td colspan="${heads.length}">မရှိပါ</td></tr>`}</tbody></table></div></div>`;

  let loaded = false, req = 0;
  async function loadSummary() {
    loaded = true;
    $('ddSum').innerHTML = note('ရှာဖွေနေသည်...');
    try {
      const d = await api('debtDetail');
      if (d.error) { loaded = false; $('ddSum').innerHTML = note(errText(d.error)); return; }
      const t = d.total;
      const rows = (list) => list.map((x) => `<tr><td class="label-cell">${esc(x.name)}</td><td>${f(x.n)}</td><td>${f(x.baht)}</td><td>${f(x.kyat)}</td></tr>`);
      $('ddSum').innerHTML = `<div class="dd-kpis">
          <div>ကြွေးကျန် မီတာ<b>${f(t.n)} လုံး</b></div><div>ကျန်ငွေ (ဘတ်)<b>${f(t.baht)}</b></div>
          <div>ကျန်ငွေ (ကျပ်)<b>${f(t.kyat)}</b></div><div>၃ လနှင့်အထက် ကျန်<b>${f(t.long)} လုံး</b></div></div>`
        + panel('လအလိုက် အကြွေးကျန်', 'orange', ['လ', 'အလုံးရေ', 'ဘတ်', 'ကျပ်'], rows(d.months))
        + panel('လိုင်းအလိုက် အကြွေးကျန်', 'blue', ['လိုင်း', 'အလုံးရေ', 'ဘတ်', 'ကျပ်'], rows(d.lines))
        + panel('ကျန်ငွေ အများဆုံး ၁၀ ဦး (ဘတ်)', 'pink', ['Code', 'အမည်', 'လိုင်း', 'ကျန်လ', 'ကျန်ငွေ'],
          d.top.map((x) => `<tr><td class="label-cell"><span class="dd-code" tabindex="0" data-code="${esc(x.code)}">${esc(x.code)}</span></td><td>${esc(x.name)}</td><td>${esc(x.line)}</td><td>${f(x.count)}</td><td>${f(x.amount)}</td></tr>`));
    } catch (e) { loaded = false; $('ddSum').innerHTML = note('ချိတ်ဆက်၍ မရပါ'); }
  }

  async function search() {
    const code = normCode($('ddInput').value), my = ++req;
    if (!/^\d{4,8}$/.test(code)) { $('ddOne').innerHTML = note('Code ဂဏန်း ၄ မှ ၈ လုံး ထည့်ပါ'); return; }
    $('ddOne').innerHTML = note('ရှာဖွေနေသည်...');
    try {
      const d = await api('debtCode', { q: code });
      if (my !== req) return;
      if (d.error) { $('ddOne').innerHTML = note(errText(d.error)); return; }
      const x = d.rows[0];
      if (!x) { $('ddOne').innerHTML = note('Code ' + code + ' အတွက် အကြွေးစာရင်း မရှိပါ'); return; }
      const total = x.open.reduce((a, o) => a + o.amount, 0);
      $('ddOne').innerHTML = `<div class="dd-kpis"><div>အမည်<b>${esc(x.name || '—')}</b></div><div>လိုင်းနံပါတ်<b>${esc(x.line || '—')}</b></div>
          <div>လိပ်စာ<b>${esc(x.addr || '—')}</b></div><div>ကျန်ငွေ စုစုပေါင်း (${x.open.length} လ)<b>${money(total, code)}</b></div></div>`
        + panel('အကြွေးကျန်သည့် လများ', 'orange', ['လ', 'ကျန်ငွေ'], x.open.map((o) => `<tr><td class="label-cell">${esc(o.month)}</td><td>${money(o.amount, code)}</td></tr>`))
        + panel('အကြွေး လာဆောင်ခဲ့သည့် မှတ်တမ်း', 'green', ['လ', 'ငွေ', 'ဆောင်သည့်ရက်'], x.paid.map((o) => `<tr><td class="label-cell">${esc(o.month)}</td><td>${money(o.amount, code)}</td><td>${esc(o.date)}</td></tr>`));
    } catch (e) { if (my === req) $('ddOne').innerHTML = note('ချိတ်ဆက်၍ မရပါ'); }
  }

  tab.addEventListener('click', () => { if (!loaded) loadSummary(); });
  $('ddGo').addEventListener('click', search);
  $('ddInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') search(); });
  box.addEventListener('click', (e) => {
    const c = e.target.closest('.dd-code');
    if (c) { $('ddInput').value = c.dataset.code; search(); $('ddInput').scrollIntoView({ behavior: 'smooth', block: 'center' }); }
  });
})();

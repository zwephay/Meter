(function () {
  const nav = document.querySelector('nav.tabs'), main = document.querySelector('main');
  if (!nav || !main) return;
  const COLORS = ['var(--blue-2)', 'var(--orange-2)', 'var(--green-2)', 'var(--blue-1)', 'var(--pink-2)', 'var(--green-1)'];
  const css = document.createElement('style');
  css.textContent = `
  #pageCounter .ct-bar{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px}
  #pageCounter .ct-b{font:inherit;font-size:13px;font-weight:600;border:1.5px solid var(--border);border-radius:10px;background:var(--card-bg);color:var(--text);padding:8px 13px;cursor:pointer;transition:.2s}
  #pageCounter .ct-b:hover{transform:translateY(-2px);border-color:var(--gold)}
  #pageCounter .ct-b.on{background:var(--gold);border-color:var(--gold);color:#fff}
  #pageCounter .ct-kpis,#pageCounter .ct-grid{display:grid;gap:12px;margin-bottom:14px;grid-template-columns:repeat(auto-fit,minmax(135px,1fr))}
  #pageCounter .ct-grid{grid-template-columns:repeat(auto-fit,minmax(min(330px,100%),1fr))}
  #pageCounter .ct-card{background:var(--card-bg);border:1px solid var(--border);border-radius:var(--radius);padding:14px;box-shadow:var(--shadow-card);animation:ctIn .5s cubic-bezier(.2,.8,.2,1) both;min-width:0}
  #pageCounter .ct-card small{color:var(--text-muted);font-size:12.5px} #pageCounter .ct-card b{display:block;font-size:20px;margin-top:4px}
  #pageCounter h3{margin:0 0 10px;font-size:14px}
  #pageCounter .ct-row{display:grid;grid-template-columns:78px 1fr 48px;gap:8px;align-items:center;font-size:12px;padding:2px 0}
  #pageCounter .ct-row i{display:block;height:9px;border-radius:5px;background:var(--green-2);transform-origin:left;animation:ctGrow .8s cubic-bezier(.2,.8,.2,1) both}
  #pageCounter svg{display:block;width:100%;max-width:230px;margin:0 auto}
  #pageCounter circle[data-n],#pageCounter circle[data-s]{transition:stroke-width .2s}
  #pageCounter circle[data-n]{cursor:pointer} #pageCounter circle[data-n]:hover{stroke-width:11}
  #pageCounter .ct-seg{animation:ctSeg .9s ease-out both}
  #pageCounter .ct-leg{display:flex;gap:8px;align-items:center;width:100%;border:0;background:none;font:inherit;font-size:13px;color:var(--text);padding:6px;border-radius:8px;text-align:left}
  #pageCounter button.ct-leg{cursor:pointer} #pageCounter button.ct-leg:hover{background:var(--card-bg-2)}
  #pageCounter .ct-leg i{width:11px;height:11px;border-radius:3px;flex:none} #pageCounter .ct-leg span{margin-left:auto;text-align:right}
  @keyframes ctIn{from{opacity:0;transform:translateY(14px)}} @keyframes ctGrow{from{transform:scaleX(0)}} @keyframes ctSeg{from{stroke-dasharray:0 100}}
  @media (prefers-reduced-motion:reduce){#pageCounter *{animation:none!important;transition:none!important}}`;
  document.head.appendChild(css);

  const btn = document.createElement('button');
  btn.className = 'tab-btn'; btn.type = 'button'; btn.id = 'tabCounter'; btn.dataset.perm = 'counter'; btn.textContent = 'Counter';
  nav.appendChild(btn);
  const page = document.createElement('div');
  page.id = 'pageCounter'; page.style.display = 'none';
  page.innerHTML = '<div class="ct-bar" id="ctMonths"></div><div id="ctBody"></div><div id="ctList"></div>';
  main.appendChild(page);
  const $ = (id) => page.querySelector('#' + id);
  const f = (v) => v == null ? '—' : Number(v).toLocaleString('en-US', { maximumFractionDigits: 2 });
  const note = (t) => `<div class="state-box">${esc(t)}</div>`;
  const norm = (s) => { const m = String(s).match(/(\d{1,2})\D+(\d{2,4})/); return m ? Number(m[1]) + '/' + Number(m[2]) % 100 : String(s); };
  const kpis = (list) => `<div class="ct-kpis">${list.map(([l, v], i) => `<div class="ct-card" style="animation-delay:${i * 60}ms"><small>${l}</small><b>${v}</b></div>`).join('')}</div>`;

  // money cards: baht and kyat totals of the given months
  const moneyCards = (months) => kpis([['တောင်းခံငွေ', 'billed'], ['ကောက်ခံရငွေ', 'collected'], ['ကြွေးကျန်ငွေ', 'debt'], ['ကြွေးကျန် ကောက်ခံရငွေ', 'debtPaid']].map(([label, key]) => {
    // collected = exactly the money of counters 1–6 shown in the chart below
    const sum = (c) => months.reduce((a, m) => a + (key === 'collected'
      ? [1, 2, 3, 4, 5, 6].reduce((s, n) => s + (m.counters[n] ? m.counters[n][c] : 0), 0)
      : (m.money ? m.money[key][c] : 0)), 0);
    return [label, `฿${f(sum('baht'))}<br>${f(sum('kyat'))} ကျပ်`];
  }));

  function donut(title, parts, clickable) {
    const total = parts.reduce((a, p) => a + p.v, 0);
    let at = 0;
    const arcs = parts.map((p) => {
      const pct = total ? p.v / total * 100 : 0;
      const arc = `<circle class="ct-seg" r="15.915" cx="21" cy="21" fill="none" stroke="${p.color}" stroke-width="8" stroke-dasharray="${pct} ${100 - pct}" stroke-dashoffset="${25 - at}" ${clickable ? `data-n="${p.n}"` : 'data-s'}><title>${esc(p.label)}: ${f(p.v)}</title></circle>`;
      at += pct;
      return arc;
    }).join('');
    const tag = clickable ? 'button type="button"' : 'div';
    return `<div class="ct-card"><h3>${title}</h3><svg viewBox="-2 -2 46 46">${arcs}<text x="21" y="22.5" text-anchor="middle" font-size="4.5" fill="var(--text)">${f(total)}</text></svg>
      ${parts.map((p) => `<${tag} class="ct-leg" ${clickable ? `data-n="${p.n}"` : ''}><i style="background:${p.color}"></i>${esc(p.label)}<span>${f(p.v)} · ${total ? (p.v / total * 100).toFixed(1) : 0}%${p.extra || ''}</span></${clickable ? 'button' : 'div'}>`).join('')}</div>`;
  }
  const counterParts = (counters) => [1, 2, 3, 4, 5, 6].map((n) => {
    const c = counters[n] || { n: 0, baht: 0, kyat: 0 };
    return { n, label: 'ကောင်တာ (' + n + ')', v: c.n, color: COLORS[n - 1], extra: `<br><small>฿${f(c.baht)}${c.kyat ? ' · ' + f(c.kyat) + ' ကျပ်' : ''}</small>` };
  });

  let data = null, losses = [], month = '__main__', req = 0;

  function drawMonths() {
    $('ctMonths').innerHTML = [['__main__', 'Main']].concat(data.months.map((m) => [m.month, m.month]))
      .map(([v, l]) => `<button type="button" class="ct-b${v === month ? ' on' : ''}" data-m="${esc(v)}">${esc(l)}</button>`).join('');
  }

  function draw() {
    req++;
    $('ctList').innerHTML = '';
    if (month === '__main__') {
      const all = {}, t = { billed: 0, collected: 0, debtOpen: 0, debtPaid: 0 };
      data.months.forEach((m) => {
        Object.keys(t).forEach((k) => { t[k] += m[k]; });
        Object.entries(m.counters).forEach(([n, c]) => {
          const a = all[n] || (all[n] = { n: 0, baht: 0, kyat: 0 });
          a.n += c.n; a.baht += c.baht; a.kyat += c.kyat;
        });
      });
      $('ctBody').innerHTML = kpis([['တောင်းခံ', f(t.billed)], ['ကောက်ခံရရှိ', f(t.collected)], ['ကြွေးကျန်', f(t.debtOpen + t.debtPaid)], ['ကြွေးကျန် ကောက်ခံရရှိ', f(t.debtPaid)]])
        + moneyCards(data.months)
        + `<div class="ct-grid">${donut('ကောက်ခံရရှိမှုနှင့် ကြွေးကျန်', [{ label: 'ကောက်ခံရရှိ', v: t.collected, color: COLORS[0] }, { label: 'ကြွေးကျန် ကောက်ခံရရှိ', v: t.debtPaid, color: COLORS[1] }, { label: 'ကြွေးကျန်', v: t.debtOpen, color: COLORS[2] }])}
          ${donut('ကောင်တာအလိုက် ကောက်ခံမှု', counterParts(all))}</div>`;
      return;
    }
    const m = data.months.find((x) => x.month === month);
    const l = losses.find((x) => norm(x.month) === norm(month)) || {};
    const n = (v) => v === '' || v == null ? null : Number(String(v).replace(/,/g, ''));
    const bought = n(l.bought), sold = n(l.sold), lost = n(l.losses) ?? (bought != null && sold != null ? bought - sold : null);
    const days = Object.entries(m.days).map(([d, v]) => { const [a, b, c] = d.split('/').map(Number); return { d, v, t: new Date(c, b - 1, a).getTime() }; }).sort((a, b) => a.t - b.t);
    const max = Math.max(...days.map((d) => d.v), 1);
    $('ctBody').innerHTML = kpis([['မီတာလုံးရေ', f(m.billed)], ['ဝယ်ယူနစ်', f(bought)], ['ရောင်းယူနစ်', f(sold)], ['ပျောက်ဆုံးယူနစ်', f(lost)], ['ပျောက်ဆုံး %', bought && lost != null ? (lost / bought * 100).toFixed(2) + '%' : '—']])
      + moneyCards([m])
      + `<div class="ct-grid"><div class="ct-card"><h3>နေ့အလိုက် ကောက်ခံရရှိသည့် အလုံးရေ</h3>${days.map((d, i) => `<div class="ct-row"><span>${d.d}</span><span><i style="width:${d.v / max * 100}%;animation-delay:${i * 30}ms"></i></span><b>${f(d.v)}</b></div>`).join('') || 'Data မရှိပါ'}</div>
        ${donut('ကောင်တာအလိုက် (နှိပ်၍ code ကြည့်ပါ)', counterParts(m.counters), true)}</div>`;
  }

  async function showList(n) {
    const my = ++req;
    $('ctList').innerHTML = note('ရှာဖွေနေသည်...');
    $('ctList').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    try {
      const d = await api('counterList', { month, n });
      if (my !== req) return;
      if (d.error) { $('ctList').innerHTML = note(errText(d.error)); return; }
      $('ctList').innerHTML = `<div class="panel green"><div class="panel-head">ကောင်တာ (${n}) — ${esc(month)} — ${f(d.rows.length)} လုံး</div><div class="multi-scroll"><table class="mt"><thead><tr><th>Code</th><th>အမည်</th><th>လိပ်စာ</th><th>လိုင်း</th><th>ငွေ</th><th>ဆောင်သည့်ရက်</th></tr></thead><tbody>${d.rows.map((r) =>
        `<tr><td class="label-cell">${esc(r.code)}</td><td>${esc(r.name)}</td><td>${esc(r.addr)}</td><td>${esc(r.line)}</td><td>${r.code.indexOf('15') === 0 ? f(r.amount) + ' ကျပ်' : '฿' + f(r.amount)}</td><td>${esc(r.date)}</td></tr>`).join('')}</tbody></table></div></div>`;
    } catch (e) { if (my === req) $('ctList').innerHTML = note('ချိတ်ဆက်၍ မရပါ'); }
  }

  async function load() {
    if (data) return;
    $('ctBody').innerHTML = note('ရှာဖွေနေသည်...');
    try {
      const d = await api('counter');
      if (d.error) { $('ctBody').innerHTML = note(errText(d.error)); return; }
      data = d;
      drawMonths(); draw();
      const l = await api('losses');
      if (!l.error) { losses = l.rows; if (month !== '__main__') draw(); }
    } catch (e) { $('ctBody').innerHTML = note('ချိတ်ဆက်၍ မရပါ'); }
  }

  page.addEventListener('click', (e) => {
    const b = e.target.closest('[data-m]');
    if (b) { month = b.dataset.m; drawMonths(); draw(); return; }
    const c = e.target.closest('[data-n]');
    if (c) showList(Number(c.dataset.n));
  });
  btn.addEventListener('click', () => {
    [...main.children].forEach((el) => { el.style.display = el === page ? '' : 'none'; });
    nav.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
    load();
  });
  nav.addEventListener('click', (e) => {
    const b = e.target.closest('.tab-btn');
    if (b && b !== btn) { page.style.display = 'none'; btn.classList.remove('active'); }
  });
})();

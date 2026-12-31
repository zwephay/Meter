(function () {
  const nav = document.querySelector('nav.tabs'), main = document.querySelector('main'), app = document.getElementById('app');
  if (!nav || !main || !app) return;
  const C = ['var(--blue-2)', 'var(--orange-2)', 'var(--green-2)', 'var(--blue-1)', 'var(--pink-2)', 'var(--green-1)'];
  const css = document.createElement('style');
  css.textContent = `
  .topbar-inner{max-width:none!important}
  @media (min-width:1000px){
    #app.show{display:grid;grid-template-columns:220px minmax(0,1fr);align-content:start}
    #app.show>*{grid-column:1/-1}
    #app.show>nav.tabs{grid-column:1;align-self:start;position:static;display:flex;flex-direction:column;flex-wrap:nowrap!important;gap:5px;margin:0;padding:14px 10px;overflow:visible;max-height:none}
    #app.show>nav.tabs .tab-btn{flex:none;width:100%;text-align:left;padding:8px 12px;font-size:13px}
    #app.show>main{grid-column:2;width:100%;max-width:none;margin:0;padding:18px 22px 0}
  }
  @media (max-width:999px){#app.show>nav.tabs{flex-wrap:wrap!important;max-width:none}#app.show>nav.tabs .tab-btn{flex:1 1 140px}#app.show>main{max-width:none}}
  #pageDash{container-type:inline-size;margin:0 auto;transition:max-width .4s;max-width:100%}
  #pageDash h2{margin:0;font-size:25px} #pageDash h3{margin:0 0 12px;font-size:15px}
  .dx-top{display:flex;flex-wrap:wrap;gap:10px;justify-content:space-between;align-items:center;margin-bottom:14px}
  .dx-seg{display:flex;gap:3px;background:var(--card-bg);border:1px solid var(--border);border-radius:12px;padding:3px}
  .dx-b{font:inherit;font-size:12.5px;font-weight:600;border:0;border-radius:9px;background:none;color:var(--text-muted);padding:7px 12px;cursor:pointer;transition:.2s}
  .dx-b:hover{color:var(--gold)} .dx-b.on{background:var(--gold);color:#fff}
  .dx-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:16px}
  .dx-card{background:var(--card-bg);border:1px solid var(--border-soft);border-radius:18px;padding:18px;box-shadow:var(--shadow-card);min-width:0;animation:dxIn .6s cubic-bezier(.2,.8,.2,1) both;transition:transform .25s,box-shadow .25s}
  .dx-card:hover{transform:translateY(-3px);box-shadow:var(--shadow-card-hover)}
  .dx-kpis{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;grid-column:1/-1}
  .dx-kpi{cursor:pointer;text-align:left;font:inherit;color:var(--text)}
  .dx-kpi b{display:block;font-size:clamp(19px,2.6cqw,30px);margin:6px 0;overflow-wrap:anywhere}
  .dx-mut{font-size:12px;color:var(--text-muted)}
  #pageDash svg{display:block;width:100%;overflow:visible}
  [data-k]{cursor:pointer} rect[data-k]{transform-box:fill-box;transform-origin:bottom;animation:dxUp .8s cubic-bezier(.2,.8,.2,1) both} rect[data-k]:hover{filter:brightness(1.2)}
  .dx-line{stroke-dasharray:1;animation:dxDraw 1.4s ease-out both} .dx-arc{animation:dxArc 1.1s ease-out both}
  .dx-row{display:grid;grid-template-columns:minmax(60px,auto) 1fr auto;gap:10px;align-items:center;width:100%;border:0;background:none;font:inherit;font-size:13px;color:var(--text);padding:7px 4px;border-radius:8px;text-align:left}
  .dx-row:hover{background:var(--card-bg-2)} .dx-row i{display:block;height:9px;border-radius:5px;background:var(--c);transform-origin:left;animation:dxSide .9s cubic-bezier(.2,.8,.2,1) both}
  .dx-cal{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:5px}
  .dx-day{aspect-ratio:1.3;border:1px solid var(--border-soft);border-radius:8px;font:inherit;font-size:12px;color:var(--text);transition:transform .2s} .dx-day:hover{transform:scale(1.12)}
  .dx-modal{position:fixed;inset:0;z-index:400;background:rgba(38,36,31,.55);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:14px;animation:dxFade .25s}
  .dx-modal[hidden]{display:none}
  .dx-box{background:var(--card-bg);border-radius:20px;width:min(900px,100%);max-height:86vh;display:flex;flex-direction:column;overflow:hidden;animation:dxPop .35s cubic-bezier(.2,1.2,.3,1)}
  .dx-head{display:flex;gap:8px;align-items:center;padding:14px 18px;border-bottom:1px solid var(--border)} .dx-head b{flex:1}
  .dx-body{overflow:auto} .dx-body table{font-size:13px} .dx-body th{background:var(--card-bg-2)} .dx-body tr[data-i]{cursor:pointer}
  @container (min-width:700px){.dx-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.dx-kpis{grid-template-columns:repeat(3,minmax(0,1fr))}.dx-wide{grid-column:1/-1}}
  @container (min-width:1100px){.dx-grid{grid-template-columns:repeat(6,minmax(0,1fr))}.dx-card{grid-column:span 2}.dx-kpi{grid-column:auto}.dx-kpis{grid-template-columns:repeat(6,minmax(0,1fr))}.dx-half{grid-column:span 3}.dx-wide{grid-column:span 4}}
  .dx-grid>.dx-full{grid-column:1/-1}
  @keyframes dxIn{from{opacity:0;transform:translateY(22px)}} @keyframes dxUp{from{transform:scaleY(0)}} @keyframes dxSide{from{transform:scaleX(0)}}
  @keyframes dxDraw{from{stroke-dashoffset:1}} @keyframes dxArc{from{stroke-dasharray:0 100}} @keyframes dxFade{from{opacity:0}} @keyframes dxPop{from{opacity:0;transform:scale(.9) translateY(20px)}}
  @media (prefers-reduced-motion:reduce){#pageDash *,.dx-modal *{animation:none!important;transition:none!important}}`;
  document.head.appendChild(css);

  const btn = document.createElement('button');
  btn.className = 'tab-btn'; btn.type = 'button'; btn.dataset.perm = 'losses'; btn.textContent = 'Dashboard';
  nav.prepend(btn);
  const page = document.createElement('div');
  page.id = 'pageDash'; page.style.display = 'none';
  const seg = (id, list, on) => `<div class="dx-seg" id="${id}">${list.map(([v, l]) => `<button type="button" class="dx-b${v === on ? ' on' : ''}" data-v="${v}">${l}</button>`).join('')}</div>`;
  page.innerHTML = `<div class="dx-top"><div><h2>Dashboard</h2><div class="dx-mut" id="dxState"></div></div>
    ${seg('dxRange', [['3', '၃ လ'], ['6', '၆ လ'], ['12', '၁၂ လ'], ['999', 'အားလုံး']], '999')}
    <div class="dx-seg"><button type="button" class="dx-b" id="dxRefresh">↻ Refresh</button></div></div><div class="dx-grid" id="dxGrid"></div>`;
  main.appendChild(page);
  const modal = document.createElement('div');
  modal.className = 'dx-modal'; modal.hidden = true;
  modal.innerHTML = '<div class="dx-box" role="dialog" aria-modal="true"><div class="dx-head"><b></b><button type="button" class="dx-b" data-a="back">← နောက်</button><button type="button" class="dx-b" data-a="csv">Download</button><button type="button" class="dx-b" data-a="close">✕</button></div><div class="dx-body"></div></div>';
  document.body.appendChild(modal);

  const num = (v) => { const s = String(v ?? '').replace(/,/g, ''); return s === '' || isNaN(s) ? null : Number(s); };
  const f = (v, d = 1) => v == null ? '—' : Number(v).toLocaleString('en-US', { maximumFractionDigits: d });
  const norm = (s) => { const m = String(s).match(/(\d{1,2})\D+(\d{2,4})/); return m ? Number(m[1]) + '/' + String(Number(m[2]) % 100).padStart(2, '0') : String(s); };
  const dmy = (x) => x.getDate() + '/' + (x.getMonth() + 1) + '/' + x.getFullYear();
  const sum = (a, k) => a.reduce((t, x) => t + (x[k] || 0), 0);

  let D = {}, range = 999, actions = {}, stack = [], run = 0, timer = 0;

  function paint() {
    const top = stack[stack.length - 1];
    modal.querySelector('b').textContent = top.title;
    modal.querySelector('[data-a="back"]').hidden = stack.length < 2;
    modal.querySelector('.dx-body').innerHTML = top.msg ? `<div class="state-box">${esc(top.msg)}</div>` : `<table><thead><tr>${top.heads.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${top.rows.map((r, i) => `<tr ${top.go ? `data-i="${i}" tabindex="0"` : ''}>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  }
  function show(title, heads, rows, go) { stack.push({ title, heads, rows, go }); modal.hidden = false; paint(); }
  async function fetchShow(title, action, params, heads, map) {
    const frame = { title, heads, rows: [], msg: 'ရှာဖွေနေသည်...' };
    stack.push(frame); modal.hidden = false; paint();
    try {
      const d = await api(action, params);
      if (d.error) frame.msg = errText(d.error); else { frame.rows = map(d); frame.msg = frame.rows.length ? '' : 'Data မရှိပါ'; }
    } catch (e) { frame.msg = 'ချိတ်ဆက်၍ မရပါ'; }
    if (stack[stack.length - 1] === frame) paint();
  }
  const close = () => { modal.hidden = true; stack = []; };
  function csv() {
    const top = stack[stack.length - 1];
    const cell = (v) => { let t = String(v ?? ''); if (/^[=+\-@\t\r]/.test(t)) t = "'" + t; return '"' + t.replace(/"/g, '""') + '"'; };
    const url = URL.createObjectURL(new Blob(['\ufeff' + [top.heads].concat(top.rows).map((r) => r.map(cell).join(',')).join('\r\n')], { type: 'text/csv' }));
    const a = document.createElement('a'); a.href = url; a.download = 'dashboard.csv'; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  modal.addEventListener('click', (e) => {
    const a = e.target === modal ? 'close' : e.target.dataset.a;
    if (a === 'close') return close();
    if (a === 'back') { stack.pop(); return paint(); }
    if (a === 'csv') return csv();
    const tr = e.target.closest('tr[data-i]');
    if (tr) stack[stack.length - 1].go(Number(tr.dataset.i));
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });

  const key = (k, fn) => { actions[k] = fn; return `data-k="${k}" tabindex="0"`; };
  const card = (title, body, cls = '') => `<section class="dx-card ${cls}"><h3>${title}</h3>${body}</section>`;
  const bars = (items, color) => {
    const max = Math.max(...items.map((x) => x.v), 1);
    return items.map((x, i) => `<button type="button" class="dx-row" ${x.k}><span>${esc(x.l)}</span><span><i style="--c:${color};width:${x.v / max * 100}%;animation-delay:${i * 50}ms"></i></span><b>${f(x.v)}</b></button>`).join('') || '<div class="dx-mut">Data မရှိပါ</div>';
  };
  function chart(labels, series, line, click, wide) {
    const pw = page.clientWidth || 900;
    // wide = card spans every column; otherwise 4 of 6 columns on large screens
    const box = !wide && pw >= 1100 ? (pw - 5 * 16) / 6 * 4 + 3 * 16 : pw;
    const W = Math.max(Math.floor(box - 38), 260), H = 210, n = labels.length, step = W / Math.max(n, 1);
    const max = Math.max(...series.flatMap((s) => s.v), 1), bw = step * .7 / series.length;
    let out = [0, .5, 1].map((g) => `<line x1="0" x2="${W}" y1="${H - g * 185}" y2="${H - g * 185}" stroke="var(--border-soft)"/><text x="0" y="${H - g * 185 - 3}" font-size="9" fill="var(--text-faint)">${f(max * g, 0)}</text>`).join('');
    series.forEach((s, j) => s.v.forEach((v, i) => { const h = v / max * 185; out += `<rect ${click(i, j)} x="${i * step + step * .15 + j * bw}" y="${H - h}" width="${bw * .9}" height="${h}" rx="3" fill="${s.c}" style="animation-delay:${i * 35}ms"><title>${esc(labels[i])} ${s.name}: ${f(v)}</title></rect>`; }));
    if (line) {
      const lm = Math.max(...line.v, 1);
      const p = line.v.map((v, i) => [(i + .5) * step, H - v / lm * 150]);
      out += `<polyline class="dx-line" pathLength="1" fill="none" stroke="${line.c}" stroke-width="3" points="${p.join(' ')}"/>` + p.map((q, i) => `<circle cx="${q[0]}" cy="${q[1]}" r="3.5" fill="${line.c}"><title>${esc(labels[i])} ${line.name}: ${f(line.v[i], 2)}</title></circle>`).join('');
    }
    const skip = Math.ceil(n / Math.max(Math.floor(W / 42), 1));
    out += labels.map((l, i) => i % skip ? '' : `<text x="${(i + .5) * step}" y="${H + 16}" text-anchor="middle" font-size="11" fill="var(--text-muted)">${esc(l)}</text>`).join('');
    const legend = series.concat(line || []).map((s) => `<span class="dx-mut" style="margin-right:12px"><b style="color:${s.c}">●</b> ${s.name}</span>`).join('');
    return n ? `<svg viewBox="0 0 ${W} ${H + 22}" height="${H + 22}">${out}</svg>${legend}` : '<div class="dx-mut">Data မရှိပါ</div>';
  }
  function donut(parts) {
    const total = sum(parts, 'v'); let at = 0;
    const arcs = parts.map((p) => { const pc = total ? p.v / total * 100 : 0; const a = `<circle class="dx-arc" ${p.k} r="15.915" cx="21" cy="21" fill="none" stroke="${p.c}" stroke-width="7" stroke-dasharray="${pc} ${100 - pc}" stroke-dashoffset="${25 - at}"/>`; at += pc; return a; }).join('');
    return `<svg viewBox="0 0 42 42" style="max-width:190px;margin:auto">${arcs}<text x="21" y="22.5" text-anchor="middle" font-size="4.5" fill="var(--text)">${f(total)}</text></svg>` +
      parts.map((p) => `<button type="button" class="dx-row" ${p.k}><span><b style="color:${p.c}">●</b> ${p.l}</span><span></span><b>${f(p.v)} · ${total ? (p.v / total * 100).toFixed(1) : 0}%</b></button>`).join('');
  }

  function render() {
    actions = {};
    const L = ((D.losses && D.losses.rows) || []).map((r) => {
      const bought = num(r.bought), sold = num(r.sold), lost = num(r.losses) ?? (bought != null && sold != null ? bought - sold : null);
      return { m: norm(r.month), bought, sold, lost, paid: num(r.paid), coll: num(r.collected), pct: bought && lost != null ? lost / bought * 100 : null };
    }).slice(-range);
    const CM = ((D.counter && D.counter.months) || []).slice(-range);
    const lossTable = () => show('Losses အသေးစိတ်', ['လ', 'ဝယ်ယူနစ်', 'ရောင်းယူနစ်', 'ပျောက်ဆုံး', 'ပျောက်ဆုံး %', 'ကောက်ခံငွေ'], L.map((x) => [x.m, f(x.bought), f(x.sold), f(x.lost), f(x.pct, 2), f(x.coll)]));
    const kpi = (label, k, c, unit) => {
      const have = L.filter((x) => x[k] != null);
      const max = Math.max(...have.map((x) => x[k]), 1);
      // Losses % = total lost units / total bought units (not an average of monthly %)
      const base = k === 'pct' ? have : null;
      const total = !have.length ? '' : base ? sum(base, 'lost') / sum(base, 'bought') * 100 : sum(have, k);
      const span = have.length ? have[0].m + ' – ' + have[have.length - 1].m + ' (' + have.length + ' လ)' : '';
      return `<button type="button" class="dx-card dx-kpi" style="--c:${c}" ${key('kpi' + k, lossTable)}><span class="dx-mut">${label} စုစုပေါင်း</span><b data-to="${total}" data-u="${unit}">—</b>
        <span class="dx-mut">${span}</span>
        <svg viewBox="0 0 100 24" preserveAspectRatio="none" height="24"><polyline fill="none" stroke="${c}" stroke-width="2" vector-effect="non-scaling-stroke" points="${have.map((x, i) => `${i * 100 / Math.max(have.length - 1, 1)},${24 - x[k] / max * 22}`).join(' ')}"/></svg></button>`;
    };
    let h = `<div class="dx-kpis">${kpi('ကောက်ခံငွေ', 'coll', C[2], '')}${kpi('ပေးချေငွေ', 'paid', C[0], '')}${kpi('ဝယ်ယူနစ်', 'bought', C[3], '')}${kpi('ရောင်းယူနစ်', 'sold', C[5], '')}${kpi('ပျောက်ဆုံးယူနစ်', 'lost', C[1], '')}${kpi('Losses', 'pct', 'var(--red)', '%')}</div>`;

    h += card('ဝယ်ယူ / ရောင်းယူနစ် နှင့် Losses %', chart(L.map((x) => x.m), [{ name: 'ဝယ်', c: C[3], v: L.map((x) => x.bought || 0) }, { name: 'ရောင်း', c: C[2], v: L.map((x) => x.sold || 0) }], { name: 'Losses %', c: 'var(--red)', v: L.map((x) => x.pct || 0) }, (i, j) => key('l' + i + j, lossTable)), 'dx-wide');

    const t = { billed: sum(CM, 'billed'), col: sum(CM, 'collected'), dp: sum(CM, 'debtPaid'), open: sum(CM, 'debtOpen') };
    const monthTable = () => show('လအလိုက် ကောက်ခံမှု', ['လ', 'တောင်းခံ', 'ကောက်ခံ', 'ကြွေးဆောင်', 'ကြွေးကျန်'], CM.map((m) => [m.month, f(m.billed), f(m.collected), f(m.debtPaid), f(m.debtOpen)]));
    const rate = t.billed ? (t.col + t.dp) / t.billed * 100 : 0;
    h += card('ကောက်ခံနိုင်မှုနှုန်း', `<div ${key('rate', monthTable)}><svg viewBox="0 0 100 58" style="max-width:320px;margin:12px auto"><path d="M10 50A40 40 0 0 1 90 50" fill="none" stroke="var(--border-soft)" stroke-width="10" stroke-linecap="round"/><path class="dx-arc" d="M10 50A40 40 0 0 1 90 50" pathLength="100" fill="none" stroke="var(--green-2)" stroke-width="10" stroke-linecap="round" stroke-dasharray="${Math.min(rate, 100)} 100"/><text x="50" y="48" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">${rate.toFixed(1)}%</text></svg></div><div class="dx-mut">ကောက်ခံပြီး ${f(t.col + t.dp)} / တောင်းခံ ${f(t.billed)}</div>`);

    const all = [1, 2, 3, 4, 5, 6].map((n) => ({ n, v: CM.reduce((a, m) => a + ((m.counters[n] || {}).n || 0), 0) }));
    const openCounter = (n) => show('ကောင်တာ (' + n + ')', ['လ', 'အလုံးရေ', 'ဘတ်', 'ကျပ်'], CM.map((m) => { const c = m.counters[n] || {}; return [m.month, f(c.n || 0), f(c.baht || 0), f(c.kyat || 0)]; }),
      (i) => fetchShow('ကောင်တာ (' + n + ') — ' + CM[i].month, 'counterList', { month: CM[i].month, n }, ['Code', 'အမည်', 'လိုင်း', 'ငွေ', 'ရက်'], (d) => d.rows.map((r) => [r.code, r.name, r.line, r.amount, r.date])));
    h += card('ကောင်တာအလိုက် ကောက်ခံမှု', donut(all.map((x) => ({ l: 'ကောင်တာ ' + x.n, v: x.v, c: C[x.n - 1], k: key('c' + x.n, () => openCounter(x.n)) }))), 'dx-half');
    h += card('ကောက်ခံမှု အခြေအနေ', donut([['ကောက်ခံရရှိ', t.col, C[0]], ['ကြွေးကျန် ကောက်ခံရ', t.dp, C[1]], ['ကြွေးကျန်', t.open, 'var(--red)']].map(([l, v, c], i) => ({ l, v, c, k: key('s' + i, monthTable) }))), 'dx-half');
    h += card('လအလိုက် တောင်းခံ နှင့် ကောက်ခံ', chart(CM.map((m) => m.month), [{ name: 'တောင်းခံ', c: C[3], v: CM.map((m) => m.billed) }, { name: 'ကောက်ခံ', c: C[2], v: CM.map((m) => m.collected) }], { name: 'ကြွေးကျန်', c: 'var(--red)', v: CM.map((m) => m.debtOpen) }, (i, j) => key('b' + i + j, monthTable), true), 'dx-full');

    const days = {};
    ((D.days && D.days.days) || []).forEach((d) => { days[d.date] = d; });
    const now = new Date(), first = new Date(now.getFullYear(), now.getMonth() - 1, 1), count = new Date(now.getFullYear(), now.getMonth(), 0).getDate();
    const list = Array.from({ length: count }, (_, i) => dmy(new Date(first.getFullYear(), first.getMonth(), i + 1)));
    const openDay = (i) => fetchShow(list[i] + ' ကောက်ခံမှု', 'daily', { from: list[i], to: list[i] }, ['Code', 'အမည်', 'လိုင်း', 'ယူနစ်', 'ငွေ'], (x) => x.rows.map((r) => [r.code, r.name, r.line, r.unit, r.cost]));
    h += card(`နေ့အလိုက် ကောက်ခံရရှိသည့် အလုံးရေ ${first.getMonth() + 1}/${first.getFullYear()}`,
      chart(list.map((d, i) => String(i + 1)), [{ name: 'အလုံးရေ', c: C[2], v: list.map((d) => (days[d] || {}).n || 0) }], null, (i) => key('d' + i, () => openDay(i)), true), 'dx-full');

    const dt = D.debt || { lines: [], top: [] };
    const openCode = (x) => fetchShow(x.code + ' ' + x.name, 'debtCode', { q: x.code }, ['လ', 'ငွေ', 'အခြေအနေ'], (d) => d.rows.flatMap((r) => r.open.map((o) => [o.month, o.amount, 'ကျန်']).concat(r.paid.map((o) => [o.month, o.amount, 'ဆောင်ပြီး ' + o.date]))));
    h += card('ကြွေးကျန် အများဆုံး ၁၀ ဦး (ဘတ်)', bars((dt.top || []).map((x, i) => ({ l: x.code + ' · ' + (x.name || '—'), v: x.amount, k: key('t' + i, () => openCode(x)) })), C[1]), 'dx-full');
    h += card('လိုင်းအလိုက် ကြွေးကျန် (ဘတ်)', bars((dt.lines || []).slice(0, 10).map((x, i) => ({ l: x.name, v: x.baht, k: key('n' + i, () => show('လိုင်းအလိုက် ကြွေးကျန်', ['လိုင်း', 'အလုံးရေ', 'ဘတ်', 'ကျပ်'], dt.lines.map((y) => [y.name, y.n, f(y.baht), f(y.kyat)]))) })), 'var(--red)'));

    const zb = (D.zero && D.zero.buckets) || {};
    h += card('Zero unit ကြိမ်ရေ', bars(Object.keys(zb).map(Number).sort((a, b) => b - a).map((n) => ({ l: n + ' ကြိမ်', v: zb[n], k: key('z' + n, () => fetchShow('Zero ' + n + ' ကြိမ်', 'zeroMembers', { n, mode: 'exact', offset: 0, q: '' }, ['Code', 'အမည်', 'လိပ်စာ', 'လိုင်း'], (d) => d.rows.map((r) => [r.code, r.name, r.addr, r.line]))) })).slice(0, 10), C[0]));
    const tiers = (D.tiers && D.tiers.tiers) || [];
    h += card('ယူနစ်အလွှာ ' + ((D.tiers && D.tiers.month) || ''), bars(tiers.map((x, i) => ({ l: x.label, v: x.n, k: key('u' + i, () => fetchShow(x.label + ' ယူနစ်', 'tierMembers', { month: D.tiers.month, tier: i, offset: 0, q: '' }, ['Code', 'အမည်', 'လိုင်း', 'ယူနစ်'], (d) => d.rows.map((r) => [r.code, r.name, r.line, r.unit]))) })).filter((x) => x.v), C[5]));


    const grid = page.querySelector('#dxGrid');
    grid.innerHTML = h;
    grid.querySelectorAll('.dx-card:not(.dx-kpi)').forEach((c, i) => { c.style.animationDelay = i * 70 + 'ms'; });
    grid.querySelectorAll('b[data-to]').forEach((el) => {
      const to = num(el.dataset.to), start = performance.now();
      if (to == null) return;
      (function tick(now) { const p = Math.max(0, Math.min(1, (now - start) / 1000)); el.textContent = f(p < 1 ? Math.round(to * (1 - (1 - p) ** 3)) : to) + el.dataset.u; if (p < 1) requestAnimationFrame(tick); })(start);
    });
  }

  async function load() {
    const my = ++run;
    D = {};
    const now = new Date(), y = now.getFullYear(), m = now.getMonth();
    const get = (k, action, params, perm) => () => hasPerm(perm || action) && api(action, params).then((d) => { if (!d.error && my === run) { D[k] = d; clearTimeout(timer); timer = setTimeout(render, 150); } return d; });
    const jobs = [
      get('losses', 'losses'), get('counter', 'counter'), get('debt', 'debtDetail'),
      get('days', 'dailySummary', { from: dmy(new Date(y, m - 1, 1)), to: dmy(new Date(y, m, 0)) }),
      get('zero', 'zero'),
      get('tiers', 'tiers', { month: '' })
    ];
    const total = jobs.length, state = page.querySelector('#dxState');
    let done = 0;
    state.textContent = 'Data ယူနေသည်...';
    render();
    const worker = async () => {
      while (jobs.length) {
        try { await jobs.shift()(); } catch (e) { console.error(e); }
        if (my !== run) return;
        state.textContent = 'Data ယူနေသည် ' + (++done) + ' / ' + total;
      }
    };
    await Promise.all([worker(), worker(), worker()]);
    if (my === run) state.textContent = 'နောက်ဆုံးယူချိန် ' + new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    if (my === run) prefetch(my);
  }

  // other tabs' data, fetched quietly AFTER the dashboard is ready, two at a time
  async function prefetch(my) {
    const q = [
      () => hasPerm('zero') && D.zero && D.zero.total && api('zeroMembers', { n: D.zero.maxN, mode: 'exact', offset: 0, q: '' }),
      () => hasPerm('tiers') && D.tiers && D.tiers.month && api('tierMembers', { month: D.tiers.month, tier: 0, offset: 0, q: '' }),
      () => hasPerm('counter') && window.transPrefetch && window.transPrefetch(),
      () => hasPerm('simData') && api('simData'),
      () => hasPerm('monthly') && api('monthly').then((d) => {
        if (d.months) d.months.slice(-24).reverse().concat('__all__').forEach((x) => q.push(() => api('monthly', { month: x })));
      })
    ];
    const worker = async () => {
      while (q.length && my === run) {
        try { await q.shift()(); } catch (e) { console.error(e); }
      }
    };
    await Promise.all([worker(), worker()]);
  }

  let lastW = 0, rz = 0;
  new ResizeObserver(() => {
    const w = page.clientWidth;
    if (!w || Math.abs(w - lastW) < 8) return;
    lastW = w; clearTimeout(rz); rz = setTimeout(render, 200);
  }).observe(page);

  page.addEventListener('click', (e) => {
    const s = e.target.closest('.dx-seg [data-v]');
    if (s) {
      s.parentNode.querySelectorAll('.dx-b').forEach((b) => b.classList.toggle('on', b === s));
      range = Number(s.dataset.v); render();
      return;
    }
    if (e.target.closest('#dxRefresh')) return load();
    const k = e.target.closest('[data-k]');
    if (k && actions[k.dataset.k]) { stack = []; actions[k.dataset.k](); }
  });
  page.addEventListener('keydown', (e) => { const k = e.target.closest('[data-k]'); if (k && k.tagName !== 'BUTTON' && e.key === 'Enter') { stack = []; actions[k.dataset.k](); } });

  const open = () => {
    [...main.children].forEach((el) => { el.style.display = el === page ? '' : 'none'; });
    nav.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
  };
  btn.addEventListener('click', open);
  nav.addEventListener('click', (e) => { const b = e.target.closest('.tab-btn'); if (b && b !== btn) { page.style.display = 'none'; btn.classList.remove('active'); close(); } });
  let started = false;
  const pw = document.getElementById('pwModal');
  const start = () => {
    if (started || !app.classList.contains('show') || !hasPerm('losses')) return;
    if (!pw || getComputedStyle(pw).display === 'none') { started = true; open(); load(); }
  };
  new MutationObserver(() => setTimeout(start)).observe(app, { attributes: true, attributeFilter: ['class'] });
  if (pw) new MutationObserver(() => setTimeout(start, 50)).observe(pw, { attributes: true });
})();

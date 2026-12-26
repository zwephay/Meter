(function () {
  const nav = document.querySelector('nav.tabs');
  const main = document.querySelector('main');
  if (!nav || !main) return;

  /* ---- tab button ---- */
  const btn = document.createElement('button');
  btn.className = 'tab-btn'; btn.id = 'tabMulti'; btn.type = 'button'; btn.dataset.perm = 'lookup';
  btn.textContent = 'Code များ နှိုင်းယှဉ်ရန်';
  nav.appendChild(btn);

  /* ---- page ---- */
  const page = document.createElement('div');
  page.id = 'pageMulti'; page.style.display = 'none';
  page.innerHTML = `
    <div class="search-row">
      <input id="multiInput" class="mono" type="text" inputmode="numeric" placeholder="Code ထည့်ပြီး Enter (၅ ခုအထိ)">
      <button id="multiAddBtn" type="button"><span>ထည့်မည်</span></button>
    </div>
    <div class="chips" id="chipRow"></div>
    <div class="hint" id="multiHint">Code တစ်ခုချင်း (သို့) ကော်မာ/space ခြား၍ အတူထည့်နိုင်ပါသည်</div>
    <button class="login-btn multi-go" id="multiSearchBtn" type="button" disabled>
      <span class="spinner"></span>
      <span class="btn-label">လအလိုက် ရှာမည်</span>
    </button>

    <div id="multiState" class="state-box" style="display:none"></div>

    <div class="panel orange" id="multiPanel" style="display:none">
      <div class="panel-head">လအလိုက် နှိုင်းယှဉ်ချက်</div>
      <div class="seg" id="metricSeg">
        <button type="button" data-m="unit" class="active">ယူနစ်</button>
        <button type="button" data-m="cost">ကျသင့်ငွေ</button>
        <button type="button" data-m="paid">ပေးဆောင်ရက်</button>
      </div>
      <div class="multi-scroll"><table class="mt" id="multiTable"></table></div>
    </div>

    <div class="panel blue" id="readingPanel" style="display:none; margin-top:18px;">
      <div class="panel-head">မီတာဖတ်ချက် (လအလိုက်)</div>
      <div class="multi-scroll"><table class="mt" id="readingTable"></table></div>
    </div>`;
  main.appendChild(page);

  btn.addEventListener('click', () => showPage('multi'));

  /* ================= Multi-code comparison ================= */
  const MAX_CODES = 5;
  let multiCodes = [];
  let multiData = [];
  let multiMetric = 'unit';
  let multiReadingSupported = true;

  function renderChips() {
    const row = document.getElementById('chipRow');
    row.innerHTML = '';
    multiCodes.forEach((c) => {
      const chip = document.createElement('span');
      chip.className = 'chip';
      chip.innerHTML = `${esc(c)}<button type="button" title="ဖယ်ရှားမည်">✕</button>`;
      chip.querySelector('button').addEventListener('click', () => {
        multiCodes = multiCodes.filter((x) => x !== c);
        renderChips();
      });
      row.appendChild(chip);
    });
    document.getElementById('multiSearchBtn').disabled = multiCodes.length === 0;
    document.getElementById('multiHint').textContent =
      multiCodes.length >= MAX_CODES ? `Code ${MAX_CODES} ခု ပြည့်ပါပြီ` : `Code ${multiCodes.length}/${MAX_CODES} ထည့်ထားသည်`;
  }

  function addCodesFromInput() {
    const input = document.getElementById('multiInput');
    const parts = input.value.split(/[\s,;]+/).map(normCode).filter((c) => /^\d{4,8}$/.test(c));
    let skipped = 0;
    parts.forEach((p) => {
      if (multiCodes.includes(p)) return;
      if (multiCodes.length >= MAX_CODES) { skipped++; return; }
      multiCodes.push(p);
    });
    input.value = '';
    renderChips();
    if (skipped) {
      document.getElementById('multiHint').textContent = `အများဆုံး ${MAX_CODES} ခုသာ ထည့်နိုင်ပါသည်`;
    }
    input.focus();
  }

  document.getElementById('multiAddBtn').addEventListener('click', addCodesFromInput);
  document.getElementById('multiInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') addCodesFromInput(); });

  function toMonthMap(block) {
    const map = {}; const order = [];
    if (!block) return { map, order };
    for (let i = 1; i < block.header.length; i++) {
      const m = String(block.header[i] ?? '').trim();
      if (!m) continue;
      map[m] = block.row[i];
      order.push(m);
    }
    return { map, order };
  }

  async function runMultiSearch() {
    if (!multiCodes.length) return;
    const btnGo = document.getElementById('multiSearchBtn');
    const state = document.getElementById('multiState');
    const panel = document.getElementById('multiPanel');

    btnGo.disabled = true; btnGo.classList.add('loading');
    panel.style.display = 'none';
    document.getElementById('readingPanel').style.display = 'none';
    state.style.display = 'block';
    state.classList.remove('error');
    state.innerHTML = `<div class="big">🔎 ရှာဖွေနေသည်...</div>Code ${multiCodes.length} ခုကို စစ်ဆေးနေပါသည်`;

    try {
      const results = await Promise.all(multiCodes.map((c) => callApi(c).catch(() => ({ __failed: true }))));

      const firstErr = results.find((r) => r.error);
      if (firstErr) {
        state.classList.add('error');
        state.innerHTML = `<div class="big">${esc(errText(firstErr.error))}</div>`;
        return;
      }
      if (results.every((r) => r.__failed)) {
        throw new Error('all requests failed');
      }

      multiReadingSupported = results.some((r) => 'reading' in r);
      multiData = results.map((r, i) => {
        const code = multiCodes[i];
        if (r.__failed) return { code, status: 'failed' };
        if (!r.currentMeter) return { code, status: 'notfound' };
        const cmIdx = (name) => headerIndex(r.currentMeter.header, name);
        const nameIdx = cmIdx('အမည်');
        return {
          code, status: 'ok',
          name: nameIdx >= 0 ? r.currentMeter.row[nameIdx] : '',
          unit: toMonthMap(r.unit), cost: toMonthMap(r.cost), paid: toMonthMap(r.paidDate),
          reading: toMonthMap(r.reading)
        };
      });

      state.style.display = 'none';
      panel.style.display = 'block';
      panel.style.animation = 'none'; void panel.offsetWidth; panel.style.animation = '';
      renderMultiTable();
      const rp = document.getElementById('readingPanel');
      rp.style.display = 'block';
      rp.style.animation = 'none'; void rp.offsetWidth; rp.style.animation = '';
      renderReadingTable();
    } catch (err) {
      console.error(err);
      state.classList.add('error');
      state.innerHTML = `<div class="big">⚠ ချိတ်ဆက်၍ မရပါ</div>Network / Apps Script ကို ပြန်စစ်ပေးပါ`;
    } finally {
      btnGo.disabled = multiCodes.length === 0; btnGo.classList.remove('loading');
    }
  }

  function renderMultiTable() {
    const table = document.getElementById('multiTable');
    const metric = multiMetric;
    const numeric = metric !== 'paid';
    const fmt = (v) => metric === 'cost' ? fmtBaht(v) : numeric ? fmtNum(v) : esc(v);

    const months = [];
    multiData.forEach((d) => {
      if (d.status !== 'ok') return;
      ['unit', 'cost', 'paid'].forEach((k) => d[k].order.forEach((m) => { if (!months.includes(m)) months.push(m); }));
    });

    const extraCols = numeric ? 2 : 0;
    table.style.minWidth = `${130 + (months.length + extraCols) * 84}px`;

    const head = `<th>Code</th>` + months.map((m) => `<th>${esc(m)}</th>`).join('')
      + (numeric ? '<th class="sumcol">စုစုပေါင်း</th><th class="sumcol">ပျမ်းမျှ</th>' : '');

    const rows = multiData.map((d) => {
      if (d.status !== 'ok') {
        const msg = d.status === 'notfound' ? 'မတွေ့ပါ' : 'ချိတ်ဆက်မရ';
        return `<tr><td class="label-cell nf">${esc(d.code)}<span class="nm">${msg}</span></td>`
          + `<td colspan="${months.length + extraCols || 1}"><span class="empty-cell">—</span></td></tr>`;
      }
      const vals = months.map((m) => d[metric].map[m]);
      const cells = vals.map((v) =>
        (v === undefined || v === '' || v === null) ? '<td><span class="empty-cell">—</span></td>' : `<td>${fmt(v)}</td>`
      ).join('');
      let sums = '';
      if (numeric) {
        const nums = vals.filter((v) => v !== '' && v !== undefined && v !== null && !isNaN(Number(v))).map(Number);
        const total = nums.reduce((a, b) => a + b, 0);
        const avg = nums.length ? Math.round(total / nums.length) : 0;
        sums = `<td class="sumcol">${fmt(total)}</td><td class="sumcol">${fmt(avg)}</td>`;
      }
      return `<tr><td class="label-cell">${esc(d.code)}<span class="nm">${esc(d.name || '')}</span></td>${cells}${sums}</tr>`;
    }).join('');

    const empty = `<tr><td class="label-cell">—</td><td><span class="empty-cell">Data မရှိပါ</span></td></tr>`;
    table.innerHTML = `<thead><tr>${head}</tr></thead><tbody>${rows || empty}</tbody>`;
  }

  function renderReadingTable() {
    const table = document.getElementById('readingTable');
    if (!multiReadingSupported) {
      table.style.minWidth = '0';
      table.innerHTML = `<tbody><tr><td style="padding:22px 16px; text-align:center; color:var(--red); font-family:'Noto Sans Myanmar',sans-serif;">Apps Script မှာ "meter record reading" sheet ကို မထည့်ရသေးပါ — Script ကို update လုပ်ပြီး Deploy ပြန်လုပ်ပါ</td></tr></tbody>`;
      return;
    }
    const months = [];
    multiData.forEach((d) => {
      if (d.status === 'ok') d.reading.order.forEach((m) => { if (!months.includes(m)) months.push(m); });
    });
    table.style.minWidth = `${130 + months.length * 84}px`;

    const head = `<th>Code</th>` + months.map((m) => `<th>${esc(m)}</th>`).join('');
    const rows = multiData.map((d) => {
      if (d.status !== 'ok') {
        const msg = d.status === 'notfound' ? 'မတွေ့ပါ' : 'ချိတ်ဆက်မရ';
        return `<tr><td class="label-cell nf">${esc(d.code)}<span class="nm">${msg}</span></td><td colspan="${months.length || 1}"><span class="empty-cell">—</span></td></tr>`;
      }
      const cells = months.map((m) => {
        const v = d.reading.map[m];
        return (v === undefined || v === '' || v === null) ? '<td><span class="empty-cell">—</span></td>' : `<td>${fmtNum(v)}</td>`;
      }).join('');
      return `<tr><td class="label-cell">${esc(d.code)}<span class="nm">${esc(d.name || '')}</span></td>${cells}</tr>`;
    }).join('');
    const hasAny = months.length > 0;
    table.innerHTML = `<thead><tr>${head}</tr></thead><tbody>${hasAny ? rows : '<tr><td class="label-cell">—</td><td><span class="empty-cell">ဖတ်ချက် data မရှိပါ</span></td></tr>'}</tbody>`;
  }

  document.getElementById('multiSearchBtn').addEventListener('click', runMultiSearch);
  document.getElementById('metricSeg').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-m]');
    if (!b) return;
    multiMetric = b.dataset.m;
    document.querySelectorAll('#metricSeg button').forEach((x) => x.classList.toggle('active', x === b));
    if (multiData.length) renderMultiTable();
  });
  renderChips();
})();

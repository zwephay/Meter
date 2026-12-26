(function () {
  const nav = document.querySelector('nav.tabs');
  const main = document.querySelector('main');
  if (!nav || !main) return;

  const KYAT = ' ကျပ်';
  const f = (n, d = 2) => Number(n).toLocaleString('en-US', { maximumFractionDigits: d });
  const baht = (n) => '฿' + f(n, 0);
  const dash = '<span class="empty-cell">—</span>';

  /* ================= CSS ================= */
  const css = document.createElement('style');
  css.textContent = `
    #pageTiers .ti-toolbar{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin-bottom:14px}
    #pageTiers .ti-toolbar label,#pageTiers .ti-controls label{font-size:13px;color:var(--text-muted);font-weight:600;display:flex;align-items:center;gap:8px}
    #pageTiers select,#pageTiers .ti-controls input{background:var(--card-bg);border:1.5px solid var(--border);border-radius:10px;padding:9px 12px;
      font-family:'IBM Plex Mono','Noto Sans Myanmar',sans-serif;font-size:14px;color:var(--text);outline:none}
    #pageTiers select:focus,#pageTiers .ti-controls input:focus{border-color:var(--gold);box-shadow:0 0 0 3px rgba(169,120,31,.12)}
    #pageTiers .ti-act{border:1px solid var(--border);background:var(--card-bg);color:var(--text-muted);border-radius:9px;padding:8px 13px;
      font-family:'Noto Sans Myanmar',sans-serif;font-size:12.5px;font-weight:600;cursor:pointer;transition:.15s}
    #pageTiers .ti-act:hover{border-color:var(--gold);color:var(--gold)}
    #pageTiers .ti-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:14px;margin-bottom:18px}
    #pageTiers .ti-kpi{background:var(--card-bg);border:1px solid var(--border);border-radius:var(--radius);padding:16px 18px;box-shadow:var(--shadow-card)}
    #pageTiers .ti-kpi .lbl{font-size:13px;color:var(--text-muted)}
    #pageTiers .ti-kpi .val{font-family:'IBM Plex Mono',monospace;font-size:22px;font-weight:700;margin-top:10px;color:var(--accent,var(--text));word-break:break-word}
    #pageTiers .ti-kpi .sub{font-size:12.5px;color:var(--text-faint);margin-top:6px;line-height:1.5}
    #pageTiers .ti-stack{display:flex;flex-direction:column;gap:18px}
    #pageTiers .ti-scroll{max-height:460px;overflow:auto}
    #pageTiers table.ti-table{width:100%;border-collapse:collapse;font-size:12.8px}
    #pageTiers .ti-table th{position:sticky;top:0;z-index:2;background:var(--blue-bg);color:#57534a;font-size:11.5px;font-weight:600;
      padding:10px;border-bottom:1px solid var(--border-soft);white-space:nowrap}
    #pageTiers .ti-table td{padding:8px 10px;text-align:center;font-family:'IBM Plex Mono',monospace;border-bottom:1px solid rgba(38,36,31,.05);white-space:nowrap}
    #pageTiers .ti-table td.l{text-align:left;font-family:'Noto Sans Myanmar',sans-serif;white-space:normal}
    #pageTiers .ti-table td.r{text-align:right}
    #pageTiers .ti-table tbody tr.pick{cursor:pointer}
    #pageTiers .ti-table tbody tr.pick:hover td{background:rgba(169,120,31,.08)}
    #pageTiers .ti-table tbody tr.sel td{background:rgba(92,151,64,.14)}
    #pageTiers .ti-table tbody tr.dim td{color:var(--text-faint)}
    #pageTiers .ti-table tfoot td{background:var(--blue-bg);font-weight:700;border-top:2px solid var(--border);position:sticky;bottom:0}
    #pageTiers .ti-tier{font-weight:700}
    #pageTiers .ti-bar{display:flex;align-items:center;gap:8px;min-width:140px}
    #pageTiers .ti-bar i{display:block;height:9px;border-radius:5px;background:linear-gradient(90deg,#7ba0dc,#3f5f9e);min-width:2px}
    #pageTiers .ti-bar span{font-size:11.5px;color:var(--text-muted);white-space:nowrap}
    #pageTiers .ti-controls{display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin-bottom:12px}
    #pageTiers .ti-reshead{font-size:13.5px;font-weight:600;color:var(--text);margin:4px 0 10px}
    #pageTiers .ti-reshead b{color:var(--green-text);font-family:'IBM Plex Mono',monospace}
    #pageTiers .ti-more{display:flex;justify-content:center;margin-top:12px}
  `;
  document.head.appendChild(css);

  /* ================= Tab + page ================= */
  const btn = document.createElement('button');
  btn.className = 'tab-btn'; btn.type = 'button'; btn.id = 'tabTiers'; btn.dataset.perm = 'tiers';
  btn.textContent = 'အလွှာစာရင်း';
  nav.style.flexWrap = 'wrap';
  nav.appendChild(btn);

  const page = document.createElement('div');
  page.id = 'pageTiers'; page.style.display = 'none';
  page.innerHTML = `
    <div class="ti-toolbar">
      <label>လ <select id="tiMonth"><option>—</option></select></label>
      <button type="button" class="ti-act" id="tiRefresh">↻ Refresh</button>
    </div>
    <div id="tiBody"></div>`;
  main.appendChild(page);

  const bodyEl = page.querySelector('#tiBody');
  const monthEl = page.querySelector('#tiMonth');
  const state = { months: [], month: '', sum: null, sel: null, q: '', rows: [], total: 0, loaded: false };
  let reqId = 0, searchTimer = 0;

  btn.addEventListener('click', () => {
    [...main.children].forEach((el) => { el.style.display = el === page ? '' : 'none'; });
    nav.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
    if (!state.loaded) loadSummary('');
  });
  nav.addEventListener('click', (e) => {
    const b = e.target.closest('.tab-btn');
    if (b && b !== btn) { page.style.display = 'none'; btn.classList.remove('active'); }
  });

  /* ================= Data ================= */
  function fillMonths() {
    monthEl.innerHTML = state.months.map((m) => `<option value="${esc(m)}"${m === state.month ? ' selected' : ''}>${esc(m)}</option>`).join('');
  }

  async function loadSummary(month) {
    bodyEl.innerHTML = '<div class="state-box"><div class="big">ရှာဖွေနေသည်...</div>အလွှာစာရင်းကို တွက်ချက်နေပါသည်</div>';
    monthEl.disabled = true;
    try {
      const d = await api('tiers', { month: month || '' });
      if (d.error) { bodyEl.innerHTML = `<div class="state-box error"><div class="big">${esc(errText(d.error))}</div></div>`; return; }
      state.months = d.months || []; state.month = d.month || ''; state.sum = d; state.loaded = true;
      fillMonths();
      if (!d.month || !d.total) { bodyEl.innerHTML = '<div class="state-box"><div class="big">Data မရှိသေးပါ</div></div>'; return; }
      const nonEmpty = d.tiers.findIndex((t) => t.n > 0);
      if (state.sel === null || !d.tiers[state.sel] || (d.tiers[state.sel].n === 0 && nonEmpty >= 0)) state.sel = nonEmpty >= 0 ? nonEmpty : 0;
      render();
      await loadMembers(true);
    } catch (e) {
      bodyEl.innerHTML = '<div class="state-box error"><div class="big">ချိတ်ဆက်၍ မရပါ</div>Network ကို ပြန်စစ်ပေးပါ</div>';
    } finally { monthEl.disabled = false; }
  }

  async function loadMembers(reset) {
    const my = ++reqId;
    const offset = reset ? 0 : state.rows.length;
    if (reset) { state.rows = []; state.total = 0; }
    try {
      const d = await api('tierMembers', { month: state.month, tier: state.sel, offset, q: state.q });
      if (my !== reqId) return;
      if (d.error) { const h = page.querySelector('#tiResHead'); if (h) h.textContent = errText(d.error); return; }
      state.rows = state.rows.concat(d.rows); state.total = d.total;
    } catch (e) { return; }
    renderResult();
  }

  monthEl.addEventListener('change', () => { state.sel = null; loadSummary(monthEl.value); });
  page.querySelector('#tiRefresh').addEventListener('click', () => loadSummary(state.month));

  /* ================= Render ================= */
  function render() {
    const d = state.sum, T = d.tiers, total = d.total;
    const sumUnit = T.reduce((a, t) => a + t.unit, 0), sumBaht = T.reduce((a, t) => a + t.baht, 0), sumKyat = T.reduce((a, t) => a + t.kyat, 0);
    const maxN = Math.max(...T.map((t) => t.n), 1);
    const visible = T.map((t, i) => i).filter((i) => i !== T.length - 1 || T[i].n > 0);
    const hasKyat = d.hasKyat;

    const trs = visible.map((i) => {
      const t = T[i];
      return `<tr class="pick${t.n === 0 ? ' dim' : ''}${i === state.sel ? ' sel' : ''}" data-i="${i}">
        <td class="ti-tier">${esc(t.label)}</td>
        <td><b>${f(t.n, 0)}</b></td>
        <td><div class="ti-bar"><i style="width:${(t.n / maxN) * 100}%"></i><span>${(t.n / total * 100).toFixed(1)}%</span></div></td>
        <td class="r">${f(t.unit)}</td>
        <td class="r">${t.n ? baht(t.baht) : '—'}</td>
        ${hasKyat ? `<td class="r">${t.kyat ? f(t.kyat, 0) + KYAT : '—'}</td>` : ''}
      </tr>`;
    }).join('');
    const options = visible.map((i) => `<option value="${i}"${i === state.sel ? ' selected' : ''}>${esc(T[i].label)} ယူနစ် — ${f(T[i].n, 0)} လုံး</option>`).join('');

    bodyEl.innerHTML = `
      <div class="ti-kpis">
        <div class="ti-kpi" style="--accent:var(--blue-2)"><div class="lbl">လူဦးရေ စုစုပေါင်း</div><div class="val">${f(total, 0)}</div><div class="sub">${esc(d.month)}${d.missing ? ` · data မရှိ ${f(d.missing, 0)} လုံး` : ''}</div></div>
        <div class="ti-kpi" style="--accent:var(--gold)"><div class="lbl">ယူနစ် စုစုပေါင်း</div><div class="val">${f(sumUnit)}</div><div class="sub">ပျမ်းမျှ ${f(sumUnit / total)} ယူနစ်/ဦး</div></div>
        <div class="ti-kpi" style="--accent:var(--green-text)"><div class="lbl">ငွေ စုစုပေါင်း (ဘတ်)</div><div class="val">${baht(sumBaht)}</div><div class="sub">meter record cost မှ</div></div>
        ${hasKyat ? `<div class="ti-kpi" style="--accent:var(--pink-2)"><div class="lbl">ငွေ စုစုပေါင်း (ကျပ်)</div><div class="val">${f(sumKyat, 0)}</div><div class="sub">15 နဲ့စတဲ့ code များ</div></div>` : ''}
      </div>
      <div class="ti-stack">
        <div class="panel blue">
          <div class="panel-head">ယူနစ်အလွှာအလိုက် စာရင်း — ${esc(d.month)}</div>
          <div class="ti-scroll">
            <table class="ti-table" id="tiTierTable">
              <thead><tr><th>ယူနစ်အလွှာ</th><th>လူဦးရေ</th><th>ရာခိုင်နှုန်း</th><th>ယူနစ် စုစုပေါင်း</th><th>ငွေ စုစုပေါင်း (ဘတ်)</th>${hasKyat ? '<th>ငွေ စုစုပေါင်း (ကျပ်)</th>' : ''}</tr></thead>
              <tbody>${trs}</tbody>
              <tfoot><tr><td>စုစုပေါင်း</td><td>${f(total, 0)}</td><td>100%</td><td class="r">${f(sumUnit)}</td><td class="r">${baht(sumBaht)}</td>${hasKyat ? `<td class="r">${f(sumKyat, 0)}${KYAT}</td>` : ''}</tr></tfoot>
            </table>
          </div>
        </div>
        <div class="panel green" id="tiPick">
          <div class="panel-head">အလွှာတစ်ခုထဲက မီတာများ ကြည့်ရန်</div>
          <div class="panel-body">
            <div class="ti-controls">
              <label>အလွှာ <select id="tiSel">${options}</select></label>
              <input id="tiSearch" type="text" inputmode="numeric" autocomplete="off" maxlength="8" placeholder="Code ရှာရန်" value="${esc(state.q)}">
            </div>
            <div class="ti-reshead" id="tiResHead"></div>
            <div class="ti-scroll"><table class="ti-table" id="tiResTable"></table></div>
            <div class="ti-more" id="tiMore"></div>
          </div>
        </div>
      </div>`;
  }

  function renderResult() {
    const head = page.querySelector('#tiResHead'), table = page.querySelector('#tiResTable'), more = page.querySelector('#tiMore');
    if (!head) return;
    head.innerHTML = `ယူနစ် <b>${esc(state.sum.tiers[state.sel].label)}</b> အလွှာ — မီတာ <b>${f(state.total, 0)}</b> လုံး`;
    if (!state.rows.length) {
      table.innerHTML = '<tbody><tr><td style="padding:24px;color:var(--text-faint)">မီတာ မရှိပါ</td></tr></tbody>';
      more.innerHTML = '';
      return;
    }
    table.innerHTML = `
      <thead><tr><th>စဉ်</th><th>Code</th><th>အမည်</th><th>လိပ်စာ</th><th>လိုင်း</th><th>ယူနစ်</th><th>ကျသင့်ငွေ</th></tr></thead>
      <tbody>${state.rows.map((r, i) => `<tr>
        <td>${i + 1}</td>
        <td><b>${esc(r.code)}</b></td>
        <td class="l">${esc(r.name) || dash}</td>
        <td class="l">${esc(r.addr) || dash}</td>
        <td>${esc(r.line) || dash}</td>
        <td class="r">${f(r.unit)}</td>
        <td class="r">${r.cost === null ? dash : (r.kyat ? f(r.cost, 0) + KYAT : baht(r.cost))}</td>
      </tr>`).join('')}</tbody>`;
    more.innerHTML = state.rows.length < state.total
      ? `<button type="button" class="ti-act" id="tiMoreBtn">နောက်ထပ် ပြမည် (${f(state.rows.length, 0)} / ${f(state.total, 0)})</button>` : '';
  }

  /* ================= Events ================= */
  function syncRows() {
    page.querySelectorAll('#tiTierTable tbody tr').forEach((tr) => tr.classList.toggle('sel', Number(tr.dataset.i) === state.sel));
  }
  page.addEventListener('change', (e) => {
    if (e.target.id === 'tiSel') { state.sel = Number(e.target.value); syncRows(); loadMembers(true); }
  });
  page.addEventListener('input', (e) => {
    if (e.target.id === 'tiSearch') {
      state.q = e.target.value.replace(/\D/g, '').slice(0, 8);
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => loadMembers(true), 350);
    }
  });
  page.addEventListener('click', (e) => {
    const tr = e.target.closest('#tiTierTable tr.pick');
    if (tr) {
      state.sel = Number(tr.dataset.i);
      render(); loadMembers(true);
      page.querySelector('#tiPick').scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (e.target.closest('#tiMoreBtn')) loadMembers(false);
  });
})();

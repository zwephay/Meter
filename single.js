(function () {
  const nav = document.querySelector('nav.tabs');
  const main = document.querySelector('main');
  if (!nav || !main) return;

  /* ---- tab button ---- */
  const tab = document.createElement('button');
  tab.className = 'tab-btn active'; tab.id = 'tabSingle'; tab.type = 'button'; tab.dataset.perm = 'lookup';
  tab.textContent = 'Code တစ်ခု ရှာရန်';
  nav.appendChild(tab);

  /* ---- page ---- */
  const page = document.createElement('div');
  page.id = 'pageSingle';
  page.innerHTML = `
    <div class="search-row">
      <input id="codeInput" class="mono" type="text" inputmode="numeric" placeholder="မီတာ Code ထည့်ပါ (ဥပမာ - 176073)">
      <button id="searchBtn"><span>ရှာမည်</span></button>
    </div>
    <div class="hint" id="hintLine">Code ထည့်ပြီး Enter နှိပ်ပါ</div>

    <div id="stateBox" class="state-box">
      <div class="big"></div>
    </div>

    <div class="result" id="resultBox">
      <div class="layout-grid">

        <div class="panel green area-green">
          <div class="panel-head">မီတာဆိုင်ရာ အချက်အလက်</div>
          <div class="panel-body">
            <div class="kv code"><span class="k">Code</span><span class="v" id="fCode">—</span></div>
            <div class="kv"><span class="k">လိုင်းနံပါတ်</span><span class="v" id="fLine">—</span></div>
            <div class="kv"><span class="k">မီတာနံပါတ်</span><span class="v" id="fMeterNo">—</span></div>
            <div class="kv"><span class="k">Ratio</span><span class="v" id="fRatio">—</span></div>
            <div class="kv"><span class="k">အမည်</span><span class="v" id="fName">—</span></div>
            <div class="kv"><span class="k">လိပ်စာ</span><span class="v" id="fAddr">—</span></div>
          </div>
        </div>

        <div class="panel orange area-records">
          <div class="panel-head">Meter Records</div>
          <div class="table-scroll">
            <table>
              <thead><tr><th>လ</th><th>ယူနစ်</th><th>ကျသင့်ငွေ</th><th>ပေးဆောင်ရက်</th></tr></thead>
              <tbody id="recordsBody"></tbody>
            </table>
          </div>
          <div class="stat-strip">
            <div class="stat"><div class="lbl">Total</div><div class="val" id="recordsTotal">—</div></div>
            <div class="stat"><div class="lbl">Average</div><div class="val" id="recordsAverage">—</div></div>
          </div>
        </div>

        <div class="panel blue area-debt">
          <div class="panel-head">ကြွေးကျန်</div>
          <div class="table-scroll">
            <table>
              <thead><tr><th>လ</th><th>ကျသင့်ငွေ</th><th>ပေးဆောင်ရက်</th></tr></thead>
              <tbody id="debtBody"></tbody>
            </table>
          </div>
        </div>

        <div class="panel pink area-pink">
          <div class="panel-head">ယခုလ မီတာအချက်အလက်</div>
          <div class="panel-body">
            <div class="kv"><span class="k">ယခုလဖတ်ချက်</span><span class="v" id="fCurRead">—</span></div>
            <div class="kv"><span class="k">ယခင်လဖတ်ချက်</span><span class="v" id="fPrevRead">—</span></div>
            <div class="kv"><span class="k">ကွာခြားယူနစ်</span><span class="v" id="fUnitDiff">—</span></div>
            <div class="kv"><span class="k">ကျသင့်ငွေ</span><span class="v gold" id="fAmountDue">—</span></div>
            <div class="kv"><span class="k">ကြွေးကျန်</span><span class="v" id="fDebt">—</span></div>
          </div>
        </div>

        <div class="panel orange chart-panel area-graph">
          <div class="panel-head">ကျသင့်ငွေနှင့် လအလိုက် Graph</div>
          <div class="panel-body">
            <div id="costChartWrap" style="position:relative;"></div>
          </div>
        </div>

      </div>
    </div>`;
  main.appendChild(page);

  tab.addEventListener('click', () => showPage('single'));

  /* ================= Search ================= */
  async function runSearch() {
    const code = normCode(document.getElementById('codeInput').value);
    const stateBox = document.getElementById('stateBox');
    const resultBox = document.getElementById('resultBox');
    const btn = document.getElementById('searchBtn');

    if (!code) { return; }
    if (!/^\d{4,8}$/.test(code)) {
      stateBox.style.display = 'block'; stateBox.classList.add('error');
      stateBox.innerHTML = '<div class="big">Code မှားနေပါသည်</div>ဂဏန်း ၄ လုံးမှ ၈ လုံးအထိသာ ထည့်ပါ';
      return;
    }

    btn.disabled = true;
    btn.innerHTML = '<span class="spinner" style="display:inline-block;border-color:rgba(255,255,255,0.4);border-top-color:#fff;"></span>';
    resultBox.classList.remove('show');
    stateBox.style.display = 'block';
    stateBox.classList.remove('error');
    stateBox.innerHTML = `<div class="big">🔎 ရှာဖွေနေသည်...</div>Code ${esc(code)} ကို စစ်ဆေးနေပါသည်`;

    try {
      const data = await callApi(code);

      if (data.error) {
        stateBox.classList.add('error');
        stateBox.innerHTML = `<div class="big">${esc(errText(data.error))}</div>`;
        return;
      }
      if (!data.currentMeter) {
        stateBox.classList.add('error');
        stateBox.innerHTML = `<div class="big"> Code "${esc(code)}" မတွေ့ရှိပါ</div>Code ကို ပြန်စစ်ပေးပါ`;
        return;
      }

      const cmHeader = data.currentMeter.header;
      const cmRow = data.currentMeter.row;
      const get = (name) => {
        const idx = headerIndex(cmHeader, name);
        return idx >= 0 ? cmRow[idx] : '';
      };

      document.getElementById('fCode').textContent = code;
      document.getElementById('fName').textContent = get('အမည်') || '—';
      document.getElementById('fAddr').textContent = get('နေရပ်လိပ်စာ') || '—';
      document.getElementById('fLine').textContent = get('လိုင်းနံပါတ်') || '—';
      document.getElementById('fMeterNo').textContent = get('မီတာနံပါတ်') || '—';
      document.getElementById('fRatio').textContent = get('မြှောက်ကိန်း') || '—';

      document.getElementById('fCurRead').textContent = fmtNum(get('ယခုလဖတ်'));
      document.getElementById('fPrevRead').textContent = fmtNum(get('ယခင်လဖတ်'));
      document.getElementById('fUnitDiff').textContent = fmtNum(get('သုံးစွဲယူနစ်(1)'));
      animateNumber(document.getElementById('fAmountDue'), get('သင့်ငွေ(ROUND)') || 0, BAHT);

      const debtVal = Number(get('ကြွေးကျန်')) || 0;
      const debtEl = document.getElementById('fDebt');
      debtEl.className = 'v ' + (debtVal > 0 ? 'red' : 'green');
      animateNumber(debtEl, debtVal);

      const unitHeader = data.unit ? data.unit.header : [];
      const unitRow = data.unit ? data.unit.row : null;
      const costRow = data.cost ? data.cost.row : null;
      const paidRow = data.paidDate ? data.paidDate.row : null;
      const months = unitHeader.slice(1);

      const recBody = document.getElementById('recordsBody');
      recBody.innerHTML = '';
      let total = 0, countedMonths = 0;
      const costSeries = [];
      months.forEach((m, i) => {
        const u = unitRow ? unitRow[i + 1] : '';
        const c = costRow ? costRow[i + 1] : '';
        const p = paidRow ? paidRow[i + 1] : '';
        costSeries.push(c);
        if (c !== '' && !isNaN(Number(c))) { total += Number(c); countedMonths++; }
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td class="label-cell">${esc(m)}</td>
          <td>${u === '' ? '<span class="empty-cell">—</span>' : fmtNum(u)}</td>
          <td>${c === '' ? '<span class="empty-cell">—</span>' : fmtBaht(c)}</td>
          <td>${p === '' ? '<span class="empty-cell">—</span>' : esc(p)}</td>`;
        recBody.appendChild(tr);
      });
      const avg = countedMonths ? total / countedMonths : 0;
      animateNumber(document.getElementById('recordsTotal'), total, BAHT);
      animateNumber(document.getElementById('recordsAverage'), Math.round(avg), BAHT);
      renderTrendChart(document.getElementById('costChartWrap'), months, costSeries, '#f0aa6e', '#d47b39', 'costGrad');

      const debtCostHeader = data.debtCost ? data.debtCost.header : [];
      const debtCostRow = data.debtCost ? data.debtCost.row : null;
      const debtPaidRow = data.debtPaidDate ? data.debtPaidDate.row : null;
      const debtMonths = debtCostHeader.slice(1);

      const debtBody = document.getElementById('debtBody');
      debtBody.innerHTML = '';
      debtMonths.forEach((m, i) => {
        const c = debtCostRow ? debtCostRow[i + 1] : '';
        const p = debtPaidRow ? debtPaidRow[i + 1] : '';
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td class="label-cell">${esc(m)}</td>
          <td>${c === '' ? '<span class="empty-cell">—</span>' : fmtBaht(c)}</td>
          <td>${p === '' ? '<span class="empty-cell">—</span>' : esc(p)}</td>`;
        debtBody.appendChild(tr);
      });

      page.querySelectorAll('.panel').forEach((p) => {
        p.style.animation = 'none'; void p.offsetWidth; p.style.animation = '';
      });

      stateBox.style.display = 'none';
      resultBox.classList.add('show');

    } catch (err) {
      console.error(err);
      stateBox.classList.add('error');
      stateBox.innerHTML = `<div class="big">⚠ ချိတ်ဆက်၍ မရပါ</div>Network / Apps Script ကို ပြန်စစ်ပေးပါ`;
    } finally {
      btn.disabled = false; btn.innerHTML = '<span>ရှာမည်</span>';
    }
  }

  document.getElementById('searchBtn').addEventListener('click', runSearch);
  document.getElementById('codeInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') runSearch(); });
})();

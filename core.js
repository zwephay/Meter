(function () {
  if (window.top !== window.self) 
(function () {
  if (window.top !== window.self) {
    try { window.top.location = window.self.location; } catch (e) 
  const s = document.getElementById('antiClickjack');
  if (s) s.remove();
})();

const CONFIG = {
  SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbxaTwdmyYF4aIbVEuL2FIAnwN_7qUQnHwHSXpN910CdFCWWAIZ-bv7J3mwD6FFerjFE2Q/exec'
};

var secretKey = '';

function normCode(v){ return String(v ?? '').trim().replace(/\.0+$/,''); }
function headerIndex(headerRow, needle){ return headerRow.findIndex(h => (h||'').toString().trim() === needle); }
function fmtNum(v){
  if (v === undefined || v === null || v === '') return '—';
  const n = Number(v);
  if (isNaN(n)) return v;
  return n.toLocaleString('en-US', {maximumFractionDigits: 3});
}
function esc(s){
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
const BAHT = '฿';
function fmtBaht(v){
  const f = fmtNum(v);
  return f === '—' || isNaN(Number(v)) ? f : BAHT + f;
}
function animateNumber(el, target, prefix = ''){
  const n = Number(target);
  if (isNaN(n)){ el.textContent = target === '' ? '—' : target; return; }
  const dur = 700;
  const t0 = performance.now();
  function step(t){
    const p = Math.min(1, (t - t0) / dur);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = prefix + (n * eased).toLocaleString('en-US', {maximumFractionDigits: 0});
    if (p < 1) requestAnimationFrame(step);
    else el.textContent = prefix + n.toLocaleString('en-US', {maximumFractionDigits: 3});
  }
  requestAnimationFrame(step);
}

function errText(code){
  const m = {
    unauthorized: 'Session သက်တမ်းကုန်သွားပါပြီ — ပြန်ဝင်ပါ',
    forbidden: 'ဒီလုပ်ဆောင်ချက်ကို သုံးခွင့် မရှိပါ',
    rate_limited: 'တောင်းဆိုမှု များလွန်းနေပါသည် — ခဏစောင့်ပြီး ပြန်ကြိုးစားပါ',
    quota: 'ယနေ့ ကြည့်ခွင့်ရှိတဲ့ ပမာဏ ပြည့်သွားပါပြီ — မနက်ဖြန် ပြန်ကြိုးစားပါ',
    must_change_password: 'Password အသစ် အရင်ပြောင်းပါ',
    bad_request: 'ထည့်သွင်းတဲ့ အချက်အလက် မှန်ကန်မှု မရှိပါ',
    range_too_long: 'ရက်အပိုင်းအခြား များလွန်းနေပါသည် (အများဆုံး ၃၆၆ ရက်)',
    too_many_rows: 'ရလဒ် များလွန်းနေပါသည် — ရက်အပိုင်းအခြားကို ကျဉ်းပါ',
    sheet_missing: 'လိုအပ်တဲ့ Sheet ကို မတွေ့ပါ',
    not_available: 'ဒီလုပ်ဆောင်ချက်ကို Server မှာ မထည့်ရသေးပါ',
    not_setup: 'Server ကို မစီစဉ်ရသေးပါ (Owner က Security Setup လုပ်ရန်)',
    server_error: 'Server မှာ အမှားတစ်ခု ဖြစ်သွားပါသည်'
  };
  return m[code] || 'အမှားတစ်ခု ဖြစ်သွားပါသည်';
}

function buildSmoothPath(points){
  if (points.length < 2) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++){
    const p0 = points[i === 0 ? i : i - 1];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2 < points.length ? i + 2 : i + 1];
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  return d;
}

function renderTrendChart(wrapEl, labels, values, colorA, colorB, gradId){
  wrapEl.innerHTML = '';
  const pts = [];
  labels.forEach((l, i) => { if (values[i] !== '' && values[i] !== null && !isNaN(Number(values[i]))) pts.push({ label: l, value: Number(values[i]) }); });

  if (pts.length === 0){
    wrapEl.innerHTML = '<div class="chart-empty">မှတ်တမ်း မရှိသေးပါ</div>';
    return;
  }

  const W = 600, H = 130, padL = 6, padR = 6, padT = 10, padB = 20;
  const innerW = W - padL - padR, innerH = H - padT - padB;
  const maxV = Math.max(...pts.map(p => p.value), 1);
  const minV = Math.min(0, ...pts.map(p => p.value));
  const range = (maxV - minV) || 1;

  const coords = pts.map((p, i) => ({
    x: padL + (pts.length === 1 ? innerW / 2 : (i / (pts.length - 1)) * innerW),
    y: padT + innerH - ((p.value - minV) / range) * innerH,
    label: p.label, value: p.value
  }));

  const linePath = buildSmoothPath(coords);
  const areaPath = `${linePath} L ${coords[coords.length-1].x.toFixed(2)} ${padT+innerH} L ${coords[0].x.toFixed(2)} ${padT+innerH} Z`;

  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.setAttribute('class', 'chart-svg');
  svg.setAttribute('preserveAspectRatio', 'none');

  svg.innerHTML = `
    <defs>
      <linearGradient id="${esc(gradId)}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${esc(colorA)}" stop-opacity="0.35"/>
        <stop offset="100%" stop-color="${esc(colorA)}" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <path d="${areaPath}" fill="url(#${esc(gradId)})" stroke="none"></path>
    <path d="${linePath}" fill="none" stroke="${esc(colorB)}" stroke-width="2.4" stroke-linecap="round" class="chart-line"></path>
  `;

  coords.forEach((c, i) => {
    const dot = document.createElementNS(svgNS, 'circle');
    dot.setAttribute('cx', c.x); dot.setAttribute('cy', c.y); dot.setAttribute('r', 3.6);
    dot.setAttribute('fill', '#fff'); dot.setAttribute('stroke', colorB); dot.setAttribute('stroke-width', '2');
    dot.setAttribute('class', 'chart-dot');
    dot.style.animationDelay = (i * 0.05) + 's';
    dot.addEventListener('mouseenter', (e) => showTooltip(wrapEl, e, c));
    dot.addEventListener('mouseleave', () => hideTooltip(wrapEl));
    svg.appendChild(dot);

    if (i === 0 || i === coords.length - 1 || coords.length <= 6 || i % Math.ceil(coords.length / 6) === 0){
      const t = document.createElementNS(svgNS, 'text');
      t.setAttribute('x', c.x); t.setAttribute('y', H - 4);
      t.setAttribute('text-anchor', i === 0 ? 'start' : (i === coords.length-1 ? 'end' : 'middle'));
      t.setAttribute('class', 'chart-tick');
      t.textContent = c.label;
      svg.appendChild(t);
    }
  });

  const tooltip = document.createElement('div');
  tooltip.className = 'tt';
  wrapEl.appendChild(tooltip);
  wrapEl.appendChild(svg);
}

function showTooltip(wrapEl, evt, c){
  const tt = wrapEl.querySelector('.tt');
  const svg = wrapEl.querySelector('svg');
  const rect = svg.getBoundingClientRect();
  const wrapRect = wrapEl.getBoundingClientRect();
  const scaleX = rect.width / 600;
  const scaleY = rect.height / 130;
  tt.style.left = (rect.left - wrapRect.left + c.x * scaleX) + 'px';
  tt.style.top = (rect.top - wrapRect.top + c.y * scaleY) + 'px';
  tt.textContent = `${c.label} · ${BAHT}${c.value.toLocaleString('en-US')}`;
  tt.classList.add('show');
}
function hideTooltip(wrapEl){ wrapEl.querySelector('.tt').classList.remove('show'); }


function showPage(which){
  const multi = which === 'multi';
  const target = document.getElementById(multi ? 'pageMulti' : 'pageSingle');
  const mainEl = document.querySelector('main');
  if (!target || !mainEl) return;
  [...mainEl.children].forEach((el) => { el.style.display = el === target ? '' : 'none'; });

  const ts = document.getElementById('tabSingle');
  const tm = document.getElementById('tabMulti');
  if (ts) ts.classList.toggle('active', !multi);
  if (tm) tm.classList.toggle('active', multi);

  const focusEl = document.getElementById(multi ? 'multiInput' : 'codeInput');
  if (focusEl) focusEl.focus();
}

(function () {
  const nativeFetch = window.fetch.bind(window);
  const IDLE_MS = 20 * 60 * 1000;        
  const WARN_MS = 60 * 1000;            

  let token = '';
  let user = null;
  let expiresAt = 0;
  let lastActivity = Date.now();
  let loggingOut = false;

  const $ = (id) => document.getElementById(id);

  const CACHEABLE = ['simData', 'monthly', 'debtSummary', 'losses', 'zero', 'zeroMembers', 'tiers', 'tierMembers', 'daily'];
  const cache = new Map();
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b && /Refresh|ပြန်ယူ/.test(b.textContent)) cache.clear();
  }, true);
  function api(action, params) {
    if (CACHEABLE.indexOf(action) < 0) return rawApi(action, params);
    const key = action + JSON.stringify(Object.entries(params || {}).map(([k, v]) => [k, String(v)]).sort());
    const hit = cache.get(key);
    if (hit && Date.now() - hit.at < 600000) return hit.p;
    const p = rawApi(action, params);
    cache.set(key, { at: Date.now(), p: p });
    p.then((d) => { if (!d || d.error) cache.delete(key); }, () => cache.delete(key));
    return p;
  }

  async function rawApi(action, params) {
    const body = Object.assign({}, params || {}, { action: action });
    if (token) body.token = token;
    let res;
    try {
      res = await nativeFetch(CONFIG.SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(body),
        cache: 'no-store',
        referrerPolicy: 'no-referrer'
      });
    } catch (e) { throw new Error('network'); }
    if (!res.ok) throw new Error('http_' + res.status);
    let data;
    try { data = await res.json(); } catch (e) { throw new Error('bad_response'); }
    if (data && data.error === 'unauthorized' && action !== 'login' && action !== 'logout') forceLogout('expired');
    return data;
  }
  window.api = api;
  window.callApi = (code) => api('lookup', { code: normCode(code) });


  window.fetch = function (input, init) {
    const url = typeof input === 'string' ? input : (input && input.url) || '';
    if (url.indexOf(CONFIG.SCRIPT_URL + '?') === 0) {
      const params = {};
      new URL(url).searchParams.forEach((v, k) => { if (k !== 'key') params[k] = v; });
      const action = params.action || (params.code ? 'lookup' : '');
      delete params.action;
      return api(action, params).then((data) => new Response(JSON.stringify(data), { status: 200, headers: { 'Content-Type': 'application/json' } }));
    }
    return nativeFetch(input, init);
  };

  window.hasPerm = (action) => !!(user && user.perms && user.perms.indexOf(action) >= 0);
  window.currentUser = () => (user ? { name: user.name, role: user.role } : null);

  function forceLogout(reason) {
    if (loggingOut) return;
    loggingOut = true;
    try { sessionStorage.setItem('ml_reason', reason || ''); } catch (e) {}
    token = ''; user = null;
    location.reload();                         
  }
  async function logout() {
    if (loggingOut) return;
    try { await Promise.race([api('logout'), new Promise((r) => setTimeout(r, 2500))]); } catch (e) {}
    forceLogout('');
  }
  window.forceLogout = forceLogout;


  function touch() { lastActivity = Date.now(); const w = $('idleWarn'); if (w) w.hidden = true; }
  ['mousemove', 'keydown', 'click', 'touchstart', 'scroll'].forEach((ev) => document.addEventListener(ev, () => { if (user) touch(); }, { passive: true }));
  setInterval(() => {
    if (!user) return;
    const idle = Date.now() - lastActivity;
    if (idle >= IDLE_MS || Date.now() >= expiresAt) { forceLogout(idle >= IDLE_MS ? 'idle' : 'expired'); return; }
    const w = $('idleWarn');
    if (w) w.hidden = !(IDLE_MS - idle <= WARN_MS);
  }, 5000);


  const loginScreen = $('loginScreen'), loginCard = $('loginCard'), loginBtn = $('loginBtn');
  const loginError = $('loginError'), appEl = $('app');
  const userInput = $('userInput'), pwInput = $('pwInput');

  function showLoginError(msg) {
    loginError.textContent = msg;
    loginError.classList.add('show');
    loginCard.classList.remove('shake'); void loginCard.offsetWidth; loginCard.classList.add('shake');
  }

  $('eyeToggle').addEventListener('click', () => {
    pwInput.type = pwInput.type === 'password' ? 'text' : 'password';
    $('eyeToggle').textContent = pwInput.type === 'password' ? '👁' : '🙈';
  });

  async function attemptLogin() {
    const u = userInput.value.trim(), p = pwInput.value;
    if (!u || !p) { showLoginError('Username နဲ့ Password ထည့်ပါ'); return; }
    loginBtn.classList.add('loading'); loginBtn.disabled = true; loginError.classList.remove('show');
    try {
      const r = await api('login', { username: u, password: p });
      pwInput.value = '';                              
      if (r.error === 'invalid') showLoginError('Username သို့မဟုတ် Password မှားနေပါသည်');
      else if (r.error === 'locked') showLoginError('မှားလွန်းလို့ ခဏပိတ်ထားပါသည် — ' + Math.max(1, Math.ceil((r.retryAfter || 900) / 60)) + ' မိနစ်ခန့် စောင့်ပါ');
      else if (r.error) showLoginError(errText(r.error));
      else if (r.token) { onLoggedIn(r); }
      else showLoginError(errText('server_error'));
    } catch (e) {
      showLoginError('ချိတ်ဆက်၍ မရပါ — Internet စစ်ပါ');
    } finally {
      loginBtn.classList.remove('loading'); loginBtn.disabled = false;
    }
  }
  $('loginForm').addEventListener('submit', (e) => { e.preventDefault(); attemptLogin(); });

  function applyUserUI() {
    $('userChip').textContent = user.name + ' · ' + user.role;
    document.querySelectorAll('.tab-btn[data-perm]').forEach((b) => { b.style.display = window.hasPerm(b.dataset.perm) ? '' : 'none'; });
    // Watermark — screenshot ပေါက်ကြားရင် ဘယ်သူ့ဆီက ဆိုတာ ခြေရာခံနိုင်ဖို့
    const d = new Date(), stamp = d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear();
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="280" height="170"><text x="20" y="100" transform="rotate(-24 140 85)" font-family="monospace" font-size="15" fill="#000">'
      + esc(user.name) + ' · ' + stamp + '</text></svg>';
    $('wm').style.backgroundImage = 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")';
  }

  function onLoggedIn(r) {
    token = r.token; user = r.user; expiresAt = Date.now() + (r.expiresIn || 21600) * 1000;
    secretKey = 'session';
    touch();
    applyUserUI();
    loginScreen.classList.add('hide');
    appEl.classList.add('show');
    if (user.mustChange) openPwModal(true);
    else { const ci = $('codeInput'); if (ci) ci.focus(); }
  }

  $('logoutBtn').addEventListener('click', logout);

  /* ---- Password ပြောင်းတဲ့ modal ---- */
  const modal = $('pwModal'), cpCur = $('cpCurrent'), cpNew = $('cpNew'), cpConf = $('cpConfirm');
  const cpErr = $('cpError'), cpMeter = $('cpMeter'), cpHint = $('cpHint');
  let forced = false;

  const REASON = {
    too_short: 'Password တိုလွန်းပါသည် (အနည်းဆုံး ၁၂ လုံး)',
    too_long: 'Password ရှည်လွန်းပါသည်',
    contains_name: 'Password ထဲမှာ Username မပါရပါ',
    common: 'လွယ်ကူတဲ့ စကားလုံး (ဥပမာ password၊ အဖွဲ့အမည်) မပါရပါ',
    too_weak: 'အကြီး၊ အသေး၊ ဂဏန်း၊ သင်္ကေတ ၃ မျိုးရောပါ (သို့) စကားစု ၂၀ လုံးကျော် သုံးပါ',
    same_as_old: 'Password အဟောင်းနဲ့ မတူရပါ'
  };

  function strength(pw) {
    const classes = (/[a-z]/.test(pw) ? 1 : 0) + (/[A-Z]/.test(pw) ? 1 : 0) + (/[0-9]/.test(pw) ? 1 : 0) + (/[^A-Za-z0-9]/.test(pw) ? 1 : 0);
    let s = 0;
    if (pw.length >= 12) s++;
    if (pw.length >= 16) s++;
    if (classes >= 3) s++;
    if (pw.length >= 20) s++;
    return Math.min(s, 4);
  }
  cpNew.addEventListener('input', () => {
    const s = strength(cpNew.value);
    cpMeter.style.width = (s * 25) + '%';
    cpMeter.style.background = ['#b3423f', '#b3423f', '#d47b39', '#5c9740', '#3f7a2c'][s];
    cpHint.textContent = cpNew.value ? ['အားနည်းလွန်း', 'အားနည်း', 'အသင့်အတင့်', 'ကောင်း', 'အလွန်ကောင်း'][s] : '';
  });

  function openPwModal(isForced) {
    forced = !!isForced;
    $('pwModalHint').textContent = forced
      ? 'ပထမဆုံး ဝင်ရောက်မှုဖြစ်လို့ Password အသစ် ပြောင်းရပါမယ်။'
      : 'Password အသစ်ကို အနည်းဆုံး ၁၂ လုံး၊ အကြီး/အသေး/ဂဏန်း/သင်္ကေတ ၃ မျိုးရော ထားပါ။';
    $('cpCancel').hidden = forced;
    cpCur.value = cpNew.value = cpConf.value = ''; cpErr.textContent = ''; cpMeter.style.width = '0'; cpHint.textContent = '';
    modal.hidden = false;
    cpCur.focus();
  }
  $('pwBtn').addEventListener('click', () => openPwModal(false));
  $('cpCancel').addEventListener('click', () => { if (!forced) modal.hidden = true; });
  $('cpSave').addEventListener('click', async () => {
    cpErr.textContent = '';
    if (!cpCur.value || !cpNew.value) { cpErr.textContent = 'အကွက်အားလုံး ဖြည့်ပါ'; return; }
    if (cpNew.value !== cpConf.value) { cpErr.textContent = 'Password အသစ် နှစ်ခု မတူပါ'; return; }
    $('cpSave').disabled = true;
    try {
      const r = await api('changePassword', { current: cpCur.value, next: cpNew.value });
      if (r.error === 'invalid') cpErr.textContent = 'လက်ရှိ Password မှားနေပါသည်';
      else if (r.error === 'locked') cpErr.textContent = 'မှားလွန်းလို့ ခဏပိတ်ထားပါသည်';
      else if (r.error === 'weak_password') cpErr.textContent = REASON[r.reason] || 'Password အားနည်းပါသည်';
      else if (r.error) cpErr.textContent = errText(r.error);
      else if (r.token) {
        token = r.token; user = r.user; expiresAt = Date.now() + (r.expiresIn || 21600) * 1000;
        cpCur.value = cpNew.value = cpConf.value = '';
        modal.hidden = true; forced = false; touch();
        const ci = $('codeInput'); if (ci) ci.focus();
      }
    } catch (e) { cpErr.textContent = 'ချိတ်ဆက်၍ မရပါ'; }
    finally { $('cpSave').disabled = false; }
  });

  /* ---- စာမျက်နှာ ပြန်ဖွင့်တဲ့အခါ logout အကြောင်းရင်း ပြ ---- */
  try {
    const why = sessionStorage.getItem('ml_reason');
    sessionStorage.removeItem('ml_reason');
    if (why === 'idle') showLoginError('မလှုပ်ရှားတာ ကြာလို့ လုံခြုံရေးအတွက် Logout လုပ်လိုက်ပါသည်');
    else if (why === 'expired') showLoginError('Session သက်တမ်းကုန်သွားပါပြီ — ပြန်ဝင်ပါ');
  } catch (e) {}
})();

    try { window.top.location = window.self.location; } catch (e) { /* နောက်ထပ် မလုပ်နိုင်ရင် စာမျက်နှာ ဖျောက်ထားမယ် */ }
    return;
  }
  const s = document.getElementById('antiClickjack');
  if (s) s.remove();
})();

const CONFIG = {
  SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbxaTwdmyYF4aIbVEuL2FIAnwN_7qUQnHwHSXpN910CdFCWWAIZ-bv7J3mwD6FFerjFE2Q/exec'
};
/* မူလ module (code-guide.js, rate-sim.js, monthly.js) တွေ မပျက်အောင် ထားတဲ့ နာမည် — တကယ့် token မဟုတ်ပါ */
var secretKey = '';

/* ---------- Helper functions (module အားလုံး သုံးတယ်) ---------- */
function normCode(v){ return String(v ?? '').trim().replace(/\.0+$/,''); }
function headerIndex(headerRow, needle){ return headerRow.findIndex(h => (h||'').toString().trim() === needle); }
function fmtNum(v){
  if (v === undefined || v === null || v === '') return '—';
  const n = Number(v);
  if (isNaN(n)) return v;
  return n.toLocaleString('en-US', {maximumFractionDigits: 3});
}
function esc(s){
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
const BAHT = '฿';
function fmtBaht(v){
  const f = fmtNum(v);
  return f === '—' || isNaN(Number(v)) ? f : BAHT + f;
}
function animateNumber(el, target, prefix = ''){
  const n = Number(target);
  if (isNaN(n)){ el.textContent = target === '' ? '—' : target; return; }
  const dur = 700;
  const t0 = performance.now();
  function step(t){
    const p = Math.min(1, (t - t0) / dur);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = prefix + (n * eased).toLocaleString('en-US', {maximumFractionDigits: 0});
    if (p < 1) requestAnimationFrame(step);
    else el.textContent = prefix + n.toLocaleString('en-US', {maximumFractionDigits: 3});
  }
  requestAnimationFrame(step);
}

/** Server က ပြန်လာတဲ့ error code → မြန်မာစာ */
function errText(code){
  const m = {
    unauthorized: 'Session သက်တမ်းကုန်သွားပါပြီ — ပြန်ဝင်ပါ',
    forbidden: 'ဒီလုပ်ဆောင်ချက်ကို သုံးခွင့် မရှိပါ',
    rate_limited: 'တောင်းဆိုမှု များလွန်းနေပါသည် — ခဏစောင့်ပြီး ပြန်ကြိုးစားပါ',
    quota: 'ယနေ့ ကြည့်ခွင့်ရှိတဲ့ ပမာဏ ပြည့်သွားပါပြီ — မနက်ဖြန် ပြန်ကြိုးစားပါ',
    must_change_password: 'Password အသစ် အရင်ပြောင်းပါ',
    bad_request: 'ထည့်သွင်းတဲ့ အချက်အလက် မှန်ကန်မှု မရှိပါ',
    range_too_long: 'ရက်အပိုင်းအခြား များလွန်းနေပါသည် (အများဆုံး ၃၆၆ ရက်)',
    too_many_rows: 'ရလဒ် များလွန်းနေပါသည် — ရက်အပိုင်းအခြားကို ကျဉ်းပါ',
    sheet_missing: 'လိုအပ်တဲ့ Sheet ကို မတွေ့ပါ',
    not_available: 'ဒီလုပ်ဆောင်ချက်ကို Server မှာ မထည့်ရသေးပါ',
    not_setup: 'Server ကို မစီစဉ်ရသေးပါ (Owner က Security Setup လုပ်ရန်)',
    server_error: 'Server မှာ အမှားတစ်ခု ဖြစ်သွားပါသည်'
  };
  return m[code] || 'အမှားတစ်ခု ဖြစ်သွားပါသည်';
}

/* ---------- Chart helpers (single.js သုံးတယ်) ---------- */
function buildSmoothPath(points){
  if (points.length < 2) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++){
    const p0 = points[i === 0 ? i : i - 1];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2 < points.length ? i + 2 : i + 1];
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  return d;
}

function renderTrendChart(wrapEl, labels, values, colorA, colorB, gradId){
  wrapEl.innerHTML = '';
  const pts = [];
  labels.forEach((l, i) => { if (values[i] !== '' && values[i] !== null && !isNaN(Number(values[i]))) pts.push({ label: l, value: Number(values[i]) }); });

  if (pts.length === 0){
    wrapEl.innerHTML = '<div class="chart-empty">မှတ်တမ်း မရှိသေးပါ</div>';
    return;
  }

  const W = 600, H = 130, padL = 6, padR = 6, padT = 10, padB = 20;
  const innerW = W - padL - padR, innerH = H - padT - padB;
  const maxV = Math.max(...pts.map(p => p.value), 1);
  const minV = Math.min(0, ...pts.map(p => p.value));
  const range = (maxV - minV) || 1;

  const coords = pts.map((p, i) => ({
    x: padL + (pts.length === 1 ? innerW / 2 : (i / (pts.length - 1)) * innerW),
    y: padT + innerH - ((p.value - minV) / range) * innerH,
    label: p.label, value: p.value
  }));

  const linePath = buildSmoothPath(coords);
  const areaPath = `${linePath} L ${coords[coords.length-1].x.toFixed(2)} ${padT+innerH} L ${coords[0].x.toFixed(2)} ${padT+innerH} Z`;

  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.setAttribute('class', 'chart-svg');
  svg.setAttribute('preserveAspectRatio', 'none');

  svg.innerHTML = `
    <defs>
      <linearGradient id="${esc(gradId)}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${esc(colorA)}" stop-opacity="0.35"/>
        <stop offset="100%" stop-color="${esc(colorA)}" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <path d="${areaPath}" fill="url(#${esc(gradId)})" stroke="none"></path>
    <path d="${linePath}" fill="none" stroke="${esc(colorB)}" stroke-width="2.4" stroke-linecap="round" class="chart-line"></path>
  `;

  coords.forEach((c, i) => {
    const dot = document.createElementNS(svgNS, 'circle');
    dot.setAttribute('cx', c.x); dot.setAttribute('cy', c.y); dot.setAttribute('r', 3.6);
    dot.setAttribute('fill', '#fff'); dot.setAttribute('stroke', colorB); dot.setAttribute('stroke-width', '2');
    dot.setAttribute('class', 'chart-dot');
    dot.style.animationDelay = (i * 0.05) + 's';
    dot.addEventListener('mouseenter', (e) => showTooltip(wrapEl, e, c));
    dot.addEventListener('mouseleave', () => hideTooltip(wrapEl));
    svg.appendChild(dot);

    if (i === 0 || i === coords.length - 1 || coords.length <= 6 || i % Math.ceil(coords.length / 6) === 0){
      const t = document.createElementNS(svgNS, 'text');
      t.setAttribute('x', c.x); t.setAttribute('y', H - 4);
      t.setAttribute('text-anchor', i === 0 ? 'start' : (i === coords.length-1 ? 'end' : 'middle'));
      t.setAttribute('class', 'chart-tick');
      t.textContent = c.label;
      svg.appendChild(t);
    }
  });

  const tooltip = document.createElement('div');
  tooltip.className = 'tt';
  wrapEl.appendChild(tooltip);
  wrapEl.appendChild(svg);
}

function showTooltip(wrapEl, evt, c){
  const tt = wrapEl.querySelector('.tt');
  const svg = wrapEl.querySelector('svg');
  const rect = svg.getBoundingClientRect();
  const wrapRect = wrapEl.getBoundingClientRect();
  const scaleX = rect.width / 600;
  const scaleY = rect.height / 130;
  tt.style.left = (rect.left - wrapRect.left + c.x * scaleX) + 'px';
  tt.style.top = (rect.top - wrapRect.top + c.y * scaleY) + 'px';
  tt.textContent = `${c.label} · ${BAHT}${c.value.toLocaleString('en-US')}`;
  tt.classList.add('show');
}
function hideTooltip(wrapEl){ wrapEl.querySelector('.tt').classList.remove('show'); }

/* ---------- Page switch (single / multi) ---------- */
function showPage(which){
  const multi = which === 'multi';
  const target = document.getElementById(multi ? 'pageMulti' : 'pageSingle');
  const mainEl = document.querySelector('main');
  if (!target || !mainEl) return;
  [...mainEl.children].forEach((el) => { el.style.display = el === target ? '' : 'none'; });

  const ts = document.getElementById('tabSingle');
  const tm = document.getElementById('tabMulti');
  if (ts) ts.classList.toggle('active', !multi);
  if (tm) tm.classList.toggle('active', multi);

  const focusEl = document.getElementById(multi ? 'multiInput' : 'codeInput');
  if (focusEl) focusEl.focus();
}


(function () {
  const nativeFetch = window.fetch.bind(window);
  const IDLE_MS = 20 * 60 * 1000;        
  const WARN_MS = 60 * 1000;            

  let token = '';
  let user = null;
  let expiresAt = 0;
  let lastActivity = Date.now();
  let loggingOut = false;

  const $ = (id) => document.getElementById(id);

  async function api(action, params) {
    const body = Object.assign({}, params || {}, { action: action });
    if (token) body.token = token;
    let res;
    try {
      res = await nativeFetch(CONFIG.SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(body),
        cache: 'no-store',
        referrerPolicy: 'no-referrer'
      });
    } catch (e) { throw new Error('network'); }
    if (!res.ok) throw new Error('http_' + res.status);
    let data;
    try { data = await res.json(); } catch (e) { throw new Error('bad_response'); }
    if (data && data.error === 'unauthorized' && action !== 'login' && action !== 'logout') forceLogout('expired');
    return data;
  }
  window.api = api;
  window.callApi = (code) => api('lookup', { code: normCode(code) });

  window.fetch = function (input, init) {
    const url = typeof input === 'string' ? input : (input && input.url) || '';
    if (url.indexOf(CONFIG.SCRIPT_URL + '?') === 0) {
      const params = {};
      new URL(url).searchParams.forEach((v, k) => { if (k !== 'key') params[k] = v; });
      const action = params.action || (params.code ? 'lookup' : '');
      delete params.action;
      return api(action, params).then((data) => new Response(JSON.stringify(data), { status: 200, headers: { 'Content-Type': 'application/json' } }));
    }
    return nativeFetch(input, init);
  };

  window.hasPerm = (action) => !!(user && user.perms && user.perms.indexOf(action) >= 0);
  window.currentUser = () => (user ? { name: user.name, role: user.role } : null);

  /* ---- Logout ---- */
  function forceLogout(reason) {
    if (loggingOut) return;
    loggingOut = true;
    try { sessionStorage.setItem('ml_reason', reason || ''); } catch (e) {}
    token = ''; user = null;
    location.reload();                         
  async function logout() {
    if (loggingOut) return;
    try { await Promise.race([api('logout'), new Promise((r) => setTimeout(r, 2500))]); } catch (e) {}
    forceLogout('');
  }
  window.forceLogout = forceLogout;

  function touch() { lastActivity = Date.now(); const w = $('idleWarn'); if (w) w.hidden = true; }
  ['mousemove', 'keydown', 'click', 'touchstart', 'scroll'].forEach((ev) => document.addEventListener(ev, () => { if (user) touch(); }, { passive: true }));
  setInterval(() => {
    if (!user) return;
    const idle = Date.now() - lastActivity;
    if (idle >= IDLE_MS || Date.now() >= expiresAt) { forceLogout(idle >= IDLE_MS ? 'idle' : 'expired'); return; }
    const w = $('idleWarn');
    if (w) w.hidden = !(IDLE_MS - idle <= WARN_MS);
  }, 5000);

  /* ---- Login UI ---- */
  const loginScreen = $('loginScreen'), loginCard = $('loginCard'), loginBtn = $('loginBtn');
  const loginError = $('loginError'), appEl = $('app');
  const userInput = $('userInput'), pwInput = $('pwInput');

  function showLoginError(msg) {
    loginError.textContent = msg;
    loginError.classList.add('show');
    loginCard.classList.remove('shake'); void loginCard.offsetWidth; loginCard.classList.add('shake');
  }

  $('eyeToggle').addEventListener('click', () => {
    pwInput.type = pwInput.type === 'password' ? 'text' : 'password';
    $('eyeToggle').textContent = pwInput.type === 'password' ? '👁' : '🙈';
  });

  async function attemptLogin() {
    const u = userInput.value.trim(), p = pwInput.value;
    if (!u || !p) { showLoginError('Username နဲ့ Password ထည့်ပါ'); return; }
    loginBtn.classList.add('loading'); loginBtn.disabled = true; loginError.classList.remove('show');
    try {
      const r = await api('login', { username: u, password: p });
      pwInput.value = '';                               // password ကို ချက်ချင်း ဖျက်
      if (r.error === 'invalid') showLoginError('Username သို့မဟုတ် Password မှားနေပါသည်');
      else if (r.error === 'locked') showLoginError('မှားလွန်းလို့ ခဏပိတ်ထားပါသည် — ' + Math.max(1, Math.ceil((r.retryAfter || 900) / 60)) + ' မိနစ်ခန့် စောင့်ပါ');
      else if (r.error) showLoginError(errText(r.error));
      else if (r.token) { onLoggedIn(r); }
      else showLoginError(errText('server_error'));
    } catch (e) {
      showLoginError('ချိတ်ဆက်၍ မရပါ — Internet စစ်ပါ');
    } finally {
      loginBtn.classList.remove('loading'); loginBtn.disabled = false;
    }
  }
  $('loginForm').addEventListener('submit', (e) => { e.preventDefault(); attemptLogin(); });

  function applyUserUI() {
    $('userChip').textContent = user.name + ' · ' + user.role;
    document.querySelectorAll('.tab-btn[data-perm]').forEach((b) => { b.style.display = window.hasPerm(b.dataset.perm) ? '' : 'none'; });
    // Watermark — screenshot ပေါက်ကြားရင် ဘယ်သူ့ဆီက ဆိုတာ ခြေရာခံနိုင်ဖို့
    const d = new Date(), stamp = d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear();
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="280" height="170"><text x="20" y="100" transform="rotate(-24 140 85)" font-family="monospace" font-size="15" fill="#000">'
      + esc(user.name) + ' · ' + stamp + '</text></svg>';
    $('wm').style.backgroundImage = 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")';
  }

  function onLoggedIn(r) {
    token = r.token; user = r.user; expiresAt = Date.now() + (r.expiresIn || 21600) * 1000;
    secretKey = 'session';
    touch();
    applyUserUI();
    loginScreen.classList.add('hide');
    appEl.classList.add('show');
    if (user.mustChange) openPwModal(true);
    else { const ci = $('codeInput'); if (ci) ci.focus(); }
  }

  $('logoutBtn').addEventListener('click', logout);

  /* ---- Password ပြောင်းတဲ့ modal ---- */
  const modal = $('pwModal'), cpCur = $('cpCurrent'), cpNew = $('cpNew'), cpConf = $('cpConfirm');
  const cpErr = $('cpError'), cpMeter = $('cpMeter'), cpHint = $('cpHint');
  let forced = false;

  const REASON = {
    too_short: 'Password တိုလွန်းပါသည် (အနည်းဆုံး ၁၂ လုံး)',
    too_long: 'Password ရှည်လွန်းပါသည်',
    contains_name: 'Password ထဲမှာ Username မပါရပါ',
    common: 'လွယ်ကူတဲ့ စကားလုံး (ဥပမာ password၊ အဖွဲ့အမည်) မပါရပါ',
    too_weak: 'အကြီး၊ အသေး၊ ဂဏန်း၊ သင်္ကေတ ၃ မျိုးရောပါ (သို့) စကားစု ၂၀ လုံးကျော် သုံးပါ',
    same_as_old: 'Password အဟောင်းနဲ့ မတူရပါ'
  };

  function strength(pw) {
    const classes = (/[a-z]/.test(pw) ? 1 : 0) + (/[A-Z]/.test(pw) ? 1 : 0) + (/[0-9]/.test(pw) ? 1 : 0) + (/[^A-Za-z0-9]/.test(pw) ? 1 : 0);
    let s = 0;
    if (pw.length >= 12) s++;
    if (pw.length >= 16) s++;
    if (classes >= 3) s++;
    if (pw.length >= 20) s++;
    return Math.min(s, 4);
  }
  cpNew.addEventListener('input', () => {
    const s = strength(cpNew.value);
    cpMeter.style.width = (s * 25) + '%';
    cpMeter.style.background = ['#b3423f', '#b3423f', '#d47b39', '#5c9740', '#3f7a2c'][s];
    cpHint.textContent = cpNew.value ? ['အားနည်းလွန်း', 'အားနည်း', 'အသင့်အတင့်', 'ကောင်း', 'အလွန်ကောင်း'][s] : '';
  });

  function openPwModal(isForced) {
    forced = !!isForced;
    $('pwModalHint').textContent = forced
      ? 'ပထမဆုံး ဝင်ရောက်မှုဖြစ်လို့ Password အသစ် ပြောင်းရပါမယ်။'
      : 'Password အသစ်ကို အနည်းဆုံး ၁၂ လုံး၊ အကြီး/အသေး/ဂဏန်း/သင်္ကေတ ၃ မျိုးရော ထားပါ။';
    $('cpCancel').hidden = forced;
    cpCur.value = cpNew.value = cpConf.value = ''; cpErr.textContent = ''; cpMeter.style.width = '0'; cpHint.textContent = '';
    modal.hidden = false;
    cpCur.focus();
  }
  $('pwBtn').addEventListener('click', () => openPwModal(false));
  $('cpCancel').addEventListener('click', () => { if (!forced) modal.hidden = true; });
  $('cpSave').addEventListener('click', async () => {
    cpErr.textContent = '';
    if (!cpCur.value || !cpNew.value) { cpErr.textContent = 'အကွက်အားလုံး ဖြည့်ပါ'; return; }
    if (cpNew.value !== cpConf.value) { cpErr.textContent = 'Password အသစ် နှစ်ခု မတူပါ'; return; }
    $('cpSave').disabled = true;
    try {
      const r = await api('changePassword', { current: cpCur.value, next: cpNew.value });
      if (r.error === 'invalid') cpErr.textContent = 'လက်ရှိ Password မှားနေပါသည်';
      else if (r.error === 'locked') cpErr.textContent = 'မှားလွန်းလို့ ခဏပိတ်ထားပါသည်';
      else if (r.error === 'weak_password') cpErr.textContent = REASON[r.reason] || 'Password အားနည်းပါသည်';
      else if (r.error) cpErr.textContent = errText(r.error);
      else if (r.token) {
        token = r.token; user = r.user; expiresAt = Date.now() + (r.expiresIn || 21600) * 1000;
        cpCur.value = cpNew.value = cpConf.value = '';
        modal.hidden = true; forced = false; touch();
        const ci = $('codeInput'); if (ci) ci.focus();
      }
    } catch (e) { cpErr.textContent = 'ချိတ်ဆက်၍ မရပါ'; }
    finally { $('cpSave').disabled = false; }
  });

  /* ---- စာမျက်နှာ ပြန်ဖွင့်တဲ့အခါ logout အကြောင်းရင်း ပြ ---- */
  try {
    const why = sessionStorage.getItem('ml_reason');
    sessionStorage.removeItem('ml_reason');
    if (why === 'idle') showLoginError('မလှုပ်ရှားတာ ကြာလို့ လုံခြုံရေးအတွက် Logout လုပ်လိုက်ပါသည်');
    else if (why === 'expired') showLoginError('Session သက်တမ်းကုန်သွားပါပြီ — ပြန်ဝင်ပါ');
  } catch (e) {}
})();

(function () {
  var input = document.getElementById('pwInput');
  var eye = document.getElementById('pwEye');
  if (!input || !eye) return;
  function show(on) {
    input.type = on ? 'text' : 'password';
    eye.setAttribute('aria-pressed', String(on));
    eye.setAttribute('aria-label', on ? 'Password ဖျောက်ရန်' : 'Password ပြရန်');
  }
  eye.addEventListener('click', function () { show(input.type === 'password'); input.focus(); });
  document.getElementById('loginForm').addEventListener('submit', function () { show(false); });
})();


(function () {
  var bar = document.querySelector('.topbar-inner');
  var chip = document.getElementById('userChip');
  var actions = bar && bar.querySelector('.topbar-actions');
  if (!bar || !chip || !actions) return;

  var clock = document.createElement('div');
  clock.className = 'hdr-clock';
  bar.insertBefore(clock, bar.firstChild);
  var days = ['တနင်္ဂနွေ', 'တနင်္လာ', 'အင်္ဂါ', 'ဗုဒ္ဓဟူး', 'ကြာသပတေး', 'သောကြာ', 'စနေ'];
  function two(n) { return (n < 10 ? '0' : '') + n; }
  function tick() {
    var d = new Date();
    clock.textContent = two(d.getDate()) + '/' + two(d.getMonth() + 1) + '/' + d.getFullYear() +
      ' (' + days[d.getDay()] + ')  ' + two(d.getHours()) + ':' + two(d.getMinutes()) + ':' + two(d.getSeconds());
  }
  tick();
  setInterval(tick, 1000);

  var toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'hdr-user';
  toggle.setAttribute('aria-expanded', 'false');
  toggle.appendChild(chip);
  toggle.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>');

  var menu = document.createElement('div');
  menu.className = 'hdr-menu';
  menu.hidden = true;

  [['pwBtn', '🔑  Password ပြောင်းရန်'], ['logoutBtn', '⏻  Logout']].forEach(function (x) {
    var b = document.getElementById(x[0]);
    if (!b) return;
    b.className = 'hdr-item';
    b.textContent = x[1];
    menu.appendChild(b);
  });
  actions.appendChild(toggle);
  actions.appendChild(menu);

  function open(on) {
    menu.hidden = !on;
    toggle.setAttribute('aria-expanded', String(on));
  }
  toggle.addEventListener('click', function (e) { e.stopPropagation(); open(menu.hidden); });
  menu.addEventListener('click', function () { open(false); });
  document.addEventListener('click', function (e) { if (!actions.contains(e.target)) open(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') open(false); });
})();

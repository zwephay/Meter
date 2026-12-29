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

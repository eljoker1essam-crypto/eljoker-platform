// ===== صفحة دخول الأدمن (login.html) — الحساب الوحيد في المنصة =====
// الزوار بيتصفحوا وينزّلوا ويصوّتوا من غير حساب. الدخول بإيميل الأدمن
// (في js/config.js) + كلمة سر الأدمن، وأول دخول بينشئ حساب الأدمن.
(function () {
  'use strict';
  var J = window.Joker, S = J.store;

  var user = S.currentUser();
  if (user) {
    var note = document.getElementById('already-note');
    if (note) {
      note.innerHTML = 'أنت مسجل دخولك بالفعل يا <b>' + J.esc(user.name) + '</b>' +
        ' — <a href="index.html">اذهب إلى الرئيسية</a>' +
        ' أو <a href="admin.html">لوحة الأدمن</a>';
      note.hidden = false;
    }
  }

  document.getElementById('auth-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var email = document.getElementById('email').value.trim();
    var password = document.getElementById('password').value;
    var errEl = document.getElementById('auth-error');
    errEl.textContent = '';
    var nameEl = document.getElementById('name');
    var name = nameEl ? nameEl.value.trim() : '';
    S.login(email, password, name)
      .then(function (u) {
        J.toast('👑 أهلًا بيك يا ' + u.name + ' — انت الأدمن');
        setTimeout(function () { location.href = 'admin.html'; }, 500);
      }).catch(function (err) {
        errEl.textContent = err.message;
      });
  });
})();

// ===== صفحة كلية (faculty.html?id=...) — مواد الكلية =====
(function () {
  'use strict';
  var J = window.Joker, S = J.store;
  var main = document.getElementById('faculty-main');
  var id = new URLSearchParams(location.search).get('id');

  S.ready.then(function () {
    var fac = id ? S.facultyCounts().filter(function (f) { return f.id === id; })[0] : null;
    if (!fac) {
      main.innerHTML = '<div class="empty">الكلية غير موجودة. ' +
        '<a class="gold-link" href="index.html#faculties">عودة للكليات</a></div>';
      return;
    }
    document.title = fac.name + ' | منصة الجوكر';
    main.innerHTML =
      J.breadcrumb([
        { label: '🏠 الرئيسية', href: 'index.html' },
        { label: fac.icon + ' ' + fac.name }
      ]) +
      '<div class="section-hero"><h1 class="section-title">' + J.esc(fac.icon) + ' ' +
        J.esc(fac.name) + '</h1>' +
        (fac.description ? '<p class="subtitle">' + J.esc(fac.description) + '</p>' : '') +
        '<p class="subtitle">📘 ' + fac.subjectsCount + ' مادة · 📄 ' + fac.filesCount + ' ملف</p></div>' +
      '<h2 class="cat-title">📘 مواد الكلية</h2>' +
      (fac.subjects.length
        ? '<div class="grid grid-top">' + fac.subjects.map(function (sub) {
            return '<a class="card" href="' + J.subjectPage(sub.id) + '">' +
              '<span class="icon">' + J.esc(sub.icon) + '</span>' +
              '<h3>' + J.esc(sub.name) + '</h3>' +
              (sub.description ? '<p class="meta">' + J.esc(sub.description) + '</p>' : '') +
              '<div class="meta">📚 ملخصات سكاشن: <b>' + sub.counts.sections + '</b><br>' +
              '🎓 ملخصات محاضرات: <b>' + sub.counts.lectures + '</b><br>' +
              '🧠 خرائط ذهنية: <b>' + sub.counts.mindmaps + '</b></div></a>';
          }).join('') + '</div>'
        : '<div class="empty">لا توجد مواد في الكلية دي بعد… قريبًا بإذن الله 🌙</div>');
  });
})();

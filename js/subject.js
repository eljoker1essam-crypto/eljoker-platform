// ===== صفحة مادة (subject.html?id=...) — سكاشن/محاضرات/خرائط ذهنية =====
(function () {
  'use strict';
  var J = window.Joker, S = J.store;
  var main = document.getElementById('subject-main');
  var id = new URLSearchParams(location.search).get('id');

  S.ready.then(function () {
    var sub = id ? S.getSubject(id) : null;
    if (!sub) {
      main.innerHTML = '<div class="empty">المادة غير موجودة. ' +
        '<a class="gold-link" href="index.html#faculties">عودة للكليات</a></div>';
      return;
    }
    var fac = S.getFaculty(sub.facultyId);
    document.title = sub.name + ' | منصة الجوكر';
    var blocks = S.CATEGORIES.map(function (cat) {
      var list = S.listFiles(sub.id, cat.slug);
      return '<h2 class="cat-title">' + cat.icon + ' ' + J.esc(cat.heading) + '</h2>' +
        '<div class="grid grid-top">' + (list.length
          ? list.map(J.fileCard).join('')
          : '<div class="empty">لا توجد ملفات هنا بعد… قريبًا بإذن الله 🌙</div>') + '</div>';
    }).join('');
    main.innerHTML =
      J.breadcrumb([
        { label: '🏠 الرئيسية', href: 'index.html' },
        fac ? { label: fac.icon + ' ' + fac.name, href: J.facultyPage(fac.id) } : { label: 'الكليات', href: 'index.html#faculties' },
        { label: sub.icon + ' ' + sub.name }
      ]) +
      '<div class="section-hero"><h1 class="section-title">' + J.esc(sub.icon) + ' ' +
        J.esc(sub.name) + '</h1>' +
        '<p class="subtitle">' + (fac ? J.esc(fac.name) + ' — ' : '') +
        'اختر من ملخصات السكاشن أو المحاضرات أو الخرائط الذهنية</p>' +
        (sub.description ? '<p class="subtitle">' + J.esc(sub.description) + '</p>' : '') +
        '</div>' + blocks;
  });
})();

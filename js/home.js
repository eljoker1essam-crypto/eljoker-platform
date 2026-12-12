// ===== الصفحة الرئيسية — كروت الكليات + أحدث الملفات =====
(function () {
  'use strict';
  var J = window.Joker, S = J.store;

  S.ready.then(function () {
    var faculties = S.facultyCounts();
    document.getElementById('faculties-grid').innerHTML = faculties.length
      ? faculties.map(function (f) {
          return '<a class="card" href="' + J.facultyPage(f.id) + '">' +
            '<span class="icon">' + J.esc(f.icon) + '</span>' +
            '<h3>' + J.esc(f.name) + '</h3>' +
            (f.description ? '<p class="meta">' + J.esc(f.description) + '</p>' : '') +
            '<div class="meta">📘 المواد: <b>' + f.subjectsCount + '</b> · ' +
            '📄 الملفات: <b>' + f.filesCount + '</b></div></a>';
        }).join('')
      : '<div class="empty">لا توجد كليات بعد… الأدمن يضيفها من لوحة التحكم 🌙</div>';

    var latest = S.listFiles().slice(0, 6);
    document.getElementById('latest-grid').innerHTML = latest.length
      ? latest.map(J.fileCard).join('')
      : '<div class="empty">لا توجد ملفات بعد… قريبًا بإذن الله 🌙</div>';

    J.renderPoll(document.getElementById('poll-slot'));

  });
})();

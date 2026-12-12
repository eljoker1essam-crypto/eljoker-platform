// ===== توافق قديم: صفحات الأقسام القديمة بقت مواد داخل كليات =====
// أي صفحة قديمة فيها data-section بتتحول لصفحة المادة نفسها.
(function () {
  'use strict';
  var slug = document.body && document.body.dataset.section;
  if (slug) location.replace('subject.html?id=' + encodeURIComponent(slug));
})();

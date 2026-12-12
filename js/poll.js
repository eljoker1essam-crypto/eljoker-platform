// ===== صفحة الاستفتاء — التصويت للجميع والنتائج للأدمن فقط =====
(function () {
  'use strict';
  var J = window.Joker, S = J.store;

  function renderResults() {
    var slot = document.getElementById('poll-results');
    if (!S.isAdmin()) { slot.innerHTML = ''; return; }
    var stats = S.adminStats();
    var active = stats.polls.filter(function (p) { return p.isActive; })[0];
    if (!active) { slot.innerHTML = ''; return; }
    var max = Math.max.apply(null, active.options.map(function (o) { return o.votes; }).concat([1]));
    slot.innerHTML =
      '<div class="panel poll-box"><h2>🗳️ النتائج (تظهر لك فقط يا أدمن)</h2>' +
      '<p class="subtitle">إجمالي الأصوات: <b>' + active.totalVotes + '</b></p>' +
      active.options.map(function (o) {
        var pct = active.totalVotes ? Math.round(o.votes / active.totalVotes * 100) : 0;
        return '<div class="poll-result-row"><div class="row-head"><span>' + J.esc(o.label) +
          '</span><b>' + o.votes + ' صوت (' + pct + '%)</b></div>' +
          '<div class="progress-track"><div class="progress-bar" style="width:' +
          Math.round(o.votes / max * 100) + '%"></div></div></div>';
      }).join('') + '</div>';
  }

  S.ready.then(function () {
    J.renderPoll(document.getElementById('poll-slot'));
    renderResults();
    document.addEventListener('joker:voted', renderResults);
  });
})();

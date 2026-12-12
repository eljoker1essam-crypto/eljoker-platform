// ===== منصة الجوكر — كود مشترك بين كل الصفحات (نسخة محلية من غير سيرفر) =====
(function () {
  'use strict';
  var S = window.JokerStore;

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function fmtSize(bytes) {
    if (bytes < 1024) return bytes + ' بايت';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' كيلوبايت';
    return (bytes / (1024 * 1024)).toFixed(2) + ' ميجابايت';
  }
  function fmtDate(s) {
    try {
      return new Date(s).toLocaleDateString('ar-EG', {
        year: 'numeric', month: 'long', day: 'numeric'
      });
    } catch (e) { return s; }
  }
  function toast(msg) {
    var el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(el._t);
    el._t = setTimeout(function () { el.hidden = true; }, 3500);
  }
  function facultyPage(id) { return 'faculty.html?id=' + encodeURIComponent(id); }
  function subjectPage(id) { return 'subject.html?id=' + encodeURIComponent(id); }
  // توافق قديم: صفحة القسم القديمة بقت صفحة المادة
  function sectionPage(slug) { return subjectPage(slug); }
  function breadcrumb(items) {
    return '<nav class="breadcrumb" aria-label="مسار التنقل">' + items.map(function (it, i) {
      var sep = i ? '<span class="crumb-sep">‹</span>' : '';
      return sep + (it.href
        ? '<a href="' + it.href + '">' + esc(it.label) + '</a>'
        : '<span class="crumb-current">' + esc(it.label) + '</span>');
    }).join('') + '</nav>';
  }
  // خيارات الكليات/المواد لفورمات الأدمن (كلية ← مادة تابعة لها)
  function facultyOptions(selectedId) {
    return S.listFaculties().map(function (f) {
      return '<option value="' + esc(f.id) + '"' + (f.id === selectedId ? ' selected' : '') +
        '>' + esc(f.icon) + ' ' + esc(f.name) + '</option>';
    }).join('');
  }
  function subjectOptions(facultyId, selectedId) {
    var list = S.listSubjects(facultyId);
    if (!list.length) return '<option value="">— لا توجد مواد في الكلية دي بعد —</option>';
    return list.map(function (x) {
      return '<option value="' + esc(x.id) + '"' + (x.id === selectedId ? ' selected' : '') +
        '>' + esc(x.icon) + ' ' + esc(x.name) + '</option>';
    }).join('');
  }
  function bindFacultySubject(facultySel, subjectSel, selectedSubjectId) {
    if (!facultySel || !subjectSel) return;
    function refresh(keep) {
      subjectSel.innerHTML = subjectOptions(facultySel.value, keep ? selectedSubjectId : null);
    }
    refresh(true);
    facultySel.addEventListener('change', function () { refresh(false); });
  }

  // ---------- شريط التنقل وحالة الدخول ----------
  function renderNav() {
    var topnav = document.getElementById('topnav');
    if (!topnav) return;
    var user = S.currentUser();
    var html = '<a href="index.html">🏠 الرئيسية</a>' +
               '<a href="poll.html">📊 الاستفتاء</a>' +
               '<a href="index.html#contact">💌 ابعت رسالة للأدمن</a>';
    if (user) {
      html += '<a href="admin.html">👑 لوحة الأدمن</a>';
      html += '<span class="who">أهلًا بيك يا <b>' + esc(user.name) + '</b> (أدمن)</span>';
      html += '<button id="logout-btn" type="button">تسجيل الخروج</button>';
    } else {
      // الدخول للأدمن فقط — الزوار من غير حسابات
      html += '<a href="login.html">دخول الأدمن</a>';
    }
    topnav.innerHTML = html;
    var sectionsNav = document.querySelector('.sections-nav');
    if (sectionsNav) {
      sectionsNav.setAttribute('aria-label', 'كليات المنصة');
      sectionsNav.innerHTML = S.listFaculties().map(function (f) {
        return '<a href="' + facultyPage(f.id) + '">' + esc(f.icon) + ' ' + esc(f.name) + '</a>';
      }).join('') || '<a href="index.html#faculties">🏛️ الكليات</a>';
    }
    var page = location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.topnav a, .sections-nav a').forEach(function (a) {
      if (a.getAttribute('href') === page) a.classList.add('active');
    });
    var btn = document.getElementById('logout-btn');
    if (btn) btn.addEventListener('click', function () {
      S.logout();
      location.href = 'index.html';
    });
  }

  // ---------- كارت ملف ----------
  function fileCard(f) {
    return '<a class="card" href="file.html?id=' + f.id + '">' +
      '<span class="icon">📄</span>' +
      '<h3>' + esc(f.title) + '</h3>' +
      '<div class="meta">' +
        (f.facultyName ? '<span class="badge">🏛️ ' + esc(f.facultyName) + '</span>' : '') +
        '<span class="badge">' + esc(f.subjectName || f.sectionName) + '</span>' +
        '<span class="badge">' + esc(f.categoryName) + '</span>' +
        (f.isSample ? '<span class="badge sample">تجريبي</span>' : '') +
        '<br>📅 ' + esc(fmtDate(f.createdAt)) + ' · 💾 ' + esc(fmtSize(f.sizeBytes)) +
        '<br>👁️ ' + f.views + ' مشاهدة · ⬇️ ' + f.downloads + ' تحميل' +
        (S.previewKind(f.originalName || f.path || '') ? '<br>👁️ فيه معاينة داخل المتصفح' : '') +
      '</div></a>';
  }

  // ---------- الاستفتاء (النتائج للأدمن فقط) ----------
  function renderPoll(slot) {
    if (!slot) return;
    var p = S.activePoll();
    if (!p) {
      slot.innerHTML = '<div class="panel poll-box"><h2>📊 استفتاء الجوكر</h2>' +
        '<div class="empty">لا يوجد استفتاء نشط الآن… ترقّب القادم 🌙</div></div>';
      return;
    }
    var html = '<div class="panel poll-box"><h2>📊 استفتاء الجوكر</h2>' +
      '<p class="poll-question">' + esc(p.question) + '</p>';
    if (p.hasVoted) {
      html += '<div class="empty">✅ شكرًا! صوتك وصل. النتائج تظهر للأدمن فقط.</div>';
    } else {
      html += p.options.map(function (o) {
        return '<button type="button" class="poll-option" data-option="' + o.id + '">🗳️ ' +
          esc(o.label) + '</button>';
      }).join('');
    }
    html += '</div>';
    slot.innerHTML = html;
    slot.querySelectorAll('.poll-option').forEach(function (btn) {
      btn.addEventListener('click', function () {
        S.vote(p.id, Number(btn.dataset.option)).then(function () {
          toast('تم تسجيل صوتك ✅');
          renderPoll(slot);
          document.dispatchEvent(new CustomEvent('joker:voted'));
        }).catch(function (e) {
          toast(e.message);
          renderPoll(slot);
        });
      });
    });
  }

  // ---------- رسالة ترحيبية للأدمن ----------
  function renderWelcome(slot) {
    if (!slot) return;
    var user = S.currentUser();
    if (!user) { slot.innerHTML = ''; return; }
    slot.innerHTML = '<div class="welcome-banner admin">' +
      '👑 أهلًا بيك يا <b>' + esc(user.name) + '</b> — لوحة تحكم الجوكر في انتظارك 🃏</div>';
  }

  // ---------- رسالة الأدمن للجمهور ----------
  function renderAnnouncement(slot) {
    if (!slot) return;
    var ann = S.getAnnouncement();
    if (!ann) { slot.innerHTML = ''; return; }
    var dismissed = null;
    try { dismissed = localStorage.getItem('joker_ann_dismissed'); } catch (e) {}
    if (String(ann.id) === dismissed) { slot.innerHTML = ''; return; }
    slot.innerHTML = '<div class="announcement" role="status">' +
      '<button type="button" class="ann-close" aria-label="إغلاق">✕</button>' +
      '<div class="ann-badge">📣 رسالة من الأدمن</div>' +
      '<h2>' + esc(ann.title) + '</h2><p>' + esc(ann.text) + '</p>' +
      '<div class="ann-date">📅 ' + esc(fmtDate(ann.updatedAt)) + '</div></div>';
    slot.querySelector('.ann-close').addEventListener('click', function () {
      try { localStorage.setItem('joker_ann_dismissed', String(ann.id)); } catch (e) {}
      slot.innerHTML = '';
    });
  }

  // ---------- ابعت رسالة للأدمن ----------
  function renderContactForm(slot) {
    if (!slot) return;
    var user = S.currentUser();
    slot.innerHTML =
      '<div class="panel contact-panel"><h2>💌 ابعت رسالة للأدمن</h2>' +
      '<p class="subtitle">عندك سؤال أو طلب ملخص؟ اكتب رسالتك وهتوصل للأدمن.</p>' +
      '<form id="contact-form">' +
        '<div class="field"><label for="contact-name">اسمك</label>' +
        '<input id="contact-name" required maxlength="60" placeholder="اكتب اسمك" value="' +
          esc(user ? user.name : '') + '"></div>' +
        '<div class="field"><label for="contact-text">رسالتك</label>' +
        '<textarea id="contact-text" required rows="4" maxlength="2000" ' +
          'placeholder="اكتب رسالتك هنا…"></textarea></div>' +
        '<div class="form-error" id="contact-error"></div>' +
        '<div class="form-ok" id="contact-ok"></div>' +
        '<button class="btn btn-full" type="submit">إرسال الرسالة 🚀</button>' +
      '</form></div>';
    document.getElementById('contact-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var name = document.getElementById('contact-name').value.trim();
      var text = document.getElementById('contact-text').value.trim();
      var errEl = document.getElementById('contact-error');
      var okEl = document.getElementById('contact-ok');
      errEl.textContent = ''; okEl.textContent = '';
      S.sendMessage(name, text).then(function () {
        // إرسال حقيقي للإيميل لو الأدمن مفعّل خدمة الرسائل في js/config.js
        var cfg = window.JOKER_CONFIG || {};
        if (cfg.MESSAGE_ENDPOINT) {
          var payload = {
            name: name, message: text,
            subject: 'رسالة جديدة من منصة الجوكر — ' + name
          };
          if (cfg.MESSAGE_ACCESS_KEY) payload.access_key = cfg.MESSAGE_ACCESS_KEY;
          fetch(cfg.MESSAGE_ENDPOINT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
            body: JSON.stringify(payload)
          }).catch(function () {});
        }
        document.getElementById('contact-text').value = '';
        okEl.textContent = 'وصلت رسالتك ✅ شكرًا يا ' + name;
        toast('تم إرسال رسالتك للأدمن ✅');
      }).catch(function (err) { errEl.textContent = err.message; });
    });
  }


  // ---------- أيقونات التواصل: واتساب وتيليجرام (في كل الصفحات) ----------
  var WA_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
    '<path fill="#25D366" d="M12 1.8a10.2 10.2 0 0 0-8.75 15.4L1.8 22.2l5.1-1.34A10.2 10.2 0 1 0 12 1.8z"/>' +
    '<g transform="translate(5.4 5.4) scale(.55)"><path fill="#fff" d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></g></svg>';
  var TG_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
    '<circle cx="12" cy="12" r="10.2" fill="#229ED9"/>' +
    '<path fill="#fff" d="M17.9 6.35 5.62 11.1c-.84.33-.82 1.28-.15 1.6l3.14.98 1.22 3.75c.15.46.42.64.86.64.34 0 .5-.16.77-.42l1.85-1.8 3.84 2.83c.71.39 1.22.19 1.41-.66l2.55-11.98c.25-1.04-.38-1.51-1.21-1.19zM8.9 13.35l8.62-5.44c.3-.18.58-.08.35.1l-7.33 6.62-.3 3.03-1.34-4.31z"/></svg>';

  function socialLinks(cls) {
    var cfg = window.JOKER_CONFIG || {};
    var wa = cfg.CONTACT_WHATSAPP || 'https://wa.me/201108246317';
    var tg = cfg.CONTACT_TELEGRAM || 'https://t.me/+201108246317';
    return '<a class="social-btn wa" href="' + wa + '" target="_blank" rel="noopener" ' +
      'aria-label="تواصل واتساب" title="تواصل واتساب">' + WA_SVG + '</a>' +
      '<a class="social-btn tg" href="' + tg + '" target="_blank" rel="noopener" ' +
      'aria-label="تواصل تيليجرام" title="تواصل تيليجرام">' + TG_SVG + '</a>';
  }

  function renderSocial() {
    if (!document.querySelector('.social-float')) {
      var stack = document.createElement('div');
      stack.className = 'social-float';
      stack.setAttribute('aria-label', 'حسابات التواصل');
      stack.innerHTML = socialLinks();
      document.body.appendChild(stack);
    }
    var footer = document.querySelector('.footer');
    if (footer && !footer.querySelector('.social-row')) {
      var row = document.createElement('div');
      row.className = 'social-row';
      row.innerHTML = '<span class="social-row-label">تواصل معانا:</span>' + socialLinks();
      footer.appendChild(row);
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderSocial);
  } else {
    renderSocial();
  }

  renderNav();
  renderWelcome(document.getElementById('welcome-slot'));
  // رسالة الأدمن ممكن تيجي من js/announcement.json في الريبو، فبنستنى التحميل
  S.ready.then(function () {
    renderAnnouncement(document.getElementById('announcement-slot'));
  });
  renderContactForm(document.getElementById('contact-slot'));

  window.Joker = {
    store: S,
    esc: esc,
    fmtSize: fmtSize,
    fmtDate: fmtDate,
    toast: toast,
    sectionPage: sectionPage,
    facultyPage: facultyPage,
    subjectPage: subjectPage,
    breadcrumb: breadcrumb,
    facultyOptions: facultyOptions,
    subjectOptions: subjectOptions,
    bindFacultySubject: bindFacultySubject,
    renderNav: renderNav,
    fileCard: fileCard,
    renderPoll: renderPoll,
    renderWelcome: renderWelcome,
    renderAnnouncement: renderAnnouncement,
    renderContactForm: renderContactForm
  };
})();

// ===== صفحة لوحة الأدمن (admin.html) — للأدمن فقط =====
(function () {
  'use strict';
  var J = window.Joker, S = J.store;
  var main = document.getElementById('admin-main');
  var user = S.currentUser();

  if (!user) {
    main.innerHTML = '<div class="empty">🔐 لازم تسجّل دخولك الأول. ' +
      '<a class="gold-link" href="login.html">تسجيل الدخول</a></div>';
    return;
  }
  if (user.role !== 'admin') {
    main.innerHTML = '<div class="empty">⛔ هذه الصفحة للأدمن فقط.</div>';
    return;
  }

  var editingFacultyId = null;
  var editingSubjectId = null;
  var subjectsFacultyId = null; // الكلية المعروضة موادها في إدارة المواد

  S.ready.then(loadDashboard);

  function loadDashboard() {
    var stats = S.adminStats();
    var files = S.listFiles();
    var categoryOptions = S.CATEGORIES.map(function (c) {
      return '<option value="' + c.slug + '">' + c.icon + ' ' + J.esc(c.name) + '</option>';
    }).join('');

    main.innerHTML =
      '<h1 class="section-title">👑 لوحة تحكم الأدمن</h1>' +
      '<p class="subtitle">👑 أهلًا بيك يا <b>' + J.esc(user.name) + '</b> — كل شيء تحت سيطرتك</p>' +

      '<div class="stats-row">' +
        '<div class="stat-box"><div class="num">' + stats.totals.users + '</div><div class="lbl">حساب الأدمن (على هذا الجهاز)</div></div>' +
        '<div class="stat-box"><div class="num">' + stats.totals.files + '</div><div class="lbl">ملف منشور</div></div>' +
        '<div class="stat-box"><div class="num">' + stats.totals.downloads + '</div><div class="lbl">إجمالي التحميلات (على هذا الجهاز)</div></div>' +
        '<div class="stat-box"><div class="num">' + stats.totals.unreadMessages + '</div><div class="lbl">💌 رسالة جديدة من الجمهور</div></div>' +
      '</div>' +

      githubPanel() +
      announcementPanel() +
      messagesPanel() +
      hierarchyPanel() +

      '<div class="panel wide"><h2>⬆️ رفع ملخص جديد</h2>' +
      (S.githubConnected()
        ? '<p class="subtitle">✅ الرفع بيتحفظ على جيت هاب (الملف + الكتالوج) ' +
          'وبيظهر على الموقع لكل الزوار بعد دقيقة تقريبًا.</p>'
        : '<p class="subtitle">⚠️ الرفع هنا بيتحفظ في متصفحك على جهازك بس. ' +
          'اربط جيت هاب من فوق عشان الملف يوصل لكل الطلاب على الموقع.</p>') +
      '<form id="upload-form">' +
        '<div class="field"><label>عنوان الملخص</label>' +
        '<input name="title" required maxlength="200" placeholder="مثال: ملخص محاضرة 3 — التفاضل"></div>' +
        '<div class="field"><label>الوصف (اختياري)</label>' +
        '<textarea name="description" rows="2" maxlength="2000" placeholder="نبذة قصيرة عن الملخص"></textarea></div>' +
        '<div class="field"><label>الكلية</label><select name="faculty" id="upload-faculty">' +
          J.facultyOptions() + '</select></div>' +
        '<div class="field"><label>المادة</label><select name="subject" id="upload-subject"></select></div>' +
        '<div class="field"><label>نوع الملخص</label><select name="category">' + categoryOptions + '</select></div>' +
        '<div class="field"><label>الملف (PDF, Word, PowerPoint, Excel, TXT, صور, ZIP — حتى 50 ميجا)</label>' +
        '<input name="file" type="file" required accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.png,.jpg,.jpeg,.zip"></div>' +
        '<div class="form-error" id="upload-error"></div>' +
        '<div class="form-ok" id="upload-ok"></div>' +
        '<button class="btn" type="submit" id="upload-btn">رفع الملف 🚀</button>' +
      '</form></div>' +

      '<div class="panel wide"><h2>📊 نشر استفتاء للجمهور</h2>' +
      '<p class="subtitle">' + (S.githubConnected()
        ? 'الاستفتاء بيتحفظ على جيت هاب ويظهر لكل الزوار. الأصوات بتتعدّ في متصفح كل زائر (صوت واحد لكل متصفح).'
        : 'اربط جيت هاب عشان الاستفتاء يظهر لكل الزوار؛ من غيره بيظهر في متصفحك بس.') + '</p>' +
      '<form id="poll-form">' +
        '<div class="field"><label>سؤال الاستفتاء</label>' +
        '<input name="question" required maxlength="300" placeholder="مثال: إيه أكتر قسم محتاج ملخصات؟"></div>' +
        '<div id="poll-options">' +
          '<div class="field"><label>اختيار 1</label><input class="poll-opt" maxlength="120" required></div>' +
          '<div class="field"><label>اختيار 2</label><input class="poll-opt" maxlength="120" required></div>' +
        '</div>' +
        '<button class="btn ghost small" type="button" id="add-option">➕ إضافة اختيار (حتى 6)</button> ' +
        '<div class="form-error" id="poll-error"></div>' +
        '<button class="btn" type="submit">نشر الاستفتاء 📣</button>' +
      '</form></div>' +

      '<div class="panel wide"><h2>🗳️ نتائج الاستفتاءات (تظهر لك فقط)</h2>' +
      (stats.polls.length ? stats.polls.map(function (p) {
        var max = Math.max.apply(null, p.options.map(function (o) { return o.votes; }).concat([1]));
        return '<div class="poll-admin-block">' +
          '<p class="poll-question"><b>' + J.esc(p.question) + '</b> ' +
          (p.isActive ? '<span class="badge">نشط الآن</span>' : '<span class="badge sample">منتهي</span>') + '</p>' +
          '<p class="subtitle">إجمالي الأصوات: <b>' + p.totalVotes + '</b> · ' + J.esc(J.fmtDate(p.createdAt)) + '</p>' +
          p.options.map(function (o) {
            var pct = p.totalVotes ? Math.round(o.votes / p.totalVotes * 100) : 0;
            return '<div class="poll-result-row"><div class="row-head"><span>' + J.esc(o.label) +
              '</span><b>' + o.votes + ' صوت (' + pct + '%)</b></div>' +
              '<div class="progress-track"><div class="progress-bar" style="width:' +
              Math.round(o.votes / max * 100) + '%"></div></div></div>';
          }).join('') +
          '<button class="btn danger small" data-delete-poll="' + p.id + '">حذف الاستفتاء</button>' +
        '</div>';
      }).join('') : '<div class="empty">لا توجد استفتاءات بعد.</div>') +
      '</div>' +

      '<div class="panel wide"><h2>📈 زوار كل مادة (على هذا الجهاز)</h2><div class="table-scroll"><table>' +
      '<thead><tr><th>الكلية</th><th>المادة</th><th>👁️ مشاهدات الملفات</th><th>📄 عدد الملفات</th><th>⬇️ التحميلات</th></tr></thead><tbody>' +
      stats.subjectStats.map(function (s) {
        return '<tr><td>' + J.esc(s.facultyName) + '</td>' +
          '<td><a class="gold-link" href="' + s.page + '">' + J.esc(s.icon) + ' ' + J.esc(s.name) +
          '</a></td><td><b>' + s.views + '</b></td><td>' + s.files + '</td><td>' + s.downloads + '</td></tr>';
      }).join('') +
      '</tbody></table></div></div>' +

      '<div class="panel wide"><h2>🗂️ إدارة الملفات — تعديل وحذف</h2>' +
      '<p class="subtitle">تقدر تعدّل (العنوان والوصف والكلية والمادة والنوع) وتحذف أي ملف من هنا. ' +
      (S.githubConnected()
        ? 'التعديل والحذف بيتحفظوا على جيت هاب ويوصلوا لكل الزوار بعد دقيقة تقريبًا.'
        : 'الملفات اللي عليها علامة «منشور للكل»: تعديلها أو حذفها من هنا بيظهر في متصفحك بس — ' +
          'اربط جيت هاب عشان التعديل يوصل لكل الزوار.') +
      '</p>' +
      '<div id="edit-file-slot"></div>' +
      '<div class="table-scroll"><table>' +
      '<thead><tr><th>العنوان</th><th>الكلية</th><th>المادة</th><th>النوع</th><th>👁️</th><th>⬇️</th><th>إجراءات</th></tr></thead><tbody>' +
      (files.length ? files.map(function (f) {
        return '<tr><td><a class="gold-link" href="file.html?id=' + f.id + '">' + J.esc(f.title) + '</a>' +
          (f.isSample ? ' <span class="badge sample">تجريبي</span>' : '') +
          (f.isCatalog ? ' <span class="badge">منشور للكل</span>' : '') +
          '</td><td>' + J.esc(f.facultyName) + '</td><td>' + J.esc(f.subjectName) +
          '</td><td>' + J.esc(f.categoryName) + '</td><td>' +
          f.views + '</td><td>' + f.downloads + '</td>' +
          '<td class="file-actions">' +
          '<button class="btn ghost small" data-edit-file="' + f.id + '">✏️ تعديل</button> ' +
          '<button class="btn danger small" data-delete-file="' + f.id + '">🗑️ حذف</button>' +
          '</td></tr>';
      }).join('') : '<tr><td colspan="7">لا توجد ملفات بعد.</td></tr>') +
      '</tbody></table></div></div>' +

      '<div class="panel wide"><h2>🔐 تغيير كلمة سر الأدمن</h2>' +
      '<p class="subtitle">غيّر كلمة سر الأدمن الافتراضية فورًا قبل نشر الموقع. ' +
      'اكتب كلمة السر الجديدة هنا وهيطلع لك الهاش، انسخه وحطه في ملف <b>js/config.js</b> ' +
      'مكان <b>ADMIN_PASSWORD_HASH</b> وارفع الملف على GitHub. بعدها الدخول بإيميلك ' +
      'مش هيبقى أدمن إلا بكلمة السر الجديدة.</p>' +
      '<form id="hash-form"><div class="field"><label>كلمة سر الأدمن الجديدة</label>' +
      '<input id="new-admin-pass" type="text" required minlength="8" placeholder="8 أحرف على الأقل"></div>' +
      '<button class="btn" type="submit">طلّع الهاش 🔑</button>' +
      '<div class="field" style="margin-top:14px"><label>الهاش (انسخه في js/config.js)</label>' +
      '<input id="hash-out" type="text" readonly placeholder="هيظهر هنا"></div></form></div>';

    bindEvents();
  }

  // ربط جيت هاب: حفظ التعديلات على الموقع نفسه
  function githubPanel() {
    var gh = window.JokerGitHub;
    var connected = S.githubConnected();
    var cfg = gh ? gh.config() : {};
    return '<div class="panel wide"><h2>🔗 ربط جيت هاب — حفظ التعديلات على الموقع</h2>' +
      (connected
        ? '<p class="subtitle">✅ مربوط بالريبو <b>' + J.esc(cfg.owner) + '/' + J.esc(cfg.repo) +
          '</b> — رفع وتعديل وحذف الملفات والكليات والمواد ورسالة الأدمن والاستفتاء ' +
          'بيتحفظوا على جيت هاب ويظهروا على الموقع لكل الزوار بعد دقيقة تقريبًا من كل تعديل.</p>'
        : '<p class="subtitle">⚠️ <b>التعديلات محلية بس</b> — اربط جيت هاب عشان تتحفظ على الموقع ' +
          'وتوصل لكل الزوار. من غير الربط، أي إضافة أو حذف بيبان في متصفحك انت بس.</p>') +
      '<div class="field"><label>مفتاح وصول جيت هاب (Token)</label>' +
      '<input id="github-token" type="password" autocomplete="off" placeholder="' +
        (connected ? 'المفتاح محفوظ في متصفحك — الصق مفتاح جديد لو عايز تغيّره' : 'الصق المفتاح هنا') + '"></div>' +
      '<div class="form-error" id="github-error"></div>' +
      '<div class="form-ok" id="github-ok"></div>' +
      '<button class="btn" type="button" id="github-save">حفظ المفتاح واختبار الاتصال 🔗</button> ' +
      (connected ? '<button class="btn danger" type="button" id="github-remove">فصل الربط وحذف المفتاح</button>' : '') +
      '<details class="github-steps"><summary>إزاي أعمل المفتاح؟ (مرة واحدة)</summary>' +
      '<ol>' +
      '<li>افتح جيت هاب وسجّل دخولك، وبعدين صورتك فوق على اليمين ← <b>Settings</b>.</li>' +
      '<li>من الشمال تحت: <b>Developer settings</b> ← <b>Personal access tokens</b> ← <b>Fine-grained tokens</b>.</li>' +
      '<li>دوس <b>Generate new token</b>، وسمّيه أي اسم (مثال: eljoker-admin).</li>' +
      '<li>في <b>Repository access</b> اختر <b>Only select repositories</b> وحدّد ريبو <b>eljoker-platform</b> بس.</li>' +
      '<li>في <b>Permissions</b> ← <b>Repository permissions</b> ← <b>Contents</b> خلّيها <b>Read and write</b>.</li>' +
      '<li>دوس <b>Generate token</b> وانسخ المفتاح والصقه هنا على طول (بيظهر مرة واحدة بس).</li>' +
      '</ol>' +
      '<p class="subtitle">🔒 المفتاح بيتحفظ في متصفحك على جهازك بس، ومش بيتبعت لأي مكان غير جيت هاب. ' +
      'متشاركهوش مع أي حد أبدًا — اللي معاه المفتاح يقدر يعدّل على موقعك.</p></details>' +
      '<p class="subtitle">ملحوظة: الاستفتاء بيظهر للجمهور، بس عدّ الأصوات بيتحسب في متصفح كل زائر ' +
      '(صوت واحد لكل متصفح) — إجمالي حقيقي عبر كل الزوار محتاج باك إند مجاني لاحقًا. ' +
      'ورسائل الجمهور بتوصلك انت بس (على إيميلك لو فعّلت Web3Forms) ومش بتتنشر للعامة.</p>' +
      '</div>';
  }

  // إدارة الكليات والمواد: كلية ← مواد ← ملفات
  function hierarchyPanel() {
    var faculties = S.facultyCounts();
    if (!subjectsFacultyId || !S.getFaculty(subjectsFacultyId)) {
      subjectsFacultyId = faculties.length ? faculties[0].id : null;
    }
    var editingFaculty = editingFacultyId ? S.getFaculty(editingFacultyId) : null;
    var editingSubject = editingSubjectId ? S.getSubject(editingSubjectId) : null;
    var subjects = subjectsFacultyId
      ? S.subjectCounts().filter(function (x) { return x.facultyId === subjectsFacultyId; })
      : [];
    return '<div class="panel wide"><h2>🏛️ إدارة الكليات والمواد</h2>' +
      '<p class="subtitle">الهيكل: كلية ← مواد ← ملفات (سكاشن/محاضرات/خرائط ذهنية). ' +
      (S.githubConnected()
        ? 'الكليات والمواد بتتحفظ على جيت هاب وتوصل لكل الزوار بعد دقيقة تقريبًا.'
        : 'الكليات والمواد اللي تضيفها هنا بتتخزن في متصفحك بس — اربط جيت هاب عشان توصل لكل الزوار.') +
      '</p>' +

      '<h3 class="admin-subhead">' + (editingFaculty ? '✏️ تعديل كلية' : '➕ إضافة كلية جديدة') + '</h3>' +
      '<form id="faculty-form">' +
        '<div class="field"><label>اسم الكلية</label>' +
        '<input name="name" required maxlength="80" placeholder="مثال: كلية الهندسة" value="' +
          J.esc(editingFaculty ? editingFaculty.name : '') + '"></div>' +
        '<div class="field"><label>الأيقونة (إيموجي)</label>' +
        '<input name="icon" maxlength="8" placeholder="🏛️" value="' +
          J.esc(editingFaculty ? editingFaculty.icon : '') + '"></div>' +
        '<div class="field"><label>الوصف (اختياري)</label>' +
        '<textarea name="description" rows="2" maxlength="500">' +
          J.esc(editingFaculty ? editingFaculty.description : '') + '</textarea></div>' +
        '<div class="field"><label>الترتيب (رقم أصغر يظهر الأول)</label>' +
        '<input name="order" type="number" min="1" value="' +
          (editingFaculty ? editingFaculty.order : '') + '"></div>' +
        '<div class="form-error" id="faculty-error"></div>' +
        '<button class="btn" type="submit">' +
          (editingFaculty ? 'حفظ تعديل الكلية ✅' : 'إضافة الكلية 🏛️') + '</button> ' +
        (editingFaculty ? '<button class="btn ghost" type="button" id="faculty-cancel">إلغاء</button>' : '') +
      '</form>' +
      '<div class="table-scroll"><table>' +
      '<thead><tr><th>الكلية</th><th>📘 المواد</th><th>📄 الملفات</th><th>إجراءات</th></tr></thead><tbody>' +
      (faculties.length ? faculties.map(function (f) {
        return '<tr><td><a class="gold-link" href="' + J.facultyPage(f.id) + '">' +
          J.esc(f.icon) + ' ' + J.esc(f.name) + '</a></td><td>' + f.subjectsCount +
          '</td><td>' + f.filesCount + '</td><td class="file-actions">' +
          '<button class="btn ghost small" data-edit-faculty="' + J.esc(f.id) + '">✏️ تعديل</button> ' +
          '<button class="btn danger small" data-delete-faculty="' + J.esc(f.id) + '">🗑️ حذف</button>' +
          '</td></tr>';
      }).join('') : '<tr><td colspan="4">لا توجد كليات بعد.</td></tr>') +
      '</tbody></table></div>' +

      '<h3 class="admin-subhead">📘 مواد كلية</h3>' +
      '<div class="field"><label>اختر الكلية</label>' +
      '<select id="subjects-faculty">' + J.facultyOptions(subjectsFacultyId) + '</select></div>' +
      '<h3 class="admin-subhead">' + (editingSubject ? '✏️ تعديل مادة' : '➕ إضافة مادة جديدة') + '</h3>' +
      '<form id="subject-form">' +
        '<div class="field"><label>اسم المادة</label>' +
        '<input name="name" required maxlength="80" placeholder="مثال: فيزياء" value="' +
          J.esc(editingSubject ? editingSubject.name : '') + '"></div>' +
        '<div class="field"><label>الأيقونة (إيموجي)</label>' +
        '<input name="icon" maxlength="8" placeholder="📘" value="' +
          J.esc(editingSubject ? editingSubject.icon : '') + '"></div>' +
        '<div class="field"><label>الوصف (اختياري)</label>' +
        '<textarea name="description" rows="2" maxlength="500">' +
          J.esc(editingSubject ? editingSubject.description : '') + '</textarea></div>' +
        '<div class="field"><label>الترتيب (رقم أصغر يظهر الأول)</label>' +
        '<input name="order" type="number" min="1" value="' +
          (editingSubject ? editingSubject.order : '') + '"></div>' +
        '<div class="form-error" id="subject-error"></div>' +
        '<button class="btn" type="submit">' +
          (editingSubject ? 'حفظ تعديل المادة ✅' : 'إضافة المادة 📘') + '</button> ' +
        (editingSubject ? '<button class="btn ghost" type="button" id="subject-cancel">إلغاء</button>' : '') +
      '</form>' +
      '<div class="table-scroll"><table>' +
      '<thead><tr><th>المادة</th><th>📚 سكاشن</th><th>🎓 محاضرات</th><th>🧠 خرائط</th><th>إجراءات</th></tr></thead><tbody>' +
      (subjects.length ? subjects.map(function (x) {
        return '<tr><td><a class="gold-link" href="' + J.subjectPage(x.id) + '">' +
          J.esc(x.icon) + ' ' + J.esc(x.name) + '</a></td><td>' + x.counts.sections +
          '</td><td>' + x.counts.lectures + '</td><td>' + x.counts.mindmaps +
          '</td><td class="file-actions">' +
          '<button class="btn ghost small" data-edit-subject="' + J.esc(x.id) + '">✏️ تعديل</button> ' +
          '<button class="btn danger small" data-delete-subject="' + J.esc(x.id) + '">🗑️ حذف</button>' +
          '</td></tr>';
      }).join('') : '<tr><td colspan="5">لا توجد مواد في الكلية دي بعد.</td></tr>') +
      '</tbody></table></div></div>';
  }

  function announcementPanel() {
    var ann = S.getAnnouncement();
    return '<div class="panel wide"><h2>📣 رسالة من الأدمن للجمهور</h2>' +
      '<p class="subtitle">الرسالة دي بتظهر بشكل بارز في الصفحة الرئيسية لكل الزوار' +
      (S.githubConnected() ? ' (بتتحفظ على جيت هاب).' : ' — اربط جيت هاب عشان توصل لكل الزوار، من غيره بتظهر في متصفحك بس.') +
      '</p>' +
      '<form id="ann-form">' +
        '<div class="field"><label>عنوان الرسالة</label>' +
        '<input name="title" required maxlength="120" placeholder="مثال: ملخصات جديدة نزلت 🎉" value="' +
          J.esc(ann ? ann.title : '') + '"></div>' +
        '<div class="field"><label>نص الرسالة</label>' +
        '<textarea name="text" rows="3" required maxlength="1000" placeholder="اكتب رسالتك للطلاب…">' +
          J.esc(ann ? ann.text : '') + '</textarea></div>' +
        '<div class="form-error" id="ann-error"></div>' +
        '<button class="btn" type="submit">' + (ann ? 'تعديل ونشر الرسالة 📣' : 'نشر الرسالة 📣') + '</button> ' +
        (ann ? '<button class="btn danger" type="button" id="ann-delete">حذف الرسالة</button>' : '') +
      '</form></div>';
  }

  function messagesPanel() {
    var list = S.listMessages() || [];
    return '<div class="panel wide"><h2>💌 رسائل الجمهور (ليك انت بس)</h2>' +
      '<p class="subtitle">الرسائل دي خاصة بيك ومش بتتنشر للعامة. ' +
      'لو فعّلت Web3Forms في الإعدادات هتوصلك على إيميلك من أي جهاز؛ ' +
      'من غيره بتظهر هنا على المتصفح اللي اتبعتت منه بس.</p>' +
      (list.length ? list.map(function (m) {
        return '<div class="msg-item' + (m.read ? '' : ' unread') + '">' +
          '<div class="msg-head"><b>' + J.esc(m.name) + '</b>' +
          (m.read ? '' : '<span class="badge msg-new">جديدة</span>') +
          '<span class="msg-date">📅 ' + J.esc(J.fmtDate(m.createdAt)) + '</span></div>' +
          '<p class="msg-text">' + J.esc(m.text) + '</p>' +
          '<div class="msg-actions">' +
          (m.read ? '' : '<button class="btn ghost small" data-read-msg="' + m.id + '">✔️ تعليم كمقروءة</button> ') +
          '<button class="btn danger small" data-delete-msg="' + m.id + '">حذف</button></div></div>';
      }).join('')
      : '<div class="empty">لا توجد رسائل من الجمهور بعد 💌</div>') +
      '</div>';
  }

  // فورم تعديل ملف داخل لوحة الأدمن
  function showEditFile(id) {
    var categoryOptions = S.CATEGORIES.map(function (c) {
      return '<option value="' + c.slug + '">' + c.icon + ' ' + J.esc(c.name) + '</option>';
    }).join('');
    var f = S.getFile(id, false);
    var slot = document.getElementById('edit-file-slot');
    if (!f || !slot) return;
    slot.innerHTML =
      '<div class="panel edit-panel"><h2>✏️ تعديل: ' + J.esc(f.title) + '</h2>' +
      (f.isCatalog
        ? '<p class="subtitle">' + (S.githubConnected()
            ? 'ملف منشور للكل — التعديل هيتحفظ على جيت هاب ويوصل لكل الزوار.'
            : 'ملف منشور للكل — التعديل هنا في متصفحك بس لحد ما تربط جيت هاب.') + '</p>'
        : '') +
      '<form id="edit-file-form">' +
        '<div class="field"><label>عنوان الملف</label>' +
        '<input name="title" required maxlength="200" value="' + J.esc(f.title) + '"></div>' +
        '<div class="field"><label>الوصف (اختياري)</label>' +
        '<textarea name="description" rows="2" maxlength="2000">' + J.esc(f.description || '') + '</textarea></div>' +
        '<div class="field"><label>الكلية</label><select name="faculty" id="edit-faculty">' +
          J.facultyOptions(f.facultyId) + '</select></div>' +
        '<div class="field"><label>المادة</label><select name="subject" id="edit-subject"></select></div>' +
        '<div class="field"><label>النوع</label><select name="category">' + categoryOptions + '</select></div>' +
        '<div class="form-error" id="edit-file-error"></div>' +
        '<button class="btn" type="submit">حفظ التعديل ✅</button> ' +
        '<button class="btn ghost" type="button" id="edit-file-cancel">إلغاء</button>' +
      '</form></div>';
    var form = document.getElementById('edit-file-form');
    J.bindFacultySubject(document.getElementById('edit-faculty'),
      document.getElementById('edit-subject'), f.subjectId);
    form.category.value = f.category;
    slot.scrollIntoView({ behavior: 'smooth', block: 'center' });
    document.getElementById('edit-file-cancel').addEventListener('click', function () {
      slot.innerHTML = '';
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      S.updateFile(f.id, {
        title: form.title.value.trim(),
        description: form.description.value.trim(),
        subjectId: form.subject.value,
        category: form.category.value
      }).then(function () {
        J.toast('تم تعديل الملف ✅');
        loadDashboard();
      }).catch(function (err) {
        document.getElementById('edit-file-error').textContent = err.message;
      });
    });
  }

  function bindEvents() {
    var ghSave = document.getElementById('github-save');
    if (ghSave) ghSave.addEventListener('click', function () {
      var input = document.getElementById('github-token');
      var errEl = document.getElementById('github-error');
      var okEl = document.getElementById('github-ok');
      errEl.textContent = ''; okEl.textContent = '';
      var token = input.value.trim();
      if (token) window.JokerGitHub.setToken(token);
      if (!window.JokerGitHub.getToken()) {
        errEl.textContent = 'الصق مفتاح جيت هاب الأول.';
        return;
      }
      ghSave.disabled = true; ghSave.textContent = 'جارٍ اختبار الاتصال…';
      window.JokerGitHub.testConnection().then(function (info) {
        if (!info.canPush) {
          errEl.textContent = 'الاتصال نجح بس المفتاح مالوش صلاحية كتابة على الريبو. ' +
            'اتأكد إن Contents مضبوطة على Read and write.';
          return;
        }
        okEl.textContent = '✅ تم الربط بنجاح مع ' + info.fullName +
          ' — التعديلات هتتحفظ على الموقع من دلوقتي.';
        J.toast('تم ربط جيت هاب ✅');
        // دفع الهيكل والرسالة والاستفتاء الحاليين مرة واحدة عشان يوصلوا للزوار
        return S.pushStructure().catch(function () {}).then(function () {
          setTimeout(loadDashboard, 1200);
        });
      }).catch(function (err) {
        errEl.textContent = err.message;
      }).then(function () {
        ghSave.disabled = false;
        ghSave.textContent = 'حفظ المفتاح واختبار الاتصال 🔗';
      });
    });
    var ghRemove = document.getElementById('github-remove');
    if (ghRemove) ghRemove.addEventListener('click', function () {
      if (!confirm('فصل ربط جيت هاب وحذف المفتاح من متصفحك؟\nالتعديلات بعد كده هتبقى محلية بس.')) return;
      window.JokerGitHub.clearToken();
      J.toast('تم فصل الربط وحذف المفتاح 🔒');
      loadDashboard();
    });

    J.bindFacultySubject(document.getElementById('upload-faculty'),
      document.getElementById('upload-subject'), null);

    var facultyForm = document.getElementById('faculty-form');
    if (facultyForm) facultyForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var meta = {
        name: facultyForm.name.value, icon: facultyForm.icon.value,
        description: facultyForm.description.value, order: facultyForm.order.value
      };
      var action = editingFacultyId
        ? S.updateFaculty(editingFacultyId, meta) : S.addFaculty(meta);
      action.then(function (f) {
        J.toast(editingFacultyId ? 'تم تعديل الكلية ✅' : 'تمت إضافة الكلية 🏛️');
        editingFacultyId = null;
        subjectsFacultyId = f.id;
        loadDashboard();
      }).catch(function (err) {
        document.getElementById('faculty-error').textContent = err.message;
      });
    });
    var facultyCancel = document.getElementById('faculty-cancel');
    if (facultyCancel) facultyCancel.addEventListener('click', function () {
      editingFacultyId = null; loadDashboard();
    });
    main.querySelectorAll('[data-edit-faculty]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        editingFacultyId = btn.dataset.editFaculty; loadDashboard();
      });
    });
    main.querySelectorAll('[data-delete-faculty]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var f = S.getFaculty(btn.dataset.deleteFaculty);
        if (!confirm('حذف كلية «' + (f ? f.name : '') + '» نهائيًا؟')) return;
        S.deleteFaculty(btn.dataset.deleteFaculty).then(function () {
          J.toast('تم حذف الكلية 🗑️');
          if (subjectsFacultyId === btn.dataset.deleteFaculty) subjectsFacultyId = null;
          loadDashboard();
        }).catch(function (e) { J.toast(e.message); });
      });
    });

    var subjectsFacultySel = document.getElementById('subjects-faculty');
    if (subjectsFacultySel) subjectsFacultySel.addEventListener('change', function () {
      subjectsFacultyId = subjectsFacultySel.value;
      editingSubjectId = null;
      loadDashboard();
    });
    var subjectForm = document.getElementById('subject-form');
    if (subjectForm) subjectForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var meta = {
        name: subjectForm.name.value, icon: subjectForm.icon.value,
        description: subjectForm.description.value, order: subjectForm.order.value,
        facultyId: subjectsFacultyId
      };
      var action = editingSubjectId
        ? S.updateSubject(editingSubjectId, meta) : S.addSubject(meta);
      action.then(function () {
        J.toast(editingSubjectId ? 'تم تعديل المادة ✅' : 'تمت إضافة المادة 📘');
        editingSubjectId = null;
        loadDashboard();
      }).catch(function (err) {
        document.getElementById('subject-error').textContent = err.message;
      });
    });
    var subjectCancel = document.getElementById('subject-cancel');
    if (subjectCancel) subjectCancel.addEventListener('click', function () {
      editingSubjectId = null; loadDashboard();
    });
    main.querySelectorAll('[data-edit-subject]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        editingSubjectId = btn.dataset.editSubject; loadDashboard();
      });
    });
    main.querySelectorAll('[data-delete-subject]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var x = S.getSubject(btn.dataset.deleteSubject);
        if (!confirm('حذف مادة «' + (x ? x.name : '') + '» نهائيًا؟')) return;
        S.deleteSubject(btn.dataset.deleteSubject).then(function () {
          J.toast('تم حذف المادة 🗑️'); loadDashboard();
        }).catch(function (e) { J.toast(e.message); });
      });
    });

    var annForm = document.getElementById('ann-form');
    if (annForm) annForm.addEventListener('submit', function (e) {
      e.preventDefault();
      S.setAnnouncement(annForm.title.value.trim(), annForm.text.value.trim())
        .then(function () { J.toast('تم نشر رسالتك في الرئيسية 📣'); loadDashboard(); })
        .catch(function (err) { document.getElementById('ann-error').textContent = err.message; });
    });
    var annDelete = document.getElementById('ann-delete');
    if (annDelete) annDelete.addEventListener('click', function () {
      if (!confirm('حذف رسالة الأدمن من الصفحة الرئيسية؟')) return;
      S.deleteAnnouncement().then(function () {
        J.toast('تم حذف الرسالة 🗑️'); loadDashboard();
      }).catch(function (e) { J.toast(e.message); });
    });
    main.querySelectorAll('[data-read-msg]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        S.markMessageRead(btn.dataset.readMsg).then(loadDashboard)
          .catch(function (e) { J.toast(e.message); });
      });
    });
    main.querySelectorAll('[data-delete-msg]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (!confirm('حذف هذه الرسالة؟')) return;
        S.deleteMessage(btn.dataset.deleteMsg).then(function () {
          J.toast('تم حذف الرسالة 🗑️'); loadDashboard();
        }).catch(function (e) { J.toast(e.message); });
      });
    });
    var hashForm = document.getElementById('hash-form');
    if (hashForm) hashForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var pass = document.getElementById('new-admin-pass').value;
      S.sha256hex(pass).then(function (h) {
        var out = document.getElementById('hash-out');
        out.value = h;
        out.select();
        J.toast('انسخ الهاش وحطه في js/config.js 🔑');
      });
    });

    var uploadForm = document.getElementById('upload-form');
    uploadForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var btn = document.getElementById('upload-btn');
      var errEl = document.getElementById('upload-error');
      var okEl = document.getElementById('upload-ok');
      errEl.textContent = ''; okEl.textContent = '';
      var fileInput = uploadForm.querySelector('input[name="file"]');
      var file = fileInput.files && fileInput.files[0];
      if (!file) { errEl.textContent = 'اختر ملفًا لرفعه.'; return; }
      btn.disabled = true; btn.textContent = 'جارٍ الرفع…';
      S.addFile({
        title: uploadForm.title.value.trim(),
        description: uploadForm.description.value.trim(),
        subjectId: uploadForm.subject.value,
        category: uploadForm.category.value,
        originalName: file.name,
        onProgress: function (step) { btn.textContent = step; }
      }, file).then(function () {
        okEl.textContent = S.githubConnected()
          ? 'تم رفع الملف وحفظه على جيت هاب ✅ هيظهر على الموقع بعد دقيقة تقريبًا'
          : 'تم رفع الملف بنجاح ✅ (محفوظ في متصفحك بس)';
        J.toast('تم رفع الملف بنجاح ✅');
        setTimeout(loadDashboard, 900);
      }).catch(function (err) {
        errEl.textContent = err.message;
      }).then(function () {
        btn.disabled = false; btn.textContent = 'رفع الملف 🚀';
      });
    });

    document.getElementById('add-option').addEventListener('click', function () {
      var wrap = document.getElementById('poll-options');
      var n = wrap.querySelectorAll('.poll-opt').length;
      if (n >= 6) { J.toast('الحد الأقصى 6 اختيارات.'); return; }
      var div = document.createElement('div');
      div.className = 'field';
      div.innerHTML = '<label>اختيار ' + (n + 1) + '</label><input class="poll-opt" maxlength="120">';
      wrap.appendChild(div);
    });

    document.getElementById('poll-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var question = e.target.question.value.trim();
      var options = Array.prototype.map.call(
        document.querySelectorAll('.poll-opt'), function (i) { return i.value.trim(); }
      ).filter(Boolean);
      S.createPoll(question, options).then(function () {
        J.toast('تم نشر الاستفتاء 📣');
        loadDashboard();
      }).catch(function (err) {
        document.getElementById('poll-error').textContent = err.message;
      });
    });

    main.querySelectorAll('[data-edit-file]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        showEditFile(btn.dataset.editFile);
      });
    });
    main.querySelectorAll('[data-delete-file]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var f = S.getFile(btn.dataset.deleteFile, false);
        var msg = f && f.isCatalog
          ? (S.githubConnected()
              ? 'حذف «' + f.title + '» نهائيًا من الموقع؟\nهيتمسح من الكتالوج ومن ملفات الريبو، ومش هيظهر لأي زائر.'
              : 'حذف «' + f.title + '» من العرض في متصفحك بس؟\nاربط جيت هاب عشان الحذف يوصل لكل الزوار.')
          : 'حذف هذا الملف نهائيًا؟';
        if (!confirm(msg)) return;
        S.deleteFile(btn.dataset.deleteFile).then(function () {
          J.toast('تم حذف الملف 🗑️');
          loadDashboard();
        }).catch(function (e) { J.toast(e.message); });
      });
    });
    main.querySelectorAll('[data-delete-poll]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (!confirm('حذف هذا الاستفتاء ونتائجه؟')) return;
        S.deletePoll(btn.dataset.deletePoll).then(function () {
          J.toast('تم حذف الاستفتاء 🗑️');
          loadDashboard();
        }).catch(function (e) { J.toast(e.message); });
      });
    });
  }
})();

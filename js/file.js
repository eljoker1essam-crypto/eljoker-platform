// ===== صفحة ملف واحد (file.html?id=...) =====
(function () {
  'use strict';
  var J = window.Joker, S = J.store;
  var main = document.getElementById('file-main');
  var id = new URLSearchParams(location.search).get('id');

  S.ready.then(function () {
    var f = id ? S.getFile(id, true) : null;
    if (!f) {
      main.innerHTML = '<div class="empty">الملف غير موجود. <a class="gold-link" href="index.html">عودة للرئيسية</a></div>';
      return;
    }
    document.title = f.title + ' | منصة الجوكر';
    main.innerHTML =
      J.breadcrumb([
        { label: '🏠 الرئيسية', href: 'index.html' },
        f.facultyId ? { label: '🏛️ ' + f.facultyName, href: J.facultyPage(f.facultyId) }
                    : { label: 'الكليات', href: 'index.html#faculties' },
        { label: f.subjectName, href: J.subjectPage(f.subjectId) },
        { label: f.title }
      ]) +
      '<div class="panel wide">' +
        '<div class="file-head"><div class="big-icon">📄</div>' +
        '<h1 class="section-title">' + J.esc(f.title) + '</h1>' +
        (f.description ? '<p class="subtitle">' + J.esc(f.description) + '</p>' : '') +
        '</div>' +
        '<div class="file-meta">' +
          (f.facultyName ? '<span>الكلية: <b>' + J.esc(f.facultyName) + '</b></span>' : '') +
          '<span>المادة: <b>' + J.esc(f.subjectName) + '</b></span>' +
          '<span>النوع: <b>' + J.esc(f.categoryName) + '</b></span>' +
          '<span>تاريخ الرفع: <b>' + J.esc(J.fmtDate(f.createdAt)) + '</b></span>' +
          '<span>الحجم: <b>' + J.esc(J.fmtSize(f.sizeBytes)) + '</b></span>' +
          '<span>👁️ المشاهدات: <b>' + f.views + '</b></span>' +
          '<span>⬇️ التحميلات: <b id="dl-count">' + f.downloads + '</b></span>' +
          (f.isSample ? '<span class="badge sample">ملف تجريبي</span>' : '') +
        '</div>' +
        '<div class="center-row">' +
          '<button class="btn" id="preview-btn" type="button">👁️ عرض / معاينة</button> ' +
          '<button class="btn" id="download-btn" type="button">⬇️ تحميل الملف</button>' +
          (S.isAdmin()
            ? ' <button class="btn ghost" id="edit-btn" type="button">✏️ تعديل الملف</button>' +
              ' <button class="btn danger" id="delete-btn" type="button">🗑️ حذف الملف</button>'
            : '') +
        '</div>' +
        '<div id="preview-slot"></div>' +
        (S.isAdmin() ? editForm(f) : '') +
        '<div class="progress-wrap" id="progress-wrap">' +
          '<div class="progress-track"><div class="progress-bar" id="progress-bar"></div></div>' +
          '<div class="progress-label" id="progress-label">جارٍ التحميل… 0%</div>' +
        '</div>' +
        '<p class="center-row back-line"><a class="gold-link" href="' + J.subjectPage(f.subjectId) +
          '">← العودة إلى مادة ' + J.esc(f.subjectName) + '</a></p>' +
      '</div>';

    J.bindFacultySubject(document.getElementById('edit-faculty'),
      document.getElementById('edit-subject'), f.subjectId);
    document.getElementById('download-btn').addEventListener('click', function () {
      downloadWithProgress(f);
    });
    document.getElementById('preview-btn').addEventListener('click', function () {
      togglePreview(f);
    });
    var editBtn = document.getElementById('edit-btn');
    if (editBtn) editBtn.addEventListener('click', function () {
      var panel = document.getElementById('edit-panel');
      panel.hidden = !panel.hidden;
      if (!panel.hidden) panel.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    var editFormEl = document.getElementById('edit-form');
    if (editFormEl) editFormEl.addEventListener('submit', function (e) {
      e.preventDefault();
      S.updateFile(f.id, {
        title: editFormEl.title.value.trim(),
        description: editFormEl.description.value.trim(),
        subjectId: editFormEl.subject.value,
        category: editFormEl.category.value
      }).then(function () {
        J.toast('تم تعديل الملف ✅');
        setTimeout(function () { location.reload(); }, 600);
      }).catch(function (err) {
        document.getElementById('edit-error').textContent = err.message;
      });
    });
    var del = document.getElementById('delete-btn');
    if (del) del.addEventListener('click', function () {
      if (!confirm('متأكد أنك تريد حذف هذا الملف نهائيًا؟')) return;
      S.deleteFile(f.id).then(function () {
        J.toast('تم حذف الملف 🗑️');
        setTimeout(function () { location.href = J.subjectPage(f.subjectId); }, 600);
      }).catch(function (e) { J.toast(e.message); });
    });
  });

  // فورم تعديل الملف للأدمن (عنوان/وصف/كلية/مادة/نوع)
  function editForm(f) {
    var categoryOptions = S.CATEGORIES.map(function (c) {
      return '<option value="' + c.slug + '"' + (c.slug === f.category ? ' selected' : '') +
        '>' + c.icon + ' ' + J.esc(c.name) + '</option>';
    }).join('');
    return '<div class="panel edit-panel" id="edit-panel" hidden>' +
      '<h2>✏️ تعديل الملف</h2>' +
      (f.isCatalog
        ? '<p class="subtitle">ده ملف منشور للكل من js/data.js — التعديل هنا بيظهر في متصفحك بس. ' +
          'التعديل الدائم لكل الزوار من ملف js/data.js في الريبو.</p>'
        : '') +
      '<form id="edit-form">' +
        '<div class="field"><label>عنوان الملف</label>' +
        '<input name="title" required maxlength="200" value="' + J.esc(f.title) + '"></div>' +
        '<div class="field"><label>الوصف (اختياري)</label>' +
        '<textarea name="description" rows="2" maxlength="2000">' + J.esc(f.description || '') + '</textarea></div>' +
        '<div class="field"><label>الكلية</label><select name="faculty" id="edit-faculty">' +
          J.facultyOptions(f.facultyId) + '</select></div>' +
        '<div class="field"><label>المادة</label><select name="subject" id="edit-subject"></select></div>' +
        '<div class="field"><label>النوع</label><select name="category">' + categoryOptions + '</select></div>' +
        '<div class="form-error" id="edit-error"></div>' +
        '<button class="btn" type="submit">حفظ التعديل ✅</button>' +
      '</form></div>';
  }

  // معاينة الملف داخل المتصفح: PDF مضمّن / صورة / نص، أو تنبيه لباقي الأنواع.
  // ملفات الكتالوج من مسارها في files/، والمرفوعة محليًا من IndexedDB (رابط مؤقت).
  var previewObjectUrl = null;
  function closePreview() {
    var slot = document.getElementById('preview-slot');
    if (slot) slot.innerHTML = '';
    if (previewObjectUrl) { URL.revokeObjectURL(previewObjectUrl); previewObjectUrl = null; }
    var btn = document.getElementById('preview-btn');
    if (btn) btn.textContent = '👁️ عرض / معاينة';
  }
  function togglePreview(f) {
    var slot = document.getElementById('preview-slot');
    if (slot.innerHTML) { closePreview(); return; }
    var kind = S.previewKind(f.originalName || f.path || '');
    if (!kind) {
      slot.innerHTML = '<div class="panel preview-panel"><div class="empty">' +
        'المعاينة مش متاحة للنوع ده، نزّل الملف ⬇️</div></div>';
      return;
    }
    slot.innerHTML = '<div class="panel preview-panel"><div class="empty">جارٍ تجهيز المعاينة…</div></div>';
    var urlPromise = f.isCatalog
      ? Promise.resolve(f.path)
      : S.getBlob(f.id).then(function (blob) {
          if (!blob) throw new Error('الملف غير موجود في تخزين المتصفح.');
          previewObjectUrl = URL.createObjectURL(blob);
          return previewObjectUrl;
        });
    urlPromise.then(function (url) {
      var head = '<div class="preview-head"><b>👁️ معاينة الملف</b>' +
        '<span class="preview-actions">' +
        '<a class="btn ghost small" href="' + url + '" target="_blank" rel="noopener">فتح في تاب جديد ↗</a> ' +
        '<button class="btn ghost small" type="button" id="preview-close">إغلاق المعاينة ✕</button>' +
        '</span></div>';
      if (kind === 'pdf') {
        slot.innerHTML = '<div class="panel preview-panel">' + head +
          '<iframe class="preview-frame" src="' + url + '" title="معاينة ' +
          J.esc(f.title) + '"></iframe></div>';
        bindPreviewClose();
      } else if (kind === 'image') {
        slot.innerHTML = '<div class="panel preview-panel">' + head +
          '<img class="preview-img" src="' + url + '" alt="' + J.esc(f.title) + '"></div>';
        bindPreviewClose();
      } else { // text
        var textPromise = f.isCatalog
          ? fetch(url).then(function (r) {
              if (!r.ok) throw new Error('مش قادر أقرا الملف للمعاينة، نزّله ⬇️');
              return r.text();
            })
          : S.getBlob(f.id).then(function (blob) { return blob.text(); });
        textPromise.then(function (text) {
          slot.innerHTML = '<div class="panel preview-panel">' + head +
            '<pre class="preview-text">' + J.esc(text.slice(0, 100000)) + '</pre></div>';
          bindPreviewClose();
        }).catch(function (e) { previewError(slot, e); });
      }
      var btn = document.getElementById('preview-btn');
      if (btn) btn.textContent = '🙈 إخفاء المعاينة';
      slot.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }).catch(function (e) { previewError(slot, e); });
  }
  function bindPreviewClose() {
    var btn = document.getElementById('preview-close');
    if (btn) btn.addEventListener('click', closePreview);
  }
  function previewError(slot, e) {
    slot.innerHTML = '<div class="panel preview-panel"><div class="empty">' +
      J.esc(e.message || 'المعاينة مش متاحة، نزّل الملف ⬇️') + '</div></div>';
  }
  window.addEventListener('beforeunload', function () {
    if (previewObjectUrl) URL.revokeObjectURL(previewObjectUrl);
  });

  // تحميل من تخزين المتصفح مع شريط تقدم
  function downloadWithProgress(f) {
    var wrap = document.getElementById('progress-wrap');
    var bar = document.getElementById('progress-bar');
    var label = document.getElementById('progress-label');
    var btn = document.getElementById('download-btn');
    wrap.style.display = 'block';
    btn.disabled = true;
    bar.style.width = '0%';
    label.textContent = 'جارٍ التحميل… 0%';

    var blobPromise = f.isCatalog
      ? fetch(f.path).then(function (res) {
          if (!res.ok) throw new Error('direct');
          return res.blob();
        }).catch(function () {
          // فتح الملف مباشرة (ينفع على GitHub Pages ومن الجهاز)
          var a = document.createElement('a');
          a.href = f.path;
          a.download = f.originalName || 'file';
          document.body.appendChild(a);
          a.click();
          a.remove();
          throw new Error('__direct__');
        })
      : S.getBlob(f.id);
    blobPromise.then(function (blob) {
      if (!blob) throw new Error('الملف غير موجود في تخزين المتصفح.');
      var total = blob.size;
      var finish = function () {
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = f.originalName || 'file';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
        bar.style.width = '100%';
        label.textContent = 'اكتمل التحميل ✅';
        S.countDownload(f.id);
        var counter = document.getElementById('dl-count');
        if (counter) counter.textContent = Number(counter.textContent) + 1;
        J.toast('تم تحميل الملف بنجاح ✅');
        btn.disabled = false;
      };
      if (blob.stream) {
        var reader = blob.stream().getReader();
        var received = 0;
        (function pump() {
          reader.read().then(function (result) {
            if (result.done) { finish(); return; }
            received += result.value.length;
            var pct = total ? Math.min(100, Math.round(received / total * 100)) : 100;
            bar.style.width = pct + '%';
            label.textContent = 'جارٍ التحميل… ' + pct + '% (' +
              J.fmtSize(received) + ' من ' + J.fmtSize(total) + ')';
            pump();
          }).catch(finish);
        })();
      } else {
        finish();
      }
    }).catch(function (e) {
      if (e.message === '__direct__') {
        bar.style.width = '100%';
        label.textContent = 'اكتمل التحميل ✅';
        S.countDownload(f.id);
        var counter = document.getElementById('dl-count');
        if (counter) counter.textContent = Number(counter.textContent) + 1;
        btn.disabled = false;
        return;
      }
      label.textContent = e.message;
      J.toast(e.message);
      btn.disabled = false;
    });
  }
})();

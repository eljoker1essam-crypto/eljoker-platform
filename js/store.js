// ===== طبقة البيانات =====
// من غير ربط جيت هاب: كل حاجة في متصفحك على جهازك بس (localStorage/IndexedDB)،
// والمنصة بتشتغل بمجرد فتح index.html من غير تنزيل أي برامج.
// مع ربط جيت هاب من لوحة الأدمن (js/github.js): رفع/تعديل/حذف الملفات
// والكليات والمواد ورسالة الأدمن بيتحفظوا في الريبو ويتنشروا على الموقع.
// الاستفتاءات ورسائل الجمهور بتفضل محلية على الجهاز.
(function () {
  'use strict';

  var ADMIN_EMAIL = (window.JOKER_CONFIG && window.JOKER_CONFIG.ADMIN_EMAIL || '')
    .trim().toLowerCase();

  // ===== هيكل المنصة: كلية ← مادة ← ملفات (سكاشن/محاضرات/خرائط ذهنية) =====
  // دي «البذرة» الافتراضية: كلية واحدة فيها المواد السبعة الأصلية.
  // الأدمن يقدر يضيف/يعدّل/يحذف كليات ومواد من لوحة الأدمن: مع ربط جيت هاب
  // الهيكل بيتحفظ في js/structure.json في الريبو وبيوصل لكل الزوار،
  // ومن غير ربط بيتحفظ في متصفح الأدمن بس (localStorage).
  var SEED_FACULTIES = [
    { id: 'science', name: 'كلية العلوم', icon: '🔬',
      description: 'ملخصات مواد كلية العلوم — سكاشن ومحاضرات وخرائط ذهنية', order: 1 }
  ];
  var SEED_SUBJECTS = [
    { id: 'math',      facultyId: 'science', name: 'رياضة',             icon: '∑',  description: '', order: 1 },
    { id: 'zoology',   facultyId: 'science', name: 'علم حيوان',         icon: '🦁', description: '', order: 2 },
    { id: 'botany',    facultyId: 'science', name: 'علم نبات',          icon: '🌿', description: '', order: 3 },
    { id: 'chemistry', facultyId: 'science', name: 'كيميا',             icon: '🧪', description: '', order: 4 },
    { id: 'food',      facultyId: 'science', name: 'صناعة وأغذية',      icon: '🏭', description: '', order: 5 },
    { id: 'weather',   facultyId: 'science', name: 'طبيعة وأرصاد جوية', icon: '🌦️', description: '', order: 6 },
    { id: 'society',   facultyId: 'science', name: 'قضايا مجتمعية',     icon: '🏛️', description: '', order: 7 }
  ];
  // توافق قديم: الأقسام السبعة الأصلية (= مواد كلية العلوم) وروابط صفحاتها القديمة
  var SECTIONS = [
    { slug: 'math',      name: 'رياضة',              icon: '∑',  page: 'section-math.html' },
    { slug: 'zoology',   name: 'علم حيوان',          icon: '🦁', page: 'section-zoology.html' },
    { slug: 'botany',    name: 'علم نبات',           icon: '🌿', page: 'section-botany.html' },
    { slug: 'chemistry', name: 'كيميا',              icon: '🧪', page: 'section-chemistry.html' },
    { slug: 'food',      name: 'صناعة وأغذية',       icon: '🏭', page: 'section-industry-food.html' },
    { slug: 'weather',   name: 'طبيعة وأرصاد جوية',  icon: '🌦️', page: 'section-nature-weather.html' },
    { slug: 'society',   name: 'قضايا مجتمعية',      icon: '🏛️', page: 'section-society.html' }
  ];
  var CATEGORIES = [
    { slug: 'sections', name: 'ملخصات سكاشن', icon: '📚', heading: 'ملخصات سكاشن' },
    { slug: 'lectures', name: 'ملخصات محاضرات', icon: '🎓', heading: 'ملخصات محاضرات' },
    { slug: 'mindmaps', name: 'خرائط ذهنية', icon: '🧠', heading: 'تحميل الخرائط الذهنية' }
  ];

  function sectionBySlug(slug) {
    return SECTIONS.filter(function (s) { return s.slug === slug; })[0] || null;
  }
  function categoryName(slug) {
    var c = CATEGORIES.filter(function (x) { return x.slug === slug; })[0];
    return c ? c.name : slug;
  }
  function validCategory(slug) {
    return CATEGORIES.some(function (x) { return x.slug === slug; });
  }

  // ---------- الكليات والمواد ----------
  function cloneSeed(list) {
    return list.map(function (x) { return Object.assign({}, x); });
  }
  function sortByOrder(list) {
    return list.slice().sort(function (a, b) {
      return (a.order || 0) - (b.order || 0) || String(a.name).localeCompare(String(b.name), 'ar');
    });
  }
  function faculties() {
    var list = read('faculties', null);
    if (!Array.isArray(list)) {
      list = cloneSeed(SEED_FACULTIES);
      write('faculties', list);
    }
    return sortByOrder(list);
  }
  function subjects() {
    var list = read('subjects', null);
    if (!Array.isArray(list)) {
      list = cloneSeed(SEED_SUBJECTS);
      write('subjects', list);
    }
    return sortByOrder(list);
  }
  function saveFaculties(list) { write('faculties', list); }
  function saveSubjects(list) { write('subjects', list); }

  // ---------- ربط جيت هاب: حفظ التعديلات على الموقع ----------
  function github() {
    return (window.JokerGitHub && window.JokerGitHub.isConnected())
      ? window.JokerGitHub : null;
  }
  function githubConnected() { return !!github(); }
  // علامات «تعديل محلي لسه ما اتحفظش على جيت هاب» عشان التحميل من الريبو
  // ما يمسحش شغل الأدمن المحلي قبل ما يربط المفتاح
  function markDirty(key) { try { localStorage.setItem('joker_' + key, '1'); } catch (e) {} }
  function clearDirty(key) { try { localStorage.removeItem('joker_' + key); } catch (e) {} }
  function isDirty(key) {
    try { return localStorage.getItem('joker_' + key) === '1'; } catch (e) { return false; }
  }
  // حفظ هيكل الكليات والمواد في js/structure.json في الريبو
  function pushStructure() {
    var gh = github();
    if (!gh) { markDirty('structure_dirty'); return Promise.resolve(false); }
    var payload = JSON.stringify(
      { faculties: faculties(), subjects: subjects() }, null, 2) + '\n';
    return gh.upsertTextFile('js/structure.json', payload,
      'تحديث الكليات والمواد من لوحة الأدمن').then(function () {
        clearDirty('structure_dirty');
        return true;
      }).catch(function (err) {
        markDirty('structure_dirty');
        throw new Error('التعديل اتحفظ في متصفحك بس، والحفظ على جيت هاب فشل: ' + err.message);
      });
  }
  function structureSaved(result) {
    return pushStructure().then(function () { return result; });
  }
  // تحميل الهيكل ورسالة الأدمن من الريبو (للزوار والأدمن) مع رجوع آمن للمحلي
  function fetchJson(path) {
    if (typeof fetch === 'undefined') return Promise.resolve(null);
    if (typeof location !== 'undefined' && location.protocol === 'file:') {
      return Promise.resolve(null);
    }
    return fetch(path + '?v=' + Date.now(), { cache: 'no-cache' })
      .then(function (res) { return res.ok ? res.json() : null; })
      .catch(function () { return null; });
  }
  function loadRemote() {
    return Promise.all([
      fetchJson('js/structure.json'),
      fetchJson('js/announcement.json'),
      fetchJson('js/poll.json')
    ]).then(function (results) {
      var structure = results[0];
      var ann = results[1];
      var remotePoll = results[2];
      if (structure && Array.isArray(structure.faculties) &&
          Array.isArray(structure.subjects) && structure.faculties.length &&
          !isDirty('structure_dirty')) {
        saveFaculties(structure.faculties);
        saveSubjects(structure.subjects);
      }
      if (ann && typeof ann === 'object' && !isDirty('announcement_dirty')) {
        if (ann.deleted || !ann.title) localStorage.removeItem('joker_announcement');
        else write('announcement', ann);
      }
      // الاستفتاء المنشور للجمهور من js/poll.json (السؤال والاختيارات بس؛
      // عدّ الأصوات محلي لكل متصفح — الزوار مايقدروش يكتبوا في الريبو)
      if (remotePoll && typeof remotePoll === 'object' && !isDirty('poll_dirty')) {
        var list = polls();
        if (remotePoll.deleted || !remotePoll.question) {
          list.forEach(function (p) { p.isActive = false; });
          write('polls', list);
        } else {
          var existing = list.filter(function (p) {
            return p.id === remotePoll.id;
          })[0];
          list.forEach(function (p) { p.isActive = false; });
          var merged = {
            id: remotePoll.id,
            question: remotePoll.question,
            isActive: remotePoll.isActive !== false,
            createdAt: remotePoll.createdAt || new Date().toISOString(),
            voters: existing ? existing.voters : [],
            options: (remotePoll.options || []).map(function (o) {
              var old = existing && existing.options.filter(function (x) {
                return x.id === o.id;
              })[0];
              return { id: o.id, label: o.label, votes: old ? old.votes : 0 };
            })
          };
          if (existing) list[list.indexOf(existing)] = merged;
          else list.unshift(merged);
          write('polls', list);
        }
      }
    }).catch(function () { /* المحلي يفضل شغال */ });
  }
  function getFaculty(id) {
    return faculties().filter(function (f) { return f.id === String(id); })[0] || null;
  }
  function getSubject(id) {
    return subjects().filter(function (x) { return x.id === String(id); })[0] || null;
  }
  function listFaculties() { return faculties(); }
  function listSubjects(facultyId) {
    var all = subjects();
    return facultyId ? all.filter(function (x) { return x.facultyId === String(facultyId); }) : all;
  }
  function newId(prefix, existing) {
    var id;
    do {
      id = prefix + '-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 1e6).toString(36);
    } while (existing.some(function (x) { return x.id === id; }));
    return id;
  }
  function cleanNameIconDesc(meta, defaultIcon) {
    var name = String((meta || {}).name || '').trim();
    var icon = String((meta || {}).icon || '').trim() || defaultIcon;
    var description = String((meta || {}).description || '').trim();
    if (name.length < 2 || name.length > 80) throw new Error('اكتب الاسم (من حرفين إلى 80 حرفًا).');
    if (icon.length > 8) throw new Error('الأيقونة قصيرة: إيموجي واحد أو رمز.');
    if (description.length > 500) throw new Error('الوصف حتى 500 حرف.');
    var order = Number((meta || {}).order);
    return { name: name, icon: icon, description: description,
             order: isFinite(order) && order > 0 ? order : null };
  }
  function addFaculty(meta) {
    if (!isAdmin()) return Promise.reject(new Error('إضافة الكليات للأدمن فقط.'));
    try {
      var clean = cleanNameIconDesc(meta, '🏛️');
      var list = faculties();
      var faculty = Object.assign({ id: newId('fac', list) }, clean);
      if (faculty.order == null) {
        faculty.order = list.reduce(function (m, f) { return Math.max(m, f.order || 0); }, 0) + 1;
      }
      list.push(faculty);
      saveFaculties(list);
      return structureSaved(faculty);
    } catch (e) { return Promise.reject(e); }
  }
  function updateFaculty(id, meta) {
    if (!isAdmin()) return Promise.reject(new Error('تعديل الكليات للأدمن فقط.'));
    try {
      var clean = cleanNameIconDesc(meta, '🏛️');
      var list = faculties();
      var faculty = list.filter(function (f) { return f.id === String(id); })[0];
      if (!faculty) throw new Error('الكلية غير موجودة.');
      faculty.name = clean.name;
      faculty.icon = clean.icon;
      faculty.description = clean.description;
      if (clean.order != null) faculty.order = clean.order;
      saveFaculties(list);
      return structureSaved(faculty);
    } catch (e) { return Promise.reject(e); }
  }
  function deleteFaculty(id) {
    if (!isAdmin()) return Promise.reject(new Error('حذف الكليات للأدمن فقط.'));
    var faculty = getFaculty(id);
    if (!faculty) return Promise.reject(new Error('الكلية غير موجودة.'));
    var inside = listSubjects(id);
    if (inside.length) {
      return Promise.reject(new Error(
        'مش هينفع تحذف «' + faculty.name + '» لأن جواها ' + inside.length +
        ' مادة. احذف المواد أو انقلها لكلية تانية الأول.'));
    }
    saveFaculties(faculties().filter(function (f) { return f.id !== String(id); }));
    return structureSaved();
  }
  function addSubject(meta) {
    if (!isAdmin()) return Promise.reject(new Error('إضافة المواد للأدمن فقط.'));
    try {
      var clean = cleanNameIconDesc(meta, '📘');
      var facultyId = String((meta || {}).facultyId || '');
      if (!getFaculty(facultyId)) throw new Error('اختر كلية صحيحة للمادة.');
      var list = subjects();
      var subject = Object.assign({ id: newId('sub', list), facultyId: facultyId }, clean);
      if (subject.order == null) {
        subject.order = listSubjects(facultyId)
          .reduce(function (m, x) { return Math.max(m, x.order || 0); }, 0) + 1;
      }
      list.push(subject);
      saveSubjects(list);
      return structureSaved(subject);
    } catch (e) { return Promise.reject(e); }
  }
  function updateSubject(id, meta) {
    if (!isAdmin()) return Promise.reject(new Error('تعديل المواد للأدمن فقط.'));
    try {
      var clean = cleanNameIconDesc(meta, '📘');
      var list = subjects();
      var subject = list.filter(function (x) { return x.id === String(id); })[0];
      if (!subject) throw new Error('المادة غير موجودة.');
      var facultyId = String((meta || {}).facultyId || subject.facultyId);
      if (!getFaculty(facultyId)) throw new Error('اختر كلية صحيحة للمادة.');
      subject.name = clean.name;
      subject.icon = clean.icon;
      subject.description = clean.description;
      subject.facultyId = facultyId;
      if (clean.order != null) subject.order = clean.order;
      saveSubjects(list);
      return structureSaved(subject);
    } catch (e) { return Promise.reject(e); }
  }
  function deleteSubject(id) {
    if (!isAdmin()) return Promise.reject(new Error('حذف المواد للأدمن فقط.'));
    var subject = getSubject(id);
    if (!subject) return Promise.reject(new Error('المادة غير موجودة.'));
    var count = listFiles(id).length;
    if (count) {
      return Promise.reject(new Error(
        'مش هينفع تحذف مادة «' + subject.name + '» لأن فيها ' + count +
        ' ملف. احذف الملفات أو انقلها لمادة تانية الأول.'));
    }
    saveSubjects(subjects().filter(function (x) { return x.id !== String(id); }));
    return structureSaved();
  }
  function subjectCounts() {
    var all = listFiles();
    return subjects().map(function (sub) {
      var mine = all.filter(function (f) { return f.subjectId === sub.id; });
      return Object.assign({}, sub, {
        facultyName: (getFaculty(sub.facultyId) || {}).name || '',
        filesCount: mine.length,
        counts: {
          sections: mine.filter(function (f) { return f.category === 'sections'; }).length,
          lectures: mine.filter(function (f) { return f.category === 'lectures'; }).length,
          mindmaps: mine.filter(function (f) { return f.category === 'mindmaps'; }).length
        }
      });
    });
  }
  function facultyCounts() {
    var subs = subjectCounts();
    return faculties().map(function (fac) {
      var mine = subs.filter(function (x) { return x.facultyId === fac.id; });
      return Object.assign({}, fac, {
        subjectsCount: mine.length,
        filesCount: mine.reduce(function (n, x) { return n + x.filesCount; }, 0),
        subjects: mine
      });
    });
  }

  // ---------- localStorage helpers ----------
  function read(key, fallback) {
    try {
      var raw = localStorage.getItem('joker_' + key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }
  function write(key, value) {
    localStorage.setItem('joker_' + key, JSON.stringify(value));
  }

  // ---------- IndexedDB (الملفات المرفوعة) ----------
  var dbPromise = null;
  function openDb() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise(function (resolve, reject) {
      var req = indexedDB.open('eljoker-files', 1);
      req.onupgradeneeded = function () {
        req.result.createObjectStore('blobs');
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error); };
    });
    return dbPromise;
  }
  function idb(mode, fn) {
    return openDb().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction('blobs', mode);
        var req = fn(tx.objectStore('blobs'));
        req.onsuccess = function () { resolve(req.result); };
        req.onerror = function () { reject(req.error); };
      });
    });
  }
  function putBlob(id, blob) { return idb('readwrite', function (s) { return s.put(blob, String(id)); }); }
  function getBlob(id) { return idb('readonly', function (s) { return s.get(String(id)); }); }
  function deleteBlob(id) { return idb('readwrite', function (s) { return s.delete(String(id)); }); }

  // ---------- كلمات السر (تجزئة + ملح، لا تُحفظ صريحة) ----------
  function randomHex(n) {
    var arr = new Uint8Array(n);
    (window.crypto || {}).getRandomValues
      ? window.crypto.getRandomValues(arr)
      : arr.forEach(function (_, i) { arr[i] = Math.floor(Math.random() * 256); });
    return Array.prototype.map.call(arr, function (b) {
      return ('0' + b.toString(16)).slice(-2);
    }).join('');
  }
  // SHA-256 بجافاسكريبت صافي — بديل صحيح لما crypto.subtle مش متاح
  // (بيحصل بره السياقات الآمنة: فتح الملف من IP شبكة محلية http أو عارضات داخل التطبيقات).
  // لازم يطلع نفس ناتج crypto.subtle بالظبط عشان مقارنة هاش كلمة سر الأدمن تنجح.
  function utf8Bytes(text) {
    if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(text);
    var utf8 = unescape(encodeURIComponent(text));
    var arr = new Uint8Array(utf8.length);
    for (var i = 0; i < utf8.length; i++) arr[i] = utf8.charCodeAt(i);
    return arr;
  }
  var SHA256_K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ];
  function sha256PureHex(text) {
    var bytes = utf8Bytes(String(text));
    var bitLen = bytes.length * 8;
    var total = bytes.length + 9;
    total += (64 - (total % 64)) % 64;
    var msg = new Uint8Array(total);
    msg.set(bytes);
    msg[bytes.length] = 0x80;
    // طول الرسالة بالبتات في آخر 8 بايتات (big-endian) — النصوص هنا قصيرة فالنصف الأعلى صفر
    var view = new DataView(msg.buffer);
    view.setUint32(total - 4, bitLen >>> 0);
    view.setUint32(total - 8, Math.floor(bitLen / 4294967296));
    var H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
             0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    var w = new Array(64);
    function rotr(x, n) { return (x >>> n) | (x << (32 - n)); }
    for (var block = 0; block < total; block += 64) {
      var t;
      for (t = 0; t < 16; t++) w[t] = view.getUint32(block + t * 4);
      for (t = 16; t < 64; t++) {
        var s0 = rotr(w[t - 15], 7) ^ rotr(w[t - 15], 18) ^ (w[t - 15] >>> 3);
        var s1 = rotr(w[t - 2], 17) ^ rotr(w[t - 2], 19) ^ (w[t - 2] >>> 10);
        w[t] = (w[t - 16] + s0 + w[t - 7] + s1) | 0;
      }
      var a = H[0], b = H[1], c = H[2], d = H[3],
          e = H[4], f = H[5], g = H[6], h = H[7];
      for (t = 0; t < 64; t++) {
        var S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
        var ch = (e & f) ^ (~e & g);
        var temp1 = (h + S1 + ch + SHA256_K[t] + w[t]) | 0;
        var S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
        var maj = (a & b) ^ (a & c) ^ (b & c);
        var temp2 = (S0 + maj) | 0;
        h = g; g = f; f = e; e = (d + temp1) | 0;
        d = c; c = b; b = a; a = (temp1 + temp2) | 0;
      }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0;
      H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0;
      H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0;
      H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
    }
    return H.map(function (x) {
      return ('0000000' + (x >>> 0).toString(16)).slice(-8);
    }).join('');
  }
  function sha256hex(text) {
    text = String(text);
    if (window.crypto && window.crypto.subtle && window.crypto.subtle.digest) {
      return window.crypto.subtle.digest('SHA-256', utf8Bytes(text))
        .then(function (buf) {
          return Array.prototype.map.call(new Uint8Array(buf), function (b) {
            return ('0' + b.toString(16)).slice(-2);
          }).join('');
        })
        .catch(function () { return sha256PureHex(text); });
    }
    return Promise.resolve(sha256PureHex(text));
  }
  function hashPassword(password, salt) {
    return sha256hex(salt + '::' + password);
  }
  function adminPasswordHash() {
    return (window.JOKER_CONFIG && window.JOKER_CONFIG.ADMIN_PASSWORD_HASH || '')
      .trim().toLowerCase();
  }

  // ---------- الحسابات (الأدمن فقط — مفيش حسابات زوار) ----------
  function users() { return read('users', []); }
  // تنقية: أي حساب قديم غير حساب الأدمن يتمسح من المتصفح ده،
  // وأي جلسة دخول لغير الأدمن بتتلغي. الزوار بيتصفحوا وينزّلوا من غير حساب.
  function purgeGuests() {
    var list = users();
    var kept = list.filter(function (u) { return u.email === ADMIN_EMAIL; });
    if (kept.length !== list.length) write('users', kept);
    var session = read('session', null);
    if (session && session !== ADMIN_EMAIL) localStorage.removeItem('joker_session');
  }
  purgeGuests();
  function currentUser() {
    var email = read('session', null);
    if (!email || email !== ADMIN_EMAIL) return null;
    var u = users().filter(function (x) { return x.email === email; })[0];
    if (!u) return null;
    return {
      email: u.email,
      name: u.name || u.email.split('@')[0],
      role: 'admin'
    };
  }
  function isAdmin() {
    var u = currentUser();
    return !!(u && u.role === 'admin');
  }
  // التسجيل مغلق للزوار: الحساب الوحيد المسموح هو حساب الأدمن
  // (إيميل الأدمن + كلمة سر الأدمن). الدخول نفسه من login() تحت.
  function register(email, password, name) {
    email = String(email || '').trim().toLowerCase();
    name = String(name || '').trim();
    if (email !== ADMIN_EMAIL) {
      return Promise.reject(new Error(
        'التسجيل مغلق — الدخول للأدمن فقط. الزوار يقدروا يتصفحوا وينزّلوا الملفات من غير حساب.'));
    }
    if (!password || password.length < 8) {
      return Promise.reject(new Error('كلمة السر يجب أن تكون 8 أحرف على الأقل.'));
    }
    return adminLogin(password, name);
  }
  // دخول الأدمن بكلمة سر الأدمن: ينشئ الحساب أول مرة،
  // ويسترده لو كان محفوظًا على المتصفح ده بكلمة سر قديمة.
  function adminLogin(password, name) {
    var adminHash = adminPasswordHash();
    if (!adminHash) {
      return Promise.reject(new Error('كلمة سر الأدمن غير مضبوطة في js/config.js.'));
    }
    return sha256hex(password).then(function (h) {
      if (h !== adminHash) throw new Error(
        'كلمة السر غلط. اكتب كلمة سر الأدمن الصح عشان تدخل أدمن.');
      var list = users();
      var existing = list.filter(function (u) { return u.email === ADMIN_EMAIL; })[0] || null;
      var salt = randomHex(16);
      return hashPassword(password, salt).then(function (hash) {
        if (existing) {
          if (name) existing.name = name;
          existing.role = 'admin';
          existing.salt = salt;
          existing.hash = hash;
        } else {
          list.push({
            email: ADMIN_EMAIL,
            name: name || ADMIN_EMAIL.split('@')[0],
            role: 'admin', salt: salt, hash: hash, createdAt: Date.now()
          });
        }
        write('users', list);
        write('session', ADMIN_EMAIL);
        return currentUser();
      });
    });
  }
  function login(email, password, name) {
    email = String(email || '').trim().toLowerCase();
    password = password || '';
    name = String(name || '').trim();
    if (email !== ADMIN_EMAIL) {
      return Promise.reject(new Error(
        'الدخول للأدمن فقط. الزوار يقدروا يتصفحوا وينزّلوا الملفات ويصوّتوا من غير حساب.'));
    }
    if (!password || password.length < 8) {
      return Promise.reject(new Error('كلمة السر يجب أن تكون 8 أحرف على الأقل.'));
    }
    return adminLogin(password, name);
  }
  function logout() { localStorage.removeItem('joker_session'); }

  // ---------- الملفات ----------
  function files() { return read('files', []); }
  function saveFiles(list) { write('files', list); }
  function decorate(f) {
    // subjectId هو الأساس؛ section القديم (= نفس معرف المادة للمواد الأصلية) للتوافق
    var subjectId = f.subjectId || f.section;
    var subject = getSubject(subjectId);
    var faculty = subject ? getFaculty(subject.facultyId) : null;
    return Object.assign({}, f, {
      subjectId: subjectId,
      section: subjectId,
      subjectName: subject ? subject.name : subjectId,
      sectionName: subject ? subject.name : subjectId,
      facultyId: faculty ? faculty.id : '',
      facultyName: faculty ? faculty.name : '',
      categoryName: categoryName(f.category)
    });
  }
  // listFiles(subjectId, category) — والمعرفات القديمة (math...) شغالة لأنها نفس معرفات المواد
  function listFiles(subjectId, category) {
    var local = files().map(decorate);
    return catalogFiles().concat(local)
      .filter(function (f) {
        return (!subjectId || f.subjectId === String(subjectId)) &&
               (!category || f.category === category);
      })
      .sort(function (a, b) {
        return new Date(b.createdAt) - new Date(a.createdAt);
      });
  }
  function getFile(id, countView) {
    if (String(id).indexOf('cat-') === 0) {
      var entry = catalogFiles().filter(function (x) { return x.id === String(id); })[0];
      if (!entry) return null;
      if (countView) {
        entry.views = bumpCatalogStat(entry.id, 'views');
        var sv = read('sectionViews', {});
        sv[entry.subjectId] = (sv[entry.subjectId] || 0) + 1;
        write('sectionViews', sv);
      }
      return entry;
    }
    var list = files();
    var f = list.filter(function (x) { return x.id === Number(id); })[0];
    if (!f) return null;
    if (countView) {
      f.views += 1;
      saveFiles(list);
      var sv = read('sectionViews', {});
      var key = f.subjectId || f.section;
      sv[key] = (sv[key] || 0) + 1;
      write('sectionViews', sv);
    }
    return decorate(f);
  }

  // ---------- كتالوج الملفات المنشورة للكل (js/data.js) ----------
  // دي الملفات اللي في مجلد files/ على GitHub Pages، وكل الزوار يقدروا ينزّلوها.
  // مع ربط جيت هاب: تعديل/حذف ملفات الكتالوج بيتحفظ في الريبو نفسه.
  // من غير ربط: التعديل/الإخفاء في متصفح الأدمن بس (overrides محلية).
  function catalogOverrides() { return read('catalogOverrides', {}); }
  function catalogFiles() {
    var cat = window.JOKER_CATALOG || [];
    var stats = read('catalogStats', {});
    var overrides = catalogOverrides();
    return cat.map(function (entry, i) {
      // معرف ثابت لو المدخل له id (ملفات اترفعت من لوحة الأدمن)، وإلا بالترتيب
      var id = 'cat-' + (entry.id || (i + 1));
      var ov = overrides[id] || {};
      if (ov.hidden) return null;
      var st = stats[id] || { views: 0, downloads: 0 };
      return decorate({
        id: id,
        entryId: entry.id || null,
        catalogIndex: i,
        title: ov.title != null ? ov.title : entry.title,
        description: ov.description != null ? ov.description : (entry.description || ''),
        subjectId: ov.subjectId || ov.section || entry.subjectId || entry.section,
        section: ov.subjectId || ov.section || entry.subjectId || entry.section,
        category: ov.category || entry.category,
        originalName: entry.path.split('/').pop(),
        path: entry.path,
        sizeBytes: entry.size || 0,
        views: st.views,
        downloads: st.downloads,
        isSample: !!entry.isSample,
        isCatalog: true,
        createdAt: entry.date || new Date().toISOString()
      });
    }).filter(Boolean);
  }
  function bumpCatalogStat(id, field) {
    var stats = read('catalogStats', {});
    stats[id] = stats[id] || { views: 0, downloads: 0 };
    stats[id][field] += 1;
    write('catalogStats', stats);
    return stats[id][field];
  }

  var ALLOWED_EXT = ['pdf','doc','docx','ppt','pptx','xls','xlsx','txt','png','jpg','jpeg','zip'];
  function addFile(meta, blob) {
    if (!isAdmin()) return Promise.reject(new Error('الرفع للأدمن فقط.'));
    var ext = (meta.originalName.split('.').pop() || '').toLowerCase();
    if (ALLOWED_EXT.indexOf(ext) === -1) {
      return Promise.reject(new Error('نوع الملف غير مسموح. الأنواع المسموحة: PDF, Word, PowerPoint, Excel, TXT, صور, ZIP.'));
    }
    if (blob.size > 50 * 1024 * 1024) {
      return Promise.reject(new Error('حجم الملف أكبر من 50 ميجا.'));
    }
    var subjectId = meta.subjectId || meta.section;
    if (!getSubject(subjectId)) {
      return Promise.reject(new Error('اختر مادة صحيحة للملف.'));
    }
    if (!validCategory(meta.category)) {
      return Promise.reject(new Error('اختر نوعًا صحيحًا للملف.'));
    }
    var gh = github();
    if (gh) return addFileToGitHub(gh, meta, blob, subjectId);
    var list = files();
    var id = list.reduce(function (m, f) { return Math.max(m, f.id); }, 0) + 1;
    var record = {
      id: id,
      title: meta.title,
      description: meta.description || '',
      subjectId: subjectId,
      section: subjectId,
      category: meta.category,
      originalName: meta.originalName,
      sizeBytes: blob.size,
      views: 0,
      downloads: 0,
      isSample: false,
      createdAt: new Date().toISOString()
    };
    return putBlob(id, blob).then(function () {
      list.push(record);
      saveFiles(list);
      return decorate(record);
    }).catch(function () {
      throw new Error('مساحة تخزين المتصفح ممتلئة. جرّب ملفًا أصغر أو احذف ملفات قديمة.');
    });
  }
  // رفع ملف لجيت هاب: الملف نفسه في files/ + مدخل جديد في كتالوج js/data.js
  function blobToBase64(blob) {
    return blob.arrayBuffer().then(function (buf) {
      return window.JokerGitHub.bytesToBase64(new Uint8Array(buf));
    });
  }
  function addFileToGitHub(gh, meta, blob, subjectId) {
    var progress = typeof meta.onProgress === 'function' ? meta.onProgress : function () {};
    var entryId = 'gh-' + Date.now().toString(36) + '-' +
      Math.floor(Math.random() * 1e6).toString(36);
    var fileName = gh.safeFileName(meta.originalName);
    var path = 'files/' + fileName;
    progress('جارٍ رفع الملف على جيت هاب…');
    return blobToBase64(blob).then(function (b64) {
      // التأكد إن الاسم مش مستخدم (اللاحقة الفريدة بتمنع التصادم غالبًا)
      return gh.getFile(path).then(function () {
        fileName = gh.safeFileName(meta.originalName,
          Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36));
        path = 'files/' + fileName;
        return gh.putFile(path, b64, 'رفع ملف: ' + meta.title, null);
      }).catch(function (err) {
        if (err.status === 404) return gh.putFile(path, b64, 'رفع ملف: ' + meta.title, null);
        throw err;
      });
    }).then(function () {
      progress('جارٍ تحديث كتالوج الملفات…');
      return gh.getFile('js/data.js');
    }).then(function (cur) {
      var entries = gh.parseCatalog(cur.content);
      var entry = {
        id: entryId,
        title: meta.title,
        description: meta.description || '',
        subjectId: subjectId,
        category: meta.category,
        path: path,
        date: new Date().toISOString().slice(0, 10),
        size: blob.size
      };
      var next = gh.catalogAppend(entries, entry);
      return gh.putTextFile('js/data.js', gh.serializeCatalog(next),
        'إضافة ملف للكتالوج: ' + meta.title, cur.sha).then(function () {
          // إظهار فوري في الواجهة من غير انتظار إعادة النشر
          window.JOKER_CATALOG = next;
          var shown = catalogFiles().filter(function (x) {
            return x.entryId === entryId;
          })[0];
          return shown || decorate(Object.assign({}, entry, {
            id: 'cat-' + entryId, entryId: entryId, isCatalog: true,
            originalName: fileName, sizeBytes: blob.size,
            views: 0, downloads: 0, createdAt: entry.date
          }));
        });
    });
  }
  // تحديث كتالوج js/data.js على جيت هاب بتحويل معيّن، مع إظهار فوري محليًا
  function updateCatalogOnGitHub(gh, transform, message) {
    return gh.getFile('js/data.js').then(function (cur) {
      var entries = gh.parseCatalog(cur.content);
      var result = transform(entries);
      return gh.putTextFile('js/data.js', gh.serializeCatalog(result.entries),
        message, cur.sha).then(function () {
          window.JOKER_CATALOG = result.entries;
          return result;
        });
    });
  }
  function catalogRef(entry) {
    return {
      entryId: entry.entryId || null,
      path: entry.path,
      title: entry.title,
      index: entry.catalogIndex
    };
  }
  // تعديل ملف (محلي أو من الكتالوج): العنوان والوصف والمادة والنوع.
  function updateFile(id, meta) {
    if (!isAdmin()) return Promise.reject(new Error('التعديل للأدمن فقط.'));
    meta = meta || {};
    var title = String(meta.title || '').trim();
    var description = String(meta.description || '').trim();
    if (!title) return Promise.reject(new Error('اكتب عنوان الملف.'));
    if (title.length > 200) return Promise.reject(new Error('العنوان حتى 200 حرف.'));
    if (description.length > 2000) return Promise.reject(new Error('الوصف حتى 2000 حرف.'));
    var subjectId = meta.subjectId || meta.section;
    if (!getSubject(subjectId)) return Promise.reject(new Error('اختر مادة صحيحة.'));
    if (!validCategory(meta.category)) return Promise.reject(new Error('اختر نوعًا صحيحًا.'));
    if (String(id).indexOf('cat-') === 0) {
      var entry = catalogFiles().filter(function (x) { return x.id === String(id); })[0];
      if (!entry) return Promise.reject(new Error('الملف غير موجود.'));
      var gh = github();
      if (gh) {
        return updateCatalogOnGitHub(gh, function (entries) {
          return gh.catalogEdit(entries, catalogRef(entry), {
            title: title, description: description,
            subjectId: subjectId, category: meta.category
          });
        }, 'تعديل ملف في الكتالوج: ' + title).then(function () {
          var overrides = catalogOverrides();
          delete overrides[String(id)];
          write('catalogOverrides', overrides);
          return getFile(id, false);
        });
      }
      var overrides = catalogOverrides();
      overrides[String(id)] = {
        title: title, description: description,
        subjectId: subjectId, section: subjectId, category: meta.category
      };
      write('catalogOverrides', overrides);
      return Promise.resolve(getFile(id, false));
    }
    var list = files();
    var f = list.filter(function (x) { return x.id === Number(id); })[0];
    if (!f) return Promise.reject(new Error('الملف غير موجود.'));
    f.title = title;
    f.description = description;
    f.subjectId = subjectId;
    f.section = subjectId;
    f.category = meta.category;
    saveFiles(list);
    return Promise.resolve(decorate(f));
  }
  function deleteFile(id) {
    if (!isAdmin()) return Promise.reject(new Error('الحذف للأدمن فقط.'));
    if (String(id).indexOf('cat-') === 0) {
      var entry = catalogFiles().filter(function (x) { return x.id === String(id); })[0];
      var gh = github();
      if (gh && entry) {
        // حذف دائم: المدخل من الكتالوج + الملف نفسه من files/ لو مش مستخدم تاني
        return updateCatalogOnGitHub(gh, function (entries) {
          return gh.catalogRemove(entries, catalogRef(entry));
        }, 'حذف ملف من الكتالوج: ' + entry.title).then(function (result) {
          var overrides = catalogOverrides();
          delete overrides[String(id)];
          write('catalogOverrides', overrides);
          if (result.pathStillUsed || !result.removed.path) return null;
          return gh.deleteFileIfExists(result.removed.path,
            'حذف ملف: ' + entry.title);
        }).then(function () { return undefined; });
      }
      // من غير ربط: إخفاء من المتصفح ده بس
      var overrides = catalogOverrides();
      overrides[String(id)] = { hidden: true };
      write('catalogOverrides', overrides);
      return Promise.resolve();
    }
    saveFiles(files().filter(function (f) { return f.id !== Number(id); }));
    return deleteBlob(id);
  }
  // نوع المعاينة داخل المتصفح حسب امتداد الملف: pdf / image / text / null
  function previewKind(name) {
    var ext = (String(name || '').split('.').pop() || '').toLowerCase();
    if (ext === 'pdf') return 'pdf';
    if (['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg'].indexOf(ext) !== -1) return 'image';
    if (ext === 'txt') return 'text';
    return null;
  }
  function countDownload(id) {
    if (String(id).indexOf('cat-') === 0) { bumpCatalogStat(String(id), 'downloads'); return; }
    var list = files();
    var f = list.filter(function (x) { return x.id === Number(id); })[0];
    if (f) { f.downloads += 1; saveFiles(list); }
  }

  // ---------- الاستفتاءات ----------
  function polls() { return read('polls', []); }
  function activePoll() {
    var p = polls().filter(function (x) { return x.isActive; })[0];
    if (!p) return null;
    var voter = voterKey();
    return {
      id: p.id,
      question: p.question,
      options: p.options.map(function (o) { return { id: o.id, label: o.label }; }),
      hasVoted: p.voters.indexOf(voter) !== -1
    };
  }
  function voterKey() {
    // صوت واحد لكل متصفح، للزوار والأدمن على السواء (مفيش حسابات زوار)
    return 'device';
  }
  function vote(pollId, optionId) {
    var list = polls();
    var p = list.filter(function (x) { return x.id === Number(pollId) && x.isActive; })[0];
    if (!p) return Promise.reject(new Error('الاستفتاء غير موجود.'));
    var opt = p.options.filter(function (o) { return o.id === Number(optionId); })[0];
    if (!opt) return Promise.reject(new Error('اختر إجابة صحيحة.'));
    var voter = voterKey();
    if (p.voters.indexOf(voter) !== -1) {
      return Promise.reject(new Error('لقد صوّتَّ بالفعل في هذا الاستفتاء.'));
    }
    p.voters.push(voter);
    opt.votes += 1;
    write('polls', list);
    return Promise.resolve();
  }
  function createPoll(question, options) {
    if (!isAdmin()) return Promise.reject(new Error('نشر الاستفتاء للأدمن فقط.'));
    options = options.map(function (o) { return String(o).trim(); }).filter(Boolean);
    if (!question || options.length < 2 || options.length > 6) {
      return Promise.reject(new Error('اكتب السؤال ومن اختيارين إلى 6 اختيارات.'));
    }
    var list = polls();
    list.forEach(function (p) { p.isActive = false; });
    // معرف فريد عبر الأجهزة عشان الاستفتاء المنشور مايتلخبطش مع تجريبي قديم
    var id = Math.max(Date.now(), list.reduce(function (m, p) { return Math.max(m, p.id); }, 0) + 1);
    var poll = {
      id: id,
      question: question,
      isActive: true,
      createdAt: new Date().toISOString(),
      voters: [],
      options: options.map(function (label, i) {
        return { id: i + 1, label: label, votes: 0 };
      })
    };
    list.unshift(poll);
    write('polls', list);
    return pushPoll(poll).then(function () { return id; });
  }
  // نشر تعريف الاستفتاء (سؤال/اختيارات) في js/poll.json عشان يظهر للجمهور.
  // الأصوات نفسها بتتعدّ محليًا في متصفح كل زائر (صوت واحد لكل متصفح)؛
  // إجمالي أصوات حقيقي عبر كل الزوار محتاج باك إند مجاني (Supabase/Firebase) لاحقًا.
  function pushPoll(poll) {
    var gh = github();
    if (!gh) { markDirty('poll_dirty'); return Promise.resolve(false); }
    var payload = poll ? {
      id: poll.id, question: poll.question, isActive: true,
      createdAt: poll.createdAt,
      options: poll.options.map(function (o) { return { id: o.id, label: o.label }; })
    } : { deleted: true, updatedAt: new Date().toISOString() };
    return gh.upsertTextFile('js/poll.json',
      JSON.stringify(payload, null, 2) + '\n', 'تحديث استفتاء الجمهور')
      .then(function () { clearDirty('poll_dirty'); return true; })
      .catch(function (err) {
        markDirty('poll_dirty');
        throw new Error('الاستفتاء اتحفظ في متصفحك بس، والنشر على جيت هاب فشل: ' + err.message);
      });
  }
  function deletePoll(id) {
    if (!isAdmin()) return Promise.reject(new Error('الحذف للأدمن فقط.'));
    var target = polls().filter(function (p) { return p.id === Number(id); })[0];
    write('polls', polls().filter(function (p) { return p.id !== Number(id); }));
    if (target && target.isActive) return pushPoll(null).then(function () { return undefined; });
    return Promise.resolve();
  }

  // ---------- إحصائيات الأدمن ----------
  function adminStats() {
    if (!isAdmin()) return null;
    var sv = read('sectionViews', {});
    var all = listFiles();
    return {
      polls: polls().map(function (p) {
        return {
          id: p.id, question: p.question, isActive: p.isActive,
          createdAt: p.createdAt, options: p.options,
          totalVotes: p.voters.length
        };
      }),
      subjectStats: subjects().map(function (sub) {
        var mine = all.filter(function (f) { return f.subjectId === sub.id; });
        var fac = getFaculty(sub.facultyId);
        return {
          id: sub.id, slug: sub.id, name: sub.name, icon: sub.icon,
          facultyId: sub.facultyId, facultyName: fac ? fac.name : '',
          page: 'subject.html?id=' + encodeURIComponent(sub.id),
          views: sv[sub.id] || 0,
          files: mine.length,
          downloads: mine.reduce(function (n, f) { return n + f.downloads; }, 0)
        };
      }),
      facultyStats: facultyCounts(),
      totals: {
        faculties: faculties().length,
        subjects: subjects().length,
        messages: messages().length,
        unreadMessages: messages().filter(function (m) { return !m.read; }).length,
        users: users().length,
        files: all.length,
        downloads: all.reduce(function (n, f) { return n + f.downloads; }, 0)
      }
    };
  }
  // توافق قديم: عدّادات المواد الأصلية بصيغة الأقسام
  function sectionCounts() {
    var counts = {};
    subjectCounts().forEach(function (x) { counts[x.id] = x; });
    return SECTIONS.map(function (sec) {
      var sub = counts[sec.slug];
      return Object.assign({}, sec, {
        name: sub ? sub.name : sec.name,
        counts: sub ? sub.counts : { sections: 0, lectures: 0, mindmaps: 0 }
      });
    });
  }
  // ---------- رسالة الأدمن (إعلان للجمهور) ----------
  function getAnnouncement() { return read('announcement', null); }
  function setAnnouncement(title, text) {
    if (!isAdmin()) return Promise.reject(new Error('نشر رسالة الأدمن للأدمن فقط.'));
    title = String(title || '').trim();
    text = String(text || '').trim();
    if (!title || !text) {
      return Promise.reject(new Error('اكتب عنوان الرسالة ونصها.'));
    }
    if (title.length > 120 || text.length > 1000) {
      return Promise.reject(new Error('العنوان حتى 120 حرفًا والنص حتى 1000 حرف.'));
    }
    var ann = { id: Date.now(), title: title, text: text, updatedAt: new Date().toISOString() };
    write('announcement', ann);
    var gh = github();
    if (!gh) { markDirty('announcement_dirty'); return Promise.resolve(ann); }
    return gh.upsertTextFile('js/announcement.json',
      JSON.stringify(ann, null, 2) + '\n', 'تحديث رسالة الأدمن')
      .then(function () { clearDirty('announcement_dirty'); return ann; })
      .catch(function (err) {
        markDirty('announcement_dirty');
        throw new Error('الرسالة اتحفظت في متصفحك بس، والحفظ على جيت هاب فشل: ' + err.message);
      });
  }
  function deleteAnnouncement() {
    if (!isAdmin()) return Promise.reject(new Error('الحذف للأدمن فقط.'));
    localStorage.removeItem('joker_announcement');
    var gh = github();
    if (!gh) { markDirty('announcement_dirty'); return Promise.resolve(); }
    return gh.upsertTextFile('js/announcement.json',
      JSON.stringify({ deleted: true, updatedAt: new Date().toISOString() }, null, 2) + '\n',
      'حذف رسالة الأدمن')
      .then(function () { clearDirty('announcement_dirty'); })
      .catch(function (err) {
        markDirty('announcement_dirty');
        throw new Error('الرسالة اتحذفت من متصفحك بس، والحذف على جيت هاب فشل: ' + err.message);
      });
  }

  // ---------- رسائل الجمهور للأدمن ----------
  function messages() { return read('messages', []); }
  function sendMessage(name, text) {
    name = String(name || '').trim();
    text = String(text || '').trim();
    if (name.length < 2 || name.length > 60) {
      return Promise.reject(new Error('اكتب اسمك (من حرفين إلى 60 حرفًا).'));
    }
    if (text.length < 3 || text.length > 2000) {
      return Promise.reject(new Error('اكتب رسالتك (من 3 إلى 2000 حرف).'));
    }
    var list = messages();
    var id = list.reduce(function (m, x) { return Math.max(m, x.id); }, 0) + 1;
    var msg = {
      id: id, name: name, text: text, read: false,
      createdAt: new Date().toISOString()
    };
    list.unshift(msg);
    write('messages', list.slice(0, 500));
    return Promise.resolve(msg);
  }
  function listMessages() {
    if (!isAdmin()) return null;
    return messages();
  }
  function markMessageRead(id) {
    if (!isAdmin()) return Promise.reject(new Error('للأدمن فقط.'));
    var list = messages();
    list.forEach(function (m) { if (m.id === Number(id)) m.read = true; });
    write('messages', list);
    return Promise.resolve();
  }
  function deleteMessage(id) {
    if (!isAdmin()) return Promise.reject(new Error('الحذف للأدمن فقط.'));
    write('messages', messages().filter(function (m) { return m.id !== Number(id); }));
    return Promise.resolve();
  }
  // ---------- بيانات تجريبية أول مرة ----------
  function seed() {
    if (read('seeded', false)) return Promise.resolve();
    write('polls', [{
      id: 1,
      question: 'إيه أكتر قسم محتاج ملخصات الفترة الجاية؟ (استفتاء تجريبي)',
      isActive: true,
      createdAt: new Date().toISOString(),
      voters: [],
      options: ['رياضة', 'كيميا', 'علم حيوان', 'علم نبات'].map(function (label, i) {
        return { id: i + 1, label: label, votes: 0 };
      })
    }]);
    write('seeded', true);
    return Promise.resolve();
  }

  window.JokerStore = {
    ADMIN_EMAIL: ADMIN_EMAIL,
    SECTIONS: SECTIONS,
    CATEGORIES: CATEGORIES,
    sectionBySlug: sectionBySlug,
    SEED_FACULTIES: SEED_FACULTIES,
    SEED_SUBJECTS: SEED_SUBJECTS,
    listFaculties: listFaculties,
    listSubjects: listSubjects,
    getFaculty: getFaculty,
    getSubject: getSubject,
    addFaculty: addFaculty,
    updateFaculty: updateFaculty,
    deleteFaculty: deleteFaculty,
    addSubject: addSubject,
    updateSubject: updateSubject,
    deleteSubject: deleteSubject,
    facultyCounts: facultyCounts,
    subjectCounts: subjectCounts,
    githubConnected: githubConnected,
    pushStructure: pushStructure,
    ready: seed().then(loadRemote),
    currentUser: currentUser,
    isAdmin: isAdmin,
    register: register,
    login: login,
    logout: logout,
    listFiles: listFiles,
    getFile: getFile,
    addFile: addFile,
    updateFile: updateFile,
    deleteFile: deleteFile,
    purgeGuests: purgeGuests,
    getBlob: getBlob,
    countDownload: countDownload,
    previewKind: previewKind,
    activePoll: activePoll,
    vote: vote,
    createPoll: createPoll,
    deletePoll: deletePoll,
    adminStats: adminStats,
    sectionCounts: sectionCounts,
    getAnnouncement: getAnnouncement,
    setAnnouncement: setAnnouncement,
    deleteAnnouncement: deleteAnnouncement,
    sendMessage: sendMessage,
    listMessages: listMessages,
    markMessageRead: markMessageRead,
    deleteMessage: deleteMessage,
    sha256hex: sha256hex
  };
})();

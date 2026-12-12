// ===== ربط لوحة الأدمن بجيت هاب — حفظ التعديلات على الموقع نفسه =====
// لما الأدمن يربط مفتاح وصول (Token) من لوحة الأدمن، أي رفع/تعديل/حذف
// بيتحفظ في ريبو جيت هاب، والموقع بيتنشر من جديد تلقائيًا بعد دقيقة تقريبًا.
// المفتاح بيتحفظ في متصفح الأدمن بس (localStorage) ومش بيطلع لأي مكان
// غير api.github.com، ومش مكتوب في الكود ولا الريبو أبدًا.
(function () {
  'use strict';

  var TOKEN_KEY = 'joker_github_token';
  var API = 'https://api.github.com';

  function config() {
    var c = window.JOKER_CONFIG || {};
    return {
      owner: c.GITHUB_OWNER || '',
      repo: c.GITHUB_REPO || '',
      branch: c.GITHUB_BRANCH || 'main'
    };
  }
  function getToken() {
    try { return localStorage.getItem(TOKEN_KEY) || ''; } catch (e) { return ''; }
  }
  function setToken(token) {
    token = String(token || '').trim();
    try {
      if (token) localStorage.setItem(TOKEN_KEY, token);
      else localStorage.removeItem(TOKEN_KEY);
    } catch (e) { /* التخزين غير متاح */ }
    return !!token;
  }
  function clearToken() { setToken(''); }
  function isConnected() {
    var c = config();
    return !!(getToken() && c.owner && c.repo);
  }

  // ---------- Base64 آمن للنص العربي (UTF-8) ----------
  function bytesToBase64(bytes) {
    var bin = '';
    var chunk = 0x8000;
    for (var i = 0; i < bytes.length; i += chunk) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return btoa(bin);
  }
  function utf8ToBase64(text) {
    var bytes = typeof TextEncoder !== 'undefined'
      ? new TextEncoder().encode(String(text))
      : (function () {
          var u = unescape(encodeURIComponent(String(text)));
          var a = new Uint8Array(u.length);
          for (var i = 0; i < u.length; i++) a[i] = u.charCodeAt(i);
          return a;
        })();
    return bytesToBase64(bytes);
  }
  function base64ToUtf8(b64) {
    var bin = atob(String(b64 || '').replace(/\s/g, ''));
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    if (typeof TextDecoder !== 'undefined') return new TextDecoder().decode(bytes);
    return decodeURIComponent(escape(bin));
  }

  // ---------- رسائل أخطاء عربية واضحة ----------
  function apiError(status, path) {
    var msg;
    if (status === 401) {
      msg = 'مفتاح جيت هاب غلط أو منتهي. اعمل مفتاح جديد والصقه في «ربط جيت هاب».';
    } else if (status === 403) {
      msg = 'المفتاح مالوش صلاحية الكتابة على الريبو. اتأكد إن صلاحية Contents مضبوطة على Read and write وإن الريبو المختار هو eljoker-platform.';
    } else if (status === 404) {
      msg = 'مش لاقي الريبو أو الملف على جيت هاب (' + (path || '') + '). اتأكد من اسم الريبو وصلاحية المفتاح.';
    } else if (status === 409 || status === 422) {
      msg = 'حصل تعارض في الحفظ على جيت هاب (الملف اتغيّر في نفس الوقت). جرّب تاني.';
    } else if (status === 0) {
      msg = 'مفيش اتصال بجيت هاب. اتأكد من الإنترنت وجرّب تاني.';
    } else {
      msg = 'جيت هاب رد بخطأ (' + status + '). جرّب تاني بعد شوية.';
    }
    var err = new Error(msg);
    err.status = status;
    return err;
  }

  function request(method, path, body) {
    var c = config();
    if (!c.owner || !c.repo) {
      return Promise.reject(new Error('إعدادات جيت هاب ناقصة في js/config.js.'));
    }
    if (!getToken()) {
      return Promise.reject(new Error('اربط جيت هاب الأول من لوحة الأدمن عشان التعديلات تتحفظ على الموقع.'));
    }
    var url = API + '/repos/' + encodeURIComponent(c.owner) + '/' +
      encodeURIComponent(c.repo) + path;
    return fetch(url, {
      method: method,
      headers: {
        'Authorization': 'Bearer ' + getToken(),
        'Accept': 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        'Content-Type': 'application/json'
      },
      body: body ? JSON.stringify(body) : undefined
    }).then(function (res) {
      if (res.ok) return res.json().catch(function () { return {}; });
      throw apiError(res.status, path);
    }, function () {
      throw apiError(0, path);
    });
  }
  function contentsPath(path) {
    return '/contents/' + String(path).split('/').map(encodeURIComponent).join('/');
  }

  // اختبار الاتصال: يرجّع بيانات الريبو لو المفتاح صح
  function testConnection() {
    return request('GET', '').then(function (repo) {
      return {
        fullName: repo.full_name || (config().owner + '/' + config().repo),
        canPush: !!(repo.permissions && repo.permissions.push),
        htmlUrl: repo.html_url || ''
      };
    });
  }
  // قراءة ملف من الريبو: {content نص مفكوك, sha} — و404 لو مش موجود
  function getFile(path) {
    var c = config();
    return request('GET', contentsPath(path) + '?ref=' + encodeURIComponent(c.branch))
      .then(function (data) {
        return {
          path: data.path || path,
          sha: data.sha,
          content: data.content ? base64ToUtf8(data.content) : ''
        };
      });
  }
  // كتابة ملف (إنشاء أو تحديث). contentBase64 جاهز، أو مرّر نصًا عبر putTextFile.
  // عند تعارض sha (409/422) يعيد جلب sha ويحاول مرة واحدة.
  function putFile(path, contentBase64, message, sha) {
    var c = config();
    var body = { message: message, content: contentBase64, branch: c.branch };
    if (sha) body.sha = sha;
    return request('PUT', contentsPath(path), body).then(function (data) {
      return { path: path, sha: data.content && data.content.sha };
    }).catch(function (err) {
      if (err.status !== 409 && err.status !== 422) throw err;
      return getFile(path).then(function (cur) {
        var retry = { message: message, content: contentBase64, branch: c.branch, sha: cur.sha };
        return request('PUT', contentsPath(path), retry);
      }).then(function (data) {
        return { path: path, sha: data.content && data.content.sha };
      });
    });
  }
  function putTextFile(path, text, message, sha) {
    return putFile(path, utf8ToBase64(text), message, sha);
  }
  // حذف ملف من الريبو (لازم sha الحالي)
  function deleteFile(path, sha, message) {
    var c = config();
    return request('DELETE', contentsPath(path), {
      message: message, sha: sha, branch: c.branch
    }).then(function () { return { path: path, deleted: true }; });
  }
  // حذف لو موجود، وتجاهل 404 بهدوء
  function deleteFileIfExists(path, message) {
    return getFile(path).then(function (cur) {
      return deleteFile(path, cur.sha, message);
    }).catch(function (err) {
      if (err.status === 404) return { path: path, deleted: false };
      throw err;
    });
  }
  // كتابة نص مع جلب sha الحالي تلقائيًا (أو إنشاء لو مش موجود)
  function upsertTextFile(path, text, message) {
    return getFile(path).then(function (cur) {
      return putTextFile(path, text, message, cur.sha);
    }).catch(function (err) {
      if (err.status === 404) return putTextFile(path, text, message, null);
      throw err;
    });
  }

  // ---------- كتالوج الملفات js/data.js: قراءة وتحويلات ----------
  var CATALOG_HEADER =
    '// ===== كتالوج الملفات المنشورة لكل الطلاب =====\n' +
    '// الملف ده بيتحدّث تلقائيًا من لوحة الأدمن لما تكون مربوطة بجيت هاب.\n' +
    '// تقدر تعدّله يدويًا كمان: كل بلوك { ... } ملف واحد.\n' +
    '// subjectId: معرف المادة | category: sections سكاشن | lectures محاضرات | mindmaps خرائط ذهنية\n' +
    '// path: مسار الملف في مجلد files/\n';
  function parseCatalog(text) {
    var start = String(text).indexOf('[');
    var end = String(text).lastIndexOf(']');
    if (start === -1 || end === -1 || end < start) {
      throw new Error('صيغة js/data.js مش مفهومة، الحفظ على جيت هاب وقف عشان ميبوّظش الكتالوج.');
    }
    var arrText = String(text).slice(start, end + 1);
    var parsed;
    try {
      // الكتالوج كود الموقع نفسه (محمّل أصلًا في الصفحة)، والتحويل هنا لقراءة القائمة بس
      parsed = Function('"use strict"; return (' + arrText + ');')();
    } catch (e) {
      throw new Error('صيغة js/data.js مش مفهومة، الحفظ على جيت هاب وقف عشان ميبوّظش الكتالوج.');
    }
    if (!Array.isArray(parsed)) {
      throw new Error('صيغة js/data.js مش مفهومة، الحفظ على جيت هاب وقف عشان ميبوّظش الكتالوج.');
    }
    return parsed;
  }
  function serializeCatalog(entries) {
    return CATALOG_HEADER +
      'window.JOKER_CATALOG = ' + JSON.stringify(entries, null, 2) + ';\n';
  }
  // مطابقة مدخل كتالوج: بالمعرف الثابت id لو موجود، وإلا بالمسار+العنوان، وإلا بالترتيب
  function findCatalogIndex(entries, ref) {
    ref = ref || {};
    var i;
    if (ref.entryId) {
      for (i = 0; i < entries.length; i++) {
        if (entries[i].id === ref.entryId) return i;
      }
    }
    if (ref.path) {
      var matches = [];
      for (i = 0; i < entries.length; i++) {
        if (entries[i].path === ref.path) matches.push(i);
      }
      if (matches.length === 1) return matches[0];
      if (matches.length > 1 && ref.title) {
        for (i = 0; i < matches.length; i++) {
          if (entries[matches[i]].title === ref.title) return matches[i];
        }
      }
      if (matches.length > 1 && typeof ref.index === 'number' &&
          entries[ref.index] && entries[ref.index].path === ref.path) return ref.index;
      if (matches.length) return matches[0];
    }
    if (typeof ref.index === 'number' && entries[ref.index]) return ref.index;
    return -1;
  }
  function catalogAppend(entries, entry) {
    return entries.concat([entry]);
  }
  function catalogEdit(entries, ref, meta) {
    var idx = findCatalogIndex(entries, ref);
    if (idx === -1) throw new Error('الملف مش موجود في كتالوج جيت هاب، حدّث الصفحة وجرّب تاني.');
    var next = entries.slice();
    next[idx] = Object.assign({}, next[idx], {
      title: meta.title,
      description: meta.description || '',
      subjectId: meta.subjectId,
      category: meta.category
    });
    delete next[idx].section;
    return { entries: next, entry: next[idx], index: idx };
  }
  function catalogRemove(entries, ref) {
    var idx = findCatalogIndex(entries, ref);
    if (idx === -1) throw new Error('الملف مش موجود في كتالوج جيت هاب، حدّث الصفحة وجرّب تاني.');
    var removed = entries[idx];
    var next = entries.filter(function (_, i) { return i !== idx; });
    var pathStillUsed = next.some(function (e) { return e.path === removed.path; });
    return { entries: next, removed: removed, index: idx, pathStillUsed: pathStillUsed };
  }
  // اسم ملف آمن للريبو: حروف لاتينية وأرقام وشرطات + لاحقة فريدة ضد التصادم
  function safeFileName(originalName, suffix) {
    var name = String(originalName || 'file');
    var dot = name.lastIndexOf('.');
    var ext = dot > 0 ? name.slice(dot + 1).toLowerCase().replace(/[^a-z0-9]/g, '') : '';
    var base = (dot > 0 ? name.slice(0, dot) : name)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) || 'file';
    var unique = suffix || Date.now().toString(36);
    return base + '-' + unique + (ext ? '.' + ext : '');
  }

  window.JokerGitHub = {
    config: config,
    getToken: getToken,
    setToken: setToken,
    clearToken: clearToken,
    isConnected: isConnected,
    testConnection: testConnection,
    getFile: getFile,
    putFile: putFile,
    putTextFile: putTextFile,
    upsertTextFile: upsertTextFile,
    deleteFile: deleteFile,
    deleteFileIfExists: deleteFileIfExists,
    utf8ToBase64: utf8ToBase64,
    base64ToUtf8: base64ToUtf8,
    bytesToBase64: bytesToBase64,
    parseCatalog: parseCatalog,
    serializeCatalog: serializeCatalog,
    findCatalogIndex: findCatalogIndex,
    catalogAppend: catalogAppend,
    catalogEdit: catalogEdit,
    catalogRemove: catalogRemove,
    safeFileName: safeFileName
  };
})();

// ===== أفاتار الجوكر — بيتجوّل في الشاشة كلها وعينيه بتتبع حركته =====
// دوس عليه وهو بيتحرك يرجع مكانه ويقف، ودوس تاني يكمل تجوال.
// الشكل كله من هنا عشان يتغيّر في مكان واحد.
(function () {
  'use strict';
  var avatar = document.getElementById('joker-avatar');
  if (!avatar) return;

  avatar.innerHTML =
    '<div class="joker-bubble" id="joker-bubble">لو عايز توقفني دوس عليا</div>' +
    '<svg viewBox="0 0 240 260" role="img" aria-label="أفاتار الجوكر">' +
    '<defs>' +
      '<radialGradient id="jk-face" cx="50%" cy="38%" r="72%">' +
        '<stop offset="0%" stop-color="#fff6df"/><stop offset="62%" stop-color="#f3dfae"/>' +
        '<stop offset="100%" stop-color="#d9b96a"/></radialGradient>' +
      '<linearGradient id="jk-hat" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0%" stop-color="#3a2c08"/><stop offset="100%" stop-color="#120d02"/></linearGradient>' +
      '<linearGradient id="jk-red" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0%" stop-color="#d63a2e"/><stop offset="100%" stop-color="#6e0d0d"/></linearGradient>' +
      '<radialGradient id="jk-bell" cx="35%" cy="30%" r="80%">' +
        '<stop offset="0%" stop-color="#fff3c4"/><stop offset="55%" stop-color="#f5d76e"/>' +
        '<stop offset="100%" stop-color="#8a6d1f"/></radialGradient>' +
    '</defs>' +
    '<path d="M120 30 C 92 6, 44 6, 20 40 C 44 40, 60 52, 70 72 C 84 48, 100 40, 120 42 ' +
      'C 140 40, 156 48, 170 72 C 180 52, 196 40, 220 40 C 196 6, 148 6, 120 30 Z" ' +
      'fill="url(#jk-hat)" stroke="#d4af37" stroke-width="3.5" stroke-linejoin="round"/>' +
    '<path d="M70 72 C 84 48, 100 40, 120 42 C 140 40, 156 48, 170 72 L 164 86 ' +
      'C 150 66, 136 58, 120 60 C 104 58, 90 66, 76 86 Z" fill="url(#jk-red)" opacity=".92"/>' +
    '<g class="bell bell-l"><circle cx="20" cy="46" r="12" fill="url(#jk-bell)" stroke="#8a6d1f" stroke-width="2"/>' +
      '<circle cx="16" cy="41" r="3.5" fill="#fff8dc"/></g>' +
    '<g class="bell bell-c"><circle cx="120" cy="24" r="13" fill="url(#jk-bell)" stroke="#8a6d1f" stroke-width="2"/>' +
      '<circle cx="115" cy="19" r="4" fill="#fff8dc"/></g>' +
    '<g class="bell bell-r"><circle cx="220" cy="46" r="12" fill="url(#jk-bell)" stroke="#8a6d1f" stroke-width="2"/>' +
      '<circle cx="216" cy="41" r="3.5" fill="#fff8dc"/></g>' +
    '<ellipse cx="120" cy="142" rx="74" ry="80" fill="url(#jk-face)" stroke="#d4af37" stroke-width="3.5"/>' +
    '<path d="M62 108 Q 84 92 106 104" fill="none" stroke="#14100a" stroke-width="7" stroke-linecap="round"/>' +
    '<path d="M134 104 Q 156 92 178 108" fill="none" stroke="#14100a" stroke-width="7" stroke-linecap="round"/>' +
    '<g class="eyes">' +
      '<ellipse cx="84" cy="126" rx="19" ry="15" fill="#fffdf4" stroke="#14100a" stroke-width="3"/>' +
      '<ellipse cx="156" cy="126" rx="19" ry="15" fill="#fffdf4" stroke="#14100a" stroke-width="3"/>' +
      '<g class="pupil"><circle cx="84" cy="126" r="9" fill="#b8860b"/><circle cx="84" cy="126" r="4.5" fill="#0a0803"/>' +
      '<circle cx="81" cy="122" r="2.4" fill="#fff"/></g>' +
      '<g class="pupil"><circle cx="156" cy="126" r="9" fill="#b8860b"/><circle cx="156" cy="126" r="4.5" fill="#0a0803"/>' +
      '<circle cx="153" cy="122" r="2.4" fill="#fff"/></g>' +
    '</g>' +
    '<circle cx="120" cy="152" r="13" fill="url(#jk-red)" stroke="#5c0a0a" stroke-width="2.5"/>' +
    '<circle cx="115" cy="147" r="4" fill="#ffb3a3" opacity=".9"/>' +
    '<circle cx="60" cy="158" r="10" fill="#e05252" opacity=".32"/>' +
    '<circle cx="180" cy="158" r="10" fill="#e05252" opacity=".32"/>' +
    '<path d="M46 138 l8 12 -8 12 -8 -12 Z" fill="#d4af37" stroke="#8a6d1f" stroke-width="1.5"/>' +
    '<path d="M194 138 l8 12 -8 12 -8 -12 Z" fill="#d4af37" stroke="#8a6d1f" stroke-width="1.5"/>' +
    '<path d="M58 172 Q 120 238 182 172 Q 120 198 58 172 Z" fill="#6e0d0d" stroke="#14100a" stroke-width="3.5" stroke-linejoin="round"/>' +
    '<path d="M72 180 Q 120 214 168 180 L 160 194 Q 120 220 80 194 Z" fill="#fff8e7"/>' +
    '<path d="M96 190 L 98 204 M120 196 L 120 210 M144 190 L 142 204" stroke="#d9c48f" stroke-width="2.5"/>' +
    '<path d="M52 238 L 82 212 L 120 240 L 158 212 L 188 238 L 178 256 L 62 256 Z" ' +
      'fill="url(#jk-hat)" stroke="#d4af37" stroke-width="3" stroke-linejoin="round"/>' +
    '<circle cx="82" cy="232" r="6" fill="url(#jk-bell)"/><circle cx="120" cy="240" r="6" fill="url(#jk-bell)"/>' +
    '<circle cx="158" cy="232" r="6" fill="url(#jk-bell)"/>' +
    '</svg>';

  var bubble = document.getElementById('joker-bubble');
  var pupils = avatar.querySelectorAll('.pupil');

  // ===== الجوكر بيتجوّل في الشاشة كلها =====
  // دوس عليه وهو بيتحرك: يرجع مكانه الأصلي في الركن ويقف.
  // دوس عليه وهو واقف: يكمل تجوال.
  var reduceMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var mode = reduceMotion ? 'home' : 'roam'; // roam | returning | home
  var mouseX = window.innerWidth / 2;
  var mouseY = window.innerHeight / 2;
  var mouseSeen = false;
  var pos = { x: 0, y: 0 };       // الإزاحة الحالية من المكان الأصلي
  var target = { x: 0, y: 0 };    // الهدف الحالي
  var home = { left: 0, top: 0, w: 120, h: 140 };
  var rot = 0;
  var t = 0;
  var pauseUntil = 0;
  var lastPick = 0;

  function measureHome() {
    var prev = avatar.style.transform;
    avatar.style.transform = 'none';
    var r = avatar.getBoundingClientRect();
    home = { left: r.left, top: r.top, w: r.width, h: r.height };
    avatar.style.transform = prev;
  }
  measureHome();

  function clampTarget() {
    var m = 8;
    var minX = m - home.left;
    var maxX = window.innerWidth - home.w - m - home.left;
    var minY = m - home.top;
    var maxY = window.innerHeight - home.h - m - home.top;
    target.x = Math.max(Math.min(minX, maxX), Math.min(Math.max(minX, maxX), target.x));
    target.y = Math.max(Math.min(minY, maxY), Math.min(Math.max(minY, maxY), target.y));
  }

  function pickTarget(now) {
    lastPick = now;
    // أحيانًا يقرب من الماوس، وغالبًا نقطة عشوائية في أي حتة في الشاشة
    if (mouseSeen && Math.random() < 0.3) {
      target.x = mouseX - home.w / 2 - home.left + (Math.random() * 160 - 80);
      target.y = mouseY - home.h / 2 - home.top + (Math.random() * 160 - 80);
    } else {
      target.x = Math.random() * (window.innerWidth - home.w) - home.left;
      target.y = Math.random() * (window.innerHeight - home.h) - home.top;
    }
    clampTarget();
  }

  document.addEventListener('mousemove', function (e) {
    mouseX = e.clientX; mouseY = e.clientY; mouseSeen = true;
  });
  document.addEventListener('touchmove', function (e) {
    if (e.touches && e.touches[0]) {
      mouseX = e.touches[0].clientX;
      mouseY = e.touches[0].clientY;
      mouseSeen = true;
    }
  }, { passive: true });

  window.addEventListener('resize', function () {
    measureHome();
    clampTarget();
    pos.x = Math.max(8 - home.left, Math.min(window.innerWidth - home.w - 8 - home.left, pos.x));
    pos.y = Math.max(8 - home.top, Math.min(window.innerHeight - home.h - 8 - home.top, pos.y));
    if (mode === 'home') { pos.x = 0; pos.y = 0; }
  });

  avatar.addEventListener('click', function () {
    if (mode === 'roam') {
      mode = 'returning';
      bubble.textContent = 'حاضر، راجع مكاني 🏠';
    } else if (mode === 'home') {
      if (reduceMotion) return;
      mode = 'roam';
      avatar.classList.remove('stopped');
      bubble.textContent = 'لو عايز توقفني دوس عليا';
      pickTarget(performance.now());
    }
  });

  pickTarget(performance.now());

  function frame(now) {
    t += 0.03;
    var dx = 0, dy = 0;
    if (mode !== 'home') {
      var goal = mode === 'returning' ? { x: 0, y: 0 } : target;
      dx = goal.x - pos.x;
      dy = goal.y - pos.y;
      var dist = Math.sqrt(dx * dx + dy * dy);
      if (mode === 'returning' && dist < 2) {
        pos.x = 0; pos.y = 0;
        mode = 'home';
        avatar.classList.add('stopped');
        bubble.textContent = 'تمام، وقفت في مكاني 😴 دوس عليا عشان أتحرك';
        pupils.forEach(function (p) { p.removeAttribute('transform'); });
      } else if (mode === 'roam' && dist < 14 && now >= pauseUntil) {
        pauseUntil = now + 700 + Math.random() * 1600; // وقفة قصيرة عند كل نقطة
        pickTarget(now);
      } else if (now >= pauseUntil || mode === 'returning') {
        var speed = mode === 'returning' ? 0.045 : 0.014;
        pos.x += dx * speed;
        pos.y += dy * speed;
      }
      if (mode === 'roam' && now - lastPick > 9000) pickTarget(now);
    }
    var bob = mode === 'home' ? 0 : Math.sin(t) * 5;
    var targetRot = mode === 'home' ? 0 :
      Math.max(-12, Math.min(12, dx * 0.02));
    rot += (targetRot - rot) * 0.06;
    avatar.style.transform =
      'translate(' + pos.x.toFixed(1) + 'px,' + (pos.y + bob).toFixed(1) +
      'px) rotate(' + rot.toFixed(2) + 'deg)';
    // الفقاعة تنزل تحت لو الجوكر قريب من أعلى الشاشة
    avatar.classList.toggle('bubble-below', home.top + pos.y < 150);
    if (mode !== 'home') {
      var px = Math.max(-6, Math.min(6, dx / 60));
      var py = Math.max(-4, Math.min(4, dy / 80));
      pupils.forEach(function (p) {
        p.setAttribute('transform',
          'translate(' + px.toFixed(1) + ',' + py.toFixed(1) + ')');
      });
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();

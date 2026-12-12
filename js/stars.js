// Animated night sky: drifting, twinkling stars on canvas.
(function () {
  'use strict';
  var canvas = document.getElementById('stars');
  var ctx = canvas.getContext('2d');
  var stars = [];
  var W = 0, H = 0;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
    var count = Math.min(260, Math.floor(W * H / 6500));
    stars = [];
    for (var i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * W,
        y: Math.random() * H,
        r: Math.random() * 1.7 + 0.4,
        speed: Math.random() * 0.16 + 0.03,      // slow drift
        phase: Math.random() * Math.PI * 2,       // twinkle phase
        twinkle: Math.random() * 0.02 + 0.006,
        gold: Math.random() < 0.35
      });
    }
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      s.phase += s.twinkle;
      var alpha = 0.35 + 0.65 * Math.abs(Math.sin(s.phase));
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = s.gold
        ? 'rgba(245,215,110,' + alpha.toFixed(3) + ')'
        : 'rgba(255,250,230,' + alpha.toFixed(3) + ')';
      ctx.shadowBlur = 8;
      ctx.shadowColor = s.gold ? 'rgba(212,175,55,.9)' : 'rgba(255,255,240,.8)';
      ctx.fill();
      ctx.shadowBlur = 0;
      if (!reduced) {
        s.y += s.speed;          // gentle downward drift
        s.x -= s.speed * 0.35;   // slight diagonal movement
        if (s.y > H + 4) { s.y = -4; s.x = Math.random() * W; }
        if (s.x < -4) { s.x = W + 4; }
      }
    }
    if (!reduced) requestAnimationFrame(draw);
  }

  window.addEventListener('resize', function () { resize(); if (reduced) draw(); });
  resize();
  draw();
})();

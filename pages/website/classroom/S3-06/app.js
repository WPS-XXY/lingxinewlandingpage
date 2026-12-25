/* 识字2《金木水火土》课件交互 */
(function () {
  'use strict';

  /* ---------- 幻灯片切换 ---------- */
  var slides = Array.prototype.slice.call(document.querySelectorAll('.slide'));
  var dotsBox = document.getElementById('dots');
  var pageEl = document.getElementById('pageno');
  var prevBtn = document.getElementById('prevBtn');
  var nextBtn = document.getElementById('nextBtn');
  var cur = 0;

  slides.forEach(function (_, i) {
    var d = document.createElement('button');
    d.className = 'dot';
    d.type = 'button';
    d.setAttribute('aria-label', '第' + (i + 1) + '页');
    d.addEventListener('click', function () { goTo(i); });
    dotsBox.appendChild(d);
  });

  function goTo(n) {
    n = Math.max(0, Math.min(slides.length - 1, n));
    if (n === cur && slides[cur].classList.contains('active')) { sync(); return; }
    slides.forEach(function (s, i) { s.classList.toggle('active', i === n); });
    cur = n;
    sync();
  }

  function sync() {
    Array.prototype.forEach.call(dotsBox.children, function (d, i) {
      d.classList.toggle('on', i === cur);
    });
    pageEl.textContent = (cur + 1) + ' / ' + slides.length;
    prevBtn.disabled = cur === 0;
    nextBtn.disabled = cur === slides.length - 1;
    document.body.classList.toggle('on-cover', cur === 0);
    var active = slides[cur];
    if (active.scrollHeight > active.clientHeight + 4) active.scrollTop = 0;
  }

  prevBtn.addEventListener('click', function () { goTo(cur - 1); });
  nextBtn.addEventListener('click', function () { goTo(cur + 1); });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
      e.preventDefault(); goTo(cur + 1);
    } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
      e.preventDefault(); goTo(cur - 1);
    } else if (e.key === 'Home') { goTo(0); }
    else if (e.key === 'End') { goTo(slides.length - 1); }
  });

  /* 触屏左右滑翻页（轻量） */
  var touchX = null;
  document.addEventListener('touchstart', function (e) {
    if (e.touches.length === 1) touchX = e.touches[0].clientX;
  }, { passive: true });
  document.addEventListener('touchend', function (e) {
    if (touchX === null) return;
    var dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 70) goTo(cur + (dx < 0 ? 1 : -1));
    touchX = null;
  }, { passive: true });

  /* ---------- 看图猜字 / 生字卡：翻牌 ---------- */
  Array.prototype.forEach.call(document.querySelectorAll('.guess-card, .mini-card'), function (card) {
    card.addEventListener('click', function () { card.classList.toggle('flip'); });
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');
    card.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); card.classList.toggle('flip'); }
    });
  });

  /* ---------- 甲骨文猜字：点击揭示 ---------- */
  Array.prototype.forEach.call(document.querySelectorAll('.oracle-new'), function (btn) {
    btn.addEventListener('click', function () {
      btn.classList.remove('hidden-char');
      btn.textContent = btn.dataset.char;
    });
    btn.classList.add('hidden-char');
    btn.textContent = '?';
  });

  /* ---------- 笔顺动画 ---------- */
  function playStroke(svg) {
    var paths = svg.querySelectorAll('.stroke');
    Array.prototype.forEach.call(paths, function (p) {
      var len = p.getTotalLength();
      p.style.transition = 'none';
      p.style.strokeDasharray = len;
      p.style.strokeDashoffset = len;
    });
    void svg.getBoundingClientRect(); /* 强制回流，重置可见 */
    Array.prototype.forEach.call(paths, function (p, i) {
      p.style.transition = 'stroke-dashoffset .7s ease ' + (i * 0.85 + 0.05) + 's';
      p.style.strokeDashoffset = 0;
    });
  }
  Array.prototype.forEach.call(document.querySelectorAll('.play-btn'), function (btn) {
    btn.addEventListener('click', function () {
      var svg = document.getElementById(btn.dataset.target);
      if (svg) playStroke(svg);
    });
  });

  /* ---------- 课堂小练：选字填空 ---------- */
  Array.prototype.forEach.call(document.querySelectorAll('.bank-btn'), function (btn) {
    btn.addEventListener('click', function () {
      var quiz = btn.closest('.quiz');
      var blanks = Array.prototype.slice.call(quiz.querySelectorAll('.blank'));
      var next = null;
      for (var i = 0; i < blanks.length; i++) {
        if (!blanks[i].classList.contains('filled')) { next = blanks[i]; break; }
      }
      if (!next) return;
      var answers = quiz.getAttribute('data-answers').split(',');
      var idx = blanks.indexOf(next);
      if (answers[idx] === btn.getAttribute('data-ch')) {
        next.textContent = btn.getAttribute('data-ch');
        next.classList.add('filled');
        btn.classList.add('used');
        checkCheer();
      } else {
        next.classList.remove('flash');
        void next.offsetWidth;
        next.classList.add('flash');
      }
    });
  });

  function checkCheer() {
    var quizzes = document.querySelectorAll('.quiz');
    var allDone = true;
    Array.prototype.forEach.call(quizzes, function (q) {
      Array.prototype.forEach.call(q.querySelectorAll('.blank'), function (b) {
        if (!b.classList.contains('filled')) allDone = false;
      });
    });
    if (allDone) {
      var cheer = document.querySelector('.cheer');
      if (cheer) cheer.classList.add('show');
    }
  }

  goTo(0);
})();

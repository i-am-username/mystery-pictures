(function () {
  'use strict';

  var grid = document.getElementById('grid');
  var empty = document.getElementById('empty');
  var countEl = document.getElementById('count');
  var items = window.GALLERY || [];

  if (!items.length) {
    empty.hidden = false;
    return;
  }

  empty.hidden = true;
  countEl.textContent = items.length + ' PICTURES';

  /* ---------- 渲染瀑布流 ---------- */

  var cards = items.map(function (item, index) {
    var fig = document.createElement('figure');
    fig.className = 'card';
    fig.tabIndex = 0;
    fig.setAttribute('role', 'button');
    fig.setAttribute('aria-label', item.title || 'View picture');

    var img = document.createElement('img');
    img.alt = item.title || '';
    img.loading = 'lazy';
    img.decoding = 'async';

    img.addEventListener('load', function () {
      img.classList.add('loaded');
    });
    img.addEventListener('error', function () {
      img.classList.add('loaded');
    });

    img.src = item.thumb || item.src;
    if (img.complete) {
      img.classList.add('loaded');
    }

    fig.appendChild(img);

    if (item.title) {
      var cap = document.createElement('figcaption');
      cap.textContent = item.title;
      fig.appendChild(cap);
    }

    fig.addEventListener('click', function () {
      openLightbox(index);
    });
    fig.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(index);
      }
    });

    grid.appendChild(fig);
    return fig;
  });

  /* ---------- 灯箱 ---------- */

  var lightbox = document.getElementById('lightbox');
  var lbImg = lightbox.querySelector('.lb-img');
  var lbCap = lightbox.querySelector('.lb-caption');
  var lbCount = lightbox.querySelector('.lb-count');
  var current = -1;
  var lastFocus = null;

  function paint() {
    var item = items[current];
    lbImg.src = item.src;
    lbImg.alt = item.title || '';
    lbCap.textContent = item.title || '';
    lbCount.textContent = current + 1 + ' / ' + items.length;
  }

  function openLightbox(index) {
    lastFocus = document.activeElement;
    current = index;
    paint();
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    lightbox.querySelector('.lb-close').focus();
  }

  function closeLightbox() {
    lightbox.hidden = true;
    document.body.style.overflow = '';
    lbImg.src = '';
    if (lastFocus && lastFocus.focus) {
      lastFocus.focus();
    }
  }

  function preload(index) {
    var item = items[(index + items.length) % items.length];
    if (!item) return;
    var img = new Image();
    img.src = item.src;
  }

  function step(delta) {
    if (lightbox.hidden) return;
    current = (current + delta + items.length) % items.length;
    paint();
    preload(current + 1);
    preload(current - 1);
  }

  lightbox.querySelector('.lb-close').addEventListener('click', closeLightbox);
  lightbox.querySelector('.lb-prev').addEventListener('click', function () {
    step(-1);
  });
  lightbox.querySelector('.lb-next').addEventListener('click', function () {
    step(1);
  });

  lightbox.addEventListener('click', function (e) {
    if (e.target === lightbox) {
      closeLightbox();
    }
  });

  document.addEventListener('keydown', function (e) {
    if (lightbox.hidden) return;
    if (e.key === 'Escape') {
      closeLightbox();
    } else if (e.key === 'ArrowLeft') {
      step(-1);
    } else if (e.key === 'ArrowRight') {
      step(1);
    }
  });

  /* 移动端左右滑动切换 */
  var touchStartX = 0;
  var touchStartY = 0;

  lightbox.addEventListener(
    'touchstart',
    function (e) {
      touchStartX = e.changedTouches[0].clientX;
      touchStartY = e.changedTouches[0].clientY;
    },
    { passive: true }
  );

  lightbox.addEventListener(
    'touchend',
    function (e) {
      var dx = e.changedTouches[0].clientX - touchStartX;
      var dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) {
        step(dx < 0 ? 1 : -1);
      }
    },
    { passive: true }
  );

  /* 预加载首屏相邻图片，翻页时不闪白 */
  preload(1);
})();

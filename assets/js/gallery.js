/* ==========================================================================
   Basel Buddhist Vihara — Gallery Lightbox
   ========================================================================== */

(function () {
  'use strict';

  // Home gallery photos and event album photos (albums are drawn later by
  // events.js, so the list is read again each time a photo is opened)
  var ITEM_SELECTOR = '.gallery__item, .album-photo';
  var items = [];
  var lightbox = document.getElementById('lightbox');
  var content = document.getElementById('lightbox-content');
  var counter = document.getElementById('lightbox-counter');
  var closeBtn = document.getElementById('lightbox-close');
  var prevBtn = document.getElementById('lightbox-prev');
  var nextBtn = document.getElementById('lightbox-next');

  var currentIndex = 0;
  var renderToken = 0;

  // Load a photo off screen first; the callback runs once it can be drawn
  function whenReady(img, done) {
    if (img.decode) {
      img.decode().then(done, done);
    } else if (img.complete) {
      done();
    } else {
      img.addEventListener('load', done);
      img.addEventListener('error', done);
    }
  }

  // Warm up the photos next to the current one, so switching is instant
  function preloadNeighbours() {
    [-1, 1].forEach(function (step) {
      var item = items[(currentIndex + step + items.length) % items.length];
      var full = item && item.getAttribute('data-full');
      if (full) new Image().src = full;
    });
  }

  function render(index) {
    currentIndex = (index + items.length) % items.length;
    var item = items[currentIndex];
    var token = ++renderToken;
    counter.textContent = (currentIndex + 1) + ' / ' + items.length;

    // show the large version, uncropped, in its own shape. The previous
    // photo stays until the new one is fully loaded; then photo and frame
    // shape change together (otherwise a portrait photo first flashed up
    // in a landscape frame and then jumped).
    var full = item.getAttribute('data-full');
    if (!full) { content.innerHTML = ''; return; }
    var img = new Image();
    img.alt = item.getAttribute('aria-label') || '';
    img.src = full;
    whenReady(img, function () {
      if (token !== renderToken) return; // the visitor already moved on
      if (img.naturalWidth && img.naturalHeight) {
        content.style.aspectRatio = img.naturalWidth + ' / ' + img.naturalHeight;
        // small photos are shown at their own size, never enlarged
        content.style.width = img.naturalWidth < 800
          ? 'min(90vw, ' + img.naturalWidth + 'px)'
          : '';
      }
      content.replaceChildren(img);
      preloadNeighbours();
    });
  }

  function open(index) {
    content.innerHTML = ''; // never show the photo from the last visit
    render(index);
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
    closeBtn.focus();
  }

  function close() {
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('no-scroll');
  }

  function initItemClicks() {
    document.addEventListener('click', function (event) {
      var item = event.target.closest(ITEM_SELECTOR);
      if (!item) return;
      items = Array.prototype.slice.call(document.querySelectorAll(ITEM_SELECTOR));
      open(items.indexOf(item));
    });
  }

  function initControls() {
    closeBtn.addEventListener('click', close);
    prevBtn.addEventListener('click', function () {
      render(currentIndex - 1);
    });
    nextBtn.addEventListener('click', function () {
      render(currentIndex + 1);
    });

    lightbox.addEventListener('click', function (event) {
      if (event.target === lightbox) close();
    });

    document.addEventListener('keydown', function (event) {
      if (!lightbox.classList.contains('is-open')) return;
      if (event.key === 'Escape') close();
      if (event.key === 'ArrowLeft') render(currentIndex - 1);
      if (event.key === 'ArrowRight') render(currentIndex + 1);
    });

    // Swipe left/right to change photos (helper from main.js)
    if (window.bbvOnSwipe) {
      window.bbvOnSwipe(lightbox, function (direction) {
        render(currentIndex + direction);
      });
    }

    // Swipe down to close, like in a phone's photo app
    var startY = null;
    var startX = null;
    lightbox.addEventListener('touchstart', function (event) {
      startY = event.touches[0].clientY;
      startX = event.touches[0].clientX;
    }, { passive: true });
    lightbox.addEventListener('touchend', function (event) {
      if (startY === null) return;
      var dy = event.changedTouches[0].clientY - startY;
      var dx = event.changedTouches[0].clientX - startX;
      startY = null;
      if (dy > 80 && dy > Math.abs(dx) * 1.5) close();
    }, { passive: true });
  }

  function init() {
    if (!lightbox) return;
    initItemClicks();
    initControls();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

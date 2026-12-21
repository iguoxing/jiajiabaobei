/* 佳家宝贝 ® — shared interactions */
(function () {
  'use strict';

  /* sticky nav shadow + mobile menu */
  var nav = document.querySelector('.nav');
  var onScroll = function () { if (nav) nav.classList.toggle('scrolled', window.scrollY > 12); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var menuBtn = document.querySelector('.menu-btn');
  var links = document.querySelector('.nav-links');
  if (menuBtn && links) {
    menuBtn.addEventListener('click', function () { links.classList.toggle('open'); });
    links.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') links.classList.remove('open');
    });
  }

  /* language switch keeps the current anchor */
  document.querySelectorAll('[data-lang-target]').forEach(function (a) {
    a.addEventListener('click', function () {
      var h = window.location.hash;
      if (h) a.href = a.getAttribute('data-lang-target') + h;
    });
  });

  /* reveal on scroll */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* count-up numbers */
  var counters = document.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window && counters.length) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target, target = parseFloat(el.getAttribute('data-count'));
        var dec = (el.getAttribute('data-count').split('.')[1] || '').length;
        var start = null, dur = 1300;
        var step = function (ts) {
          if (!start) start = ts;
          var p = Math.min((ts - start) / dur, 1);
          var v = target * (1 - Math.pow(1 - p, 3));
          el.textContent = v.toFixed(dec);
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
        co.unobserve(el);
      });
    }, { threshold: 0.5 });
    counters.forEach(function (el) { co.observe(el); });
  }

  /* video lightbox */
  var modal = document.getElementById('videoModal');
  var player = document.getElementById('modalVideo');
  var mtitle = document.getElementById('modalTitle');
  document.querySelectorAll('.video-card').forEach(function (card) {
    card.addEventListener('click', function () {
      if (!modal || !player) return;
      player.src = card.getAttribute('data-src');
      if (mtitle) mtitle.textContent = card.getAttribute('data-title') || '';
      modal.classList.add('open');
      document.body.style.overflow = 'hidden';
      player.play().catch(function () {});
    });
  });
  function closeModal() {
    if (!modal || !player) return;
    player.pause(); player.removeAttribute('src'); player.load();
    modal.classList.remove('open');
    document.body.style.overflow = '';
  }
  var closeBtn = document.querySelector('.modal-close');
  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  if (modal) modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });

  /* image lightbox for brand gallery */
  var imgModal = document.getElementById('imageModal');
  var imgBig = imgModal ? imgModal.querySelector('img') : null;
  function closeImg() {
    if (!imgModal || !imgBig) return;
    imgBig.removeAttribute('src');
    imgModal.classList.remove('open');
    document.body.style.overflow = '';
  }
  document.querySelectorAll('[data-full]').forEach(function (item) {
    item.addEventListener('click', function () {
      if (!imgModal || !imgBig) return;
      var thumb = item.querySelector('img');
      imgBig.src = item.getAttribute('data-full') || (thumb ? thumb.src : '');
      imgBig.alt = thumb ? thumb.alt : '';
      imgModal.classList.add('open');
      document.body.style.overflow = 'hidden';
    });
  });
  var imgClose = imgModal ? imgModal.querySelector('.modal-close') : null;
  if (imgClose) imgClose.addEventListener('click', closeImg);
  if (imgModal) imgModal.addEventListener('click', function (e) { if (e.target === imgModal) closeImg(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeModal(); closeImg(); } });

  /* product gallery filter */
  var filterBtns = document.querySelectorAll('.filter-btn');
  function applyGalleryFilter(cat) {
    filterBtns.forEach(function (b) {
      b.classList.toggle('active', (b.getAttribute('data-filter') || 'all') === cat);
    });
    document.querySelectorAll('.gallery-grid .gal-item').forEach(function (it) {
      it.classList.toggle('hide', cat !== 'all' && it.getAttribute('data-cat') !== cat);
    });
    document.querySelectorAll('.gallery-grid .gal-note').forEach(function (n) {
      n.classList.toggle('hide', cat !== 'all');
    });
  }
  filterBtns.forEach(function (b) {
    b.addEventListener('click', function () { applyGalleryFilter(b.getAttribute('data-filter') || 'all'); });
  });
  document.querySelectorAll('[data-gallery-filter]').forEach(function (a) {
    a.addEventListener('click', function () {
      applyGalleryFilter(a.getAttribute('data-gallery-filter') || 'all');
    });
  });

  /* inquiry form — static site: builds a ready-to-send inquiry summary */
  var form = document.getElementById('inquiryForm');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var d = new FormData(form);
      var labels = window.JJB_LABELS || {};
      var lines = [];
      form.querySelectorAll('[name]').forEach(function (el) {
        var v = (d.get(el.name) || '').toString().trim();
        if (v) lines.push((labels[el.name] || el.name) + '：' + v);
      });
      var text = (window.JJB_FORM_TITLE || 'Inquiry') + '\n' + lines.join('\n');
      var box = document.getElementById('formMsg');
      var pre = box ? box.querySelector('pre') : null;
      if (pre) pre.textContent = text;
      if (box) box.classList.add('show');
      var copy = document.getElementById('copyBtn');
      if (copy) {
        copy.onclick = function () {
          navigator.clipboard.writeText(text).then(function () {
            copy.textContent = window.JJB_COPIED || 'Copied';
          }).catch(function () {
            var ta = document.createElement('textarea');
            ta.value = text; document.body.appendChild(ta); ta.select();
            try { document.execCommand('copy'); copy.textContent = window.JJB_COPIED || 'Copied'; } catch (err) {}
            document.body.removeChild(ta);
          });
        };
      }
      if (box) box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  }
})();

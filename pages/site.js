// Higley Groves Dental — shared behaviour for inner pages.
(function () {
  var root = document.documentElement;
  var header = document.querySelector('.site-header');

  // Header shadow on scroll
  function onScroll() { if (header) header.classList.toggle('scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile menu
  var toggle = document.querySelector('.menu-toggle');
  if (toggle) {
    toggle.addEventListener('click', function () {
      var open = root.classList.toggle('nav-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }
  document.querySelectorAll('.nav-item > a').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (window.matchMedia('(max-width: 920px)').matches) {
        var item = a.parentElement;
        if (!item.classList.contains('expanded')) { e.preventDefault(); item.classList.add('expanded'); }
      }
    });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && root.classList.contains('nav-open')) { root.classList.remove('nav-open'); toggle && toggle.setAttribute('aria-expanded', 'false'); }
  });

  // Office hours — Gilbert, AZ (America/Phoenix, no DST)
  var HOURS = { 1: [7, 17], 2: [7, 17], 3: [7, 17], 4: [7, 17], 5: [7, 14] };
  try {
    var parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Phoenix', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date());
    var get = function (t) { return (parts.find(function (p) { return p.type === t; }) || {}).value; };
    var day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
    var now = (parseInt(get('hour'), 10) % 24) + parseInt(get('minute'), 10) / 60;
    var h = HOURS[day];
    var open = !!h && now >= h[0] && now < h[1];
    document.querySelectorAll('[data-open-status]').forEach(function (el) {
      el.textContent = open ? 'Open now · until ' + (h[1] > 12 ? h[1] - 12 : h[1]) + ':00 pm' : 'Closed now · call or text to leave a message';
    });
    document.querySelectorAll('.topbar .dot').forEach(function (d) { d.classList.toggle('open', open); });
    document.querySelectorAll('[data-day="' + day + '"]').forEach(function (li) { li.classList.add('today'); });
  } catch (err) { /* older browsers: leave static text */ }

  // Click-to-play videos
  document.querySelectorAll('.video-frame').forEach(function (frame) {
    var video = frame.querySelector('video');
    var btn = frame.querySelector('.video-play');
    if (!video || !btn) return;
    btn.addEventListener('click', function () {
      video.controls = true;
      video.play();
    });
    video.addEventListener('play', function () { frame.classList.add('playing'); });
    video.addEventListener('ended', function () { frame.classList.remove('playing'); video.controls = false; });
  });

  // Gallery lightbox
  var links = Array.prototype.slice.call(document.querySelectorAll('.office-gallery a'));
  if (links.length) {
    var box = document.createElement('div');
    box.className = 'lightbox';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', 'Office photo');
    box.innerHTML = '<figure style="margin:0"><img alt=""><p></p></figure>' +
      '<button class="lb-close" type="button" aria-label="Close">×</button>' +
      '<button class="lb-prev" type="button" aria-label="Previous photo">‹</button>' +
      '<button class="lb-next" type="button" aria-label="Next photo">›</button>';
    document.body.appendChild(box);
    var img = box.querySelector('img'), cap = box.querySelector('p'), idx = 0, last = null;
    function show(i) {
      idx = (i + links.length) % links.length;
      var t = links[idx].querySelector('img');
      img.src = links[idx].href; img.alt = t ? t.alt : '';
      cap.textContent = (t ? t.alt : '') + '  ·  ' + (idx + 1) + ' / ' + links.length;
    }
    function close() { box.classList.remove('open'); if (last) last.focus(); }
    links.forEach(function (a, i) {
      a.addEventListener('click', function (e) { e.preventDefault(); last = a; show(i); box.classList.add('open'); box.querySelector('.lb-close').focus(); });
    });
    box.querySelector('.lb-close').addEventListener('click', close);
    box.querySelector('.lb-prev').addEventListener('click', function () { show(idx - 1); });
    box.querySelector('.lb-next').addEventListener('click', function () { show(idx + 1); });
    box.addEventListener('click', function (e) { if (e.target === box) close(); });
    document.addEventListener('keydown', function (e) {
      if (!box.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(idx - 1);
      if (e.key === 'ArrowRight') show(idx + 1);
    });
  }

  // Reveal on scroll
  var els = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (el) { io.observe(el); });
  } else {
    els.forEach(function (el) { el.classList.add('in'); });
  }
})();

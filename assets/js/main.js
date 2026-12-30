/* Druk Valley Retreat — concept website by Ember Codes. */
(function () {
  var d = document, head = d.querySelector('.site-head');

  // Header turns solid after the hero; mobile menu
  if (head && !head.classList.contains('is-page')) {
    var onScroll = function () { head.classList.toggle('is-solid', window.scrollY > 60); };
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }
  var mb = d.querySelector('.menu-btn'), nav = d.querySelector('.nav');
  if (mb && nav) mb.addEventListener('click', function () {
    var open = nav.classList.toggle('open'); mb.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  // Gentle reveal on scroll
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: .15 });
    d.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
  } else d.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });

  // Slow parallax on the quote band
  var band = d.querySelector('.band img');
  if (band && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.addEventListener('scroll', function () {
      var r = band.parentNode.getBoundingClientRect();
      if (r.bottom > 0 && r.top < innerHeight) {
        var max = r.height * 0.09, y = (r.top + r.height / 2 - innerHeight / 2) * -0.1;
        band.style.transform = 'translateY(' + Math.max(-max, Math.min(max, y)).toFixed(1) + 'px)';
      }
    }, { passive: true });
  }

  // Dates: no past dates, check-out after check-in
  var today = new Date().toISOString().slice(0, 10);
  d.querySelectorAll('input[type="date"]').forEach(function (i) { i.min = today; });
  var inD = d.querySelector('[name="checkin"]'), outD = d.querySelector('[name="checkout"]');
  if (inD && outD) inD.addEventListener('change', function () {
    if (!inD.value) return;
    var n = new Date(inD.value); n.setDate(n.getDate() + 1);
    outD.min = n.toISOString().slice(0, 10);
    if (!outD.value || outD.value <= inD.value) outD.value = outD.min;
    outD.dispatchEvent(new Event('change'));
  });

  // Booking page: prefill from the home booking bar, live estimate
  var est = d.getElementById('estimate');
  if (est) {
    var q = new URLSearchParams(location.search), f = d.getElementById('bookform');
    ['checkin', 'checkout', 'guests', 'room'].forEach(function (k) { if (q.get(k) && f.elements[k]) f.elements[k].value = q.get(k); });
    var fmt = function (n) { return 'Nu. ' + n.toLocaleString('en-IN'); };
    var calc = function () {
      var opt = f.elements.room.selectedOptions[0], rate = +opt.dataset.rate || 0;
      var a = new Date(f.elements.checkin.value), b = new Date(f.elements.checkout.value);
      var nights = (a && b && b > a) ? Math.round((b - a) / 864e5) : 0;
      var guests = +f.elements.guests.value || 1, extra = Math.max(0, guests - 2) * 2400 * nights;
      var sub = rate * nights + extra, tax = Math.round(sub * 0.1);
      d.getElementById('e-room').textContent = opt.textContent.split(' —')[0];
      d.getElementById('e-nights').textContent = nights ? nights + (nights > 1 ? ' nights' : ' night') : '—';
      d.getElementById('e-extra').textContent = extra ? fmt(extra) : '—';
      d.getElementById('e-tax').textContent = sub ? fmt(tax) : '—';
      d.getElementById('e-total').textContent = sub ? fmt(sub + tax) : '—';
    };
    f.addEventListener('input', calc); f.addEventListener('change', calc); calc();
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      d.getElementById('thanks').hidden = false;
      d.getElementById('thanks').scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }

  // Gallery lightbox
  var items = [].slice.call(d.querySelectorAll('.gallery button'));
  if (items.length) {
    var lb = d.createElement('div'); lb.className = 'lightbox'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true');
    lb.innerHTML = '<button class="lb-close" aria-label="Close">&times;</button><button class="lb-prev" aria-label="Previous">&#8249;</button><figure><img alt=""><p></p></figure><button class="lb-next" aria-label="Next">&#8250;</button>';
    d.body.appendChild(lb);
    var cur = 0, img = lb.querySelector('img'), cap = lb.querySelector('p');
    var show = function (i) { cur = (i + items.length) % items.length; var s = items[cur].querySelector('img'); img.src = s.src; img.alt = s.alt; cap.textContent = s.alt; };
    items.forEach(function (b, i) { b.addEventListener('click', function () { show(i); lb.classList.add('open'); lb.querySelector('.lb-close').focus(); }); });
    lb.querySelector('.lb-close').onclick = function () { lb.classList.remove('open'); items[cur].focus(); };
    lb.querySelector('.lb-prev').onclick = function () { show(cur - 1); };
    lb.querySelector('.lb-next').onclick = function () { show(cur + 1); };
    d.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') lb.querySelector('.lb-close').click();
      if (e.key === 'ArrowLeft') show(cur - 1); if (e.key === 'ArrowRight') show(cur + 1);
    });
  }

  var y = d.getElementById('year'); if (y) y.textContent = new Date().getFullYear();
})();

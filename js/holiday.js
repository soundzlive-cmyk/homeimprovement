/* Spring 2027 promo popup: flyer + email signup, emailed via FormSubmit */
(function () {
  var pop = document.getElementById('holidayPop');
  if (!pop) return;
  var KEY = 'xpSpringPop2027';
  var LEAD_URL = 'https://formsubmit.co/ajax/Expresservicescl@gmail.com';
  var DAY = 864e5;

  function get() { try { return Number(localStorage.getItem(KEY)) || 0; } catch (e) { return 0; } }
  function hideFor(days) { try { localStorage.setItem(KEY, String(Date.now() + days * DAY)); } catch (e) {} }
  if (/[?&]nopopup\b/.test(location.search)) return;
  if (!/[?&]popup\b/.test(location.search) && get() > Date.now()) return;

  var form = pop.querySelector('form'), email = form.elements.email;
  var note = pop.querySelector('.promo-pop__note'), lastFocus = null;

  function open() {
    lastFocus = document.activeElement;
    pop.hidden = false;
    document.body.classList.add('pop-open');
    requestAnimationFrame(function () { pop.classList.add('is-open'); });
    pop.querySelector('.promo-pop__close').focus();
    document.addEventListener('keydown', onKey);
  }
  function close(days) {
    hideFor(days || 7);
    pop.classList.remove('is-open');
    document.body.classList.remove('pop-open');
    document.removeEventListener('keydown', onKey);
    setTimeout(function () { pop.hidden = true; }, 250);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function onKey(e) {
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') { // keep focus inside the popup
      var f = pop.querySelectorAll('button, input'), first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  }

  pop.querySelector('.promo-pop__close').addEventListener('click', function () { close(); });
  pop.querySelector('.promo-pop__skip').addEventListener('click', function () { close(); });
  pop.addEventListener('click', function (e) { if (e.target === pop) close(); });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = email.value.trim();
    var bad = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
    email.classList.toggle('is-invalid', bad);
    if (bad) { note.textContent = 'Please enter a valid email address.'; email.focus(); return; }
    var btn = form.querySelector('button[type=submit]');
    btn.disabled = true; note.textContent = 'Sending...';
    fetch(LEAD_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({
        _subject: 'Spring 2027 signup (lock in 2026 pricing): ' + v,
        _template: 'table', _captcha: 'false', _replyto: v,
        Email: v, Offer: 'Your Dream Home Starts This Spring: lock in 2026 pricing for spring 2027 (book by Dec 31)',
        Source: 'Website homepage popup'
      })
    }).then(function (r) { return r.json().then(function (j) { if (!r.ok || String(j.success) !== 'true') throw 0; }); })
      .then(function () {
        hideFor(60);
        form.querySelector('.promo-pop__row').hidden = true;
        note.textContent = 'Thanks! You\'re on the list. We\'ll be in touch soon.';
        pop.querySelector('.promo-pop__skip').textContent = 'Close';
      })
      .catch(function () {
        note.innerHTML = 'We couldn\'t send that online. Call or text <a href="tel:16177784403">617-778-4403</a>.';
      })
      .then(function () { btn.disabled = false; });
  });

  // Show shortly after the page loads
  setTimeout(open, 1500);
})();

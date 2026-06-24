/* =============================================
   SIMSALACLEAN — Main JavaScript
   ============================================= */

'use strict';

/* ─────────────────────────────────────────────
   GOOGLE SHEETS CONFIG
   Replace the URL below with your deployed
   Google Apps Script Web App URL.
   See google-apps-script.js for setup steps.
   ───────────────────────────────────────────── */
var GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzFEmHptueAHnh0r6JfTLQiGKpjx3l59tvuRL_xZA2XQMOcRYv_1yyUK8oBOCJ7-EsCfA/exec';

/* ── Countdown Timer ───────────────────────── */
(function initCountdown() {
  var launchDate = new Date();
  launchDate.setDate(launchDate.getDate() + 90);
  launchDate.setHours(9, 0, 0, 0);

  var daysEl  = document.getElementById('cd-days');
  var hoursEl = document.getElementById('cd-hours');
  var minsEl  = document.getElementById('cd-mins');
  var secsEl  = document.getElementById('cd-secs');

  function pad(n) { return String(n).padStart(2, '0'); }

  function update() {
    var diff = launchDate.getTime() - Date.now();
    if (diff <= 0) {
      daysEl.textContent = hoursEl.textContent = minsEl.textContent = secsEl.textContent = '00';
      return;
    }
    var t = Math.floor(diff / 1000);
    daysEl.textContent  = pad(Math.floor(t / 86400));
    hoursEl.textContent = pad(Math.floor((t % 86400) / 3600));
    minsEl.textContent  = pad(Math.floor((t % 3600) / 60));
    secsEl.textContent  = pad(t % 60);
  }

  update();
  setInterval(update, 1000);
})();

/* ── Lead Form + Google Sheets ─────────────── */
(function initForm() {
  var form      = document.getElementById('signupForm');
  var submitBtn = document.getElementById('submitBtn');
  var btnText   = submitBtn ? submitBtn.querySelector('.btn-text') : null;

  if (!form) return;

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    var nameVal = form.fullname.value.trim();
    var igRaw   = form.instagram.value.trim();
    var igVal   = igRaw.replace(/^@+/, '');
    var consent = form.privacyConsent.checked;

    // ── Validation ──────────────────────────
    if (!nameVal) {
      showFieldError(form.fullname, 'Please enter your name.');
      return;
    }
    if (!igVal) {
      showFieldError(form.instagram, 'Please enter your Instagram username.');
      return;
    }
    if (!consent) {
      var label = form.querySelector('.checkbox-label');
      label.classList.add('consent-error');
      setTimeout(function () { label.classList.remove('consent-error'); }, 2000);
      return;
    }

    // ── Loading state ───────────────────────
    if (btnText) btnText.textContent = 'Sending…';
    submitBtn.disabled = true;

    var leadData = {
      name:      nameVal,
      instagram: igVal,
      timestamp: new Date().toISOString(),
    };

    // ── Send to Google Sheets ───────────────
    submitToGoogleSheets(leadData, function (success) {
      if (success) {
        console.info('[Simsalaclean] Lead saved to Google Sheets:', leadData);
      } else {
        // Non-fatal: still show thank you even if Sheets call fails
        console.warn('[Simsalaclean] Google Sheets submission failed — lead logged locally:', leadData);
      }
      showThankYouModal();
      form.reset();
      if (btnText) btnText.textContent = 'Claim My 20% Off';
      submitBtn.disabled = false;
    });
  });

  /* ── Google Sheets via Apps Script fetch ── */
  function submitToGoogleSheets(data, callback) {
    if (!GOOGLE_SCRIPT_URL || GOOGLE_SCRIPT_URL === 'YOUR_GOOGLE_APPS_SCRIPT_URL_HERE') {
      // Not yet configured — skip the network call silently
      setTimeout(function () { callback(false); }, 600);
      return;
    }

    var url = GOOGLE_SCRIPT_URL + '?name=' + encodeURIComponent(data.name) +
              '&instagram=' + encodeURIComponent(data.instagram) +
              '&timestamp=' + encodeURIComponent(data.timestamp);

    // Use no-cors mode — Apps Script returns opaque response but the write still works
    fetch(url, { method: 'GET', mode: 'no-cors' })
      .then(function () { callback(true); })
      .catch(function () { callback(false); });
  }

  /* ── Field error helper ────────────────────*/
  function showFieldError(input, message) {
    input.focus();
    input.setCustomValidity(message);
    input.reportValidity();
    input.addEventListener('input', function clear() {
      input.setCustomValidity('');
      input.removeEventListener('input', clear);
    }, { once: true });
  }
})();

/* ── Thank You Modal ───────────────────────── */
function showThankYouModal() {
  var modal = document.getElementById('thankYouModal');
  if (!modal) return;
  modal.hidden = false;
  document.body.style.overflow = 'hidden';
  var closer = modal.querySelector('#closeThankyou');
  if (closer) closer.focus();
}

(function initThankYouModal() {
  var modal  = document.getElementById('thankYouModal');
  var closer = document.getElementById('closeThankyou');
  if (!modal) return;

  function close() {
    modal.hidden = true;
    document.body.style.overflow = '';
  }

  if (closer) closer.addEventListener('click', close);

  modal.addEventListener('click', function (e) {
    if (e.target === modal) close();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !modal.hidden) close();
  });
})();

/* ── Privacy Policy Modal ──────────────────── */
(function initPrivacyModal() {
  var modal   = document.getElementById('privacyModal');
  var openers = [
    document.getElementById('openPrivacy'),
    document.getElementById('openPrivacyFooter'),
  ];
  var closers = [
    document.getElementById('closePrivacy'),
    document.getElementById('closePrivacyBottom'),
  ];

  if (!modal) return;

  function open() {
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    var first = modal.querySelector('button,[href],input');
    if (first) first.focus();
  }

  function close() {
    modal.hidden = true;
    document.body.style.overflow = '';
  }

  openers.forEach(function (btn) { if (btn) btn.addEventListener('click', open); });
  closers.forEach(function (btn) { if (btn) btn.addEventListener('click', close); });

  modal.addEventListener('click', function (e) { if (e.target === modal) close(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !modal.hidden) close();
  });
})();

/* ── Smooth scroll ─────────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(function (a) {
  a.addEventListener('click', function (e) {
    var target = document.querySelector(this.getAttribute('href'));
    if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth' }); }
  });
});

/* ── Navbar scroll tint ────────────────────── */
(function () {
  var nav = document.querySelector('.navbar');
  if (!nav) return;
  window.addEventListener('scroll', function () {
    nav.style.background = window.scrollY > 40
      ? 'rgba(30,58,138,0.95)'
      : 'rgba(30,58,138,0.6)';
  }, { passive: true });
})();

/* ── Fade-in on scroll ─────────────────────── */
(function () {
  var items = document.querySelectorAll('.service-card,.step,.why-item');
  if (!('IntersectionObserver' in window)) return;

  items.forEach(function (el) {
    el.style.opacity = '0';
    el.style.transform = 'translateY(24px)';
    el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
  });

  var obs = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  items.forEach(function (el) { obs.observe(el); });
})();

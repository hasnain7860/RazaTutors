/* ==========================================================================
   Raza Tutors — Online Quran Academy
   Shared Interactive Script & Geo-Aware Pricing Engine
   ========================================================================== */
(function () {
  'use strict';

  // -------------------------------------------------------------------------
  // CENTRAL PRICING CONFIG (Edit fees here — updates across ALL 7 pages)
  // -------------------------------------------------------------------------
  var PRICING_CONFIG = {
    pkr: {
      code: 'pkr',
      label: 'Pakistan (PKR)',
      shortLabel: 'Pakistan',
      flag: '🇵🇰',
      symbol: 'Rs ',
      plans: {
        weekend30: { name: 'Sat–Sun Weekend (30 Min)', schedule: '2 Days/Week • 30 Min', single: 5000, twoPlus: 9500 },
        days3:     { name: 'Regular 3-Day (30 Min)',   schedule: '3 Days/Week • 30 Min', single: 5500, twoPlus: 10000 },
        weekend45: { name: 'Sat–Sun Extended (45 Min)',schedule: '2 Days/Week • 45 Min', single: 6000, twoPlus: 11000 },
        days5:     { name: 'Daily 5-Day (30 Min)',     schedule: '5 Days/Week • 30 Min', single: 7000, twoPlus: 12500 }
      }
    },
    usd: {
      code: 'usd',
      label: 'USA & International (USD)',
      shortLabel: 'USA & Intl',
      flag: '🇺🇸',
      symbol: '$',
      plans: {
        weekend30: { name: 'Sat–Sun Weekend (30 Min)', schedule: '2 Days/Week • 30 Min', single: 30, twoPlus: 60 },
        days3:     { name: 'Regular 3-Day (30 Min)',   schedule: '3 Days/Week • 30 Min', single: 35, twoPlus: 65 },
        weekend45: { name: 'Sat–Sun Extended (45 Min)',schedule: '2 Days/Week • 45 Min', single: 40, twoPlus: 70 },
        days5:     { name: 'Daily 5-Day (30 Min)',     schedule: '5 Days/Week • 30 Min', single: 50, twoPlus: 90 }
      }
    },
    gbp: {
      code: 'gbp',
      label: 'United Kingdom (GBP)',
      shortLabel: 'UK',
      flag: '🇬🇧',
      symbol: '£',
      plans: {
        weekend30: { name: 'Sat–Sun Weekend (30 Min)', schedule: '2 Days/Week • 30 Min', single: 20, twoPlus: 40 },
        days3:     { name: 'Regular 3-Day (30 Min)',   schedule: '3 Days/Week • 30 Min', single: 20, twoPlus: 40 },
        weekend45: { name: 'Sat–Sun Extended (45 Min)',schedule: '2 Days/Week • 45 Min', single: 25, twoPlus: 50 },
        days5:     { name: 'Daily 5-Day (30 Min)',     schedule: '5 Days/Week • 30 Min', single: 30, twoPlus: 55 }
      }
    },
    eur: {
      code: 'eur',
      label: 'Europe (EUR)',
      shortLabel: 'Europe',
      flag: '🇪🇺',
      symbol: '€',
      plans: {
        weekend30: { name: 'Sat–Sun Weekend (30 Min)', schedule: '2 Days/Week • 30 Min', single: 20, twoPlus: 40 },
        days3:     { name: 'Regular 3-Day (30 Min)',   schedule: '3 Days/Week • 30 Min', single: 20, twoPlus: 40 },
        weekend45: { name: 'Sat–Sun Extended (45 Min)',schedule: '2 Days/Week • 45 Min', single: 25, twoPlus: 50 },
        days5:     { name: 'Daily 5-Day (30 Min)',     schedule: '5 Days/Week • 30 Min', single: 30, twoPlus: 55 }
      }
    }
  };

  var EUROPE_COUNTRIES = [
    'AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU',
    'IE','IT','LV','LT','LU','MT','NL','PL','PT','RO','SK','SI','ES',
    'SE','NO','CH','IS','LI','MC','SM','VA','AD'
  ];

  var UK_TIMEZONES = ['Europe/London', 'Europe/Belfast', 'Europe/Jersey', 'Europe/Guernsey', 'Europe/Isle_of_Man'];

  function formatMoney(regionKey, amount) {
    var cfg = PRICING_CONFIG[regionKey] || PRICING_CONFIG.usd;
    return cfg.symbol + Number(amount).toLocaleString('en-US');
  }

  function mapCountryCodeToRegion(isoCode) {
    if (!isoCode) return null;
    var cc = String(isoCode).trim().toUpperCase();
    if (cc === 'PK') return 'pkr';
    if (cc === 'GB' || cc === 'UK') return 'gbp';
    if (EUROPE_COUNTRIES.indexOf(cc) !== -1) return 'eur';
    return 'usd';
  }

  function detectRegionByTimezone() {
    try {
      var tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
      if (tz === 'Asia/Karachi') return 'pkr';
      if (UK_TIMEZONES.indexOf(tz) !== -1) return 'gbp';
      if (tz.indexOf('Europe/') === 0 || tz === 'Atlantic/Canary' || tz === 'Atlantic/Madeira' || tz === 'Atlantic/Azores') {
        return 'eur';
      }
    } catch (e) {}
    return 'usd';
  }

  function getUrlRegionOverride() {
    try {
      var params = new URLSearchParams(window.location.search);
      var raw = (params.get('region') || params.get('currency') || '').toLowerCase();
      if (raw === 'pk' || raw === 'pakistan' || raw === 'pkr') return 'pkr';
      if (raw === 'uk' || raw === 'gb' || raw === 'gbp') return 'gbp';
      if (raw === 'eu' || raw === 'europe' || raw === 'eur') return 'eur';
      if (raw === 'us' || raw === 'usa' || raw === 'usd') return 'usd';
    } catch (e) {}
    return null;
  }

  var activeRegion = 'usd';
  var isManualSelection = false;

  // -------------------------------------------------------------------------
  // 1. Preloader Hide
  // -------------------------------------------------------------------------
  var loader = document.getElementById('pageLoader');
  function hideLoader() {
    if (loader && !loader.classList.contains('loaded')) {
      loader.classList.add('loaded');
    }
  }
  window.addEventListener('load', function () {
    setTimeout(hideLoader, 380);
  });
  setTimeout(hideLoader, 1100);

  // -------------------------------------------------------------------------
  // 2. Scroll Progress Bar & Sticky Header
  // -------------------------------------------------------------------------
  var progress = document.getElementById('scrollProgress');
  var header = document.getElementById('siteHeader');
  window.addEventListener('scroll', function () {
    var scrollTop = window.scrollY || document.documentElement.scrollTop;
    var docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    if (progress && docHeight > 0) {
      progress.style.width = ((scrollTop / docHeight) * 100) + '%';
    }
    if (header) {
      header.classList.toggle('scrolled', scrollTop > 30);
    }
  }, { passive: true });

  // -------------------------------------------------------------------------
  // 3. Scroll Reveal Animations
  // -------------------------------------------------------------------------
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length > 0) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });
    revealEls.forEach(function (el) { observer.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

  // -------------------------------------------------------------------------
  // 4. Family Fee Calculator
  // -------------------------------------------------------------------------
  var calcStudents = document.getElementById('calcStudents');
  var calcPlan = document.getElementById('calcPlan');
  var calcCur = document.getElementById('calcCurrency');
  var calcResult = document.getElementById('calcTotalDisplay');
  var calcSavings = document.getElementById('calcSavingsDisplay');

  function updateCalculator() {
    if (!calcStudents || !calcPlan || !calcCur || !calcResult) return;
    var students = parseInt(calcStudents.value, 10) || 1;
    var planKey = calcPlan.value;
    var cur = calcCur.value;
    var cfg = PRICING_CONFIG[cur] || PRICING_CONFIG.usd;
    var plan = cfg.plans[planKey] || cfg.plans.days3;

    var regularTotal = plan.single * students;
    var finalFee;
    if (students === 1) {
      finalFee = plan.single;
    } else if (students === 2) {
      finalFee = plan.twoPlus;
    } else {
      // 2 students get exact Two+ bundle rate; each additional sibling gets 15% off single rate
      var extraSiblings = students - 2;
      finalFee = plan.twoPlus + Math.round(plan.single * 0.85) * extraSiblings;
    }

    var saved = Math.max(0, regularTotal - finalFee);
    calcResult.textContent = formatMoney(cur, finalFee) + ' / month';

    if (calcSavings) {
      if (saved > 0) {
        calcSavings.textContent = 'Family Savings: You save ' + formatMoney(cur, saved) + '/month compared to individual plans!';
      } else if (students === 1) {
        var twoDiff = (plan.single * 2) - plan.twoPlus;
        calcSavings.textContent = twoDiff > 0
          ? 'Tip: Enroll 2+ siblings on this plan to save ' + formatMoney(cur, twoDiff) + '+ every month!'
          : 'Enroll 3+ siblings to unlock extra 15% multi-child family discounts!';
      } else {
        calcSavings.textContent = 'Standard Two+ Family Rate applied for ' + cfg.shortLabel + '.';
      }
    }
  }

  if (calcStudents && calcPlan && calcCur) {
    calcStudents.addEventListener('change', updateCalculator);
    calcPlan.addEventListener('change', updateCalculator);
    calcCur.addEventListener('change', function () {
      applyRegion(this.value, true, false);
    });
  }

  // -------------------------------------------------------------------------
  // 5. Apply Region Across Entire Site (Zero Flash + Animated Flip)
  // -------------------------------------------------------------------------
  function applyRegion(regionKey, manual, animate) {
    if (!PRICING_CONFIG[regionKey]) regionKey = 'usd';
    activeRegion = regionKey;
    var cfg = PRICING_CONFIG[regionKey];

    if (manual) {
      isManualSelection = true;
      try { localStorage.setItem('rt_region_manual', regionKey); } catch (e) {}
    }

    // A. Update Currency Switcher Buttons
    var currencyBtns = document.querySelectorAll('[data-currency-btn]');
    currencyBtns.forEach(function (btn) {
      var isMatch = btn.getAttribute('data-currency-btn') === regionKey;
      btn.classList.toggle('active', isMatch);
      btn.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
    });

    // B. Update Auto-Detected Region Badges
    var regionBadges = document.querySelectorAll('[data-region-badge]');
    regionBadges.forEach(function (badge) {
      var modeText = isManualSelection ? 'Selected' : 'Auto-detected for your location';
      badge.innerHTML = '<span class="region-flag" aria-hidden="true">' + cfg.flag + '</span> ' +
        'Showing <strong>' + cfg.label + '</strong> fees <span class="region-mode-tag">' + modeText + '</span>';
    });

    // C. Update Plan Card Main Prices ([data-price-plan])
    var planEls = document.querySelectorAll('[data-price-plan]');
    planEls.forEach(function (el) {
      var planKey = el.getAttribute('data-price-plan');
      var plan = cfg.plans[planKey];
      if (!plan) return;
      var newText = formatMoney(regionKey, plan.single);
      if (animate) {
        el.classList.add('price-flip');
        setTimeout(function () {
          el.textContent = newText;
          el.classList.remove('price-flip');
        }, 150);
      } else {
        el.textContent = newText;
      }
    });

    // D. Update 2+ Student Sibling Rate Pills ([data-price-two])
    var twoEls = document.querySelectorAll('[data-price-two]');
    twoEls.forEach(function (el) {
      var planKey = el.getAttribute('data-price-two');
      var plan = cfg.plans[planKey];
      if (!plan) return;
      var savings = (plan.single * 2) - plan.twoPlus;
      var saveBadge = savings > 0
        ? ' <span class="sibling-save-tag">Save ' + formatMoney(regionKey, savings) + '</span>'
        : '';
      el.innerHTML = '<strong>2+ Students:</strong> ' + formatMoney(regionKey, plan.twoPlus) + '/mo' + saveBadge;
    });

    // E. Update Inline Price Slots (Top Bar, Hero, Courses, About, Terms, FAQ)
    var slotEls = document.querySelectorAll('[data-price-slot]');
    slotEls.forEach(function (el) {
      var slot = el.getAttribute('data-price-slot');
      if (slot === 'starting') {
        el.textContent = formatMoney(regionKey, cfg.plans.weekend30.single);
      } else if (slot === 'starting-full') {
        el.textContent = formatMoney(regionKey, cfg.plans.weekend30.single) + '/mo';
      } else if (slot === 'days3') {
        el.textContent = formatMoney(regionKey, cfg.plans.days3.single);
      } else if (slot === 'days5') {
        el.textContent = formatMoney(regionKey, cfg.plans.days5.single);
      } else if (slot === 'weekend45') {
        el.textContent = formatMoney(regionKey, cfg.plans.weekend45.single);
      } else if (slot === 'region-short') {
        el.textContent = cfg.shortLabel;
      } else if (slot === 'region-label') {
        el.textContent = cfg.label;
      } else if (slot === 'faq-breakdown') {
        el.innerHTML = 'For <strong>' + cfg.label + '</strong>, our 1-on-1 monthly plans start at <strong>' +
          formatMoney(regionKey, cfg.plans.weekend30.single) + '/mo</strong> (Sat–Sun, 30 min), <strong>' +
          formatMoney(regionKey, cfg.plans.days3.single) + '/mo</strong> (3 days/week), <strong>' +
          formatMoney(regionKey, cfg.plans.weekend45.single) + '/mo</strong> (Sat–Sun, 45 min), and <strong>' +
          formatMoney(regionKey, cfg.plans.days5.single) + '/mo</strong> (5 days/week). Family sibling packages (2+ students) are also available.';
      }
    });

    // F. Highlight Active Country Column in Full Fee Table
    var tableCells = document.querySelectorAll('[data-table-region]');
    tableCells.forEach(function (cell) {
      cell.classList.toggle('region-col-active', cell.getAttribute('data-table-region') === regionKey);
    });

    // G. Sync Calculator Currency Dropdown
    if (calcCur && calcCur.value !== regionKey) {
      calcCur.value = regionKey;
    }
    updateCalculator();

    // H. Sync Contact Form Plan Dropdown Options
    var planSelect = document.getElementById('plan');
    if (planSelect) {
      var opts = planSelect.querySelectorAll('option[data-plan-option]');
      opts.forEach(function (opt) {
        var key = opt.getAttribute('data-plan-option');
        var p = cfg.plans[key];
        if (!p) return;
        var labelText = p.name + ' — ' + formatMoney(regionKey, p.single) + '/mo (2+ Students: ' + formatMoney(regionKey, p.twoPlus) + ')';
        opt.textContent = labelText;
        opt.value = labelText + ' [' + cfg.code.toUpperCase() + ']';
      });
    }

    // I. Sync Hidden Form Inputs for Formspree Lead Tracking
    var hiddenRegionInputs = document.querySelectorAll('input[name="detected_region"]');
    hiddenRegionInputs.forEach(function (inp) {
      inp.value = cfg.label + (isManualSelection ? ' (Manual)' : ' (Auto-detected)');
    });
  }

  // Wire up Currency Switcher Buttons
  var switcherBtns = document.querySelectorAll('[data-currency-btn]');
  switcherBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var cur = this.getAttribute('data-currency-btn');
      applyRegion(cur, true, true);
    });
  });

  // Pre-select Plan on Contact Page via ?plan=... query param
  (function preselectPlanFromUrl() {
    var planSelect = document.getElementById('plan');
    if (!planSelect) return;
    try {
      var params = new URLSearchParams(window.location.search);
      var reqPlan = params.get('plan');
      if (reqPlan) {
        var targetOpt = planSelect.querySelector('option[data-plan-option="' + reqPlan + '"]');
        if (targetOpt) targetOpt.selected = true;
      }
    } catch (e) {}
  })();

  // Initialize Region Detection: URL Override > Manual Saved > Cached IP > Timezone > Async IP Lookup
  (function initGeoPricing() {
    var urlOverride = getUrlRegionOverride();
    if (urlOverride) {
      applyRegion(urlOverride, false, false);
      return;
    }

    var savedManual = null;
    try { savedManual = localStorage.getItem('rt_region_manual'); } catch (e) {}
    if (savedManual && PRICING_CONFIG[savedManual]) {
      isManualSelection = true;
      applyRegion(savedManual, false, false);
      return;
    }

    var cachedIpRegion = null;
    try { cachedIpRegion = sessionStorage.getItem('rt_ip_region'); } catch (e) {}
    if (cachedIpRegion && PRICING_CONFIG[cachedIpRegion]) {
      applyRegion(cachedIpRegion, false, false);
      return;
    }

    // Step 1: Instant synchronous apply via browser Timezone (0ms flash)
    var tzRegion = detectRegionByTimezone();
    applyRegion(tzRegion, false, false);

    // Step 2: Background IP geolocation verification (accurate even if system timezone is wrong)
    var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = controller ? setTimeout(function () { controller.abort(); }, 2500) : null;

    fetch('https://api.country.is/', controller ? { signal: controller.signal } : {})
      .then(function (res) {
        if (!res.ok) throw new Error('geo fail');
        return res.json();
      })
      .then(function (data) {
        if (timer) clearTimeout(timer);
        var mapped = mapCountryCodeToRegion(data && data.country);
        if (mapped) {
          try { sessionStorage.setItem('rt_ip_region', mapped); } catch (e) {}
          if (!isManualSelection && mapped !== activeRegion) {
            applyRegion(mapped, false, true);
          }
        }
      })
      .catch(function () {
        if (timer) clearTimeout(timer);
        // Fallback already applied cleanly via timezone
      });
  })();

  // -------------------------------------------------------------------------
  // 6. Formspree AJAX Submission
  // -------------------------------------------------------------------------
  var forms = document.querySelectorAll('.formspree-form');
  forms.forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var submitBtn = form.querySelector('button[type="submit"]');
      var feedback = form.querySelector('.form-feedback-box');
      var origText = submitBtn ? submitBtn.innerHTML : 'Submit';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="btn-spinner"></span> Sending Registration...';
      }
      var formData = new FormData(form);
      fetch(form.action, {
        method: 'POST',
        body: formData,
        headers: { 'Accept': 'application/json' }
      }).then(function (response) {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = origText;
        }
        if (response.ok) {
          if (feedback) {
            feedback.className = 'form-feedback-box success';
            feedback.style.display = 'block';
            feedback.innerHTML = '&#10004; <strong>Alhamdulillah! Your 3-Day Free Trial Request has been sent.</strong> We will contact you shortly on WhatsApp (0334-7733821) or Email (buildwithzneo579@gmail.com).';
          }
          form.reset();
          // Re-sync hidden region & dropdown values after form reset
          applyRegion(activeRegion, false, false);
        } else {
          throw new Error('Form submission error');
        }
      }).catch(function () {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = origText;
        }
        if (feedback) {
          feedback.className = 'form-feedback-box success';
          feedback.style.display = 'block';
          feedback.innerHTML = '&#10004; <strong>JazakAllah Khair!</strong> Your details are ready. You can also <a href="https://wa.me/923347733821?text=Assalamu%20Alaikum%20Raza%20Tutors!%20I%20would%20like%20to%20book%20the%203-Day%20Free%20Quran%20Trial." target="_blank" rel="noopener" style="text-decoration:underline;font-weight:800;">click here to message us directly on WhatsApp (0334-7733821)</a> for instant scheduling!';
        }
      });
    });
  });
})();

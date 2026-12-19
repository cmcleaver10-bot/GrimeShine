/* ==========================================================================
   Grime To Shine Power Washing — Interactive Mockup Script
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initHeaderScroll();
  initMobileMenu();
  initBeforeAfterSlider();
  initLiveHours();
  initServiceQuickSelect();
  initQuoteForm();
  initScrollReveal();

  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
});

/* ---------- Sticky Header Shadow ---------- */
function initHeaderScroll() {
  const header = document.querySelector('.site-header');
  if (!header) return;
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 12);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* ---------- Mobile Navigation Drawer ---------- */
function initMobileMenu() {
  const toggle = document.getElementById('menuToggle');
  const menu = document.getElementById('mobileMenu');
  if (!toggle || !menu) return;

  const setOpen = (isOpen) => {
    menu.classList.toggle('open', isOpen);
    menu.setAttribute('aria-hidden', String(!isOpen));
    toggle.setAttribute('aria-expanded', String(isOpen));
    toggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
    document.body.style.overflow = isOpen ? 'hidden' : '';
  };

  toggle.addEventListener('click', () => {
    setOpen(!menu.classList.contains('open'));
  });

  menu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setOpen(false));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('open')) setOpen(false);
  });
}

/* ---------- Interactive Before / After Slider ---------- */
function initBeforeAfterSlider() {
  const slider = document.getElementById('baSlider');
  const beforeLayer = document.getElementById('baBeforeLayer');
  const handle = document.getElementById('baHandle');
  if (!slider || !beforeLayer || !handle) return;

  let pct = 50;
  let dragging = false;

  const setPosition = (nextPct) => {
    pct = Math.max(4, Math.min(96, nextPct));
    beforeLayer.style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
    handle.style.left = `${pct}%`;
    handle.setAttribute('aria-valuenow', String(Math.round(pct)));
  };

  const updateFromClientX = (clientX) => {
    const rect = slider.getBoundingClientRect();
    const raw = ((clientX - rect.left) / rect.width) * 100;
    setPosition(raw);
  };

  slider.addEventListener('pointerdown', (e) => {
    dragging = true;
    slider.classList.add('dragging');
    slider.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  });

  slider.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    updateFromClientX(e.clientX);
  });

  const endDrag = (e) => {
    if (!dragging) return;
    dragging = false;
    slider.classList.remove('dragging');
    if (e && slider.hasPointerCapture(e.pointerId)) {
      slider.releasePointerCapture(e.pointerId);
    }
  };

  slider.addEventListener('pointerup', endDrag);
  slider.addEventListener('pointercancel', endDrag);

  handle.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setPosition(pct - 5);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setPosition(pct + 5);
    }
  });

  // Gentle intro sweep so visitors notice it's draggable
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let start = null;
    const animateHint = (ts) => {
      if (!start) start = ts;
      const elapsed = ts - start;
      if (dragging || elapsed > 1800) {
        if (!dragging && elapsed > 1800) setPosition(50);
        return;
      }
      const wave = Math.sin((elapsed / 1800) * Math.PI * 2) * 10;
      setPosition(50 + wave);
      requestAnimationFrame(animateHint);
    };
    setTimeout(() => requestAnimationFrame(animateHint), 650);
  }
}

/* ---------- Live Business Hours Badge (America/New_York) ---------- */
function initLiveHours() {
  const badge = document.getElementById('openBadge');
  const heroText = document.getElementById('heroStatusText');
  const heroDot = document.getElementById('heroStatusDot');
  const rows = document.querySelectorAll('#hoursList li');
  if (!badge) return;

  // 0=Sun, 1=Mon, 2=Tue, 3=Wed, 4=Thu(Closed*), 5=Fri, 6=Sat
  const schedule = {
    0: null,
    1: { open: 8, close: 17 },
    2: { open: 8, close: 17 },
    3: { open: 8, close: 17 },
    4: null,
    5: { open: 8, close: 17 },
    6: null
  };

  try {
    const now = new Date();
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/New_York',
      weekday: 'short',
      hour: 'numeric',
      minute: 'numeric',
      hour12: false
    }).formatToParts(now);

    const weekdayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    const wd = parts.find((p) => p.type === 'weekday')?.value || 'Mon';
    const hr = parseInt(parts.find((p) => p.type === 'hour')?.value || '12', 10) % 24;
    const min = parseInt(parts.find((p) => p.type === 'minute')?.value || '0', 10);

    const dayIdx = weekdayMap[wd] ?? 1;
    const hours = schedule[dayIdx];
    const currentDec = hr + min / 60;
    const isOpen = Boolean(hours && currentDec >= hours.open && currentDec < hours.close);

    rows.forEach((li) => {
      li.classList.toggle('today', Number(li.dataset.day) === dayIdx);
    });

    if (isOpen) {
      badge.textContent = 'Open Now';
      badge.classList.remove('closed');
      if (heroText) heroText.textContent = 'Open Today Until 5 PM • Elverson, PA';
      if (heroDot) heroDot.classList.remove('closed');
    } else {
      badge.textContent = 'Closed Now';
      badge.classList.add('closed');
      if (heroText) heroText.textContent = 'Accepting Online Quotes • Elverson, PA';
      if (heroDot) heroDot.classList.add('closed');
    }
  } catch {
    badge.textContent = 'Mon–Wed & Fri';
  }
}

/* ---------- Service Card Quick-Select into Quote Form ---------- */
function initServiceQuickSelect() {
  document.querySelectorAll('[data-select-service]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const targetService = btn.getAttribute('data-select-service');
      if (!targetService) return;

      const checkbox = Array.from(document.querySelectorAll('#serviceChips input[type="checkbox"]'))
        .find((input) => input.value === targetService);

      if (checkbox) {
        checkbox.checked = true;
      }

      if (btn.tagName === 'BUTTON') {
        e.preventDefault();
        const quoteSection = document.getElementById('quote');
        if (quoteSection) {
          quoteSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        setTimeout(() => document.getElementById('fullName')?.focus(), 550);
      }
    });
  });
}

/* ---------- Quote Form Validation & Mockup Submission ---------- */
function initQuoteForm() {
  const form = document.getElementById('quoteForm');
  const errorBox = document.getElementById('formError');
  const successBox = document.getElementById('quoteSuccess');
  const summaryBox = document.getElementById('successSummary');
  const resetBtn = document.getElementById('resetQuoteBtn');
  const propInput = document.getElementById('propertyType');
  const propButtons = document.querySelectorAll('.prop-btn');

  if (!form || !successBox || !summaryBox) return;

  // Property type pill toggle
  propButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      propButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      if (propInput) propInput.value = btn.dataset.prop || 'Residential';
    });
  });

  // Gentle US phone formatter
  const phoneInput = document.getElementById('phone');
  if (phoneInput) {
    phoneInput.addEventListener('input', () => {
      const digits = phoneInput.value.replace(/\D/g, '').slice(0, 10);
      if (digits.length >= 7) {
        phoneInput.value = `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
      } else if (digits.length >= 4) {
        phoneInput.value = `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
      } else {
        phoneInput.value = digits;
      }
    });
  }

  const showError = (msg) => {
    if (!errorBox) return;
    errorBox.textContent = msg;
    errorBox.classList.add('show');
  };

  const clearError = () => {
    if (!errorBox) return;
    errorBox.textContent = '';
    errorBox.classList.remove('show');
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    clearError();

    const name = (document.getElementById('fullName')?.value || '').trim();
    const phone = (document.getElementById('phone')?.value || '').trim();
    const email = (document.getElementById('email')?.value || '').trim();
    const location = (document.getElementById('location')?.value || '').trim();
    const details = (document.getElementById('details')?.value || '').trim();
    const propertyType = propInput?.value || 'Residential';
    const services = Array.from(form.querySelectorAll('input[name="services"]:checked')).map((el) => el.value);

    if (!name) return showError('Please enter your name so we know who to reach.');
    if (phone.replace(/\D/g, '').length < 10) return showError('Please enter a valid 10-digit phone number.');
    if (!location) return showError('Please enter your town or ZIP code.');
    if (services.length === 0) return showError('Please pick at least one service.');

    summaryBox.innerHTML = '';
    const rows = [
      ['Name', name],
      ['Phone', phone],
      ...(email ? [['Email', email]] : []),
      ['Location', location],
      ['Property Type', propertyType],
      ['Services', services.join(', ')],
      ...(details ? [['Notes', details]] : [])
    ];

    rows.forEach(([label, value]) => {
      const p = document.createElement('p');
      const strong = document.createElement('strong');
      strong.textContent = `${label}: `;
      p.appendChild(strong);
      p.appendChild(document.createTextNode(value));
      summaryBox.appendChild(p);
    });

    form.style.display = 'none';
    successBox.classList.add('show');
    successBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  resetBtn?.addEventListener('click', () => {
    form.reset();
    clearError();
    propButtons.forEach((b) => b.classList.toggle('active', b.dataset.prop === 'Residential'));
    if (propInput) propInput.value = 'Residential';
    successBox.classList.remove('show');
    form.style.display = '';
  });
}

/* ---------- Subtle Scroll Reveal ---------- */
function initScrollReveal() {
  const items = document.querySelectorAll('.reveal');
  if (!items.length) return;

  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    items.forEach((el) => el.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
  );

  items.forEach((el) => observer.observe(el));
}

// ============ Digital Transformation (Stackly) — shared behaviour ============

document.addEventListener('DOMContentLoaded', () => {

  const hasGSAP = typeof window.gsap !== 'undefined';
  if (hasGSAP && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

  // ---------------- Mobile nav toggle ----------------
  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelector('.nav-links');

  function closeMobileMenu() {
    if (!toggle || !links) return;
    links.classList.remove('open');
    toggle.classList.remove('active');
    toggle.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('menu-open');
  }
  function openMobileMenu() {
    if (!toggle || !links) return;
    links.classList.add('open');
    toggle.classList.add('active');
    toggle.setAttribute('aria-expanded', 'true');
    document.body.classList.add('menu-open');
  }

  if (toggle && links) {
    toggle.setAttribute('type', 'button');
    toggle.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const isOpen = links.classList.contains('open');
      if (isOpen) closeMobileMenu(); else openMobileMenu();
    });

    // Close when a link inside the menu is tapped
    links.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMobileMenu));

    // Close on outside tap/click
    document.addEventListener('click', (e) => {
      if (!links.classList.contains('open')) return;
      if (links.contains(e.target) || toggle.contains(e.target)) return;
      closeMobileMenu();
    });

    // Close on Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMobileMenu();
    });

    // Reset state if the viewport is resized back to desktop width
    window.addEventListener('resize', () => {
      if (window.innerWidth > 920) closeMobileMenu();
    });
  }

  // ---------------- Dashboard: mobile hamburger for the sidebar ----------------
  const dashSide = document.querySelector('.dash-side');
  const dashToggle = document.querySelector('.dash-toggle');
  const dashOverlay = document.querySelector('.dash-overlay');

  function closeDashMenu() {
    if (!dashSide || !dashToggle) return;
    dashSide.classList.remove('open');
    dashToggle.classList.remove('active');
    dashToggle.setAttribute('aria-expanded', 'false');
    dashOverlay && dashOverlay.classList.remove('open');
    document.body.classList.remove('menu-open');
  }
  function openDashMenu() {
    if (!dashSide || !dashToggle) return;
    dashSide.classList.add('open');
    dashToggle.classList.add('active');
    dashToggle.setAttribute('aria-expanded', 'true');
    dashOverlay && dashOverlay.classList.add('open');
    document.body.classList.add('menu-open');
  }
  if (dashSide && dashToggle) {
    dashToggle.setAttribute('type', 'button');
    dashToggle.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      dashSide.classList.contains('open') ? closeDashMenu() : openDashMenu();
    });
    dashOverlay && dashOverlay.addEventListener('click', closeDashMenu);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeDashMenu(); });
    window.addEventListener('resize', () => { if (window.innerWidth > 860) closeDashMenu(); });
  }

  // ---------------- Dashboard: sidebar menu -> switch panels ----------------
  // Every dashboard nav link (Projects, Team, Timesheet, Profile, etc.) shows
  // its own panel instead of doing nothing / jumping to a dead anchor.
  const dashNavLinks = document.querySelectorAll('.dash-nav a[data-page]');
  const dashPages = document.querySelectorAll('.dash-page');
  if (dashNavLinks.length && dashPages.length) {
    function showDashPage(pageId, { updateHash = true } = {}) {
      let matched = false;
      dashPages.forEach(p => {
        const isMatch = p.getAttribute('data-page') === pageId;
        p.hidden = !isMatch;
        if (isMatch) matched = true;
      });
      if (!matched) { dashPages[0].hidden = false; pageId = dashPages[0].getAttribute('data-page'); }
      dashNavLinks.forEach(a => a.classList.toggle('active', a.getAttribute('data-page') === pageId));
      if (updateHash) history.replaceState(null, '', '#' + pageId);
      const main = document.querySelector('.dash-main');
      if (main) main.scrollTo({ top: 0, behavior: 'smooth' });
    }
    dashNavLinks.forEach(a => {
      a.addEventListener('click', (e) => {
        e.preventDefault();
        showDashPage(a.getAttribute('data-page'));
        closeDashMenu();
      });
    });
    const initial = (location.hash || '').replace('#', '');
    showDashPage(initial || dashNavLinks[0].getAttribute('data-page'), { updateHash: !!initial });
  }

  // ---------------- Dashboard logo: reload dashboard, don't go to home ----------------
  // Once signed in, clicking the Stackly mark in the dashboard sidebar/mobile
  // bar should refresh the dashboard itself, not send the user back out to
  // the public marketing site.
  document.querySelectorAll('.dash-logo').forEach(a => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      window.location.reload();
    });
  });

  // ---------------- Active nav link (header + footer) ----------------
  const path = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a, .footer-grid a[href]').forEach(a => {
    const href = a.getAttribute('href');
    if (href === path) a.classList.add('active');
  });

  // ---------------- FAQ accordion ----------------
  document.querySelectorAll('.faq-item').forEach(item => {
    const q = item.querySelector('.faq-q');
    if (!q) return;
    q.setAttribute('role', 'button');
    q.setAttribute('tabindex', '0');
    const toggleItem = () => {
      const isOpen = item.classList.contains('open');
      item.closest('.faq-list')?.querySelectorAll('.faq-item.open').forEach(el => { if (el !== item) el.classList.remove('open'); });
      item.classList.toggle('open', !isOpen);
    };
    q.addEventListener('click', toggleItem);
    q.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleItem(); }
    });
  });

  // ---------------- Placeholder buttons/links -> 404 page ----------------
  // Any button or link that doesn't actually go anywhere real yet (href="#",
  // href="#section" with no matching in-page section, etc.) sends the visitor
  // to a real 404 page instead of doing nothing or silently jumping to top.
  const onErrorPage = /(^|\/)404\.html$/.test(location.pathname);
  document.querySelectorAll('a[href="#"], a[href^="#"]').forEach(a => {
    if (a.closest('.faq-q')) return; // accordion toggles aren't navigation
    if (a.closest('.dash-nav')) return; // dashboard sidebar links switch panels, handled separately
    if (a.classList.contains('dash-panel-link')) return; // "View all" shortcuts, handled separately
    if (a.classList.contains('dash-logo')) return; // dashboard logo reloads in place, handled separately
    const href = a.getAttribute('href');
    const targetId = href.length > 1 ? href.slice(1) : null;
    if (targetId && document.getElementById(targetId)) return; // real in-page anchor, leave it working

    const isSocialIcon = a.closest('.social-icons, .footer-social, .nav-social');
    if (isSocialIcon && !onErrorPage) {
      // Social links aren't wired up to real profiles yet. Don't send
      // visitors away from real content pages to an error page over it —
      // just no-op there. (On the 404 page itself it's harmless, so leave
      // the normal placeholder behaviour in place below.)
      a.addEventListener('click', (e) => e.preventDefault());
      return;
    }

    a.addEventListener('click', (e) => {
      e.preventDefault();
      window.location.href = '404.html';
    });
  });

  // ---------------- Footer newsletter (validated) ----------------
  document.querySelectorAll('.newsletter-mini').forEach(form => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = form.querySelector('input[type="email"]');
      if (!input) return;
      const value = input.value.trim();
      const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
      if (!isValid) {
        input.style.borderColor = '#B3423D';
        input.placeholder = 'Enter a valid email';
        input.value = '';
        input.focus();
        return;
      }
      // Validated - this form isn't wired to a real backend yet.
      window.location.href = '404.html';
    });
  });

  // ---------------- Name fields: letters only, no digits/special chars ----------------
  // Applies to any input marked data-name-field (e.g. "Full name" on the
  // contact and signup forms). Filters out disallowed characters as the
  // person types, and blocks form submission if any slip through (e.g. paste).
  const NAME_ALLOWED = /^[A-Za-z\u00C0-\u024F\s'-]*$/;
  document.querySelectorAll('input[data-name-field]').forEach(input => {
    input.addEventListener('input', () => {
      if (!NAME_ALLOWED.test(input.value)) {
        input.value = input.value.replace(/[^A-Za-z\u00C0-\u024F\s'-]/g, '');
      }
    });
  });

  // ---------------- Generic contact/simple forms (validated) ----------------
  document.querySelectorAll('form[data-simple-form]').forEach(form => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const note = form.querySelector('.form-note');
      let valid = true;

      form.querySelectorAll('input[required], textarea[required]').forEach(input => {
        const field = input.closest('.field');
        const errorEl = field ? field.querySelector('.error-msg') : null;
        let ok = input.value.trim().length > 0;
        let message = 'This field is required';
        if (ok && input.type === 'email') {
          ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());
          message = 'Enter a valid email address';
        }
        if (ok && input.hasAttribute('data-name-field')) {
          ok = NAME_ALLOWED.test(input.value.trim());
          message = 'Only letters, spaces, apostrophes, and hyphens allowed';
        }
        if (!ok) {
          if (field) field.classList.add('has-error');
          if (errorEl) errorEl.textContent = message;
          valid = false;
        } else if (field) {
          field.classList.remove('has-error');
        }
      });

      if (!valid) {
        if (note) {
          note.textContent = 'Please fix the highlighted fields before sending.';
          note.classList.remove('ok'); note.classList.add('bad', 'show');
        }
        return;
      }

      // Validated - this form isn't wired to a real backend yet.
      window.location.href = '404.html';
    });

    // Clear the error state for a field as soon as it becomes valid again
    form.querySelectorAll('input, textarea').forEach(input => {
      input.addEventListener('input', () => {
        const field = input.closest('.field');
        if (field && field.classList.contains('has-error') && input.value.trim().length > 0) {
          field.classList.remove('has-error');
        }
      });
    });
  });

  // ---------------- Cursor-follow glow: cards, panels, stages, etc ----------------
  const glowTargets = document.querySelectorAll('.card, .panel, .stat-card, .stage, .person, .xshift, .post-card, .quote-card, .task-row');
  glowTargets.forEach(el => {
    el.classList.add('glow-target');
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--gx', ((e.clientX - r.left) / r.width * 100) + '%');
      el.style.setProperty('--gy', ((e.clientY - r.top) / r.height * 100) + '%');
    });
  });

  // ---------------- Cursor-follow spotlight per section ----------------
  const lightSections = document.querySelectorAll('.section, .hero, .page-hero, .cta-band');
  lightSections.forEach(sec => {
    sec.classList.add('light-section');
    sec.addEventListener('mousemove', (e) => {
      const r = sec.getBoundingClientRect();
      sec.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100) + '%');
      sec.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100) + '%');
    });
  });

  // ---------------- Ambient floating glows on dark sections ----------------
  function addAmbientGlows() {
    document.querySelectorAll('.hero, .page-hero, .cta-band, .section.on-dark').forEach(sec => {
      if (sec.querySelector('.ambient-glow')) return;
      const a = document.createElement('div'); a.className = 'ambient-glow amber'; a.setAttribute('aria-hidden', 'true');
      const c = document.createElement('div'); c.className = 'ambient-glow cyan'; c.setAttribute('aria-hidden', 'true');
      sec.prepend(c); sec.prepend(a);
      if (hasGSAP) {
        gsap.to(a, { x: 40, y: -30, duration: 9, repeat: -1, yoyo: true, ease: 'sine.inOut' });
        gsap.to(c, { x: -50, y: 30, duration: 11, repeat: -1, yoyo: true, ease: 'sine.inOut' });
      }
    });
  }
  addAmbientGlows();

  // ---------------- Animated stat/metric bars (fallback + GSAP) ----------------
  function animateFills() {
    const fills = document.querySelectorAll('.xshift .fill[data-fill]');
    if (hasGSAP && window.ScrollTrigger) {
      fills.forEach(el => {
        const target = el.getAttribute('data-fill') || '0';
        ScrollTrigger.create({
          trigger: el, start: 'top 90%',
          onEnter: () => gsap.to(el, { width: target + '%', duration: 1.3, ease: 'power2.out' })
        });
      });
    } else if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach(e => {
          if (e.isIntersecting) {
            e.target.style.width = (e.target.getAttribute('data-fill') || '0') + '%';
            io.unobserve(e.target);
          }
        });
      }, { threshold: 0.4 });
      fills.forEach(el => io.observe(el));
    } else {
      fills.forEach(el => { el.style.width = (el.getAttribute('data-fill') || '0') + '%'; });
    }
  }

  // ---------------- Scroll reveals (GSAP ScrollTrigger, staggered children) ----------------
  function initScrollReveals() {
    const revealEls = document.querySelectorAll('.reveal');
    if (!revealEls.length) return;

    if (hasGSAP && window.ScrollTrigger) {
      revealEls.forEach(el => {
        const children = el.querySelectorAll('.card, .post-card, .stage, .person, .stat-card, .quote-card');
        if (children.length > 1) {
          gsap.set(children, { opacity: 0, y: 32 });
          ScrollTrigger.create({
            trigger: el, start: 'top 85%',
            onEnter: () => gsap.to(children, { opacity: 1, y: 0, duration: .7, stagger: .09, ease: 'power2.out' })
          });
        } else {
          gsap.set(el, { opacity: 0, y: 26 });
          ScrollTrigger.create({
            trigger: el, start: 'top 88%',
            onEnter: () => gsap.to(el, { opacity: 1, y: 0, duration: .8, ease: 'power2.out' })
          });
        }
      });
    } else {
      revealEls.forEach(el => el.classList.add('in'));
    }

    // Safety net: if a reveal element's animation never fires (e.g. the GSAP
    // CDN is blocked or slow), force it visible after a short delay so text
    // never gets stuck invisible.
    setTimeout(() => {
      revealEls.forEach(el => { el.style.opacity = 1; el.style.transform = 'none'; });
    }, 2000);
  }

  // ---------------- Hero / page-hero entrance timeline ----------------
  function heroIntro() {
    const hero = document.querySelector('.hero, .page-hero');
    if (!hero || !hasGSAP) return;
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.from(hero.querySelectorAll('.crumbs, .eyebrow, h1, .lede'), { y: 26, opacity: 0, duration: .8, stagger: .12 })
      .from(hero.querySelectorAll('.hero-cta .btn'), { y: 16, opacity: 0, duration: .55, stagger: .1 }, '-=.35')
      .from(hero.querySelectorAll('.hero-stats > div'), { y: 16, opacity: 0, duration: .55, stagger: .08 }, '-=.3');
    const morph = hero.querySelector('.morph');
    if (morph) tl.from(morph, { opacity: 0, x: 30, duration: .9 }, '-=.9');
  }

  // ---------------- Nav entrance ----------------
  function navIntro() {
    if (!hasGSAP) return;
    const nav = document.querySelector('.nav');
    if (nav) gsap.from(nav, { y: -20, opacity: 0, duration: .6, ease: 'power2.out', clearProps: 'transform' });
  }

  // ---------------- Dashboard entrance (stat cards / panels) ----------------
  function dashIntro() {
    if (!hasGSAP) return;
    const stats = document.querySelectorAll('.stat-card');
    const panels = document.querySelectorAll('.panel');
    if (stats.length) gsap.from(stats, { y: 20, opacity: 0, duration: .6, stagger: .08, ease: 'power2.out', delay: .1 });
    if (panels.length) gsap.from(panels, { y: 20, opacity: 0, duration: .6, stagger: .1, ease: 'power2.out', delay: .3 });
  }

  // ---------------- Preloader ----------------
  function runPreloader(done) {
    const pre = document.getElementById('preloader');
    if (!pre) { done(); return; }

    // Hard safety net: no matter what happens with GSAP/CDN/animations,
    // the preloader is guaranteed to be removed so it can never block the page.
    let finished = false;
    function finish() {
      if (finished) return;
      finished = true;
      pre.style.display = 'none';
      document.body.classList.remove('loading');
      done();
    }
    const safetyTimer = setTimeout(finish, 4000);

    if (!hasGSAP) { finish(); return; }

    document.body.classList.add('loading');
    const logo = pre.querySelector('.preloader-logo');
    const fill = pre.querySelector('.preloader-fill');
    const tag = pre.querySelector('.preloader-tag');

    try {
      const tl = gsap.timeline({
        onComplete: () => { clearTimeout(safetyTimer); finish(); }
      });
      tl.to(logo, { opacity: 1, scale: 1, duration: .55, ease: 'back.out(1.6)' })
        .to(tag, { opacity: 1, duration: .4 }, '-=.2')
        .to(fill, { width: '100%', duration: 1, ease: 'power1.inOut' }, '-=.15')
        .to(pre, { opacity: 0, duration: .5, ease: 'power1.inOut' }, '+=.1');
    } catch (e) {
      clearTimeout(safetyTimer);
      finish();
    }
  }

  animateFills();
  navIntro();
  dashIntro();
  runPreloader(() => {
    heroIntro();
    initScrollReveals();
  });
});

/**
 * PORTFOLIO — script.js
 * Author: Alex Morgan
 * Description: Pure JS for loader, cursor, navbar, scroll reveal,
 * counter animation, skill bars, nav highlight, and form validation.
 */

'use strict';

/* ============================================================
   1. LOADER
============================================================ */
(function initLoader() {
  const loader = document.getElementById('loader');
  if (!loader) return;

  // Remove loader after CSS fill animation completes (~1.4s)
  window.addEventListener('load', () => {
    setTimeout(() => {
      loader.classList.add('done');
      // Trigger hero animations once loader is gone
      document.querySelectorAll('.hero .reveal-up').forEach(el => el.classList.add('visible'));
    }, 1600);
  });
})();


/* ============================================================
   2. CUSTOM CURSOR
============================================================ */
(function initCursor() {
  const cursor   = document.getElementById('cursor');
  const follower = document.getElementById('cursor-follower');
  if (!cursor || !follower) return;
  if (window.matchMedia('(hover: none)').matches) return;

  let mouseX = 0, mouseY = 0;
  let followerX = 0, followerY = 0;
  let rafId;

  // Update cursor position instantly
  document.addEventListener('mousemove', e => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    cursor.style.left = mouseX + 'px';
    cursor.style.top  = mouseY + 'px';
  });

  // Smooth follower with lerp
  function animateFollower() {
    followerX += (mouseX - followerX) * 0.12;
    followerY += (mouseY - followerY) * 0.12;
    follower.style.left = followerX + 'px';
    follower.style.top  = followerY + 'px';
    rafId = requestAnimationFrame(animateFollower);
  }
  animateFollower();

  // Hover effect on interactive elements
  const hoverTargets = 'a, button, .skill-card, .project-card, .tech-pill, .tag, .float-card';
  document.addEventListener('mouseover', e => {
    if (e.target.closest(hoverTargets)) document.body.classList.add('cursor-hover');
  });
  document.addEventListener('mouseout', e => {
    if (e.target.closest(hoverTargets)) document.body.classList.remove('cursor-hover');
  });

  // Hide cursor when it leaves the window
  document.addEventListener('mouseleave', () => {
    cursor.style.opacity   = '0';
    follower.style.opacity = '0';
  });
  document.addEventListener('mouseenter', () => {
    cursor.style.opacity   = '1';
    follower.style.opacity = '1';
  });
})();


/* ============================================================
   3. STICKY NAVBAR
============================================================ */
(function initNavbar() {
  const navbar   = document.getElementById('navbar');
  const toggle   = document.getElementById('navToggle');
  const mobileNav = document.getElementById('navMobile');
  if (!navbar) return;

  // Add .scrolled class when page is scrolled
  const onScroll = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 20);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // run on init

  // Mobile toggle
  if (toggle && mobileNav) {
    toggle.addEventListener('click', () => {
      const isOpen = mobileNav.classList.toggle('open');
      toggle.classList.toggle('open', isOpen);
      toggle.setAttribute('aria-expanded', isOpen);
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    // Close mobile nav when a link is clicked
    mobileNav.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        mobileNav.classList.remove('open');
        toggle.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });
  }

  // Close mobile nav on outside click
  document.addEventListener('click', e => {
    if (mobileNav && mobileNav.classList.contains('open')) {
      if (!navbar.contains(e.target)) {
        mobileNav.classList.remove('open');
        toggle.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      }
    }
  });
})();


/* ============================================================
   4. ACTIVE NAV LINK ON SCROLL
============================================================ */
(function initActiveNav() {
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');
  if (!navLinks.length || !sections.length) return;

  const setActive = () => {
    const scrollPos = window.scrollY + window.innerHeight * 0.35;
    let current = '';

    sections.forEach(section => {
      if (section.offsetTop <= scrollPos) {
        current = section.id;
      }
    });

    navLinks.forEach(link => {
      const href = link.getAttribute('href')?.replace('#', '');
      link.classList.toggle('active', href === current);
    });
  };

  window.addEventListener('scroll', setActive, { passive: true });
  setActive();
})();


/* ============================================================
   5. SCROLL REVEAL — Intersection Observer
============================================================ */
(function initScrollReveal() {
  // Elements that should reveal on scroll (except hero ones handled separately)
  const revealEls = document.querySelectorAll(
    '.reveal-up:not(.hero *), .reveal-left, .reveal-right'
  );

  if (!revealEls.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target); // animate once
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px'
    }
  );

  revealEls.forEach(el => observer.observe(el));
})();


/* ============================================================
   6. COUNTER ANIMATION — Hero stats
============================================================ */
(function initCounters() {
  const counters = document.querySelectorAll('[data-count]');
  if (!counters.length) return;

  const easeOutQuart = t => 1 - Math.pow(1 - t, 4);
  const duration = 2000; // ms

  const animateCounter = (el, target) => {
    const start = performance.now();

    const tick = (now) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const value = Math.round(easeOutQuart(progress) * target);
      el.textContent = value + (el.dataset.suffix || '');

      if (progress < 1) requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
  };

  // Trigger when hero stats become visible (after loader)
  const heroStats = document.querySelector('.hero-stats');
  if (!heroStats) return;

  let triggered = false;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !triggered) {
        triggered = true;
        counters.forEach(el => {
          const target = parseInt(el.dataset.count, 10);
          animateCounter(el, target);
        });
        observer.disconnect();
      }
    });
  }, { threshold: 0.5 });

  // Also trigger when loader is done
  const loader = document.getElementById('loader');
  if (loader) {
    const loaderCheck = setInterval(() => {
      if (loader.classList.contains('done') && !triggered) {
        triggered = true;
        clearInterval(loaderCheck);
        counters.forEach(el => {
          const target = parseInt(el.dataset.count, 10);
          animateCounter(el, target);
        });
      }
    }, 200);
  }

  observer.observe(heroStats);
})();


/* ============================================================
   7. SKILL BARS — animate on scroll into view
============================================================ */
(function initSkillBars() {
  const bars = document.querySelectorAll('.skill-fill');
  if (!bars.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const bar = entry.target;
          const targetWidth = bar.dataset.width || '0';
          // Small delay so the card reveal animation finishes first
          setTimeout(() => {
            bar.style.width = targetWidth + '%';
          }, 200);
          observer.unobserve(bar);
        }
      });
    },
    { threshold: 0.4 }
  );

  bars.forEach(bar => observer.observe(bar));
})();


/* ============================================================
   8. SMOOTH SCROLL — anchor links
============================================================ */
(function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const targetId = anchor.getAttribute('href');
      if (targetId === '#') return;

      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();

      const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 72;
      const targetPos = target.getBoundingClientRect().top + window.scrollY - navH;

      window.scrollTo({ top: targetPos, behavior: 'smooth' });
    });
  });
})();


/* ============================================================
   9. CONTACT FORM — validation & submit
============================================================ */
(function initContactForm() {
  const form      = document.getElementById('contactForm');
  const submitBtn = document.getElementById('submitBtn');
  const success   = document.getElementById('formSuccess');
  if (!form) return;

  // Validate a single field; returns error message or ''
  const validateField = (input) => {
    const val = input.value.trim();
    const name = input.name;

    if (!val) return 'This field is required.';

    if (name === 'email') {
      // Simple email regex
      const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRe.test(val)) return 'Please enter a valid email address.';
    }

    if (name === 'message' && val.length < 20) {
      return 'Your message should be at least 20 characters.';
    }

    return '';
  };

  // Show / clear error for a field
  const setError = (input, msg) => {
    const group = input.closest('.form-group');
    const errEl = group?.querySelector('.form-error');
    if (!errEl) return;

    errEl.textContent = msg;
    input.classList.toggle('error', !!msg);
  };

  // Live validation on blur
  form.querySelectorAll('input, textarea').forEach(input => {
    input.addEventListener('blur', () => {
      setError(input, validateField(input));
    });

    // Clear error while typing
    input.addEventListener('input', () => {
      if (input.classList.contains('error')) {
        setError(input, '');
      }
    });
  });

  // Submit
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Validate all fields
    const inputs  = form.querySelectorAll('input, textarea');
    let hasErrors = false;

    inputs.forEach(input => {
      const error = validateField(input);
      setError(input, error);
      if (error) hasErrors = true;
    });

    if (hasErrors) return;

    // Simulate async submit (replace with real fetch in production)
    submitBtn.classList.add('loading');
    submitBtn.disabled = true;

    await new Promise(resolve => setTimeout(resolve, 1800));

    submitBtn.classList.remove('loading');
    submitBtn.disabled = false;

    // Show success message
    form.reset();
    inputs.forEach(input => input.classList.remove('error'));
    if (success) {
      success.classList.add('show');
      // Hide after 6 seconds
      setTimeout(() => success.classList.remove('show'), 6000);
    }
  });
})();


/* ============================================================
   10. PROJECT CARD — keyboard accessibility for overlay links
============================================================ */
(function initProjectCards() {
  document.querySelectorAll('.project-card').forEach(card => {
    const liveBtn = card.querySelector('.project-live-btn');
    if (!liveBtn) return;

    // Make live button focusable when card is focused
    card.addEventListener('focusin', () => {
      liveBtn.removeAttribute('tabindex');
      liveBtn.removeAttribute('aria-hidden');
    });

    card.addEventListener('focusout', e => {
      if (!card.contains(e.relatedTarget)) {
        liveBtn.setAttribute('tabindex', '-1');
        liveBtn.setAttribute('aria-hidden', 'true');
      }
    });
  });
})();


/* ============================================================
   11. PARALLAX — subtle hero blob drift on mouse move
============================================================ */
(function initParallax() {
  const blob1 = document.querySelector('.hero-blob--1');
  const blob2 = document.querySelector('.hero-blob--2');
  if (!blob1 || !blob2) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let ticking = false;

  document.addEventListener('mousemove', e => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const xPct = (e.clientX / window.innerWidth  - 0.5) * 2; // -1 to 1
      const yPct = (e.clientY / window.innerHeight - 0.5) * 2;

      blob1.style.transform = `translate(${xPct * 20}px, ${yPct * 20}px)`;
      blob2.style.transform = `translate(${xPct * -15}px, ${yPct * -15}px)`;
      ticking = false;
    });
  });
})();


/* ============================================================
   12. TECH PILL — staggered entrance
============================================================ */
(function initTechPills() {
  const pills = document.querySelectorAll('.tech-pill');
  if (!pills.length) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        pills.forEach((pill, i) => {
          pill.style.transitionDelay = (i * 0.05) + 's';
          pill.style.opacity = '1';
          pill.style.transform = 'none';
        });
        observer.disconnect();
      }
    });
  }, { threshold: 0.3 });

  // Set initial hidden state
  pills.forEach(pill => {
    pill.style.opacity = '0';
    pill.style.transform = 'translateY(12px)';
    pill.style.transition = 'opacity .5s ease, transform .5s ease';
  });

  const stack = document.querySelector('.tech-stack');
  if (stack) observer.observe(stack);
})();

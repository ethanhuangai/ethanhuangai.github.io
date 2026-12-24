(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

  /* Intro loader: the Forma mark, then the ink opens into the site */

  var loader = document.getElementById('loader');
  var loaderRevealTimer = null;
  var loaderDoneTimer = null;

  function finishLoader() {
    root.classList.remove('loader-on');
    root.classList.remove('loader-reveal');

    if (loaderRevealTimer) {
      window.clearTimeout(loaderRevealTimer);
      loaderRevealTimer = null;
    }
    if (loaderDoneTimer) {
      window.clearTimeout(loaderDoneTimer);
      loaderDoneTimer = null;
    }
  }

  if (root.classList.contains('loader-on')) {
    if (reduceMotion.matches || !loader) {
      finishLoader();
    } else {
      loaderRevealTimer = window.setTimeout(function () {
        root.classList.remove('loader-on');
        root.classList.add('loader-reveal');
        loaderRevealTimer = null;
      }, 430);

      loaderDoneTimer = window.setTimeout(function () {
        finishLoader();
      }, 980);
    }
  } else if (root.classList.contains('loader-reveal')) {
    finishLoader();
  }

  /* Header condenses on scroll */

  var header = document.getElementById('site-header');
  var scrollTicking = false;

  function onScroll() {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 24);
    scrollTicking = false;
  }

  window.addEventListener('scroll', function () {
    if (!scrollTicking) {
      window.requestAnimationFrame(onScroll);
      scrollTicking = true;
    }
  }, { passive: true });

  onScroll();

  /* Scroll reveals: small rise, fade and a soft focus */

  var revealEls = Array.prototype.slice.call(document.querySelectorAll('.reveal'));

  if ('IntersectionObserver' in window && revealEls.length) {
    var revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: '0px 0px -7% 0px'
    });

    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add('is-visible');
    });
  }

  /* Sliding active-section pill in the nav and the section rail */

  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-links a[data-nav]'));
  var navPill = document.querySelector('.nav-pill');
  var railLinks = Array.prototype.slice.call(document.querySelectorAll('.section-rail a[data-rail]'));
  var sections = ['top', 'about', 'work', 'forma', 'footer'].map(function (id) {
    return document.getElementById(id);
  }).filter(Boolean);
  var activeId = '';
  var railActiveId = '';

  function movePill(id) {
    var activeLink = null;

    navLinks.forEach(function (link) {
      var on = link.getAttribute('data-nav') === id;
      link.classList.toggle('is-active', on);
      if (on) {
        link.setAttribute('aria-current', 'location');
        activeLink = link;
      } else {
        link.removeAttribute('aria-current');
      }
    });

    if (!navPill) return;

    if (!activeLink) {
      navPill.style.opacity = '0';
      return;
    }

    navPill.style.opacity = '1';
    navPill.style.width = activeLink.offsetWidth + 'px';
    navPill.style.transform = 'translateX(' + activeLink.offsetLeft + 'px)';
  }

  function moveRail(id) {
    railLinks.forEach(function (link) {
      var on = link.getAttribute('data-rail') === id;
      link.classList.toggle('is-active', on);
      if (on) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  function updateActiveSection() {
    var marker = window.innerHeight * 0.38;
    var current = 'top';
    var doc = document.documentElement;

    sections.forEach(function (section) {
      if (section.getBoundingClientRect().top <= marker) current = section.id;
    });

    if (window.scrollY + window.innerHeight >= doc.scrollHeight - 2) current = 'footer';

    if (current !== activeId) {
      activeId = current;
      movePill(activeId);
    } else if (activeId) {
      movePill(activeId);
    }

    if (current !== railActiveId) {
      railActiveId = current;
      moveRail(activeId);
    }
  }

  var navTicking = false;

  function onNavScroll() {
    updateActiveSection();
    navTicking = false;
  }

  window.addEventListener('scroll', function () {
    if (!navTicking) {
      window.requestAnimationFrame(onNavScroll);
      navTicking = true;
    }
  }, { passive: true });

  window.addEventListener('resize', updateActiveSection);
  window.addEventListener('load', updateActiveSection);
  updateActiveSection();

  /* Theme switch with a short reveal from the toggle */

  var themeToggle = document.getElementById('theme-toggle');
  var themeMeta = document.querySelector('meta[name="theme-color"]');

  function applyTheme(theme) {
    var light = theme === 'light';

    root.setAttribute('data-theme', light ? 'light' : 'dark');

    if (themeMeta) themeMeta.setAttribute('content', light ? '#F5F6F7' : '#0F1115');

    if (themeToggle) {
      themeToggle.setAttribute('aria-pressed', light ? 'true' : 'false');
      themeToggle.setAttribute('aria-label', light ? 'Switch to dark theme' : 'Switch to light theme');
    }

    try {
      localStorage.setItem('eh-theme', light ? 'light' : 'dark');
    } catch (error) {}
  }

  applyTheme(root.getAttribute('data-theme') === 'light' ? 'light' : 'dark');

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';

      if (!document.startViewTransition || reduceMotion.matches) {
        applyTheme(next);
        return;
      }

      var rect = themeToggle.getBoundingClientRect();
      var x = rect.left + rect.width / 2;
      var y = rect.top + rect.height / 2;
      var radius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      root.style.setProperty('--theme-x', x + 'px');
      root.style.setProperty('--theme-y', y + 'px');
      root.style.setProperty('--theme-r', Math.ceil(radius) + 'px');

      var transition = document.startViewTransition(function () {
        applyTheme(next);
      });

      if (transition && transition.finished) {
        transition.finished.catch(function () {});
      }
    });
  }

  /* Small magnetic pull on primary buttons, desktop pointers only */

  if (finePointer.matches) {
    Array.prototype.slice.call(document.querySelectorAll('[data-magnetic]')).forEach(function (el) {
      el.addEventListener('pointermove', function (event) {
        if (reduceMotion.matches) return;

        var rect = el.getBoundingClientRect();
        var x = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
        var y = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);

        el.style.setProperty('--mag-x', (x * 4).toFixed(2) + 'px');
        el.style.setProperty('--mag-y', (y * 3).toFixed(2) + 'px');
      });

      el.addEventListener('pointerleave', function () {
        el.style.setProperty('--mag-x', '0px');
        el.style.setProperty('--mag-y', '0px');
      });
    });
  }

  /* Screenshot lightbox: large view, soft fade and scale, Escape and click close */

  var lightbox = document.getElementById('lightbox');
  var lightboxImg = document.getElementById('lightbox-img');
  var lightboxCaption = document.getElementById('lightbox-caption');
  var lightboxClose = lightbox ? lightbox.querySelector('.lightbox-close') : null;
  var lightboxTriggers = Array.prototype.slice.call(document.querySelectorAll('[data-lightbox]'));
  var lightboxOpen = false;
  var lightboxTimer = null;
  var lightboxReturnFocus = null;

  function openLightbox(trigger) {
    var img = trigger.querySelector('img');
    if (!lightbox || !lightboxImg || !img) return;

    if (lightboxTimer) {
      window.clearTimeout(lightboxTimer);
      lightboxTimer = null;
    }

    lightboxReturnFocus = trigger;
    lightboxImg.src = img.currentSrc || img.src;
    lightboxImg.alt = img.alt || '';
    lightboxCaption.textContent = trigger.getAttribute('data-caption') || '';

    lightbox.removeAttribute('data-state');
    lightbox.hidden = false;
    lightboxOpen = true;
    root.classList.add('lightbox-open');

    if (lightboxClose) lightboxClose.focus({ preventScroll: true });
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden || !lightboxOpen) return;
    if (lightbox.getAttribute('data-state') === 'closing') return;

    lightboxOpen = false;
    lightbox.setAttribute('data-state', 'closing');

    lightboxTimer = window.setTimeout(function () {
      lightbox.hidden = true;
      lightbox.removeAttribute('data-state');
      root.classList.remove('lightbox-open');
      lightboxTimer = null;

      if (lightboxReturnFocus && typeof lightboxReturnFocus.focus === 'function') {
        lightboxReturnFocus.focus({ preventScroll: true });
      }
      lightboxReturnFocus = null;
    }, reduceMotion.matches ? 100 : 170);
  }

  if (lightbox) {
    lightboxTriggers.forEach(function (trigger) {
      trigger.addEventListener('click', function () {
        openLightbox(trigger);
      });
    });

    Array.prototype.slice.call(lightbox.querySelectorAll('[data-lightbox-close]')).forEach(function (el) {
      el.addEventListener('click', function () {
        closeLightbox();
      });
    });

    document.addEventListener('keydown', function (event) {
      if (lightbox.hidden) return;

      if (event.key === 'Escape') {
        event.preventDefault();
        closeLightbox();
        return;
      }

      if (event.key === 'Tab') {
        var focusables = Array.prototype.slice.call(lightbox.querySelectorAll('button'));
        if (!focusables.length) {
          event.preventDefault();
          return;
        }

        var first = focusables[0];
        var last = focusables[focusables.length - 1];
        var active = document.activeElement;

        if (!lightbox.contains(active)) {
          event.preventDefault();
          first.focus();
        } else if (event.shiftKey && active === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && active === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
  }

  /* Pointer-aware tilt and light on work cards, desktop pointers only */

  if (finePointer.matches) {
    Array.prototype.slice.call(document.querySelectorAll('[data-tilt]')).forEach(function (card) {
      var inner = card.querySelector('.work-card-inner');
      if (!inner) return;

      var frame = null;
      var tiltX = 0;
      var tiltY = 0;

      function paintTilt() {
        inner.style.setProperty('--tilt-x', tiltX.toFixed(2));
        inner.style.setProperty('--tilt-y', tiltY.toFixed(2));
        frame = null;
      }

      card.addEventListener('pointermove', function (event) {
        if (reduceMotion.matches) return;

        var rect = card.getBoundingClientRect();
        var x = (event.clientX - rect.left) / rect.width;
        var y = (event.clientY - rect.top) / rect.height;

        tiltX = (x - 0.5) * 2 * 1.7;
        tiltY = (y - 0.5) * 2 * -1.15;

        inner.style.setProperty('--spot-x', (x * 100).toFixed(1) + '%');
        inner.style.setProperty('--spot-y', (y * 100).toFixed(1) + '%');
        card.classList.add('is-tilting');

        if (!frame) frame = window.requestAnimationFrame(paintTilt);
      });

      card.addEventListener('pointerleave', function () {
        card.classList.remove('is-tilting');
        tiltX = 0;
        tiltY = 0;

        if (frame) {
          window.cancelAnimationFrame(frame);
          frame = null;
        }

        inner.style.setProperty('--tilt-x', '0');
        inner.style.setProperty('--tilt-y', '0');
      });
    });
  }
})();

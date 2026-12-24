(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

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

  /* Certifications: badge data, the scroll-snap row and the 3D medal */

  /* To add a badge, copy one entry below and fill in each field. Leave image as "" until the file is ready: the badge then shows a quiet placeholder. */
  var certifications = [
    {
      title: 'Building effective human-agent teams (beta)',
      issuer: 'Claude Academy',
      date: 'December 24, 2026',
      format: 'Course completion badge',
      description: 'A Claude Academy course on how people and agents work together.',
      image: 'assets/claude-academy-badge.png',
      width: 1200,
      height: 818,
      alt: 'Claude Academy Course Completion Badge for Building effective human-agent teams (beta), presented to Ethan Huang and issued December 24, 2026'
    }
  ];

  var certCarousel = document.querySelector('[data-certs]');

  if (certCarousel) {
    var certTrack = certCarousel.querySelector('[data-cert-track]');
    var certControls = certCarousel.querySelector('[data-cert-controls]');
    var certDots = certCarousel.querySelector('[data-cert-dots]');
    var certPrev = certCarousel.querySelector('[data-cert-prev]');
    var certNext = certCarousel.querySelector('[data-cert-next]');
    var certInfo = document.querySelector('[data-cert-info]');
    var certIssuerEl = certInfo ? certInfo.querySelector('[data-cert-issuer]') : null;
    var certTitleEl = certInfo ? certInfo.querySelector('[data-cert-title]') : null;
    var certDescEl = certInfo ? certInfo.querySelector('[data-cert-desc]') : null;
    var certDateEl = certInfo ? certInfo.querySelector('[data-cert-date]') : null;
    var certFormatEl = certInfo ? certInfo.querySelector('[data-cert-format]') : null;

    var certViewer = document.getElementById('cert-viewer');
    var certViewerMedal = certViewer ? certViewer.querySelector('[data-cert-viewer-medal]') : null;
    var certViewerFace = certViewer ? certViewer.querySelector('[data-cert-viewer-face]') : null;
    var certViewerClose = certViewer ? certViewer.querySelector('.cert-viewer-close') : null;
    var certViewerIssuerEl = certViewer ? certViewer.querySelector('[data-cert-viewer-issuer]') : null;
    var certViewerTitleEl = certViewer ? certViewer.querySelector('[data-cert-viewer-title]') : null;
    var certViewerDescEl = certViewer ? certViewer.querySelector('[data-cert-viewer-desc]') : null;
    var certViewerDateEl = certViewer ? certViewer.querySelector('[data-cert-viewer-date]') : null;
    var certViewerFormatEl = certViewer ? certViewer.querySelector('[data-cert-viewer-format]') : null;

    var certSlides = [];
    var certCurrent = -1;
    var certScrollFrame = null;
    var certSettleTimer = null;
    var certTotal = certifications.length;
    var certViewerOpen = false;
    var certViewerClosing = false;
    var certViewerTimer = null;
    var certViewerTiltTimer = null;
    var certViewerReturn = null;
    var certViewerPointerId = null;

    function certInitials(name) {
      var letters = String(name || '').split(/\s+/).filter(Boolean).map(function (word) {
        return word.charAt(0);
      }).join('').slice(0, 3).toUpperCase();
      return letters || 'CA';
    }

    function certPaintInfo(slide) {
      if (!slide || !certInfo) return;
      var item = slide.item;
      if (certIssuerEl) certIssuerEl.textContent = item.issuer || '';
      if (certTitleEl) certTitleEl.textContent = item.title || '';
      if (certDescEl) certDescEl.textContent = item.description || '';
      if (certDateEl) certDateEl.textContent = item.date || '';
      if (certFormatEl) {
        certFormatEl.textContent = item.format || '';
        var formatWrap = certFormatEl.parentNode;
        if (formatWrap && formatWrap.tagName === 'DIV') formatWrap.hidden = !item.format;
      }
    }

    function certAlt(item) {
      return item.alt || ((item.title || 'Certification') + ', ' + (item.issuer || ''));
    }

    function certFillFace(face, item, index) {
      if (!face) return;
      var alt = certAlt(item);
      while (face.firstChild) face.removeChild(face.firstChild);
      face.classList.remove('cert-face--empty');

      if (item.image) {
        var img = document.createElement('img');
        img.src = item.image;
        img.alt = alt;
        if (item.width) img.width = item.width;
        if (item.height) img.height = item.height;
        img.loading = index === 0 ? 'eager' : 'lazy';
        img.decoding = 'async';
        img.draggable = false;
        face.appendChild(img);
      } else {
        face.classList.add('cert-face--empty');
        var placeholder = document.createElement('span');
        placeholder.className = 'cert-placeholder';
        placeholder.setAttribute('role', 'img');
        placeholder.setAttribute('aria-label', alt);
        var mark = document.createElement('span');
        mark.className = 'cert-placeholder-mark';
        mark.setAttribute('aria-hidden', 'true');
        mark.textContent = certInitials(item.issuer);
        var markName = document.createElement('span');
        markName.className = 'cert-placeholder-name';
        markName.setAttribute('aria-hidden', 'true');
        markName.textContent = item.issuer || 'Certification';
        placeholder.appendChild(mark);
        placeholder.appendChild(markName);
        face.appendChild(placeholder);
      }

      var shine = document.createElement('span');
      shine.className = 'cert-shine';
      shine.setAttribute('aria-hidden', 'true');
      face.appendChild(shine);
    }

    function certResetTilt(medal) {
      if (!medal) return;
      var coin = medal.querySelector('.cert-coin');
      medal.classList.remove('is-tracking');
      if (coin) {
        coin.style.setProperty('--rx', '0');
        coin.style.setProperty('--ry', '0');
      }
      medal.style.setProperty('--sx', '50%');
      medal.style.setProperty('--sy', '30%');
    }

    function certTilt(medal, clientX, clientY) {
      var coin = medal.querySelector('.cert-coin');
      if (!coin) return;
      var rect = medal.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      var x = Math.max(-1, Math.min(1, ((clientX - rect.left) / rect.width - 0.5) * 2));
      var y = Math.max(-1, Math.min(1, ((clientY - rect.top) / rect.height - 0.5) * 2));
      coin.style.setProperty('--ry', (x * 13).toFixed(2));
      coin.style.setProperty('--rx', (y * 9).toFixed(2));
      medal.style.setProperty('--sx', ((x * 0.5 + 0.5) * 100).toFixed(1) + '%');
      medal.style.setProperty('--sy', ((y * 0.5 + 0.5) * 100).toFixed(1) + '%');
    }

    function certNearest() {
      if (!certTrack || !certSlides.length) return 0;
      var center = certTrack.scrollLeft + certTrack.clientWidth / 2;
      var best = 0;
      var bestDist = Infinity;
      certSlides.forEach(function (slide, index) {
        var mid = slide.el.offsetLeft + slide.el.offsetWidth / 2;
        var dist = Math.abs(mid - center);
        if (dist < bestDist) {
          bestDist = dist;
          best = index;
        }
      });
      return best;
    }

    function certSetCurrent(index, animate) {
      if (!certSlides.length) return;
      index = Math.max(0, Math.min(certSlides.length - 1, index));
      var changed = index !== certCurrent;
      certCurrent = index;

      certSlides.forEach(function (slide, i) {
        slide.el.classList.toggle('is-current', i === index);
      });

      if (certDots) {
        Array.prototype.slice.call(certDots.children).forEach(function (dot, i) {
          if (i === index) {
            dot.setAttribute('aria-current', 'true');
          } else {
            dot.removeAttribute('aria-current');
          }
        });
      }

      if (certPrev) certPrev.disabled = index === 0;
      if (certNext) certNext.disabled = index === certSlides.length - 1;

      if (changed) certPaintInfo(certSlides[index]);

      if (animate && certTrack) {
        var slide = certSlides[index].el;
        var left = slide.offsetLeft - (certTrack.clientWidth - slide.offsetWidth) / 2;
        if (reduceMotion.matches) {
          certTrack.scrollLeft = left;
        } else {
          try {
            certTrack.scrollTo({ left: left, behavior: 'smooth' });
          } catch (error) {
            certTrack.scrollLeft = left;
          }
        }
      }
    }

    if (certTrack) {
      certifications.forEach(function (item, index) {
        var slide = document.createElement('li');
        slide.className = 'cert-slide';
        slide.style.setProperty('--i', String(index));
        slide.setAttribute('role', 'listitem');
        slide.setAttribute('aria-label', 'Badge ' + (index + 1) + ' of ' + certTotal);

        var medal = document.createElement('button');
        medal.className = 'cert-medal';
        medal.type = 'button';
        medal.setAttribute('aria-haspopup', 'dialog');

        var floater = document.createElement('span');
        floater.className = 'cert-float';
        var coin = document.createElement('span');
        coin.className = 'cert-coin';
        var thick = document.createElement('span');
        thick.className = 'cert-thick';
        thick.setAttribute('aria-hidden', 'true');
        var face = document.createElement('span');
        face.className = 'cert-face';
        certFillFace(face, item, index);

        coin.appendChild(thick);
        coin.appendChild(face);
        floater.appendChild(coin);
        medal.appendChild(floater);
        slide.appendChild(medal);
        certTrack.appendChild(slide);

        var info = { el: slide, medal: medal, item: item, index: index };
        certSlides.push(info);

        medal.addEventListener('click', function () {
          certOpenViewer(index, medal);
        });
      });
    }

    if (certDots && certTotal > 1) {
      certifications.forEach(function (item, index) {
        var dot = document.createElement('button');
        dot.className = 'cert-dot';
        dot.type = 'button';
        dot.setAttribute('aria-label', 'Show badge ' + (index + 1) + ': ' + (item.title || ''));
        dot.addEventListener('click', function () {
          certSetCurrent(index, true);
        });
        certDots.appendChild(dot);
      });
    }

    if (certControls) certControls.hidden = certTotal <= 1;
    certCarousel.setAttribute('data-count', String(certTotal));

    if (certPrev) {
      certPrev.addEventListener('click', function () {
        certSetCurrent(certCurrent - 1, true);
      });
    }

    if (certNext) {
      certNext.addEventListener('click', function () {
        certSetCurrent(certCurrent + 1, true);
      });
    }

    if (certTrack) {
      certTrack.addEventListener('scroll', function () {
        if (certScrollFrame) return;
        certScrollFrame = window.requestAnimationFrame(function () {
          certScrollFrame = null;
          if (certSettleTimer) window.clearTimeout(certSettleTimer);
          certSettleTimer = window.setTimeout(function () {
            certSettleTimer = null;
            certSetCurrent(certNearest(), false);
          }, 90);
        });
      }, { passive: true });
    }

    window.addEventListener('resize', function () {
      certSetCurrent(certNearest(), false);
    });

    function certPaintViewer(item) {
      if (!certViewer) return;
      certFillFace(certViewerFace, item, 0);
      if (certViewerIssuerEl) certViewerIssuerEl.textContent = item.issuer || '';
      if (certViewerTitleEl) certViewerTitleEl.textContent = item.title || '';
      if (certViewerDescEl) certViewerDescEl.textContent = item.description || '';
      if (certViewerDateEl) certViewerDateEl.textContent = item.date || '';
      if (certViewerFormatEl) {
        certViewerFormatEl.textContent = item.format || '';
        var formatWrap = certViewerFormatEl.parentNode;
        if (formatWrap && formatWrap.tagName === 'DIV') formatWrap.hidden = !item.format;
      }
    }

    function certOpenViewer(index, trigger) {
      if (!certViewer || !certViewerMedal || !certSlides.length) return;
      index = Math.max(0, Math.min(certSlides.length - 1, index));
      var slide = certSlides[index];
      if (!slide) return;

      if (certViewerTimer) {
        window.clearTimeout(certViewerTimer);
        certViewerTimer = null;
      }
      certViewerClosing = false;

      if (certCurrent !== index) certSetCurrent(index, true);

      certViewerReturn = trigger || slide.medal;
      certPaintViewer(slide.item);
      if (certViewerTiltTimer) {
        window.clearTimeout(certViewerTiltTimer);
        certViewerTiltTimer = null;
      }
      certResetTilt(certViewerMedal);
      certViewerMedal.classList.add('is-active');

      certViewer.hidden = false;
      certViewerOpen = true;
      root.classList.add('cert-viewer-open');
      certViewer.offsetWidth;
      certViewer.classList.remove('is-closing');
      certViewer.classList.add('is-open');
      certViewerMedal.focus({ preventScroll: true });
    }

    function certCloseViewer() {
      if (!certViewer || !certViewerOpen || certViewerClosing) return;
      certViewerOpen = false;
      certViewerClosing = true;
      certViewer.classList.remove('is-open');
      certViewer.classList.add('is-closing');
      if (certViewerTiltTimer) {
        window.clearTimeout(certViewerTiltTimer);
        certViewerTiltTimer = null;
      }
      certResetTilt(certViewerMedal);
      if (certViewerTimer) window.clearTimeout(certViewerTimer);
      certViewerTimer = window.setTimeout(function () {
        certViewerTimer = null;
        certViewerClosing = false;
        certViewer.hidden = true;
        certViewer.classList.remove('is-closing');
        if (certViewerMedal) certViewerMedal.classList.remove('is-active');
        root.classList.remove('cert-viewer-open');
        var back = certViewerReturn;
        certViewerReturn = null;
        if (back && typeof back.focus === 'function') back.focus({ preventScroll: true });
      }, reduceMotion.matches ? 0 : 300);
    }

    if (certViewer && certViewerMedal) {
      Array.prototype.slice.call(certViewer.querySelectorAll('[data-cert-viewer-close]')).forEach(function (el) {
        el.addEventListener('click', function () {
          certCloseViewer();
        });
      });

      certViewerMedal.addEventListener('click', function () {
        certCloseViewer();
      });

      certViewerMedal.addEventListener('pointerdown', function (event) {
        certViewerPointerId = event.pointerId;
      });

      certViewerMedal.addEventListener('pointermove', function (event) {
        if (reduceMotion.matches || !certViewerOpen) return;
        if (event.pointerType === 'mouse' || certViewerPointerId === event.pointerId) {
          certViewerMedal.classList.add('is-tracking');
          certTilt(certViewerMedal, event.clientX, event.clientY);
        }
      });

      function certViewerRelease(event) {
        if (event && event.pointerId !== certViewerPointerId) return;
        certViewerPointerId = null;
        if (event && event.pointerType === 'mouse') return;
        certResetTilt(certViewerMedal);
      }

      certViewerMedal.addEventListener('pointerup', certViewerRelease);

      certViewerMedal.addEventListener('pointercancel', certViewerRelease);

      certViewerMedal.addEventListener('pointerleave', function (event) {
        if (event.pointerType !== 'mouse') return;
        certResetTilt(certViewerMedal);
      });

      certViewerMedal.addEventListener('keydown', function (event) {
        if (!certViewerOpen || reduceMotion.matches) return;

        var coin = certViewerMedal.querySelector('.cert-coin');
        if (!coin) return;

        var ry = parseFloat(coin.style.getPropertyValue('--ry')) || 0;
        var rx = parseFloat(coin.style.getPropertyValue('--rx')) || 0;
        var used = true;

        if (event.key === 'ArrowLeft') {
          ry = Math.max(-13, ry - 4);
        } else if (event.key === 'ArrowRight') {
          ry = Math.min(13, ry + 4);
        } else if (event.key === 'ArrowUp') {
          rx = Math.max(-9, rx - 3);
        } else if (event.key === 'ArrowDown') {
          rx = Math.min(9, rx + 3);
        } else {
          used = false;
        }

        if (!used) return;
        event.preventDefault();

        certViewerMedal.classList.add('is-tracking');
        coin.style.setProperty('--ry', ry.toFixed(2));
        coin.style.setProperty('--rx', rx.toFixed(2));
        certViewerMedal.style.setProperty('--sx', ((Math.max(-1, Math.min(1, ry / 13)) * 0.5 + 0.5) * 100).toFixed(1) + '%');
        certViewerMedal.style.setProperty('--sy', ((Math.max(-1, Math.min(1, rx / 9)) * 0.5 + 0.5) * 100).toFixed(1) + '%');

        if (certViewerTiltTimer) window.clearTimeout(certViewerTiltTimer);
        certViewerTiltTimer = window.setTimeout(function () {
          certViewerTiltTimer = null;
          if (!certViewerOpen) return;
          certResetTilt(certViewerMedal);
        }, 1100);
      });

      document.addEventListener('keydown', function (event) {
        if (!certViewerOpen) return;

        if (event.key === 'Escape') {
          event.preventDefault();
          certCloseViewer();
          return;
        }

        if (event.key === 'Tab') {
          var focusables = [certViewerMedal, certViewerClose].filter(Boolean);
          if (!focusables.length) {
            event.preventDefault();
            return;
          }

          var first = focusables[0];
          var last = focusables[focusables.length - 1];
          var active = document.activeElement;

          if (!certViewer.contains(active)) {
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

    certSetCurrent(0, false);
  }
})();

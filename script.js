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
    var certSlides = [];
    var certCurrent = -1;
    var certActive = null;
    var certScrollFrame = null;
    var certSettleTimer = null;
    var certTotal = certifications.length;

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

    function certClear(medal) {
      if (!medal) return;
      var coin = medal.querySelector('.cert-coin');
      medal.classList.remove('is-active', 'is-tracking');
      medal.setAttribute('aria-pressed', 'false');
      if (coin) {
        coin.style.setProperty('--rx', '0');
        coin.style.setProperty('--ry', '0');
      }
      medal.style.setProperty('--sx', '50%');
      medal.style.setProperty('--sy', '30%');
      if (certActive === medal) certActive = null;
    }

    function certActivate(medal) {
      if (certActive && certActive !== medal) certClear(certActive);
      certActive = medal;
      medal.classList.add('is-active');
      medal.setAttribute('aria-pressed', 'true');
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

      if (changed) {
        if (certActive) certClear(certActive);
        certPaintInfo(certSlides[index]);
      }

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
        var alt = item.alt || ((item.title || 'Certification') + ', ' + (item.issuer || ''));
        var slide = document.createElement('li');
        slide.className = 'cert-slide';
        slide.style.setProperty('--i', String(index));
        slide.setAttribute('role', 'listitem');
        slide.setAttribute('aria-label', 'Badge ' + (index + 1) + ' of ' + certTotal);

        var medal = document.createElement('button');
        medal.className = 'cert-medal';
        medal.type = 'button';
        medal.setAttribute('aria-pressed', 'false');

        var floater = document.createElement('span');
        floater.className = 'cert-float';
        var coin = document.createElement('span');
        coin.className = 'cert-coin';
        var thick = document.createElement('span');
        thick.className = 'cert-thick';
        thick.setAttribute('aria-hidden', 'true');
        var face = document.createElement('span');
        face.className = 'cert-face';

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

        coin.appendChild(thick);
        coin.appendChild(face);
        floater.appendChild(coin);
        medal.appendChild(floater);
        slide.appendChild(medal);
        certTrack.appendChild(slide);

        var info = { el: slide, medal: medal, coin: coin, item: item, index: index };
        certSlides.push(info);

        (function (slideInfo) {
          var medalEl = slideInfo.medal;
          var coinEl = slideInfo.coin;
          var pointerId = null;

          medalEl.addEventListener('click', function () {
            if (certCurrent !== slideInfo.index) {
              // A peeked badge: bring the row to it and keep it active while the row moves under the pointer.
              certSetCurrent(slideInfo.index, true);
              if (!reduceMotion.matches) {
                slideInfo.suppressLeave = true;
                window.setTimeout(function () { slideInfo.suppressLeave = false; }, 1600);
              }
              certActivate(medalEl);
              return;
            }

            if (medalEl.classList.contains('is-active')) {
              certClear(medalEl);
            } else {
              certActivate(medalEl);
            }
          });

          medalEl.addEventListener('pointerdown', function (event) {
            pointerId = event.pointerId;
          });

          medalEl.addEventListener('pointermove', function (event) {
            if (reduceMotion.matches || !medalEl.classList.contains('is-active')) return;

            if (event.pointerType === 'mouse') {
              medalEl.classList.add('is-tracking');
              certTilt(medalEl, event.clientX, event.clientY);
            } else if (pointerId === event.pointerId) {
              medalEl.classList.add('is-tracking');
              certTilt(medalEl, event.clientX, event.clientY);
            }
          });

          function releaseTilt(event) {
            if (event && event.pointerId !== pointerId) return;
            pointerId = null;
            if (event && event.pointerType === 'mouse') return;
            medalEl.classList.remove('is-tracking');
            coinEl.style.setProperty('--rx', '0');
            coinEl.style.setProperty('--ry', '0');
            medalEl.style.setProperty('--sx', '50%');
            medalEl.style.setProperty('--sy', '30%');
          }

          medalEl.addEventListener('pointerup', releaseTilt);

          medalEl.addEventListener('pointercancel', function (event) {
            releaseTilt(event);
            if (medalEl.classList.contains('is-active')) certClear(medalEl);
          });

          medalEl.addEventListener('pointerleave', function (event) {
            if (event.pointerType !== 'mouse') return;
            if (slideInfo.suppressLeave) return;
            certClear(medalEl);
          });

          medalEl.addEventListener('keydown', function (event) {
            if (event.key === 'Escape' && medalEl.classList.contains('is-active')) {
              certClear(medalEl);
              return;
            }

            if (!medalEl.classList.contains('is-active') || reduceMotion.matches) return;

            var ry = parseFloat(coinEl.style.getPropertyValue('--ry')) || 0;
            var rx = parseFloat(coinEl.style.getPropertyValue('--rx')) || 0;

            if (event.key === 'ArrowLeft') {
              coinEl.style.setProperty('--ry', String(Math.max(-13, ry - 4)));
              event.preventDefault();
            } else if (event.key === 'ArrowRight') {
              coinEl.style.setProperty('--ry', String(Math.min(13, ry + 4)));
              event.preventDefault();
            } else if (event.key === 'ArrowUp') {
              coinEl.style.setProperty('--rx', String(Math.max(-9, rx - 3)));
              event.preventDefault();
            } else if (event.key === 'ArrowDown') {
              coinEl.style.setProperty('--rx', String(Math.min(9, rx + 3)));
              event.preventDefault();
            }
          });

          medalEl.addEventListener('blur', function () {
            if (medalEl.classList.contains('is-active')) certClear(medalEl);
          });
        })(info);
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
            certSlides.forEach(function (slide) { slide.suppressLeave = false; });
            certSetCurrent(certNearest(), false);
          }, 90);
        });
      }, { passive: true });
    }

    window.addEventListener('resize', function () {
      certSetCurrent(certNearest(), false);
    });

    certSetCurrent(0, false);
  }
})();

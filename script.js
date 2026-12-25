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

  /* Certifications: academy folders, the scroll-snap folder row and the 3D medal */

  /* To add an academy folder, copy one object in academies below.
     id must be unique, name is the folder title, logo holds the inline mark SVG
     (the two academy marks live in ACADEMY_LOGOS just above academies), and badges lists the badges inside the folder.
     The first badge image becomes the folder card art.
     To add a badge, copy one entry in a badges list and fill in each field.
     Leave image as "" until the file is ready: the badge then shows a quiet placeholder. */

  var ACADEMY_LOGOS = {
    claude: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="m4.7144 15.9555 4.7174-2.6471.079-.2307-.079-.1275h-.2307l-.7893-.0486-2.6956-.0729-2.3375-.0971-2.2646-.1214-.5707-.1215-.5343-.7042.0546-.3522.4797-.3218.686.0608 1.5179.1032 2.2767.1578 1.6514.0972 2.4468.255h.3886l.0546-.1579-.1336-.0971-.1032-.0972L6.973 9.8356l-2.55-1.6879-1.3356-.9714-.7225-.4918-.3643-.4614-.1578-1.0078.6557-.7225.8803.0607.2246.0607.8925.686 1.9064 1.4754 2.4893 1.8336.3643.3035.1457-.1032.0182-.0728-.164-.2733-1.3539-2.4467-1.445-2.4893-.6435-1.032-.17-.6194c-.0607-.255-.1032-.4674-.1032-.7285L6.287.1335 6.6997 0l.9957.1336.419.3642.6192 1.4147 1.0018 2.2282 1.5543 3.0296.4553.8985.2429.8318.091.255h.1579v-.1457l.1275-1.706.2368-2.0947.2307-2.6957.0789-.7589.3764-.9107.7468-.4918.5828.2793.4797.686-.0668.4433-.2853 1.8517-.5586 2.9021-.3643 1.9429h.2125l.2429-.2429.9835-1.3053 1.6514-2.0643.7286-.8196.85-.9046.5464-.4311h1.0321l.759 1.1293-.34 1.1657-1.0625 1.3478-.8804 1.1414-1.2628 1.7-.7893 1.36.0729.1093.1882-.0183 2.8535-.607 1.5421-.2794 1.8396-.3157.8318.3886.091.3946-.3278.8075-1.967.4857-2.3072.4614-3.4364.8136-.0425.0304.0486.0607 1.5482.1457.6618.0364h1.621l3.0175.2247.7892.522.4736.6376-.079.4857-1.2142.6193-1.6393-.3886-3.825-.9107-1.3113-.3279h-.1822v.1093l1.0929 1.0686 2.0035 1.8092 2.5075 2.3314.1275.5768-.3218.4554-.34-.0486-2.2039-1.6575-.85-.7468-1.9246-1.621h-.1275v.17l.4432.6496 2.3436 3.5214.1214 1.0807-.17.3521-.6071.2125-.6679-.1214-1.3721-1.9246L14.38 17.959l-1.1414-1.9428-.1397.079-.674 7.2552-.3156.3703-.7286.2793-.6071-.4614-.3218-.7468.3218-1.4753.3886-1.9246.3157-1.53.2853-1.9004.17-.6314-.0121-.0425-.1397.0182-1.4328 1.9672-2.1796 2.9446-1.7243 1.8456-.4128.164-.7164-.3704.0667-.6618.4008-.5889 2.386-3.0357 1.4389-1.882.929-1.0868-.0062-.1579h-.0546l-6.3385 4.1164-1.1293.1457-.4857-.4554.0608-.7467.2307-.2429 1.9064-1.3114Z"/></svg>',
    openai: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z"/></svg>'
  };

  var academies = [
    {
      id: 'claude-academy',
      name: 'Claude Academy',
      logo: ACADEMY_LOGOS.claude,
      badges: [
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
      ]
    },
    {
      id: 'openai-academy',
      name: 'OpenAI Academy',
      logo: ACADEMY_LOGOS.openai,
      badges: [
        {
          title: 'AI Foundations',
          issuer: 'OpenAI Academy',
          date: 'December 24, 2026',
          format: 'Course completion badge',
          description: 'An OpenAI Academy course on the foundations of AI.',
          image: 'assets/openai-ai-foundations-badge.png',
          width: 400,
          height: 400,
          alt: 'OpenAI Academy AI Foundations badge'
        }
      ]
    }
  ];

  var certCarousel = document.querySelector('[data-certs]');

  if (certCarousel) {
    var certTrack = certCarousel.querySelector('[data-cert-track]');
    var certControls = certCarousel.querySelector('[data-cert-controls]');
    var certDots = certCarousel.querySelector('[data-cert-dots]');
    var certPrev = certCarousel.querySelector('[data-cert-prev]');
    var certNext = certCarousel.querySelector('[data-cert-next]');

    var certViewer = document.getElementById('cert-viewer');
    var certViewerHead = certViewer ? certViewer.querySelector('[data-cert-viewer-head]') : null;
    var certViewerBack = certViewer ? certViewer.querySelector('[data-cert-viewer-back]') : null;
    var certViewerLogo = certViewer ? certViewer.querySelector('[data-cert-viewer-logo]') : null;
    var certViewerFolderTitleEl = certViewer ? certViewer.querySelector('[data-cert-viewer-folder-title]') : null;
    var certViewerCountEl = certViewer ? certViewer.querySelector('[data-cert-viewer-count]') : null;
    var certFolderView = certViewer ? certViewer.querySelector('[data-cert-folder-view]') : null;
    var certMedalStage = certViewer ? certViewer.querySelector('[data-cert-medal-stage]') : null;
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
    var certTotal = academies.length;
    var certViewerOpen = false;
    var certViewerClosing = false;
    var certViewerTimer = null;
    var certViewerTiltTimer = null;
    var certViewerReturn = null;
    var certViewerPointerId = null;

    var certOpenAcademyIndex = -1;
    var certOpenBadgeIndex = -1;
    var certFolderBadges = [];
    var certViewerBadges = [];
    var certRowTrack = null;
    var certRowDots = null;
    var certRowPrev = null;
    var certRowNext = null;
    var certRowCurrent = -1;
    var certRowScrollFrame = null;
    var certRowSettleTimer = null;
    var certRoundCache = {};

    function certCountLabel(count) {
      return count + (count === 1 ? ' badge' : ' badges');
    }

    function certAcademyLogo(academy) {
      return (academy && academy.logo) || '';
    }

    function certInitials(name) {
      var letters = String(name || '').split(/\s+/).filter(Boolean).map(function (word) {
        return word.charAt(0);
      }).join('').slice(0, 3).toUpperCase();
      return letters || 'CA';
    }

    function certAlt(item) {
      return item.alt || ((item.title || 'Certification') + ', ' + (item.issuer || ''));
    }

    function certSetRound(face, round) {
      if (!face) return;
      var coin = face.parentNode;
      var thick = coin ? coin.querySelector('.cert-thick') : null;
      var medal = face.closest ? face.closest('.cert-medal') : null;
      face.classList.toggle('is-round', round);
      if (thick) thick.classList.toggle('is-round', round);
      if (medal) medal.classList.toggle('is-round', round);
    }

    /* A badge whose image has transparent corners (a round badge PNG) becomes a round coin. */
    function certCheckRound(src, done) {
      if (!src) return;
      var probe = new Image();
      probe.onload = function () {
        var round = false;
        try {
          var canvas = document.createElement('canvas');
          canvas.width = 2;
          canvas.height = 2;
          var ctx = canvas.getContext('2d');
          var w = probe.naturalWidth || probe.width;
          var h = probe.naturalHeight || probe.height;
          var corners = [[0, 0], [w - 1, 0], [0, h - 1], [w - 1, h - 1]];
          var clear = 0;
          corners.forEach(function (point) {
            ctx.clearRect(0, 0, 2, 2);
            ctx.drawImage(probe, point[0], point[1], 1, 1, 0, 0, 1, 1);
            if (ctx.getImageData(0, 0, 1, 1).data[3] < 24) clear += 1;
          });
          round = w > 0 && h > 0 && clear >= 3;
        } catch (error) {
          round = false;
        }
        certRoundCache[src] = round;
        if (done) done(round);
      };
      probe.onerror = function () {
        certRoundCache[src] = false;
      };
      probe.src = src;
    }

    academies.forEach(function (academy) {
      (academy.badges || []).forEach(function (badge) {
        if (badge.image) certCheckRound(badge.image);
      });
    });

    function certFillFace(face, item, index) {
      if (!face) return;
      var alt = certAlt(item);
      while (face.firstChild) face.removeChild(face.firstChild);
      face.classList.remove('cert-face--empty');

      if (item.image) {
        var known = certRoundCache[item.image];
        certSetRound(face, known === true);

        var img = document.createElement('img');
        img.src = item.image;
        img.alt = alt;
        if (item.width) img.width = item.width;
        if (item.height) img.height = item.height;
        img.loading = index === 0 ? 'eager' : 'lazy';
        img.decoding = 'async';
        img.draggable = false;
        face.appendChild(img);

        if (known === undefined) {
          certCheckRound(item.image, function (round) {
            certSetRound(face, round);
          });
        }
      } else {
        certSetRound(face, false);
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

    function certBuildMedal(item, index) {
      var medal = document.createElement('button');
      medal.className = 'cert-medal cert-folder-badge';
      medal.type = 'button';

      var floater = document.createElement('span');
      floater.className = 'cert-float';
      var coin = document.createElement('span');
      coin.className = 'cert-coin';
      var thick = document.createElement('span');
      thick.className = 'cert-thick';
      thick.setAttribute('aria-hidden', 'true');
      var face = document.createElement('span');
      face.className = 'cert-face';

      coin.appendChild(thick);
      coin.appendChild(face);
      floater.appendChild(coin);
      medal.appendChild(floater);
      certFillFace(face, item, index);
      return medal;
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

    /* Academy cards in the Certifications row: badge art with a frosted label band */
    if (certTrack) {
      academies.forEach(function (academy, index) {
        var badges = academy.badges || [];
        var hero = badges[0] || {};
        var slide = document.createElement('li');
        slide.className = 'cert-slide';
        slide.style.setProperty('--i', String(index));
        slide.setAttribute('role', 'listitem');

        var folder = document.createElement('button');
        folder.className = 'cert-folder';
        folder.type = 'button';
        folder.setAttribute('aria-haspopup', 'dialog');
        folder.setAttribute('aria-label', 'Open ' + academy.name + ' folder, ' + certCountLabel(badges.length));

        var art = document.createElement('span');
        art.className = 'cert-folder-art';
        art.setAttribute('aria-hidden', 'true');

        if (hero.image) {
          var artImg = document.createElement('img');
          artImg.src = hero.image;
          artImg.alt = '';
          if (hero.width) artImg.width = hero.width;
          if (hero.height) artImg.height = hero.height;
          artImg.draggable = false;
          artImg.decoding = 'async';
          artImg.loading = index === 0 ? 'eager' : 'lazy';
          art.appendChild(artImg);

          var knownRound = certRoundCache[hero.image];
          if (knownRound === true) {
            folder.classList.add('is-round');
          } else if (knownRound === undefined) {
            certCheckRound(hero.image, function (round) {
              if (round) folder.classList.add('is-round');
            });
          }
        } else {
          art.classList.add('is-empty');
          art.textContent = certInitials(academy.name);
        }

        var bar = document.createElement('span');
        bar.className = 'cert-folder-bar';

        var logo = document.createElement('span');
        logo.className = 'cert-folder-logo';
        logo.setAttribute('aria-hidden', 'true');
        logo.innerHTML = certAcademyLogo(academy);

        var text = document.createElement('span');
        text.className = 'cert-folder-text';
        var name = document.createElement('span');
        name.className = 'cert-folder-name';
        name.textContent = academy.name;
        var count = document.createElement('span');
        count.className = 'cert-folder-count';
        count.textContent = certCountLabel(badges.length);
        text.appendChild(name);
        text.appendChild(count);

        var openIcon = document.createElement('span');
        openIcon.className = 'cert-folder-open';
        openIcon.setAttribute('aria-hidden', 'true');
        openIcon.innerHTML = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M7.8 4.6 13.2 10l-5.4 5.4"></path></svg>';

        bar.appendChild(logo);
        bar.appendChild(text);
        bar.appendChild(openIcon);
        folder.appendChild(art);
        folder.appendChild(bar);
        slide.appendChild(folder);
        certTrack.appendChild(slide);

        certSlides.push({ el: slide, folder: folder, academy: academy, index: index });

        folder.addEventListener('click', function () {
          certOpenFolder(index, folder);
        });
      });
    }

    if (certDots && certTotal > 1) {
      academies.forEach(function (academy, index) {
        var dot = document.createElement('button');
        dot.className = 'cert-dot';
        dot.type = 'button';
        dot.setAttribute('aria-label', 'Show folder ' + (index + 1) + ': ' + academy.name);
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
      if (certRowTrack) certRowSetCurrent(certRowNearest(), false);
    });

    /* Expanded folder: badge list inside the folder */
    function certRowNearest() {
      if (!certRowTrack || !certViewerBadges.length) return 0;
      var center = certRowTrack.scrollLeft + certRowTrack.clientWidth / 2;
      var best = 0;
      var bestDist = Infinity;
      certViewerBadges.forEach(function (slide, index) {
        var mid = slide.el.offsetLeft + slide.el.offsetWidth / 2;
        var dist = Math.abs(mid - center);
        if (dist < bestDist) {
          bestDist = dist;
          best = index;
        }
      });
      return best;
    }

    function certRowSetCurrent(index, animate) {
      if (!certViewerBadges.length) return;
      index = Math.max(0, Math.min(certViewerBadges.length - 1, index));
      certRowCurrent = index;

      certViewerBadges.forEach(function (slide, i) {
        slide.el.classList.toggle('is-current', i === index);
      });

      if (certRowDots) {
        Array.prototype.slice.call(certRowDots.children).forEach(function (dot, i) {
          if (i === index) {
            dot.setAttribute('aria-current', 'true');
          } else {
            dot.removeAttribute('aria-current');
          }
        });
      }

      if (certRowPrev) certRowPrev.disabled = index === 0;
      if (certRowNext) certRowNext.disabled = index === certViewerBadges.length - 1;

      if (animate && certRowTrack) {
        var slide = certViewerBadges[index].el;
        var left = slide.offsetLeft - (certRowTrack.clientWidth - slide.offsetWidth) / 2;
        if (reduceMotion.matches) {
          certRowTrack.scrollLeft = left;
        } else {
          try {
            certRowTrack.scrollTo({ left: left, behavior: 'smooth' });
          } catch (error) {
            certRowTrack.scrollLeft = left;
          }
        }
      }
    }

    function certArrowButton(label, path) {
      var button = document.createElement('button');
      button.className = 'cert-arrow';
      button.type = 'button';
      button.setAttribute('aria-label', label);
      button.innerHTML = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + path + '"></path></svg>';
      return button;
    }

    function certClearFolderView() {
      certFolderBadges = [];
      certViewerBadges = [];
      certRowTrack = null;
      certRowDots = null;
      certRowPrev = null;
      certRowNext = null;
      certRowCurrent = -1;
      if (certFolderView) {
        while (certFolderView.firstChild) certFolderView.removeChild(certFolderView.firstChild);
      }
    }

    function certPaintFolderHead(academy) {
      if (certViewerLogo) certViewerLogo.innerHTML = certAcademyLogo(academy);
      if (certViewerFolderTitleEl) certViewerFolderTitleEl.textContent = academy.name;
      if (certViewerCountEl) certViewerCountEl.textContent = certCountLabel((academy.badges || []).length);
    }

    function certSetViewerMode(mode) {
      if (!certViewer) return;
      var medalMode = mode === 'medal';
      certViewer.setAttribute('data-mode', medalMode ? 'medal' : 'folder');
      if (certFolderView) certFolderView.hidden = medalMode;
      if (certMedalStage) certMedalStage.hidden = !medalMode;
      if (certViewerBack) certViewerBack.hidden = !medalMode;
      if (certViewerHead) certViewerHead.classList.toggle('is-back', medalMode);
      if (medalMode) {
        certViewer.setAttribute('aria-describedby', 'cert-viewer-desc');
      } else {
        certViewer.removeAttribute('aria-describedby');
      }
    }

    function certBuildFolderView(academy) {
      certClearFolderView();
      if (!certFolderView || !academy) return;
      var badges = academy.badges || [];
      if (!badges.length) return;

      if (badges.length === 1) {
        var single = document.createElement('div');
        single.className = 'cert-folder-single';
        var singleMedal = certBuildMedal(badges[0], 0);
        singleMedal.setAttribute('aria-label', 'View ' + (badges[0].title || 'badge') + ' in 3D');
        singleMedal.addEventListener('click', function () {
          certOpenBadge(0);
        });
        single.appendChild(singleMedal);
        certFolderView.appendChild(single);
        certFolderBadges.push({ medal: singleMedal, badge: badges[0], index: 0 });

        var singleHint = document.createElement('p');
        singleHint.className = 'cert-hint cert-folder-hint';
        singleHint.textContent = 'Click or tap a badge to open it.';
        certFolderView.appendChild(singleHint);
        return;
      }

      var row = document.createElement('div');
      row.className = 'cert-folder-row';

      var track = document.createElement('ul');
      track.className = 'cert-folder-track';
      track.setAttribute('role', 'list');
      track.setAttribute('aria-label', academy.name + ' badges');
      certRowTrack = track;

      badges.forEach(function (badge, index) {
        var li = document.createElement('li');
        li.className = 'cert-folder-slide';
        li.style.setProperty('--i', String(index));
        li.setAttribute('role', 'listitem');

        var medal = certBuildMedal(badge, index);
        medal.setAttribute('aria-label', 'View ' + (badge.title || 'badge') + ' in 3D');
        medal.addEventListener('click', function () {
          certOpenBadge(index);
        });

        li.appendChild(medal);
        track.appendChild(li);
        certViewerBadges.push({ el: li, medal: medal, badge: badge, index: index });
        certFolderBadges.push({ medal: medal, badge: badge, index: index });
      });

      row.appendChild(track);

      var foot = document.createElement('div');
      foot.className = 'cert-folder-row-foot';

      var hint = document.createElement('p');
      hint.className = 'cert-hint cert-folder-hint';
      hint.textContent = 'Click or tap a badge to open it.';
      foot.appendChild(hint);

      if (badges.length > 1) {
        var controls = document.createElement('div');
        controls.className = 'cert-controls';
        certRowPrev = certArrowButton('Previous badge', 'M12.2 4.6 6.8 10l5.4 5.4');
        certRowDots = document.createElement('div');
        certRowDots.className = 'cert-dots';
        certRowDots.setAttribute('role', 'group');
        certRowDots.setAttribute('aria-label', 'Choose a badge');
        certRowNext = certArrowButton('Next badge', 'M7.8 4.6 13.2 10l-5.4 5.4');

        badges.forEach(function (badge, index) {
          var dot = document.createElement('button');
          dot.className = 'cert-dot';
          dot.type = 'button';
          dot.setAttribute('aria-label', 'Show badge ' + (index + 1) + ': ' + (badge.title || ''));
          dot.addEventListener('click', function () {
            certRowSetCurrent(index, true);
          });
          certRowDots.appendChild(dot);
        });

        certRowPrev.addEventListener('click', function () {
          certRowSetCurrent(certRowCurrent - 1, true);
        });
        certRowNext.addEventListener('click', function () {
          certRowSetCurrent(certRowCurrent + 1, true);
        });

        track.addEventListener('scroll', function () {
          if (certRowScrollFrame) return;
          certRowScrollFrame = window.requestAnimationFrame(function () {
            certRowScrollFrame = null;
            if (certRowSettleTimer) window.clearTimeout(certRowSettleTimer);
            certRowSettleTimer = window.setTimeout(function () {
              certRowSettleTimer = null;
              certRowSetCurrent(certRowNearest(), false);
            }, 90);
          });
        }, { passive: true });

        controls.appendChild(certRowPrev);
        controls.appendChild(certRowDots);
        controls.appendChild(certRowNext);
        foot.appendChild(controls);
      }

      row.appendChild(foot);
      certFolderView.appendChild(row);

      if (certRowTrack) certRowSetCurrent(0, false);
    }

    /* Expanded folder: one badge becomes the 3D medal with its description card */
    function certPaintMedal(item) {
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

    function certOpenBadge(index) {
      if (!certViewer || !certViewerMedal) return;
      var academy = academies[certOpenAcademyIndex];
      var badge = academy && (academy.badges || [])[index];
      if (!badge) return;
      certOpenBadgeIndex = index;
      certPaintMedal(badge);
      if (certViewerTiltTimer) {
        window.clearTimeout(certViewerTiltTimer);
        certViewerTiltTimer = null;
      }
      certResetTilt(certViewerMedal);
      certViewerMedal.classList.add('is-active');
      certSetViewerMode('medal');
      certViewerMedal.focus({ preventScroll: true });
    }

    function certBackToFolder() {
      if (!certViewer || !certViewerOpen || certViewer.getAttribute('data-mode') !== 'medal') return;
      if (certViewerTiltTimer) {
        window.clearTimeout(certViewerTiltTimer);
        certViewerTiltTimer = null;
      }
      certResetTilt(certViewerMedal);
      if (certViewerMedal) certViewerMedal.classList.remove('is-active');
      certSetViewerMode('folder');
      var target = null;
      if (certViewerBadges.length) {
        var slide = certViewerBadges[Math.max(0, Math.min(certViewerBadges.length - 1, certOpenBadgeIndex))];
        if (slide) target = slide.medal;
      } else if (certFolderBadges.length) {
        target = certFolderBadges[0].medal;
      }
      if (target) target.focus({ preventScroll: true });
    }

    function certOpenFolder(index, trigger) {
      if (!certViewer || !certFolderView) return;
      index = Math.max(0, Math.min(academies.length - 1, index));
      var academy = academies[index];
      if (!academy) return;

      if (certViewerTimer) {
        window.clearTimeout(certViewerTimer);
        certViewerTimer = null;
      }
      certViewerClosing = false;

      if (certCurrent !== index) certSetCurrent(index, true);

      certViewerReturn = trigger || (certSlides[index] && certSlides[index].folder) || null;
      certOpenAcademyIndex = index;
      certOpenBadgeIndex = -1;
      certPaintFolderHead(academy);
      certBuildFolderView(academy);
      if (certViewerTiltTimer) {
        window.clearTimeout(certViewerTiltTimer);
        certViewerTiltTimer = null;
      }
      certResetTilt(certViewerMedal);
      if (certViewerMedal) certViewerMedal.classList.remove('is-active');
      certSetViewerMode('folder');

      certViewer.hidden = false;
      certViewerOpen = true;
      root.classList.add('cert-viewer-open');
      certViewer.offsetWidth;
      certViewer.classList.remove('is-closing');
      certViewer.classList.add('is-open');
      var first = certFolderBadges.length ? certFolderBadges[0].medal : certViewerBack;
      if (first) first.focus({ preventScroll: true });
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

    function certViewerFocusables() {
      if (!certViewer) return [];
      return Array.prototype.slice.call(certViewer.querySelectorAll('button')).filter(function (el) {
        return !el.disabled && !el.hidden && el.getClientRects().length > 0;
      });
    }

    if (certViewer && certViewerMedal) {
      Array.prototype.slice.call(certViewer.querySelectorAll('[data-cert-viewer-close]')).forEach(function (el) {
        el.addEventListener('click', function () {
          certCloseViewer();
        });
      });

      if (certViewerBack) {
        certViewerBack.addEventListener('click', function () {
          certBackToFolder();
        });
      }

      if (certViewerHead) {
        certViewerHead.addEventListener('click', function () {
          if (certViewer.getAttribute('data-mode') === 'medal') certBackToFolder();
        });
      }

      certViewerMedal.addEventListener('click', function () {
        certBackToFolder();
      });

      certViewerMedal.addEventListener('pointerdown', function (event) {
        if (certViewer.getAttribute('data-mode') !== 'medal') return;
        certViewerPointerId = event.pointerId;
      });

      certViewerMedal.addEventListener('pointermove', function (event) {
        if (reduceMotion.matches || !certViewerOpen) return;
        if (certViewer.getAttribute('data-mode') !== 'medal') return;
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
        if (certViewer.getAttribute('data-mode') !== 'medal') return;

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
          if (!certViewerOpen || certViewer.getAttribute('data-mode') !== 'medal') return;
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
          var focusables = certViewerFocusables();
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

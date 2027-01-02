/* ==========================================================================
   S.D. CITY PUBLIC SCHOOL (SDCPS) — INTERACTIVE SCRIPT
   Refined Editorial Motion, Monograph Tabs, Wings & Concierge Modals
   ========================================================================== */

(() => {
  'use strict';

  /* Legacy homepage fragment forwarding for sections moved to dedicated pages */
  const LEGACY_HASH_ROUTES = {
    '#campus': 'campus.html',
    '#updates': 'notices.html',
    '#leadership': 'about.html#leadership'
  };
  const isHomePage = Boolean(document.getElementById('visit-campus'));
  function redirectLegacyHash() {
    if (!isHomePage) return;
    const dest = LEGACY_HASH_ROUTES[window.location.hash];
    if (dest) {
      window.location.replace(dest);
    }
  }
  redirectLegacyHash();
  window.addEventListener('hashchange', redirectLegacyHash);
  if (isHomePage && LEGACY_HASH_ROUTES[window.location.hash]) return;

  /* -----------------------------------------------------------------------
     0. Intro Preloader — Centered School Entrance Drafting Animation
        0.00–0.75s  Ruler settles; pencil draws top edge of sign
        0.63–1.72s  Façade outlines trace, fills & windows arrive, ruler fades
        1.72–2.48s  Oxblood fills sign L→R; lettering reveals top-down
        2.48–3.33s  Construction guides recede; hold on finished sign
        3.33–3.90s  Paper lifts upward; existing hero settle starts together
        Append ?intro=1 to force replay (reduced motion always bypasses).
     ----------------------------------------------------------------------- */
  const preloader = document.getElementById('introPreloader');
  const skipBtn = document.getElementById('introSkipBtn');

  if (preloader && document.documentElement.classList.contains('intro-skipped')) {
    preloader.setAttribute('aria-hidden', 'true');
  } else if (preloader) {
    const parts = Object.fromEntries(
      Array.from(preloader.querySelectorAll('[data-part]')).map(el => [el.dataset.part, el])
    );
    const traces = Array.from(preloader.querySelectorAll('[data-trace]')).map(path => {
      const [start, end] = path.dataset.trace.split(',').map(Number);
      path.setAttribute('stroke-dasharray', '1 1');
      return { path, start, end };
    });

    const fascia = parts['fascia-fill'];
    const signCopy = parts['sign-copy'];
    const signLeft = Number(fascia.getAttribute('x'));
    const signTop = Number(fascia.getAttribute('y'));
    const signWidth = Number(fascia.dataset.fullWidth || 340);
    const signCopyHeight = Number(signCopy.dataset.fullHeight || 67);

    const LIFT_START_MS = 3330;
    const DURATION_MS = 3900;
    const SKIP_EXIT_MAX_MS = 460;

    let currentTime = 0;
    let currentLift = 0;
    let liftStarted = false;
    let skipping = false;
    let finished = false;
    let rafId = null;
    let startTime = 0;
    let finishTimer = null;

    const range = (t, start, end) => Math.min(1, Math.max(0, (t - start) / (end - start)));
    const ease = p => p * p * (3 - 2 * p);
    const setOpacity = (el, value) => {
      if (el) el.setAttribute('opacity', value.toFixed(3));
    };

    function markIntroSeen() {
      try {
        window.sessionStorage.setItem('sdcps-intro-seen', '1');
      } catch (e) {}
    }

    function beginHeroSettle() {
      if (liftStarted) return;
      liftStarted = true;
      document.body.classList.add('is-intro-lifting');
      preloader.classList.add('is-exiting');
    }

    function render(t) {
      const baseline = ease(range(t, 145, 745));
      const rulerIn = ease(range(t, 0, 280));
      const rulerOut = ease(range(t, 855, 1200));
      const traceEnd = ease(range(t, 2410, 2880));
      const ink = ease(range(t, 1720, 2300));
      const name = ease(range(t, 2070, 2480));
      const lift = ease(range(t, LIFT_START_MS, DURATION_MS));

      currentTime = t;
      currentLift = lift;

      const pencilX = (signLeft + signWidth * baseline).toFixed(2);
      parts['first-line'].setAttribute('d', `M${signLeft} ${signTop}H${pencilX}`);
      setOpacity(parts['first-line'], 1 - ink * 0.82);

      parts.ruler.setAttribute(
        'transform',
        `translate(0 ${11 * (1 - rulerIn) - 12 * rulerOut}) rotate(${-3 * (1 - rulerIn)} ${signLeft} ${signTop})`
      );
      setOpacity(parts.ruler, (0.36 + 0.64 * rulerIn) * (1 - rulerOut));

      parts.pencil.setAttribute('transform', `translate(${pencilX} ${signTop + 14 * ease(range(t, 750, 930))})`);
      setOpacity(parts.pencil, ease(range(t, 95, 205)) * (1 - ease(range(t, 730, 930))));

      setOpacity(parts.guides, ease(range(t, 180, 620)) * (1 - traceEnd));
      setOpacity(parts.grid, 0.87 - 0.69 * traceEnd);

      for (const { path, start, end } of traces) {
        const amount = ease(range(t, start, end));
        path.setAttribute('stroke-dashoffset', (1 - amount).toFixed(4));
        path.style.visibility = amount ? 'visible' : 'hidden';
      }

      setOpacity(parts.windows, ease(range(t, 1120, 1680)));
      setOpacity(parts.walls, ease(range(t, 1260, 1800)));
      setOpacity(parts['sign-depth'], 0.64 * ink);
      fascia.setAttribute('width', (ink * signWidth).toFixed(2));
      signCopy.setAttribute('height', (name * signCopyHeight).toFixed(2));

      if (t >= LIFT_START_MS) {
        beginHeroSettle();
      }
      preloader.style.transform = `translateY(${-101 * lift}%)`;
    }

    function finishIntro() {
      if (finished) return;
      finished = true;

      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (finishTimer !== null) {
        window.clearTimeout(finishTimer);
        finishTimer = null;
      }

      if (preloader.contains(document.activeElement) && document.activeElement.blur) {
        document.activeElement.blur();
      }

      markIntroSeen();
      preloader.classList.remove('is-exiting');
      preloader.classList.add('is-done');
      preloader.setAttribute('aria-hidden', 'true');
      preloader.style.transform = '';
      preloader.style.transition = '';
      document.body.classList.remove('is-intro-active', 'is-intro-lifting');
      document.documentElement.classList.add('intro-skipped');
      window.removeEventListener('keydown', onIntroKeydown);
      preloader.removeEventListener('transitionend', onExitTransitionEnd);
    }

    function onExitTransitionEnd(e) {
      if (e.target === preloader && e.propertyName === 'transform') {
        finishIntro();
      }
    }

    function skipIntro() {
      if (finished || skipping) return;
      skipping = true;

      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }

      markIntroSeen();
      beginHeroSettle();

      // Anchor current position (works seamlessly during drawing AND mid-exit)
      const currentY = -101 * currentLift;
      const exitMs = Math.max(140, Math.round((1 - currentLift) * SKIP_EXIT_MAX_MS));

      preloader.style.transition = 'none';
      preloader.style.transform = `translateY(${currentY}%)`;
      void preloader.offsetHeight;

      preloader.addEventListener('transitionend', onExitTransitionEnd);
      preloader.style.transition = `transform ${exitMs}ms cubic-bezier(0.22, 1, 0.36, 1)`;
      preloader.style.transform = 'translateY(-101%)';
      finishTimer = window.setTimeout(finishIntro, exitMs + 80);
    }

    function onIntroKeydown(e) {
      if (e.key === 'Escape') {
        skipIntro();
      }
    }

    function tick(now) {
      if (finished || skipping) return;
      const t = Math.min(DURATION_MS, now - startTime);
      render(t);
      if (t >= DURATION_MS) {
        finishIntro();
        return;
      }
      rafId = window.requestAnimationFrame(tick);
    }

    document.body.classList.add('is-intro-active');
    render(0);

    let started = false;
    const launchOnce = () => {
      if (started || finished || skipping) return;
      started = true;
      startTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    };

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(launchOnce).catch(launchOnce);
      window.setTimeout(launchOnce, 250);
    } else {
      launchOnce();
    }

    if (skipBtn) {
      skipBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        skipIntro();
      });
    }

    preloader.addEventListener('click', skipIntro);
    window.addEventListener('keydown', onIntroKeydown);
  }

  /* -----------------------------------------------------------------------
     1. Scroll Progress Hairline & Sticky Header Elevation
     ----------------------------------------------------------------------- */
  const header = document.getElementById('siteHeader');
  const heroTitle = document.getElementById('hero-title');
  const heroFadeHost = heroTitle ? heroTitle.closest('.hero-copy') || heroTitle : null;
  const heritageHeading = document.querySelector('#heritage .heritage-intro h2');
  const heritageTitleInner = heritageHeading
    ? heritageHeading.querySelector('.heritage-title-inner')
    : null;
  const progressBar = document.getElementById('scrollProgress');
  const navLinks = Array.from(document.querySelectorAll('.main-nav .nav-link'));
  const sectionIds = ['admissions', 'visit-campus'];
  const sections = sectionIds
    .map(id => document.getElementById(id))
    .filter(Boolean);

  /* Opening Motion: Reversible Hero Fade (H1 + CTA) + One-Time Heritage Rise */
  const heroMotionMq = window.matchMedia('(prefers-reduced-motion: no-preference)');
  let openingMotionRafId = null;
  let heritageArrived = false;

  function clearOpeningMotion() {
    if (openingMotionRafId !== null) {
      window.cancelAnimationFrame(openingMotionRafId);
      openingMotionRafId = null;
    }
    if (heroFadeHost) {
      heroFadeHost.style.removeProperty('--hero-title-opacity');
    }
    if (heritageTitleInner) {
      heritageTitleInner.classList.remove('is-arriving');
      heritageArrived = true;
    }
  }

  function updateOpeningMotion() {
    openingMotionRafId = null;
    if (!heroMotionMq.matches) {
      clearOpeningMotion();
      return;
    }

    // Read all layout geometry before writing styles
    const scrollY = window.scrollY || window.pageYOffset || 0;
    const viewportHeight = document.documentElement.clientHeight;
    const headerRect = header ? header.getBoundingClientRect() : null;
    const titleRect = heroTitle ? heroTitle.getBoundingClientRect() : null;
    const heritageRect = heritageHeading ? heritageHeading.getBoundingClientRect() : null;

    // 1. Reversible scroll-linked hero headline & visit button fade
    if (heroFadeHost && heroTitle && headerRect && titleRect && heritageRect) {
      const headerViewportBottom = headerRect.bottom;
      const titleDocumentTop = titleRect.top + scrollY;
      const titleDocumentBottom = titleRect.bottom + scrollY;
      const heritageHeadingDocumentTop = heritageRect.top + scrollY;

      const start = Math.max(
        0,
        heritageHeadingDocumentTop - viewportHeight,
        titleDocumentBottom - viewportHeight + 48
      );
      const fadeDistance = Math.min(150, Math.max(96, viewportHeight * 0.15));
      const end = Math.min(start + fadeDistance, titleDocumentTop - headerViewportBottom);

      if (end - start < 72 || scrollY <= 0) {
        heroFadeHost.style.setProperty('--hero-title-opacity', '1');
      } else {
        const progress = Math.min(1, Math.max(0, (scrollY - start) / (end - start)));
        const opacity = 1 - progress * progress * (3 - 2 * progress);
        heroFadeHost.style.setProperty('--hero-title-opacity', opacity.toFixed(4));
      }
    } else if (heroFadeHost) {
      heroFadeHost.style.removeProperty('--hero-title-opacity');
    }

    // 2. One-time Heritage heading rise (independent of hero short-window fallback)
    if (heritageTitleInner && !heritageArrived && heritageRect && headerRect) {
      const enteredViewport = heritageRect.top <= viewportHeight - 16;
      const visibleBelowHeader = heritageRect.bottom > headerRect.bottom;
      if (enteredViewport && visibleBelowHeader) {
        heritageArrived = true;
        heritageTitleInner.classList.add('is-arriving');
      }
    }
  }

  function scheduleOpeningMotion() {
    if (!heroMotionMq.matches) {
      clearOpeningMotion();
      return;
    }
    if (openingMotionRafId !== null) return;
    openingMotionRafId = window.requestAnimationFrame(updateOpeningMotion);
  }

  function onScroll() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min((scrollTop / docHeight) * 100, 100) : 0;

    if (progressBar) {
      progressBar.style.width = `${pct}%`;
    }

    if (header) {
      const fadeStart = 16;
      const fadeEnd = 160;
      const progress = Math.min(1, Math.max(0, (scrollTop - fadeStart) / (fadeEnd - fadeStart)));
      header.style.setProperty('--header-scroll', progress.toFixed(3));
      header.classList.toggle('is-scrolled', scrollTop > 24);
    }

    scheduleOpeningMotion();

    // Active section highlight (homepage only so subpage active states persist)
    if (sections.length) {
      let currentId = 'top';
      for (const sec of sections) {
        const rect = sec.getBoundingClientRect();
        if (rect.top <= 160) {
          currentId = sec.id;
        }
      }

      navLinks.forEach(link => {
        const single = link.dataset.navSection;
        const group = link.dataset.navSections ? link.dataset.navSections.split(' ') : null;
        if (single) {
          link.classList.toggle('is-active', single === currentId);
        } else if (group) {
          link.classList.toggle('is-active', group.includes(currentId));
        }
      });
    }
  }

  const onMotionPrefChange = () => scheduleOpeningMotion();
  if (typeof heroMotionMq.addEventListener === 'function') {
    heroMotionMq.addEventListener('change', onMotionPrefChange);
  } else if (typeof heroMotionMq.addListener === 'function') {
    heroMotionMq.addListener(onMotionPrefChange);
  }

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(scheduleOpeningMotion).catch(() => {});
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', scheduleOpeningMotion, { passive: true });
  window.addEventListener('pageshow', scheduleOpeningMotion);
  onScroll();

  /* Desktop Mega Dropdowns — Life at S.D. & CBSE Corner */
  const DROPDOWN_CLOSE_DELAY_MS = 300;
  const dropdownControllers = [];

  function closeAllDropdowns(except = null) {
    dropdownControllers.forEach(ctrl => {
      if (ctrl !== except) ctrl.setOpen(false);
    });
  }

  function initHeaderDropdown(container) {
    const trigger = container?.querySelector('.nav-dropdown-trigger');
    const menu = container?.querySelector('.nav-dropdown-menu');
    if (!container || !trigger || !menu) return null;

    const rowItems = Array.from(menu.querySelectorAll('.mega-item'));
    const previewCard = menu.querySelector('.mega-feature-card');
    const previewImg = previewCard?.querySelector('[data-preview-slot="img"]') || previewCard?.querySelector('img');
    const previewTitle = previewCard?.querySelector('[data-preview-slot="title"]') || previewCard?.querySelector('#lifePreviewTitle');
    const previewDesc = previewCard?.querySelector('[data-preview-slot="desc"]') || previewCard?.querySelector('#lifePreviewDesc');
    const items = previewCard ? [...rowItems, previewCard] : rowItems;

    let closeTimer = null;
    let pinned = false;
    let hoverOpenedAt = 0;
    let lastPointer = { x: -1, y: -1 };

    function updatePreview(item) {
      if (!item || !previewCard || !item.dataset.previewImg) return;
      const { previewImg: src, previewAlt, previewTitle: title, previewDesc: desc, previewHref, previewExternal, previewModal } = item.dataset;
      rowItems.forEach(el => el.classList.toggle('is-previewing', el === item));
      if (previewImg && previewImg.getAttribute('src') !== src) {
        previewImg.src = src;
        previewImg.alt = previewAlt || '';
      }
      if (title && previewTitle) previewTitle.textContent = title;
      if (desc && previewDesc) previewDesc.textContent = desc;
      if (previewModal) {
        previewCard.setAttribute('href', `#${previewModal}`);
        previewCard.dataset.modalLink = previewModal;
        previewCard.removeAttribute('target');
        previewCard.removeAttribute('rel');
      } else if (previewHref) {
        previewCard.setAttribute('href', previewHref);
        delete previewCard.dataset.modalLink;
        if (previewExternal === 'true') {
          previewCard.setAttribute('target', '_blank');
          previewCard.setAttribute('rel', 'noopener noreferrer');
        } else {
          previewCard.removeAttribute('target');
          previewCard.removeAttribute('rel');
        }
      }
    }

    function cancelClose() {
      if (closeTimer) {
        window.clearTimeout(closeTimer);
        closeTimer = null;
      }
    }

    function isPointInSafeZone(x, y) {
      if (x < 0 || y < 0) return false;
      const btn = trigger.getBoundingClientRect();
      const panel = menu.getBoundingClientRect();

      // Cursor on or directly around the trigger button
      if (
        x >= btn.left - 10 &&
        x <= btn.right + 10 &&
        y >= btn.top - 10 &&
        y <= btn.bottom + 12
      ) {
        return true;
      }

      if (!container.classList.contains('is-open')) {
        return false;
      }

      // Cursor on or within a 14px cushion of the floating dropdown card
      if (
        x >= panel.left - 14 &&
        x <= panel.right + 14 &&
        y >= panel.top - 8 &&
        y <= panel.bottom + 14
      ) {
        return true;
      }

      // Diagonal corridor strictly below the header links between button bottom and menu top
      if (
        y >= btn.bottom &&
        y <= panel.top &&
        x >= Math.min(btn.left - 12, panel.left) &&
        x <= Math.max(btn.right + 12, panel.right)
      ) {
        return true;
      }

      return false;
    }

    function isCursorOver() {
      if (trigger.matches(':hover') || menu.matches(':hover')) {
        return true;
      }
      return isPointInSafeZone(lastPointer.x, lastPointer.y);
    }

    function setOpen(open, { isPinned = false } = {}) {
      cancelClose();
      if (open) closeAllDropdowns(controller);
      pinned = open ? isPinned : false;
      container.classList.toggle('is-open', open);
      trigger.setAttribute('aria-expanded', String(open));
    }

    function scheduleClose(delay = DROPDOWN_CLOSE_DELAY_MS, { forceRestart = false } = {}) {
      if (pinned) return;
      if (closeTimer && !forceRestart) return;
      cancelClose();
      closeTimer = window.setTimeout(() => {
        closeTimer = null;
        if (pinned) return;
        if (isCursorOver()) return;
        setOpen(false);
      }, delay);
    }

    const controller = {
      container,
      trigger,
      setOpen,
      scheduleClose,
      isPinned: () => pinned,
      isOpen: () => container.classList.contains('is-open')
    };

    trigger.addEventListener('pointerenter', () => {
      cancelClose();
      if (!controller.isOpen()) {
        hoverOpenedAt = performance.now();
        setOpen(true, { isPinned: false });
      }
    });

    menu.addEventListener('pointerenter', cancelClose);

    // Single source of truth for staying open across trigger <-> menu transitions
    document.addEventListener('pointermove', e => {
      lastPointer = { x: e.clientX, y: e.clientY };
      if (!controller.isOpen() || pinned) return;
      if (isPointInSafeZone(e.clientX, e.clientY)) {
        cancelClose();
      } else {
        scheduleClose();
      }
    }, { passive: true });

    document.documentElement.addEventListener('pointerleave', () => {
      lastPointer = { x: -1, y: -1 };
      if (controller.isOpen() && !pinned) {
        scheduleClose();
      }
    });

    trigger.addEventListener('click', () => {
      const openedJustByHover =
        controller.isOpen() && !pinned && (performance.now() - hoverOpenedAt < 600);
      if (!controller.isOpen() || openedJustByHover) {
        setOpen(true, { isPinned: true });
      } else {
        setOpen(false);
      }
    });

    trigger.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setOpen(true, { isPinned: true });
        items[0]?.focus();
      }
    });

    rowItems.forEach(item => {
      item.addEventListener('mouseenter', () => updatePreview(item));
      item.addEventListener('focus', () => updatePreview(item));
    });

    if (previewCard) {
      previewCard.addEventListener('click', e => {
        const modalId = previewCard.dataset.modalLink;
        if (modalId) {
          e.preventDefault();
          setOpen(false);
          openModal(document.getElementById(modalId));
        }
      });
    }

    items.forEach((item, idx) => {
      item.addEventListener('click', () => setOpen(false));
      item.addEventListener('keydown', e => {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          items[(idx + 1) % items.length]?.focus();
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          if (idx === 0) {
            trigger.focus();
          } else {
            items[idx - 1]?.focus();
          }
        }
      });
    });

    container.addEventListener('focusout', e => {
      if (!container.contains(e.relatedTarget)) {
        setOpen(false);
      }
    });

    document.addEventListener('click', e => {
      if (!container.contains(e.target)) {
        setOpen(false);
      }
    });

    dropdownControllers.push(controller);
    return controller;
  }

  // Initialize every header dropdown with the same shared component controller
  document.querySelectorAll('.site-header .nav-dropdown').forEach(initHeaderDropdown);

  // Moving horizontally to a non-dropdown header link closes any unpinned dropdown crisply
  const nonDropdownNavItems = Array.from(
    document.querySelectorAll('.site-header .nav-link:not(.nav-dropdown-trigger), .site-header .btn--nav')
  );
  nonDropdownNavItems.forEach(el => {
    el.addEventListener('pointerenter', () => {
      dropdownControllers.forEach(ctrl => {
        if (!ctrl.isPinned() && ctrl.isOpen()) {
          ctrl.scheduleClose(140, { forceRestart: true });
        }
      });
    });
  });

  /* -----------------------------------------------------------------------
     2. IntersectionObserver Reveal Animations
     ----------------------------------------------------------------------- */
  const revealEls = document.querySelectorAll('.reveal, .visit-campus-map');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach(el => observer.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('is-visible'));
  }

  /* -----------------------------------------------------------------------
     3. Mobile Navigation Drawer
     ----------------------------------------------------------------------- */
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileCloseBtn = document.getElementById('mobileCloseBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const mobileNavLinks = document.querySelectorAll('a.mobile-nav-link, .mobile-subnav-link');
  const mobileLifeGroup = document.getElementById('mobileLifeGroup');
  const mobileLifeBtn = document.getElementById('mobileLifeBtn');
  const mobileLifeSubnav = document.getElementById('mobileLifeSubnav');

  const mobileCbseGroup = document.getElementById('mobileCbseGroup');
  const mobileCbseToggleBtn = document.getElementById('mobileCbseToggleBtn');
  const mobileCbseSubnav = document.getElementById('mobileCbseSubnav');

  function setDrawer(open) {
    if (!mobileDrawer) return;
    mobileDrawer.classList.toggle('is-open', open);
    mobileDrawer.setAttribute('aria-hidden', String(!open));
    if (mobileMenuBtn) mobileMenuBtn.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  }

  function setMobileGroup(group, btn, subnav, open) {
    if (!group || !btn || !subnav) return;
    group.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', String(open));
    subnav.hidden = !open;
  }

  mobileMenuBtn?.addEventListener('click', () => setDrawer(true));
  mobileCloseBtn?.addEventListener('click', () => setDrawer(false));
  mobileLifeBtn?.addEventListener('click', () => {
    const isOpen = mobileLifeGroup?.classList.contains('is-open');
    setMobileGroup(mobileLifeGroup, mobileLifeBtn, mobileLifeSubnav, !isOpen);
  });
  mobileCbseToggleBtn?.addEventListener('click', () => {
    const isOpen = mobileCbseGroup?.classList.contains('is-open');
    setMobileGroup(mobileCbseGroup, mobileCbseToggleBtn, mobileCbseSubnav, !isOpen);
  });
  mobileNavLinks.forEach(link => link.addEventListener('click', () => {
    setMobileGroup(mobileLifeGroup, mobileLifeBtn, mobileLifeSubnav, false);
    setMobileGroup(mobileCbseGroup, mobileCbseToggleBtn, mobileCbseSubnav, false);
    setDrawer(false);
  }));

  /* -----------------------------------------------------------------------
     Student scene depth — fine pointers only, with motion preference support
     ----------------------------------------------------------------------- */
  const sceneMotion = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');

  document.querySelectorAll('.student-scene').forEach(scene => {
    scene.addEventListener('pointermove', event => {
      if (!sceneMotion.matches || event.pointerType === 'touch') return;

      const bounds = scene.getBoundingClientRect();
      const x = 2 * (event.clientX - bounds.left) / bounds.width - 1;
      const y = 2 * (event.clientY - bounds.top) / bounds.height - 1;

      scene.style.setProperty('--scene-x', x.toFixed(3));
      scene.style.setProperty('--scene-y', y.toFixed(3));
    }, { passive: true });

    scene.addEventListener('pointerleave', () => {
      scene.style.removeProperty('--scene-x');
      scene.style.removeProperty('--scene-y');
    });
  });

  /* -----------------------------------------------------------------------
     4. Academic Wings — Four-Chapter Pinned Scroll Story
     Storybook -> Project grid -> Geometry construction -> Veranda arch + 3 paths
     ----------------------------------------------------------------------- */
  const wingsStory = document.getElementById("wingsStory");
  const wingsStage = document.getElementById("wingsStage");
  const wingsMorphSvg = document.getElementById("wingsMorphSvg");
  const wingsMasonry = document.getElementById("wingsMasonry");
  const wingsMasonryPaths = wingsMasonry ? Array.from(wingsMasonry.querySelectorAll("path")) : [];
  const wingsProgressFill = document.getElementById("wingsProgressFill");
  const wingsStageInner = wingsStage ? wingsStage.querySelector(".wings-stage-inner") : null;
  const wingsChapters = wingsStory ? Array.from(wingsStory.querySelectorAll(".wings-chapter")) : [];

  if (wingsStory && wingsStage && wingsMorphSvg && wingsChapters.length === 4) {
    const STROKE_KEYS = ["spine","outline","frame","arc","line1","line2","line3","line4","line5","line6","guide1","guide2","guide3","path1","path2","path3"];
    const WING_SHAPES = {"book":{"spine":[280,126,280,154.7,280,183.3,280,212,280,240.7,280,269.3,280,298],"outline":[96,294,96,236.7,96,179.3,96,122,156,108,234,108,280,126,326,108,404,108,464,122,464,179.3,464,236.7,464,294,404,280,326,280,280,298,234,280,156,280,96,294],"frame":[110,280,110,231.3,110,182.7,110,134,166,122,238,122,280,138,322,122,394,122,450,134,450,182.7,450,231.3,450,280],"arc":[130,156,170,150,224,152,280,162,336,152,390,150,430,156,430,156,430,156,430,156,430,156,430,156,430,156],"line1":[130,186,151.3,184.7,172.7,183.3,194,182,214.7,184,235.3,186,256,188],"line2":[130,218,151.3,216.7,172.7,215.3,194,214,214.7,216,235.3,218,256,220],"line3":[130,250,151.3,248.7,172.7,247.3,194,246,214.7,248,235.3,250,256,252],"line4":[304,188,324.7,186,345.3,184,366,182,387.3,183.3,408.7,184.7,430,186],"line5":[304,220,324.7,218,345.3,216,366,214,387.3,215.3,408.7,216.7,430,218],"line6":[304,252,324.7,250,345.3,248,366,246,387.3,247.3,408.7,248.7,430,250],"guide1":[130,140,146.7,139.3,163.3,138.7,180,138],"guide2":[304,140,323.3,139.3,342.7,138.7,362,138],"guide3":[264,298,274.7,298,285.3,298,296,298],"path1":[122,304,143.3,302,164.7,300,186,298,205.3,300,224.7,302,244,304],"path2":[256,308,264,309.3,272,310.7,280,312,288,310.7,296,309.3,304,308],"path3":[316,304,335.3,302,354.7,300,374,298,395.3,300,416.7,302,438,304]},"grid":{"spine":[280,120,280,149.3,280,178.7,280,208,280,237.3,280,266.7,280,296],"outline":[100,296,100,237.3,100,178.7,100,120,160,120,220,120,280,120,340,120,400,120,460,120,460,178.7,460,237.3,460,296,400,296,340,296,280,296,220,296,160,296,100,296],"frame":[118,278,118,231.3,118,184.7,118,138,172,138,226,138,280,138,334,138,388,138,442,138,442,184.7,442,231.3,442,278],"arc":[118,138,172,138,226,138,280,138,334,138,388,138,442,138,442,184.7,442,231.3,442,278,334,278,226,278,118,278],"line1":[118,173,172,173,226,173,280,173,334,173,388,173,442,173],"line2":[118,208,172,208,226,208,280,208,334,208,388,208,442,208],"line3":[118,243,172,243,226,243,280,243,334,243,388,243,442,243],"line4":[172,138,172,161.3,172,184.7,172,208,172,231.3,172,254.7,172,278],"line5":[226,138,226,161.3,226,184.7,226,208,226,231.3,226,254.7,226,278],"line6":[334,138,334,161.3,334,184.7,334,208,334,231.3,334,254.7,334,278],"guide1":[388,138,388,184.7,388,231.3,388,278],"guide2":[172,243,208,219.7,244,196.3,280,173],"guide3":[280,173,316,161.3,352,149.7,388,138],"path1":[118,306,136,306,154,306,172,306,190,306,208,306,226,306],"path2":[246,306,257.3,306,268.7,306,280,306,291.3,306,302.7,306,314,306],"path3":[334,306,352,306,370,306,388,306,406,306,424,306,442,306]},"geometry":{"spine":[280,108,280,136,280,164,280,192,280,219.3,280,246.7,280,274],"outline":[112,274,112,236.7,112,199.3,112,162,168,162,224,162,280,162,336,162,392,162,448,162,448,199.3,448,236.7,448,274,392,274,336,274,280,274,224,274,168,274,112,274],"frame":[168,274,186.7,255.3,205.3,236.7,224,218,242.7,199.3,261.3,180.7,280,162,298.7,180.7,317.3,199.3,336,218,354.7,236.7,373.3,255.3,392,274],"arc":[168,274,168,212.1,218.1,162,280,162,341.9,162,392,212.1,392,274,392,274,392,274,392,274,392,274,392,274,392,274],"line1":[140,162,186.7,162,233.3,162,280,162,326.7,162,373.3,162,420,162],"line2":[150,218,193.3,218,236.7,218,280,218,323.3,218,366.7,218,410,218],"line3":[88,274,152,274,216,274,280,274,344,274,408,274,472,274],"line4":[280,274,264.7,258.7,249.3,243.3,234,228,218,212,202,196,186,180],"line5":[280,274,295.3,258.7,310.7,243.3,326,228,342,212,358,196,374,180],"line6":[224,162,224,180.7,224,199.3,224,218,224,236.7,224,255.3,224,274],"guide1":[336,162,336,199.3,336,236.7,336,274],"guide2":[268,162,276,162,284,162,292,162],"guide3":[274,274,278,274,282,274,286,274],"path1":[210,288,215.3,288,220.7,288,226,288,230.7,288,235.3,288,240,288],"path2":[268,288,272,288,276,288,280,288,284,288,288,288,292,288],"path3":[320,288,324.7,288,329.3,288,334,288,339.3,288,344.7,288,350,288]},"arch":{"spine":[66,130,137.3,130,208.7,130,280,130,351.3,130,422.7,130,494,130],"outline":[66,266,66,213.3,66,160.7,66,108,109.3,108,152.7,108,196,108,224,108,252,108,280,108,308,108,336,108,364,108,407.3,108,450.7,108,494,108,494,160.7,494,213.3,494,266],"frame":[214,266,214,242.7,214,219.3,214,196,214,178,232,168,280,168,328,168,346,178,346,196,346,219.3,346,242.7,346,266],"arc":[196,266,196,186,214,156,280,156,346,156,364,186,364,266,364,266,364,266,364,266,364,266,364,266,364,266],"line1":[66,142,137.3,142,208.7,142,280,142,351.3,142,422.7,142,494,142],"line2":[54,276,129.3,276,204.7,276,280,276,355.3,276,430.7,276,506,276],"line3":[42,288,121.3,288,200.7,288,280,288,359.3,288,438.7,288,518,288],"line4":[96,266,96,186,104,158,134,158,164,158,172,186,172,266],"line5":[388,266,388,186,396,158,426,158,456,158,464,186,464,266],"line6":[164,266,164,243.3,164,220.7,164,198,164,178,152,168,134,168],"guide1":[396,266,396,243.3,396,220.7,396,198],"guide2":[66,98,208.7,98,351.3,98,494,98],"guide3":[396,198,396,178,408,168,426,168],"path1":[254,288,244,314,214,342,176,360,156,368,140,374,124,378],"path2":[280,288,280,303.3,280,318.7,280,334,280,350,280,366,280,382],"path3":[306,288,316,314,346,342,384,360,404,368,420,374,436,378]}};

    const strokeEls = STROKE_KEYS.map(key => ({
      key,
      el: wingsMorphSvg.querySelector(`[data-stroke="${key}"]`)
    })).filter(item => item.el);

    const clamp01 = v => Math.max(0, Math.min(1, v));
    const smoothstep = v => {
      const t = clamp01(v);
      return t * t * (3 - 2 * t);
    };

    function buildMorphPath(a, b, t) {
      const len = a.length;
      const lerp = i => (a[i] + (b[i] - a[i]) * t).toFixed(1);
      let d = `M${lerp(0)} ${lerp(1)}`;
      for (let i = 2; i < len; i += 6) {
        d += ` C${lerp(i)} ${lerp(i + 1)} ${lerp(i + 2)} ${lerp(i + 3)} ${lerp(i + 4)} ${lerp(i + 5)}`;
      }
      return d;
    }

    function setChapterVisual(el, opacity, offsetY) {
      el.style.setProperty("--ch-opacity", opacity.toFixed(3));
      el.style.setProperty("--ch-y", `${offsetY.toFixed(1)}px`);
      el.classList.toggle("is-active", opacity > 0.5);
    }

    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let rafPending = false;
    let isEnhanced = false;

    function disableEnhancedMode() {
      isEnhanced = false;
      wingsStory.classList.remove("is-story-enhanced");
      wingsChapters.forEach(ch => {
        ch.style.removeProperty("--ch-opacity");
        ch.style.removeProperty("--ch-y");
      });
      if (wingsProgressFill) wingsProgressFill.style.transform = "scaleX(0)";
      if (wingsMasonry) wingsMasonry.setAttribute("opacity", "0");
      strokeEls.forEach(({ el }) => {
        el.style.removeProperty("stroke-dasharray");
        el.style.removeProperty("stroke-dashoffset");
      });
    }

    function renderWingsStory() {
      rafPending = false;
      const header = document.getElementById("siteHeader");
      const headerBottom = header ? header.getBoundingClientRect().bottom : 76;
      const availableHeight = document.documentElement.clientHeight - headerBottom;
      let shouldEnhance = !reducedMotionQuery.matches && window.innerHeight >= 540 && availableHeight >= 460;

      if (shouldEnhance !== isEnhanced) {
        if (!shouldEnhance) {
          disableEnhancedMode();
          return;
        }
        isEnhanced = true;
        wingsStory.classList.add("is-story-enhanced");
      }

      if (!isEnhanced) return;

      // Ensure stage content actually fits comfortably (e.g. high browser zoom / large text)
      if (wingsStageInner && wingsStageInner.scrollHeight > availableHeight - 8) {
        disableEnhancedMode();
        return;
      }

      const trackRect = wingsStory.getBoundingClientRect();
      const scrollable = Math.max(1, wingsStory.offsetHeight - wingsStage.offsetHeight);
      const progress = clamp01((headerBottom - trackRect.top) / scrollable);

      if (wingsProgressFill) {
        wingsProgressFill.style.transform = `scaleX(${progress.toFixed(4)})`;
      }

      // Prompt timing table:
      // 0.00-0.18: Foundational (spine visible at entry, cover & ruled pages draw in around it)
      // 0.18-0.26: notebook rules -> project grid, switch to Preparatory & middle
      // 0.26-0.43: hold project grid
      // 0.43-0.51: grid -> geometry construction, switch to Secondary
      // 0.51-0.68: hold geometry construction
      // 0.68-0.78: geometry arc -> veranda arch + three paths + masonry lines, switch to Senior secondary
      // 0.78-1.00: hold completed arch & release into #academic-wing-details
      let fromKey = "book";
      let toKey = "book";
      let localT = 0;

      if (progress <= 0.18) {
        fromKey = "book";
        toKey = "book";
        localT = 0;
      } else if (progress < 0.26) {
        fromKey = "book";
        toKey = "grid";
        localT = smoothstep((progress - 0.18) / 0.08);
      } else if (progress <= 0.43) {
        fromKey = "grid";
        toKey = "grid";
        localT = 0;
      } else if (progress < 0.51) {
        fromKey = "grid";
        toKey = "geometry";
        localT = smoothstep((progress - 0.43) / 0.08);
      } else if (progress <= 0.68) {
        fromKey = "geometry";
        toKey = "geometry";
        localT = 0;
      } else if (progress < 0.78) {
        fromKey = "geometry";
        toKey = "arch";
        localT = smoothstep((progress - 0.68) / 0.10);
      } else {
        fromKey = "arch";
        toKey = "arch";
        localT = 0;
      }

      // Chapter 1 draw-in: spine always visible at entry, cover draws in (0-7%), ruled pages (4-12%)
      const coverAmt = smoothstep(progress / 0.07);
      const ruledAmt = smoothstep((progress - 0.04) / 0.08);
      const coverDraw = 0.65 + 0.35 * coverAmt;
      const ruledDraw = 0.35 + 0.65 * ruledAmt;

      // Subtle guide detail finish near the end of transitions
      const masonryProgress = smoothstep((progress - 0.73) / 0.05);

      strokeEls.forEach(({ key, el }) => {
        el.setAttribute("d", buildMorphPath(WING_SHAPES[fromKey][key], WING_SHAPES[toKey][key], localT));

        if (key === "spine") {
          el.style.strokeDasharray = "";
          el.style.strokeDashoffset = "";
        } else if (key === "outline" || key === "frame") {
          el.style.strokeDasharray = coverDraw < 0.999 ? "100" : "";
          el.style.strokeDashoffset = coverDraw < 0.999 ? (100 * (1 - coverDraw)).toFixed(2) : "";
        } else if (key.startsWith("line") || key.startsWith("guide")) {
          el.style.strokeDasharray = ruledDraw < 0.999 ? "100" : "";
          el.style.strokeDashoffset = ruledDraw < 0.999 ? (100 * (1 - ruledDraw)).toFixed(2) : "";
        } else {
          el.style.strokeDasharray = "";
          el.style.strokeDashoffset = "";
        }
      });

      if (wingsMasonry) {
        wingsMasonry.setAttribute("opacity", (0.72 * masonryProgress).toFixed(3));
        const dashOffset = (100 * (1 - masonryProgress)).toFixed(2);
        wingsMasonryPaths.forEach(p => {
          p.style.strokeDasharray = masonryProgress < 0.999 ? "100" : "";
          p.style.strokeDashoffset = masonryProgress < 0.999 ? dashOffset : "";
        });
      }

      // Single crisp copy switch per transition, completely still during holds
      const ch1Out = smoothstep((progress - 0.20) / 0.03);
      const ch2In = smoothstep((progress - 0.22) / 0.04);
      const ch2Out = smoothstep((progress - 0.45) / 0.03);
      const ch3In = smoothstep((progress - 0.47) / 0.04);
      const ch3Out = smoothstep((progress - 0.70) / 0.03);
      const ch4In = smoothstep((progress - 0.72) / 0.05);

      const op1 = 1 - ch1Out;
      const op2 = Math.min(ch2In, 1 - ch2Out);
      const op3 = Math.min(ch3In, 1 - ch3Out);
      const op4 = ch4In;

      setChapterVisual(wingsChapters[0], op1, 0);
      setChapterVisual(wingsChapters[1], op2, 0);
      setChapterVisual(wingsChapters[2], op3, 0);
      setChapterVisual(wingsChapters[3], op4, 0);
    }

    function scheduleWingsStory() {
      if (rafPending) return;
      rafPending = true;
      window.requestAnimationFrame(renderWingsStory);
    }

    window.addEventListener("scroll", scheduleWingsStory, { passive: true });
    window.addEventListener("resize", scheduleWingsStory, { passive: true });
    window.addEventListener("pageshow", scheduleWingsStory);
    if (reducedMotionQuery.addEventListener) {
      reducedMotionQuery.addEventListener("change", scheduleWingsStory);
    } else if (reducedMotionQuery.addListener) {
      reducedMotionQuery.addListener(scheduleWingsStory);
    }

    renderWingsStory();
  }

  /* -----------------------------------------------------------------------
     6. Modals (Space Dossiers, CBSE Disclosure, Fee Desk)
     ----------------------------------------------------------------------- */
  const spaceData = {
    courtyard: {
      title: 'The Grounds & Veranda Pavilion',
      image: 'assets/courtyard-pavilion.jpg',
      alt: 'Expansive green sports lawn and brick veranda at SDCPS',
      spec: '135 Kanal Estate · Chintpurni Road',
      description:
        'Built on ancestral land generously donated by Late Smt. Koklan Devi Sood, the outdoor grounds give students rare breathing room in Hoshiarpur. Mornings open across manicured lawns framed by heritage trees, supporting inter-house athletics, picnics, festivals, and annual fetes.',
      highlights: [
        ['Setting', 'Shivalik Foothills · Quiet & Green'],
        ['Activities', 'Sports, Morning Assembly, Annual Fete'],
        ['Transit', 'Caretaker-assisted school buses across routes']
      ]
    },
    arch: {
      title: 'Academic Quadrangle',
      image: 'assets/hero-campus.jpg',
      alt: 'Sculpted sandstone arches and courtyard at SDCPS',
      spec: 'Primary, Middle & Senior Wings',
      description:
        'Shaded arcades connect sunlit classrooms designed to foster calm concentration and close student-teacher dialogue. Every wing upholds the Sabha philosophy: intellectual rigor tempered with grace and respect.',
      highlights: [
        ['Medium', 'Co-Educational English Medium'],
        ['Affiliation', 'CBSE Senior Secondary (1630882)'],
        ['Ratio Focus', 'Close Faculty Mentorship & Advising']
      ]
    },
    library: {
      title: 'Reading Atelier & Library',
      image: 'assets/library-atelier.jpg',
      alt: 'Quiet sunlit library with teak bookshelves',
      spec: 'Literature & Reference Archive',
      description:
        'A serene sanctuary for independent reading, research, and quiet contemplation. Stocked with curriculum references, classic literature, and current periodicals to nurture articulate writing and broad curiosity.',
      highlights: [
        ['Focus', 'Independent Thinking & Rhetoric'],
        ['Access', 'Guided library periods across grades'],
        ['Culture', 'Debates, Essay Circles & Storytelling']
      ]
    },
    science: {
      title: 'Science & Innovation Studio',
      image: 'assets/science-atelier.jpg',
      alt: 'Bright travertine science benches and modern lab equipment',
      spec: 'Experiential Laboratories',
      description:
        'Equipped for hands-on experimentation and learning by doing, our studio encourages scholars to test hypotheses, build scientific discipline, and integrate modern technology into everyday inquiry.',
      highlights: [
        ['Disciplines', 'Physics, Chemistry, Biology & Computing'],
        ['Approach', 'Practical, Inquiry-Driven Discovery'],
        ['Safety', 'Supervised faculty-led practical sessions']
      ]
    }
  };

  const openModal = modal => {
    if (!modal) return;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  const closeAllModals = () => {
    document.querySelectorAll('.modal-backdrop.is-open').forEach(m => {
      m.classList.remove('is-open');
      m.setAttribute('aria-hidden', 'true');
    });
    if (!mobileDrawer?.classList.contains('is-open')) {
      document.body.style.overflow = '';
    }
  };

  // Space cards
  const spaceModal = document.getElementById('spaceModal');
  const spaceModalTitle = document.getElementById('spaceModalTitle');
  const spaceModalBody = document.getElementById('spaceModalBody');

  function showSpace(key) {
    const info = spaceData[key];
    if (!info || !spaceModal) return;
    spaceModalTitle.textContent = info.title;
    const rows = info.highlights
      .map(([k, v]) => `<tr><td><strong>${k}</strong></td><td>${v}</td></tr>`)
      .join('');
    spaceModalBody.innerHTML = `
      <img src="${info.image}" alt="${info.alt}" class="modal-image" />
      <p class="meta-copy" style="margin-bottom:0.75rem;">${info.spec}</p>
      <p class="body-copy">${info.description}</p>
      <table class="dossier-table">
        <tbody>${rows}</tbody>
      </table>
    `;
    openModal(spaceModal);
  }

  document.querySelectorAll('.space-item').forEach(card => {
    card.addEventListener('click', () => showSpace(card.dataset.space));
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        showSpace(card.dataset.space);
      }
    });
  });

  // CBSE & Fee Modal triggers
  const cbseModal = document.getElementById('cbseModal');
  const feeModal = document.getElementById('feeModal');

  ['openCbseBtn', 'openCbseBtn2', 'mobileCbseBtn'].forEach(id => {
    document.getElementById(id)?.addEventListener('click', () => {
      setDrawer(false);
      openModal(cbseModal);
    });
  });

  document.getElementById('openFeeModalBtn2')?.addEventListener('click', () => openModal(feeModal));

  document.querySelectorAll('[data-modal-trigger]').forEach(btn => {
    btn.addEventListener('click', () => {
      setDrawer(false);
      const target = document.getElementById(btn.dataset.modalTrigger);
      openModal(target);
    });
  });

  // Close controls
  document.querySelectorAll('[data-close-modal]').forEach(btn => {
    btn.addEventListener('click', closeAllModals);
  });

  document.querySelectorAll('.modal-backdrop').forEach(backdrop => {
    backdrop.addEventListener('click', e => {
      if (e.target === backdrop) closeAllModals();
    });
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      const activeCtrl = dropdownControllers.find(ctrl =>
        ctrl.container.contains(document.activeElement)
      );
      closeAllDropdowns();
      activeCtrl?.trigger?.focus();
      closeAllModals();
      setDrawer(false);
    }
  });

  /* -----------------------------------------------------------------------
     7. Admission Enquiry Form Concierge State
     ----------------------------------------------------------------------- */
  const admissionForm = document.getElementById('admissionForm');
  const formConfirmation = document.getElementById('formConfirmation');
  const confirmSummary = document.getElementById('confirmSummary');
  const resetFormBtn = document.getElementById('resetFormBtn');

  admissionForm?.addEventListener('submit', e => {
    e.preventDefault();

    const student = document.getElementById('studentName').value.trim();
    const parent = document.getElementById('parentName').value.trim();
    const phone = document.getElementById('parentPhone').value.trim();
    const grade = document.getElementById('gradeSelect').value;
    const visit = document.getElementById('visitDay').value;

    if (!student || !parent || !phone || !grade) {
      alert('Please complete Student Name, Guardian Name, Mobile Number, and Grade.');
      return;
    }

    const refId = `SDCPS-${Math.floor(1000 + Math.random() * 9000)}`;
    confirmSummary.textContent =
      `Thank you, ${parent}. Reference ${refId} has been logged for ${student} (${grade}). Our Chintpurni Road office will call ${phone} to confirm your ${visit} walkthrough.`;

    admissionForm.style.display = 'none';
    formConfirmation.classList.add('is-visible');
  });

  resetFormBtn?.addEventListener('click', () => {
    admissionForm.reset();
    admissionForm.style.display = 'block';
    formConfirmation.classList.remove('is-visible');
  });

  /* -----------------------------------------------------------------------
     8. Dynamic CMS Hydration (Notices, Exam Updates & Live Stats)
     ----------------------------------------------------------------------- */
  const ledgerBoard = document.getElementById('liveLedgerBoard');
  const liveStatsLine = document.getElementById('liveStatsLine');
  const ledgerTabs = document.querySelectorAll('.ledger-tab');
  let activeLedgerTab = 'notices';
  let cmsState = null;

  function formatDisplayDate(iso) {
    if (!iso) return '—';
    const d = new Date(iso + 'T00:00:00');
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  function esc(str = '') {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderLedger() {
    if (!ledgerBoard || !cmsState) return;

    if (activeLedgerTab === 'notices') {
      const items = (cmsState.notices || [])
        .filter(n => n.published)
        .sort((a, b) => Number(b.pinned) - Number(a.pinned) || (b.date || '').localeCompare(a.date || ''));

      if (!items.length) {
        ledgerBoard.innerHTML = `<p class="ledger-empty">No published notices at the moment.</p>`;
        return;
      }

      ledgerBoard.innerHTML = items
        .map(n => `
          <article class="ledger-row">
            <div class="ledger-date">${formatDisplayDate(n.date)}<br>${esc(n.wing)}</div>
            <div>
              <h3 class="ledger-row-title">${esc(n.title)}</h3>
              <p class="ledger-row-summary">${esc(n.summary)}${n.pdfUrl ? ` <a href="${esc(n.pdfUrl)}" target="_blank" rel="noopener" class="text-link" style="margin-left:0.4rem;">View circular</a>` : ''}</p>
            </div>
            <div class="ledger-category ${n.category === 'Urgent' ? 'ledger-category--urgent' : ''}">${esc(n.category)}</div>
          </article>
        `)
        .join('');
    } else {
      const exams = (cmsState.exams || [])
        .filter(e => e.published)
        .sort((a, b) => (a.startDate || '').localeCompare(b.startDate || ''));

      if (!exams.length) {
        ledgerBoard.innerHTML = `<p class="ledger-empty">No upcoming exam updates published yet.</p>`;
        return;
      }

      ledgerBoard.innerHTML = exams
        .map(e => `
          <article class="ledger-row">
            <div class="ledger-date">${formatDisplayDate(e.startDate)}<br>${esc(e.grades)}</div>
            <div>
              <h3 class="ledger-row-title">${esc(e.title)}</h3>
              <p class="ledger-row-summary">${esc(e.notes)}</p>
            </div>
            <div class="ledger-category">${esc(e.status)}</div>
          </article>
        `)
        .join('');
    }
  }

  ledgerTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      activeLedgerTab = tab.dataset.ledger;
      ledgerTabs.forEach(t => {
        const isActive = t === tab;
        t.classList.toggle('is-active', isActive);
        t.setAttribute('aria-selected', String(isActive));
      });
      renderLedger();
    });
  });

  if (window.SDCPSStore && ledgerBoard) {
    window.SDCPSStore.load().then(state => {
      cmsState = state;
      if (liveStatsLine && state.profile?.stats) {
        const s = state.profile.stats;
        liveStatsLine.textContent =
          `${s.totalTeachers} teachers, ${s.teacherRatio} ratio, ${s.classrooms} classrooms, ${s.labs} labs, affiliation valid till ${state.profile.affiliationValidTill}`;
      }
      renderLedger();
    });
  }
})();

/* ==========================================================================
   S.D. CITY PUBLIC SCHOOL (SDCPS) — INTERACTIVE SCRIPT
   Refined Editorial Motion, Monograph Tabs, Wings & Concierge Modals
   ========================================================================== */

(() => {
  'use strict';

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
  const progressBar = document.getElementById('scrollProgress');
  const navLinks = Array.from(document.querySelectorAll('.main-nav .nav-link'));
  const sections = navLinks
    .map(link => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  function onScroll() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min((scrollTop / docHeight) * 100, 100) : 0;

    if (progressBar) {
      progressBar.style.width = `${pct}%`;
    }

    if (header) {
      header.classList.toggle('is-scrolled', scrollTop > 24);
    }

    // Active section highlight
    let currentId = '';
    for (const sec of sections) {
      const rect = sec.getBoundingClientRect();
      if (rect.top <= 160) {
        currentId = sec.id;
      }
    }

    navLinks.forEach(link => {
      const href = link.getAttribute('href').replace('#', '');
      link.classList.toggle('is-active', href === currentId);
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* -----------------------------------------------------------------------
     2. IntersectionObserver Reveal Animations
     ----------------------------------------------------------------------- */
  const revealEls = document.querySelectorAll('.reveal');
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
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');

  function setDrawer(open) {
    if (!mobileDrawer) return;
    mobileDrawer.classList.toggle('is-open', open);
    mobileDrawer.setAttribute('aria-hidden', String(!open));
    if (mobileMenuBtn) mobileMenuBtn.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  }

  mobileMenuBtn?.addEventListener('click', () => setDrawer(true));
  mobileCloseBtn?.addEventListener('click', () => setDrawer(false));
  mobileNavLinks.forEach(link => link.addEventListener('click', () => setDrawer(false)));

  /* -----------------------------------------------------------------------
     4. Monograph Era Tabs (1890 / 135 / 2008 / 2027)
     ----------------------------------------------------------------------- */
  const eraTabs = document.querySelectorAll('.era-tab');
  const eraContents = document.querySelectorAll('.era-content');

  eraTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.era;

      eraTabs.forEach(t => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });

      eraContents.forEach(panel => {
        panel.classList.toggle('is-active', panel.id === `era-${target}`);
      });
    });
  });

  /* -----------------------------------------------------------------------
     5. Academic Wings Switcher
     ----------------------------------------------------------------------- */
  const wingBtns = document.querySelectorAll('.wing-btn');
  const wingDetails = document.querySelectorAll('.wing-detail');

  wingBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.wing;

      wingBtns.forEach(b => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });

      wingDetails.forEach(panel => {
        panel.classList.toggle('is-active', panel.id === `wing-${target}`);
      });
    });
  });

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

  document.querySelectorAll('.space-card').forEach(card => {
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

  ['openFeeModalBtn', 'openFeeModalBtn2'].forEach(id => {
    document.getElementById(id)?.addEventListener('click', () => openModal(feeModal));
  });

  document.querySelectorAll('[data-modal-trigger]').forEach(btn => {
    btn.addEventListener('click', () => {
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

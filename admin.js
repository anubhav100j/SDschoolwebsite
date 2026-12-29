/* ==========================================================================
   SDCPS Admin Studio — Interactive CMS Controller
   Handles CRUD for Notices, Exam Updates, and Live School Profile Stats.
   ========================================================================== */

(() => {
  'use strict';

  const toastEl = document.getElementById('adminToast');
  let toastTimer = null;
  let currentState = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2600);
  }

  function formatDate(iso) {
    if (!iso) return '—';
    const d = new Date(iso + 'T00:00:00');
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  function escapeHtml(str = '') {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* -----------------------------------------------------------------------
     Panel Switching
     ----------------------------------------------------------------------- */
  const titles = {
    notices: 'Notices & Circulars',
    exams: 'Exam Updates',
    profile: 'School Info & Stats'
  };

  document.querySelectorAll('.admin-nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.panel;
      document.querySelectorAll('.admin-nav-btn').forEach(b => b.classList.toggle('is-active', b === btn));
      document.querySelectorAll('.admin-panel').forEach(p => p.classList.toggle('is-active', p.id === `panel-${target}`));
      document.getElementById('adminPageTitle').textContent = titles[target] || 'Admin Studio';
    });
  });

  /* -----------------------------------------------------------------------
     Render Dashboard
     ----------------------------------------------------------------------- */
  function renderAll(state) {
    currentState = state;
    const liveNotices = state.notices.filter(n => n.published).length;
    const liveExams = state.exams.filter(e => e.published).length;

    document.getElementById('countNotices').textContent = state.notices.length;
    document.getElementById('countExams').textContent = state.exams.length;
    document.getElementById('kpiNotices').textContent = liveNotices;
    document.getElementById('kpiExams').textContent = liveExams;
    document.getElementById('kpiTeachers').textContent = state.profile.stats.totalTeachers;
    document.getElementById('kpiAffiliation').textContent = state.profile.affiliationValidTill;
    document.getElementById('lastUpdatedLabel').textContent = `Last synced: ${state.meta?.lastUpdated || 'today'}`;

    renderNotices(state.notices);
    renderExams(state.exams);
    populateProfileForm(state.profile);
  }

  function renderNotices(notices) {
    const list = document.getElementById('noticeList');
    if (!notices.length) {
      list.innerHTML = `<p style="color:var(--ink-muted); font-size:0.9rem;">No notices yet. Use the form on the left to publish one.</p>`;
      return;
    }

    const sorted = [...notices].sort((a, b) => Number(b.pinned) - Number(a.pinned) || (b.date || '').localeCompare(a.date || ''));
    list.innerHTML = sorted
      .map(n => `
        <article class="record-item">
          <div class="record-top">
            <div>
              <div class="record-badges">
                ${n.pinned ? `<span class="badge badge--pin">Pinned</span>` : ''}
                <span class="badge ${n.category === 'Urgent' ? 'badge--urgent' : ''}">${escapeHtml(n.category)}</span>
                <span class="badge">${n.published ? 'Live' : 'Draft'}</span>
              </div>
              <h3 class="record-title">${escapeHtml(n.title)}</h3>
            </div>
            <div class="record-actions">
              <button type="button" class="icon-btn" data-edit-notice="${escapeHtml(n.id)}">Edit</button>
              <button type="button" class="icon-btn icon-btn--danger" data-del-notice="${escapeHtml(n.id)}">Delete</button>
            </div>
          </div>
          <div class="record-meta">${formatDate(n.date)} · ${escapeHtml(n.wing)} · ${escapeHtml(n.id)}</div>
          <p class="record-summary">${escapeHtml(n.summary)}</p>
        </article>
      `)
      .join('');

    list.querySelectorAll('[data-edit-notice]').forEach(btn => {
      btn.addEventListener('click', () => startEditNotice(btn.dataset.editNotice));
    });
    list.querySelectorAll('[data-del-notice]').forEach(btn => {
      btn.addEventListener('click', async () => {
        if (!confirm('Delete this notice permanently?')) return;
        const next = await window.SDCPSStore.deleteNotice(btn.dataset.delNotice);
        renderAll(next);
        showToast('Notice removed');
      });
    });
  }

  function renderExams(exams) {
    const list = document.getElementById('examList');
    if (!exams.length) {
      list.innerHTML = `<p style="color:var(--ink-muted); font-size:0.9rem;">No exam updates published yet.</p>`;
      return;
    }

    const sorted = [...exams].sort((a, b) => (a.startDate || '').localeCompare(b.startDate || ''));
    list.innerHTML = sorted
      .map(e => `
        <article class="record-item">
          <div class="record-top">
            <div>
              <div class="record-badges">
                <span class="badge ${e.status === 'Schedule Live' ? 'badge--live' : ''}">${escapeHtml(e.status)}</span>
                <span class="badge">${escapeHtml(e.grades)}</span>
                <span class="badge">${e.published ? 'Live' : 'Draft'}</span>
              </div>
              <h3 class="record-title">${escapeHtml(e.title)}</h3>
            </div>
            <div class="record-actions">
              <button type="button" class="icon-btn" data-edit-exam="${escapeHtml(e.id)}">Edit</button>
              <button type="button" class="icon-btn icon-btn--danger" data-del-exam="${escapeHtml(e.id)}">Delete</button>
            </div>
          </div>
          <div class="record-meta">Starts ${formatDate(e.startDate)} · ${escapeHtml(e.id)}</div>
          <p class="record-summary">${escapeHtml(e.notes)}</p>
        </article>
      `)
      .join('');

    list.querySelectorAll('[data-edit-exam]').forEach(btn => {
      btn.addEventListener('click', () => startEditExam(btn.dataset.editExam));
    });
    list.querySelectorAll('[data-del-exam]').forEach(btn => {
      btn.addEventListener('click', async () => {
        if (!confirm('Delete this exam update?')) return;
        const next = await window.SDCPSStore.deleteExam(btn.dataset.delExam);
        renderAll(next);
        showToast('Exam update removed');
      });
    });
  }

  /* -----------------------------------------------------------------------
     Notice Form
     ----------------------------------------------------------------------- */
  const noticeForm = document.getElementById('noticeForm');
  const cancelNoticeEdit = document.getElementById('cancelNoticeEdit');

  function resetNoticeForm() {
    noticeForm.reset();
    document.getElementById('noticeId').value = '';
    document.getElementById('noticeDate').value = new Date().toISOString().slice(0, 10);
    document.getElementById('noticePublished').checked = true;
    document.getElementById('noticeFormTitle').textContent = 'Publish New Notice';
    cancelNoticeEdit.style.display = 'none';
  }

  function startEditNotice(id) {
    const n = currentState.notices.find(item => item.id === id);
    if (!n) return;
    document.getElementById('noticeId').value = n.id;
    document.getElementById('noticeTitle').value = n.title;
    document.getElementById('noticeCategory').value = n.category;
    document.getElementById('noticeWing').value = n.wing;
    document.getElementById('noticeDate').value = n.date;
    document.getElementById('noticeSummary').value = n.summary;
    document.getElementById('noticePdf').value = n.pdfUrl || '';
    document.getElementById('noticePinned').checked = Boolean(n.pinned);
    document.getElementById('noticePublished').checked = Boolean(n.published);
    document.getElementById('noticeFormTitle').textContent = `Edit ${n.id}`;
    cancelNoticeEdit.style.display = 'inline-flex';
  }

  cancelNoticeEdit.addEventListener('click', resetNoticeForm);

  noticeForm.addEventListener('submit', async e => {
    e.preventDefault();
    const payload = {
      id: document.getElementById('noticeId').value || undefined,
      title: document.getElementById('noticeTitle').value.trim(),
      category: document.getElementById('noticeCategory').value,
      wing: document.getElementById('noticeWing').value,
      date: document.getElementById('noticeDate').value,
      summary: document.getElementById('noticeSummary').value.trim(),
      pdfUrl: document.getElementById('noticePdf').value.trim(),
      pinned: document.getElementById('noticePinned').checked,
      published: document.getElementById('noticePublished').checked
    };
    const next = await window.SDCPSStore.upsertNotice(payload);
    renderAll(next);
    resetNoticeForm();
    showToast('Notice saved & synced live');
  });

  /* -----------------------------------------------------------------------
     Exam Form
     ----------------------------------------------------------------------- */
  const examForm = document.getElementById('examForm');
  const cancelExamEdit = document.getElementById('cancelExamEdit');

  function resetExamForm() {
    examForm.reset();
    document.getElementById('examId').value = '';
    document.getElementById('examDate').value = new Date().toISOString().slice(0, 10);
    document.getElementById('examPublished').checked = true;
    document.getElementById('examFormTitle').textContent = 'Add Exam Update';
    cancelExamEdit.style.display = 'none';
  }

  function startEditExam(id) {
    const ex = currentState.exams.find(item => item.id === id);
    if (!ex) return;
    document.getElementById('examId').value = ex.id;
    document.getElementById('examTitle').value = ex.title;
    document.getElementById('examGrades').value = ex.grades;
    document.getElementById('examDate').value = ex.startDate;
    document.getElementById('examStatus').value = ex.status;
    document.getElementById('examNotes').value = ex.notes;
    document.getElementById('examPublished').checked = Boolean(ex.published);
    document.getElementById('examFormTitle').textContent = `Edit ${ex.id}`;
    cancelExamEdit.style.display = 'inline-flex';
  }

  cancelExamEdit.addEventListener('click', resetExamForm);

  examForm.addEventListener('submit', async e => {
    e.preventDefault();
    const payload = {
      id: document.getElementById('examId').value || undefined,
      title: document.getElementById('examTitle').value.trim(),
      grades: document.getElementById('examGrades').value.trim(),
      startDate: document.getElementById('examDate').value,
      status: document.getElementById('examStatus').value,
      notes: document.getElementById('examNotes').value.trim(),
      published: document.getElementById('examPublished').checked
    };
    const next = await window.SDCPSStore.upsertExam(payload);
    renderAll(next);
    resetExamForm();
    showToast('Exam schedule updated live');
  });

  /* -----------------------------------------------------------------------
     School Profile Form
     ----------------------------------------------------------------------- */
  function populateProfileForm(profile) {
    document.getElementById('profSession').value = profile.admissionSession || '';
    document.getElementById('profValidTill').value = profile.affiliationValidTill || '';
    document.getElementById('profPrincipal').value = profile.principalName || '';
    document.getElementById('profPrincipalQual').value = profile.principalQualification || '';
    document.getElementById('profPhone').value = profile.phone || '';
    document.getElementById('profEmail').value = profile.email || '';
    document.getElementById('statTeachers').value = profile.stats.totalTeachers || '';
    document.getElementById('statRatio').value = profile.stats.teacherRatio || '';
    document.getElementById('statClassrooms').value = profile.stats.classrooms || '';
    document.getElementById('statLabs').value = profile.stats.labs || '';
  }

  document.getElementById('profileForm').addEventListener('submit', async e => {
    e.preventDefault();
    const next = await window.SDCPSStore.updateProfile({
      admissionSession: document.getElementById('profSession').value.trim(),
      affiliationValidTill: document.getElementById('profValidTill').value.trim(),
      principalName: document.getElementById('profPrincipal').value.trim(),
      principalQualification: document.getElementById('profPrincipalQual').value.trim(),
      phone: document.getElementById('profPhone').value.trim(),
      email: document.getElementById('profEmail').value.trim(),
      stats: {
        totalTeachers: document.getElementById('statTeachers').value.trim(),
        teacherRatio: document.getElementById('statRatio').value.trim(),
        classrooms: document.getElementById('statClassrooms').value.trim(),
        labs: document.getElementById('statLabs').value.trim()
      }
    });
    renderAll(next);
    showToast('School profile synced live');
  });

  /* -----------------------------------------------------------------------
     Export / Reset Utilities
     ----------------------------------------------------------------------- */
  document.getElementById('exportJsonBtn').addEventListener('click', () => {
    if (currentState) {
      window.SDCPSStore.exportJSON(currentState);
      showToast('JSON backup downloaded');
    }
  });

  document.getElementById('resetSeedBtn').addEventListener('click', async () => {
    if (!confirm('Reset all edits back to the default sdcpschool.in seed data?')) return;
    const seed = await window.SDCPSStore.resetToSeed();
    renderAll(seed);
    showToast('Reset to canonical seed');
  });

  /* -----------------------------------------------------------------------
     Boot
     ----------------------------------------------------------------------- */
  (async function init() {
    resetNoticeForm();
    resetExamForm();
    const state = await window.SDCPSStore.load();
    renderAll(state);
  })();
})();

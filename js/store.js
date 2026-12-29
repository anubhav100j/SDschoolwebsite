/* ==========================================================================
   SDCPSStore — Modular Data Repository Adapter
   --------------------------------------------------------------------------
   Single source of truth for both the Public Website (index.html) and
   the School Admin CMS Console (admin.html).

   Currently backed by `data/site-data.json` + `localStorage` so admins
   can test live publishing immediately without a server. To connect a
   live backend (REST API, Firebase Firestore, or Supabase), replace the
   read/write methods inside this file without touching the UI layer.
   ========================================================================== */

(function (global) {
  'use strict';

  const STORAGE_KEY = 'sdcps_cms_state_v1';
  const SEED_URL = 'data/site-data.json';

  const DEFAULT_FALLBACK = {
    meta: { source: 'https://sdcpschool.in', version: '1.0.0', lastUpdated: '2026-12-23' },
    profile: {
      name: 'S.D. City Public School',
      shortName: 'SDCPS',
      motto: 'In the journey to excellence, our prime motto is to go from Good to Great.',
      affiliationNo: '1630882',
      affiliationValidTill: '2030',
      schoolCode: '20858',
      phone: '+91 62397 45592',
      email: 'sdcity_school@hotmail.com',
      address: 'Chintpurni Road, Adamwal, Distt. Hoshiarpur, Punjab – 146001',
      admissionSession: '2027–28',
      admissionsOpen: true,
      principalName: 'Ms. Anita Saini',
      principalQualification: 'M.A., M.Ed.',
      stats: {
        sabhaYears: '135+',
        campusKanals: '135',
        campusAreaSqm: '54,683.14',
        totalTeachers: '95',
        pgt: '13',
        tgt: '31',
        prt: '35',
        teacherRatio: '1:28',
        classrooms: '75',
        labs: '7',
        classXResult2023: '93.38%',
        classXIIResult2023: '90.41%'
      },
      bank: {
        accountName: 'SD CITY PUBLIC SCHOOL',
        bankName: 'AXIS BANK',
        accountNo: '913010020296117',
        ifsc: 'UTIB0002122'
      }
    },
    notices: [],
    exams: [],
    sports: [],
    disclosures: []
  };

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function readLocal() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  function writeLocal(data) {
    try {
      data.meta = data.meta || {};
      data.meta.lastUpdated = new Date().toISOString().slice(0, 10);
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      return true;
    } catch {
      return false;
    }
  }

  async function fetchSeed() {
    try {
      const res = await fetch(SEED_URL, { cache: 'no-cache' });
      if (!res.ok) throw new Error('Seed fetch failed');
      return await res.json();
    } catch {
      return deepClone(DEFAULT_FALLBACK);
    }
  }

  const SDCPSStore = {
    STORAGE_KEY,

    /** Loads current state (localStorage overrides seed so admin edits persist live). */
    async load() {
      const cached = readLocal();
      if (cached && cached.profile) return cached;
      const seed = await fetchSeed();
      writeLocal(seed);
      return seed;
    },

    /** Saves the complete state object. */
    save(data) {
      return writeLocal(data);
    },

    /** Resets local overrides back to the canonical sdcpschool.in seed. */
    async resetToSeed() {
      global.localStorage.removeItem(STORAGE_KEY);
      const seed = await fetchSeed();
      writeLocal(seed);
      return seed;
    },

    /** Creates or updates a notice item. */
    async upsertNotice(item) {
      const state = await this.load();
      if (!item.id) {
        item.id = `NTC-${Date.now().toString().slice(-6)}`;
        state.notices.unshift(item);
      } else {
        const idx = state.notices.findIndex(n => n.id === item.id);
        if (idx >= 0) state.notices[idx] = { ...state.notices[idx], ...item };
        else state.notices.unshift(item);
      }
      this.save(state);
      return state;
    },

    /** Deletes a notice item by id. */
    async deleteNotice(id) {
      const state = await this.load();
      state.notices = state.notices.filter(n => n.id !== id);
      this.save(state);
      return state;
    },

    /** Creates or updates an exam update item. */
    async upsertExam(item) {
      const state = await this.load();
      if (!item.id) {
        item.id = `EXM-${Date.now().toString().slice(-6)}`;
        state.exams.unshift(item);
      } else {
        const idx = state.exams.findIndex(e => e.id === item.id);
        if (idx >= 0) state.exams[idx] = { ...state.exams[idx], ...item };
        else state.exams.unshift(item);
      }
      this.save(state);
      return state;
    },

    /** Deletes an exam update item by id. */
    async deleteExam(id) {
      const state = await this.load();
      state.exams = state.exams.filter(e => e.id !== id);
      this.save(state);
      return state;
    },

    /** Updates profile fields and stats. */
    async updateProfile(partialProfile) {
      const state = await this.load();
      state.profile = {
        ...state.profile,
        ...partialProfile,
        stats: {
          ...state.profile.stats,
          ...(partialProfile.stats || {})
        }
      };
      this.save(state);
      return state;
    },

    /** Exports current JSON state for backup or pushing to production CMS/Git. */
    exportJSON(state) {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sdcps-site-data-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    }
  };

  global.SDCPSStore = SDCPSStore;
})(window);

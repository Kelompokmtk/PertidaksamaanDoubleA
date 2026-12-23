/* INEQUALIA - main.js (shared) */
(function () {
  'use strict';

  const STORAGE_KEY = 'inequalia_progress_progress_v1';

  function getDefaultProgress() {
    return {
      apersepsi: false,
      materi: { 1: false, 2: false, 3: false, 4: false, 5: false, 6: false, 7: false },
      simulasi: false,
      tantangan: { level1: false, level2: false, level3: false, level4: false, score: 0 },
      evaluasi: { completed: false, score: 0, total: 10 },
      refleksi: false,
      reflectionNotes: { q1: '', q2: '', q3: '', q4: '' }
    };
  }

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return getDefaultProgress();
      const parsed = JSON.parse(raw);
      return deepMerge(getDefaultProgress(), parsed);
    } catch (e) {
      return getDefaultProgress();
    }
  }

  function deepMerge(base, extra) {
    const out = Array.isArray(base) ? base.slice() : { ...base };
    if (!extra || typeof extra !== 'object') return out;
    Object.keys(base).forEach((key) => {
      if (base[key] && typeof base[key] === 'object' && !Array.isArray(base[key])) {
        out[key] = deepMerge(base[key], extra[key] || {});
      } else if (Object.prototype.hasOwnProperty.call(extra, key)) {
        out[key] = extra[key];
      }
    });
    // also keep any extra simple keys
    Object.keys(extra).forEach((key) => {
      if (!Object.prototype.hasOwnProperty.call(out, key)) out[key] = extra[key];
    });
    return out;
  }

  function saveProgress(progress) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  }

  function updateProgress(patchFn) {
    const p = loadProgress();
    const updated = patchFn(p) || p;
    saveProgress(updated);
    return updated;
  }

  function resetProgress() {
    saveProgress(getDefaultProgress());
    return getDefaultProgress();
  }

  function getProgressPercent() {
    const p = loadProgress();
    let done = 0;
    const total = 8;
    if (p.apersepsi) done++;
    const materiDone = Object.values(p.materi).filter(Boolean).length;
    if (materiDone === 7) done++;
    if (p.simulasi) done++;
    const tantanganDone = ['level1','level2','level3','level4'].every(k => p.tantangan[k]);
    if (tantanganDone) done++;
    if (p.evaluasi.completed) done++;
    if (p.refleksi) done++;
    // partial credit for materi and tantangan
    const percent = Math.round((( (p.apersepsi?1:0) + (materiDone/7) + (p.simulasi?1:0) + (['level1','level2','level3','level4'].filter(k=>p.tantangan[k]).length/4) + (p.evaluasi.completed?1:0) + (p.refleksi?1:0) ) / 6) * 100);
    return Math.max(0, Math.min(100, percent));
  }

  function getProgressSummary() {
    const p = loadProgress();
    const materiDone = Object.values(p.materi).filter(Boolean).length;
    const tantanganDone = ['level1','level2','level3','level4'].filter(k => p.tantangan[k]).length;
    return {
      apersepsi: !!p.apersepsi,
      materiDone,
      materiTotal: 7,
      simulasi: !!p.simulasi,
      tantanganDone,
      tantanganTotal: 4,
      evaluasi: !!p.evaluasi.completed,
      refleksi: !!p.refleksi,
      percent: getProgressPercent()
    };
  }

  // Navbar
  function initNavbar() {
    const navbar = document.querySelector('.navbar');
    const toggle = document.querySelector('.nav-toggle');
    const links = document.querySelector('.nav-links');
    if (toggle && links) {
      toggle.addEventListener('click', () => {
        const isOpen = links.classList.toggle('open');
        toggle.classList.toggle('open', isOpen);
        toggle.setAttribute('aria-expanded', String(isOpen));
      });
      links.querySelectorAll('a').forEach(a => {
        a.addEventListener('click', () => {
          links.classList.remove('open');
          toggle.classList.remove('open');
          toggle.setAttribute('aria-expanded', 'false');
        });
      });
      document.addEventListener('click', (e) => {
        if (!navbar.contains(e.target)) {
          links.classList.remove('open');
          toggle.classList.remove('open');
          toggle.setAttribute('aria-expanded', 'false');
        }
      });
    }
    function onScroll() {
      if (!navbar) return;
      navbar.classList.toggle('scrolled', window.scrollY > 10);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // active link
    const path = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-links a[data-page]').forEach(a => {
      const page = a.getAttribute('data-page');
      a.classList.toggle('active', page === path);
    });
  }

  // Render progress on home
  function renderHomeProgress() {
    const summary = getProgressSummary();
    const fill = document.getElementById('homeProgressFill');
    const percent = document.getElementById('homeProgressPercent');
    const label = document.getElementById('homeProgressLabel');
    if (fill) fill.style.width = summary.percent + '%';
    if (percent) percent.textContent = summary.percent + '%';
    if (label) label.textContent = summary.percent + '% selesai';

    const steps = {
      'step-apersepsi': summary.apersepsi,
      'step-materi': summary.materiDone === summary.materiTotal,
      'step-simulasi': summary.simulasi,
      'step-evaluasi': summary.evaluasi
    };
    Object.keys(steps).forEach(id => {
      const el = document.getElementById(id);
      if (el) el.classList.toggle('done', !!steps[id]);
    });
  }

  // Utility: smooth scroll to element
  function scrollToEl(selector) {
    const el = document.querySelector(selector);
    if (el) {
      const y = el.getBoundingClientRect().top + window.scrollY - 90;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  }

  function getNavbarOffset() {
    const nav = document.querySelector('.navbar');
    return nav ? nav.offsetHeight + 16 : 90;
  }

  function smoothScrollToHash(hash, behavior) {
    if (!hash || hash === '#') return false;
    if (/^#topik-\d$/.test(hash)) return false; // handled by materi.js
    const el = document.querySelector(hash);
    if (!el) return false;
    const y = el.getBoundingClientRect().top + window.scrollY - getNavbarOffset();
    window.scrollTo({ top: Math.max(y, 0), behavior: behavior || 'smooth' });
    return true;
  }

  function handleHashScroll() {
    const hash = window.location.hash;
    if (!hash) return;
    setTimeout(() => smoothScrollToHash(hash, 'smooth'), 60);
  }

  function initAnchorLinks() {
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const href = a.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      history.pushState(null, '', href);
      smoothScrollToHash(href, 'smooth');
      // close mobile nav if open
      const links = document.querySelector('.nav-links');
      const toggle = document.querySelector('.nav-toggle');
      if (links) links.classList.remove('open');
      if (toggle) { toggle.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); }
    });
  }

  // Toast-like inline message helper
  function showFeedback(el, type, message) {
    if (!el) return;
    el.className = 'feedback show ' + type;
    el.textContent = message;
  }
  function hideFeedback(el) {
    if (!el) return;
    el.className = 'feedback';
    el.textContent = '';
  }

  // Expose
  window.INEQUALIA = {
    loadProgress, saveProgress, updateProgress, resetProgress,
    getProgressPercent, getProgressSummary,
    renderHomeProgress, scrollToEl, showFeedback, hideFeedback, smoothScrollToHash
  };

  document.addEventListener('DOMContentLoaded', () => {
    initNavbar();
    initAnchorLinks();
    handleHashScroll();
  });
  window.addEventListener('hashchange', handleHashScroll);
})();

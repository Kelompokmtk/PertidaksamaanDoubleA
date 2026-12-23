// materi.js
(function () {
  'use strict';
  const I = window.INEQUALIA;
  const topicBtns = Array.from(document.querySelectorAll('.topic-btn'));
  const panels = Array.from(document.querySelectorAll('.topic-panel'));
  const progressText = document.getElementById('materiProgressText');
  const progressFill = document.getElementById('materiProgressFill');
  const total = 7;

  function getMateriProgress() {
    const p = I.loadProgress();
    return p.materi || {1:false,2:false,3:false,4:false,5:false,6:false,7:false};
  }

  function setTopicDone(n) {
    I.updateProgress(p => { p.materi[String(n)] = true; return p; });
    renderProgress();
  }

  function renderProgress() {
    const m = getMateriProgress();
    const doneCount = Object.values(m).filter(Boolean).length;
    if (progressText) progressText.textContent = doneCount + '/' + total;
    if (progressFill) progressFill.style.width = Math.round((doneCount/total)*100) + '%';
    topicBtns.forEach(btn => {
      const n = btn.dataset.topic;
      btn.classList.toggle('completed', !!m[n]);
    });
  }

  function showTopic(n, opts) {
    const options = opts || {};
    const id = String(n);
    topicBtns.forEach(btn => btn.classList.toggle('active', btn.dataset.topic === id));
    panels.forEach(panel => panel.classList.toggle('active', panel.id === 'topic-' + id));
    // update URL hash
    history.replaceState(null, '', '#topik-' + id);
    if (options.scroll !== false) {
      const layout = document.querySelector('.materi-layout');
      if (layout) {
        const y = layout.getBoundingClientRect().top + window.scrollY - 100;
        window.scrollTo({ top: y, behavior: options.smooth === false ? 'auto' : 'smooth' });
      }
    }
  }

  topicBtns.forEach(btn => {
    btn.addEventListener('click', () => showTopic(btn.dataset.topic));
  });

  // Next/prev buttons
  document.querySelectorAll('[data-next]').forEach(btn => {
    btn.addEventListener('click', () => {
      const current = btn.closest('.topic-panel');
      if (current) {
        const num = parseInt(current.id.replace('topic-',''), 10);
        setTopicDone(num);
      }
      showTopic(btn.dataset.next);
    });
  });
  // Mark topic 5 done when going to simulasi
  const toSim = document.getElementById('toSimulasiBtn');
  if (toSim) {
    toSim.addEventListener('click', () => { setTopicDone(7); I.updateProgress(p=>{p.materi['6']=true;p.materi['7']=true; return p;}); });
  }
  document.querySelectorAll('[data-prev]').forEach(btn => {
    btn.addEventListener('click', () => showTopic(btn.dataset.prev));
  });

  // Mini quizzes
  document.querySelectorAll('.mini-quiz').forEach(quiz => {
    const options = quiz.querySelectorAll('.mini-option');
    const feedback = quiz.querySelector('.feedback');
    const quizId = quiz.dataset.quiz;
    options.forEach(opt => {
      opt.addEventListener('click', () => {
        if (quiz.dataset.answered === 'true') return;
        const isCorrect = opt.dataset.correct === 'true';
        options.forEach(o => { o.disabled = true; });
        if (isCorrect) {
          opt.classList.add('correct');
          I.showFeedback(feedback, 'success', quiz.dataset.success || 'Benar! Pemahamanmu sudah tepat.');
          quiz.dataset.answered = 'true';
          // mark topic as done
          const panel = quiz.closest('.topic-panel');
          if (panel) {
            const num = parseInt(panel.id.replace('topic-',''), 10);
            setTopicDone(num);
          }
        } else {
          opt.classList.add('wrong');
          // show correct one
          options.forEach(o => { if (o.dataset.correct === 'true') o.classList.add('correct'); });
          I.showFeedback(feedback, 'error', quiz.dataset.hint || 'Belum tepat. Perhatikan kembali penjelasan di atas, lalu coba pahami jawaban yang benar.');
          quiz.dataset.answered = 'true';
          // still allow progress? we'll mark done to encourage moving on but feedback given
          const panel = quiz.closest('.topic-panel');
          if (panel) {
            const num = parseInt(panel.id.replace('topic-',''), 10);
            setTopicDone(num);
          }
        }
      });
    });
  });

  // Init from hash
  function initFromHash() {
    const hash = window.location.hash;
    const m = hash.match(/topik-(\d)/);
    if (m) {
      const n = parseInt(m[1], 10);
      if (n >= 1 && n <= 7) { showTopic(n, { scroll: true }); return; }
    }
    showTopic(1, { scroll: false });
    // handle non-topic hashes like #daftar-pustaka
    if (hash && !/^#topik-\d$/.test(hash)) {
      const target = document.querySelector(hash);
      if (target) {
        setTimeout(() => {
          const y = target.getBoundingClientRect().top + window.scrollY - 90;
          window.scrollTo({ top: y, behavior: 'smooth' });
        }, 80);
      }
    }
  }

  // Scale visualization (materi subbab 3)
  function initScaleViz() {
    const beam = document.getElementById('scaleBeam');
    const panL = document.getElementById('scalePanLeft');
    const panR = document.getElementById('scalePanRight');
    const status = document.getElementById('scaleStatus');
    const b1 = document.getElementById('scaleExample1');
    const b2 = document.getElementById('scaleExample2');
    const b3 = document.getElementById('scaleExample3');
    if (!beam || !status) return;

    function setScale(leftVal, rightVal, leftLabel, rightLabel, note, cls) {
      const diff = rightVal - leftVal; // positive => right heavier
      const angle = Math.max(-10, Math.min(10, diff * 2.2));
      beam.style.transform = 'rotate(' + angle + 'deg)';
      panL.style.transform = 'rotate(' + (-angle) + 'deg)';
      panR.style.transform = 'rotate(' + (-angle) + 'deg)';
      panL.querySelector('.pan-items').innerHTML = '<div class="pan-weight ' + (leftLabel < 0 ? 'w-num' : 'w-x') + '">' + leftLabel + '</div>';
      panR.querySelector('.pan-items').innerHTML = '<div class="pan-weight ' + (rightLabel < 0 ? 'w-num' : 'w-num') + '">' + rightLabel + '</div>';
      status.className = 'scale-status ' + cls;
      status.textContent = note;
      // animate
      beam.style.transition = 'none';
      void beam.offsetWidth;
      beam.style.transition = 'transform .5s cubic-bezier(.22,1,.36,1)';
    }

    b1 && b1.addEventListener('click', () => setScale(2, 5, '2', '5', '2 < 5 (sisi kanan lebih besar)', 'right-heavy'));
    b2 && b2.addEventListener('click', () => setScale(4, 4, '4', '4', '4 = 4 (timbangan seimbang)', 'balanced'));
    b3 && b3.addEventListener('click', () => setScale(-2, -5, '-2', '-5', '-2 > -5 (setelah dikali -1, sisi kiri lebih besar)', 'left-heavy'));
  }

  document.addEventListener('DOMContentLoaded', () => {
    renderProgress();
    initFromHash();
    initScaleViz();
  });
  window.addEventListener('hashchange', () => {
    const m = window.location.hash.match(/topik-(\d)/);
    if (m) {
      const n = parseInt(m[1], 10);
      if (n >= 1 && n <= 7) showTopic(n);
    }
  });
})();


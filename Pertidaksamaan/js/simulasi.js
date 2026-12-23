// simulasi.js
(function () {
  'use strict';
  const I = window.INEQUALIA;

  /* ---------- Tabs ---------- */
  const tabs = Array.from(document.querySelectorAll('.sim-tab'));
  const panels = Array.from(document.querySelectorAll('.sim-panel'));
  function showTab(id) {
    tabs.forEach(t => {
      const on = t.dataset.tab === id;
      t.classList.toggle('active', on);
      t.setAttribute('aria-selected', String(on));
      t.setAttribute('tabindex', on ? '0' : '-1');
    });
    panels.forEach(p => p.classList.toggle('active', p.id === id));
  }
  tabs.forEach(t => t.addEventListener('click', () => {
    showTab(t.dataset.tab);
    history.replaceState(null,'','#' + t.dataset.tab);
  }));

  /* ---------- Sign Explorer ---------- */
  const signSelect = document.getElementById('signSelect');
  const signValue = document.getElementById('signValue');
  const signExpr = document.getElementById('signExpr');
  const signReading = document.getElementById('signReading');
  const signMeaning = document.getElementById('signMeaning').querySelector('p');
  const signExample = document.getElementById('signExample').querySelector('p');

  const signData = {
    '<':  { read: 'kurang dari', symbol: '&lt;', meaning: (v)=>`Nilai x boleh berapa saja yang lebih kecil dari ${v}, tetapi ${v} <strong>tidak termasuk</strong>.`, example: (v)=>`"Suhu udara kurang dari ${v} derajat" dapat ditulis sebagai x &lt; ${v}.` },
    '>':  { read: 'lebih dari', symbol: '&gt;', meaning: (v)=>`Nilai x boleh berapa saja yang lebih besar dari ${v}, tetapi ${v} <strong>tidak termasuk</strong>.`, example: (v)=>`"Tinggi badan lebih dari ${v} cm" dapat ditulis sebagai x &gt; ${v}.` },
    '<=': { read: 'kurang dari atau sama dengan', symbol: '&le;', meaning: (v)=>`Nilai x boleh lebih kecil dari ${v}, dan ${v} <strong>termasuk</strong> penyelesaian.`, example: (v)=>`"Berat muatan tidak lebih dari ${v} kg" dapat ditulis sebagai x &le; ${v}.` },
    '>=': { read: 'lebih dari atau sama dengan', symbol: '&ge;', meaning: (v)=>`Nilai x boleh lebih besar dari ${v}, dan ${v} <strong>termasuk</strong> penyelesaian.`, example: (v)=>`"Usia minimal ${v} tahun" dapat ditulis sebagai x &ge; ${v}.` }
  };

  function renderSign() {
    const s = signSelect.value;
    let v = parseInt(signValue.value, 10);
    if (Number.isNaN(v)) v = 0;
    v = Math.max(-50, Math.min(50, v));
    const d = signData[s];
    signExpr.innerHTML = `x <span class="op">${d.symbol}</span> ${v}`;
    signExpr.classList.remove('pulse'); void signExpr.offsetWidth; signExpr.classList.add('pulse');
    signReading.innerHTML = `Dibaca: "x ${d.read} ${v}"`;
    signMeaning.innerHTML = d.meaning(v);
    signExample.innerHTML = d.example(v);
    // visual comparison
    const left = document.getElementById('compareLeft');
    const right = document.getElementById('compareRight');
    const sign = document.getElementById('compareSign');
    const leftLabel = document.getElementById('compareLeftLabel');
    const rightLabel = document.getElementById('compareRightLabel');
    const meaning = document.getElementById('compareMeaning');
    if (left && right && sign) {
      left.textContent = 'x';
      right.textContent = String(v);
      sign.textContent = s.replace('<=','≤').replace('>=','≥');
      sign.classList.remove('compare-sign'); void sign.offsetWidth; sign.classList.add('compare-sign');
      leftLabel.textContent = 'x';
      rightLabel.textContent = String(v);
      const isLess = (s === '<' || s === '<=');
      meaning.textContent = isLess ? 'lebih kecil' : 'lebih besar';
      left.style.transform = isLess ? 'scale(0.92)' : 'scale(1.06)';
      right.style.transform = isLess ? 'scale(1.06)' : 'scale(0.92)';
      left.style.opacity = isLess ? '0.9' : '1';
      right.style.opacity = isLess ? '1' : '0.9';
    }
  }
  signSelect.addEventListener('change', renderSign);
  signValue.addEventListener('input', renderSign);
  renderSign();

  /* ---------- Number Line ---------- */
  const nlSign = document.getElementById('nlSign');
  const nlValue = document.getElementById('nlValue');
  const nlValueLabel = document.getElementById('nlValueLabel');
  const nlValueBox = document.getElementById('nlValueBox');
  const nlVar = document.getElementById('nlVar');
  const nlExpr = document.getElementById('nlExpr');
  const nlNote = document.getElementById('nlNote');
  const nlFill = document.getElementById('nlFill');
  const nlPoint = document.getElementById('nlPoint');
  const nlLabel = document.getElementById('nlLabel');
  const nlTicks = document.getElementById('nlTicks');

  const NL_MIN = -8;
  const NL_MAX = 8;

  function buildTicks() {
    nlTicks.innerHTML = '';
    for (let i = NL_MIN; i <= NL_MAX; i++) {
      const sp = document.createElement('span');
      sp.className = 'nl-tick';
      sp.textContent = i;
      nlTicks.appendChild(sp);
    }
  }

  function pctFor(val) {
    const clamped = Math.max(NL_MIN, Math.min(NL_MAX, val));
    return ((clamped - NL_MIN) / (NL_MAX - NL_MIN)) * 100;
  }

  function renderNumberLine() {
    const sign = nlSign.value;
    const v = parseInt(nlValue.value, 10);
    const variable = nlVar.value;
    nlValueLabel.textContent = v;
    nlValueBox.textContent = v;
    const sym = signData[sign].symbol;
    nlExpr.innerHTML = `<span class="xvar">${variable}</span> <span class="op">${sym}</span> ${v}`;

    const inclusive = (sign === '<=' || sign === '>=');
    const left = (sign === '<' || sign === '<=');
    const p = pctFor(v);

    // point
    nlPoint.style.left = p + '%';
    nlPoint.classList.toggle('filled', inclusive);
    nlLabel.style.left = p + '%';
    nlLabel.textContent = v;

    // fill
    if (left) {
      nlFill.style.left = '0%';
      nlFill.style.right = 'auto';
      nlFill.style.width = p + '%';
    } else {
      nlFill.style.left = p + '%';
      nlFill.style.right = 'auto';
      nlFill.style.width = (100 - p) + '%';
    }

    const dotText = inclusive ? 'Titik penuh' : 'Titik kosong';
    const dirText = left ? 'arah ke kiri (nilai lebih kecil' : 'arah ke kanan (nilai lebih besar';
    const includeText = inclusive ? ' atau sama dengan' : '';
    nlNote.textContent = `${dotText} di ${v}, ${dirText}${includeText} ${v}).`;

    // animate
    nlPoint.classList.remove('pop'); void nlPoint.offsetWidth; nlPoint.classList.add('pop');
    nlExpr.classList.remove('pulse'); void nlExpr.offsetWidth; nlExpr.classList.add('pulse');

    // mark simulasi used
    I.updateProgress(pgr => { pgr.simulasi = true; return pgr; });
  }

  nlSign.addEventListener('change', renderNumberLine);
  nlValue.addEventListener('input', renderNumberLine);
  nlVar.addEventListener('change', renderNumberLine);
  buildTicks();
  renderNumberLine();
  /* ---------- Algebra Solver ---------- */
  const solverProblems = [
    {
      display: '2x + 4 < 12',
      steps: [
        { expr: '2x + 4 < 12', reason: 'Pertidaksamaan awal.' },
        { expr: '2x < 8', reason: 'Kurangi kedua ruas dengan 4.' },
        { expr: 'x < 4', reason: 'Bagi kedua ruas dengan 2 (positif). Tanda tetap.' }
      ],
      actions: [
        { label: 'Kurangi kedua ruas dengan 4', correctAt: 0 },
        { label: 'Tambah kedua ruas dengan 4', correctAt: -1 },
        { label: 'Bagi kedua ruas dengan 2', correctAt: 1 },
        { label: 'Kurangi kedua ruas dengan 2', correctAt: -1 }
      ]
    },
    {
      display: '3x - 5 >= 7',
      steps: [
        { expr: '3x - 5 >= 7', reason: 'Pertidaksamaan awal.' },
        { expr: '3x >= 12', reason: 'Tambah kedua ruas dengan 5.' },
        { expr: 'x >= 4', reason: 'Bagi kedua ruas dengan 3 (positif). Tanda tetap.' }
      ],
      actions: [
        { label: 'Tambah kedua ruas dengan 5', correctAt: 0 },
        { label: 'Kurangi kedua ruas dengan 5', correctAt: -1 },
        { label: 'Bagi kedua ruas dengan 3', correctAt: 1 },
        { label: 'Kalikan kedua ruas dengan 3', correctAt: -1 }
      ]
    },
    {
      display: '-2x + 6 >= 12',
      steps: [
        { expr: '-2x + 6 >= 12', reason: 'Pertidaksamaan awal.' },
        { expr: '-2x >= 6', reason: 'Kurangi kedua ruas dengan 6.' },
        { expr: 'x <= -3', reason: 'Bagi kedua ruas dengan -2. Karena dibagi bilangan negatif, tanda dibalik menjadi <=.' }
      ],
      actions: [
        { label: 'Kurangi kedua ruas dengan 6', correctAt: 0 },
        { label: 'Tambah kedua ruas dengan 6', correctAt: -1 },
        { label: 'Bagi kedua ruas dengan -2 (balik tanda)', correctAt: 1 },
        { label: 'Bagi kedua ruas dengan 2 (tanda tetap)', correctAt: -1 }
      ]
    },
    {
      display: '-4x - 8 < 4',
      steps: [
        { expr: '-4x - 8 < 4', reason: 'Pertidaksamaan awal.' },
        { expr: '-4x < 12', reason: 'Tambah kedua ruas dengan 8.' },
        { expr: 'x > -3', reason: 'Bagi kedua ruas dengan -4. Karena dibagi bilangan negatif, tanda dibalik menjadi >.' }
      ],
      actions: [
        { label: 'Tambah kedua ruas dengan 8', correctAt: 0 },
        { label: 'Kurangi kedua ruas dengan 8', correctAt: -1 },
        { label: 'Bagi kedua ruas dengan -4 (balik tanda)', correctAt: 1 },
        { label: 'Bagi kedua ruas dengan 4 (tanda tetap)', correctAt: -1 }
      ]
    }
  ];

  const solverProblem = document.getElementById('solverProblem');
  const solverAction = document.getElementById('solverAction');
  const solverApply = document.getElementById('solverApply');
  const solverReset = document.getElementById('solverReset');
  const solverCurrent = document.getElementById('solverCurrent');
  const solverStatus = document.getElementById('solverStatus');
  const solverStepsEl = document.getElementById('solverSteps');
  const solverFeedback = document.getElementById('solverFeedback');

  let solverState = { problemIndex: 0, stepIndex: 0 };

  function formatMath(expr) {
    return expr
      .replace(/<=/g, '&le;')
      .replace(/>=/g, '&ge;')
      .replace(/<(?!=)/g, '&lt;')
      .replace(/>(?!=)/g, '&gt;')
      .replace(/x/g, '<span class="xvar">x</span>');
  }

  function loadSolverProblem(index) {
    solverState = { problemIndex: index, stepIndex: 0 };
    const prob = solverProblems[index];
    solverCurrent.innerHTML = formatMath(prob.steps[0].expr);
    solverStatus.textContent = 'Mulai dengan memilih operasi yang tepat.';
    I.hideFeedback(solverFeedback);
    renderSolverSteps();
    renderSolverActions();
  }

  function renderSolverActions() {
    const prob = solverProblems[solverState.problemIndex];
    const currentStep = solverState.stepIndex;
    solverAction.innerHTML = '<option value="">-- Pilih operasi --</option>';
    if (currentStep >= prob.steps.length - 1) {
      const opt = document.createElement('option');
      opt.value = 'done';
      opt.textContent = 'Selesai! Penyelesaian sudah ditemukan.';
      solverAction.appendChild(opt);
      solverAction.value = 'done';
      solverAction.disabled = true;
      solverApply.disabled = true;
      return;
    }
    solverAction.disabled = false;
    solverApply.disabled = false;
    // show all actions for this problem (4 options)
    prob.actions.forEach((a, idx) => {
      const opt = document.createElement('option');
      opt.value = String(idx);
      opt.textContent = a.label;
      solverAction.appendChild(opt);
    });
  }

  function renderSolverSteps() {
    const prob = solverProblems[solverState.problemIndex];
    solverStepsEl.innerHTML = '';
    for (let i = 0; i <= solverState.stepIndex; i++) {
      const s = prob.steps[i];
      const div = document.createElement('div');
      div.className = 'solver-step' + (i === solverState.stepIndex ? ' active-step' : '');
      div.innerHTML = '<span class="step-n">' + (i+1) + '</span><div><div class="solver-math">' + formatMath(s.expr) + '</div><div class="solver-reason">' + s.reason + '</div></div>';
      solverStepsEl.appendChild(div);
    }
  }

  solverApply.addEventListener('click', () => {
    const prob = solverProblems[solverState.problemIndex];
    if (solverState.stepIndex >= prob.steps.length - 1) return;
    const val = solverAction.value;
    if (!val) {
      I.showFeedback(solverFeedback, 'hint', 'Pilih dulu langkah yang ingin kamu terapkan.');
      return;
    }
    const action = prob.actions[parseInt(val, 10)];
    if (!action) return;
    if (action.correctAt === solverState.stepIndex) {
      solverState.stepIndex++;
      renderSolverSteps();
      renderSolverActions();
      solverCurrent.innerHTML = formatMath(prob.steps[solverState.stepIndex].expr);
      if (solverState.stepIndex >= prob.steps.length - 1) {
        solverStatus.textContent = 'Selesai! Penyelesaian sudah ditemukan.';
        I.showFeedback(solverFeedback, 'success', 'Bagus! Kamu menyelesaikan pertidaksamaan ini dengan langkah yang tepat.');
        I.updateProgress(p => { p.simulasi = true; return p; });
      } else {
        solverStatus.textContent = 'Langkah benar. Lanjutkan langkah berikutnya.';
        I.showFeedback(solverFeedback, 'success', 'Tepat! Lanjut ke langkah berikutnya.');
      }
    } else {
      // specific feedback
      if (action.label.includes('tanda tetap') && prob.steps[solverState.stepIndex].expr.startsWith('-')) {
        I.showFeedback(solverFeedback, 'error', 'Hati-hati! Kamu akan membagi dengan bilangan negatif, jadi tanda pertidaksamaan harus dibalik.');
      } else {
        I.showFeedback(solverFeedback, 'error', 'Langkah itu belum tepat untuk tahap ini. Coba pikirkan: operasi apa yang membuat variabel semakin sendirian?');
      }
    }
  });

  solverReset.addEventListener('click', () => loadSolverProblem(parseInt(solverProblem.value, 10)));
  solverProblem.addEventListener('change', () => loadSolverProblem(parseInt(solverProblem.value, 10)));
  loadSolverProblem(0);
  /* ---------- Diskusi save ---------- */
  const saveDiskusi = document.getElementById('saveDiskusi');
  const diskusiFeedback = document.getElementById('diskusiFeedback');
  const diskusiMasalah = document.getElementById('diskusiMasalah');
  const diskusiModel = document.getElementById('diskusiModel');
  const diskusiHasil = document.getElementById('diskusiHasil');
  // load saved
  const savedDiskusi = (() => { try { return JSON.parse(localStorage.getItem('inequalia_progress_diskusi') || '{}'); } catch(e){ return {}; } })();
  if (savedDiskusi.masalah) diskusiMasalah.value = savedDiskusi.masalah;
  if (savedDiskusi.model) diskusiModel.value = savedDiskusi.model;
  if (savedDiskusi.hasil) diskusiHasil.value = savedDiskusi.hasil;
  saveDiskusi.addEventListener('click', () => {
    const data = { masalah: diskusiMasalah.value.trim(), model: diskusiModel.value.trim(), hasil: diskusiHasil.value.trim() };
    localStorage.setItem('inequalia_progress_diskusi', JSON.stringify(data));
    if (!data.masalah && !data.model && !data.hasil) {
      I.showFeedback(diskusiFeedback, 'hint', 'Isi dulu catatan diskusinya ya, lalu simpan.');
    } else {
      I.showFeedback(diskusiFeedback, 'success', 'Catatan diskusi tersimpan di perangkat ini.');
    }
  });

  /* ---------- Tantangan (Game Levels) ---------- */
  const levels = [
    {
      name: 'Mengenal Simbol',
      key: 'level1',
      pointsPerQ: 10,
      questions: [
        { q: 'Simbol yang tepat untuk menyatakan "lebih dari" adalah...', options: ['<', '>', '<='], answer: 1, explanation: 'Simbol > dibaca "lebih dari". Contoh: 7 > 2.' },
        { q: 'Kalimat "usia minimal 13 tahun" dapat ditulis sebagai...', options: ['u > 13', 'u >= 13', 'u < 13'], answer: 1, explanation: '"Minimal 13 tahun" berarti 13 tahun boleh, dan lebih dari itu juga boleh. Jadi gunakan >=.' },
        { q: 'Tanda <= dibaca...', options: ['Kurang dari', 'Kurang dari atau sama dengan', 'Lebih dari atau sama dengan'], answer: 1, explanation: 'Tanda <= berarti kurang dari atau sama dengan. Nilai batasnya termasuk.' }
      ]
    },
    {
      name: 'Pertidaksamaan Sederhana',
      key: 'level2',
      pointsPerQ: 10,
      questions: [
        { q: 'Penyelesaian dari x + 5 < 9 adalah...', options: ['x < 4', 'x < 14', 'x > 4'], answer: 0, explanation: 'Kurangi kedua ruas dengan 5: x < 9 - 5, sehingga x < 4.' },
        { q: 'Penyelesaian dari 3x >= 12 adalah...', options: ['x >= 9', 'x >= 4', 'x <= 4'], answer: 1, explanation: 'Bagi kedua ruas dengan 3 (positif): x >= 12/3, sehingga x >= 4.' },
        { q: 'Penyelesaian dari 2x - 1 <= 7 adalah...', options: ['x <= 3', 'x <= 4', 'x >= 4'], answer: 1, explanation: '2x - 1 <= 7 -> 2x <= 8 -> x <= 4.' }
      ]
    },
    {
      name: 'Garis Bilangan',
      key: 'level3',
      pointsPerQ: 10,
      questions: [
        { q: 'Untuk x < 2, bagaimana titik pada garis bilangan di angka 2?', options: ['Titik penuh', 'Titik kosong', 'Tidak ada titik'], answer: 1, explanation: 'Tanda < adalah pertidaksamaan ketat, jadi 2 tidak termasuk. Gunakan titik kosong.' },
        { q: 'Pertidaksamaan x >= -1 pada garis bilangan ditunjukkan dengan...', options: ['Titik kosong di -1, arah ke kiri', 'Titik penuh di -1, arah ke kanan', 'Titik penuh di -1, arah ke kiri'], answer: 1, explanation: '>= berarti -1 termasuk (titik penuh) dan nilainya lebih besar (arah ke kanan).' },
        { q: 'Jika garis bilangan menunjukkan titik kosong di 5 dan arah ke kiri, pertidaksamaannya adalah...', options: ['x <= 5', 'x > 5', 'x < 5'], answer: 2, explanation: 'Titik kosong berarti 5 tidak termasuk, arah ke kiri berarti lebih kecil. Jadi x < 5.' }
      ]
    },
    {
      name: 'Masalah Kontekstual',
      key: 'level4',
      pointsPerQ: 10,
      questions: [
        { q: 'Sebuah mobil dapat memuat paling banyak 6 penumpang. Jika x adalah banyak penumpang, modelnya adalah...', options: ['x < 6', 'x <= 6', 'x >= 6'], answer: 1, explanation: '"Paling banyak 6" berarti 6 boleh, tetapi tidak boleh lebih. Jadi x <= 6.' },
        { q: 'Rina memiliki Rp50.000. Ia ingin membeli buku seharga Rp12.000 per buah. Pertidaksamaan yang tepat adalah...', options: ['12000x <= 50000', '12000x >= 50000', 'x + 12000 <= 50000'], answer: 0, explanation: 'Total harga = 12000 × x, dan tidak boleh melebihi 50000. Jadi 12000x <= 50000.' },
        { q: 'Dari pertidaksamaan 12000x <= 50000, banyak buku maksimal yang bisa dibeli Rina adalah...', options: ['3 buku', '4 buku', '5 buku'], answer: 1, explanation: '12000x <= 50000 -> x <= 4,166... Karena jumlah buku harus bilangan cacah, maksimal 4 buku (Rp48.000). 5 buku = Rp60.000 (kelebihan).' }
      ]
    }
  ];

  let currentLevel = 0;
  let qIndex = 0;
  let levelScore = 0;
  let answered = false;
  let selectedOption = null;

  const levelLabel = document.getElementById('challengeLevelLabel');
  const levelNameEl = document.getElementById('challengeLevelName');
  const scoreEl = document.getElementById('challengeScore');
  const progressFill = document.getElementById('challengeProgressFill');
  const qNumEl = document.getElementById('challengeQNum');
  const qPointsEl = document.getElementById('challengeQPoints');
  const questionEl = document.getElementById('challengeQuestion');
  const optionsEl = document.getElementById('challengeOptions');
  const feedbackEl = document.getElementById('challengeFeedback');
  const explanationEl = document.getElementById('challengeExplanation');
  const explanationText = document.getElementById('challengeExplanationText');
  const nextBtn = document.getElementById('challengeNext');
  const prevBtn = document.getElementById('challengePrev');
  const cardEl = document.getElementById('challengeCard');
  const levelCompleteEl = document.getElementById('challengeLevelComplete');
  const levelCompleteTitle = document.getElementById('levelCompleteTitle');
  const levelCompleteText = document.getElementById('levelCompleteText');
  const retryLevelBtn = document.getElementById('retryLevelBtn');
  const nextLevelBtn = document.getElementById('nextLevelBtn');

  function totalScore() {
    const p = I.loadProgress();
    // compute from completed levels (simple): 10 per question in completed levels
    // but we also track runtime
    return (p.tantangan.score || 0);
  }

  function updateBadges() {
    const p = I.loadProgress();
    levels.forEach((lv, i) => {
      const badge = document.getElementById('badge-l' + (i+1));
      if (!badge) return;
      const done = !!p.tantangan[lv.key];
      const unlocked = i === 0 || !!p.tantangan[levels[i-1].key];
      badge.className = 'pill ' + (done ? 'emerald' : (unlocked ? 'orange' : ''));
      badge.textContent = 'Level ' + (i+1) + (done ? ' ✓' : (!unlocked ? ' 🔒' : ''));
    });
  }

  function loadLevel(levelIdx) {
    currentLevel = levelIdx;
    qIndex = 0;
    levelScore = 0;
    answered = false;
    selectedOption = null;
    cardEl.classList.remove('hidden');
    levelCompleteEl.classList.add('hidden');
    const lv = levels[levelIdx];
    levelLabel.textContent = 'Level ' + (levelIdx + 1);
    levelNameEl.textContent = lv.name;
    scoreEl.textContent = totalScore() + levelScore;
    updateBadges();
    renderQuestion();
  }

  function renderQuestion() {
    const lv = levels[currentLevel];
    const q = lv.questions[qIndex];
    answered = false;
    selectedOption = null;
    qNumEl.textContent = 'Soal ' + (qIndex + 1) + '/' + lv.questions.length;
    qPointsEl.textContent = '+' + lv.pointsPerQ + ' poin';
    questionEl.textContent = q.q;
    optionsEl.innerHTML = '';
    q.options.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.className = 'quiz-option';
      btn.type = 'button';
      btn.innerHTML = '<span class="opt-letter">' + String.fromCharCode(65+idx) + '</span><span>' + opt + '</span>';
      btn.addEventListener('click', () => {
        if (answered) return;
        selectedOption = idx;
        optionsEl.querySelectorAll('.quiz-option').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
      });
      optionsEl.appendChild(btn);
    });
    I.hideFeedback(feedbackEl);
    explanationEl.classList.remove('show');
    explanationText.textContent = '';
    nextBtn.textContent = 'Periksa Jawaban';
    prevBtn.disabled = qIndex === 0;
    progressFill.style.width = Math.round((qIndex / lv.questions.length) * 100) + '%';
  }

  function checkAnswer() {
    const lv = levels[currentLevel];
    const q = lv.questions[qIndex];
    if (selectedOption === null) {
      I.showFeedback(feedbackEl, 'hint', 'Pilih dulu jawabanmu ya.');
      return false;
    }
    answered = true;
    const opts = optionsEl.querySelectorAll('.quiz-option');
    opts.forEach((btn, idx) => {
      btn.disabled = true;
      if (idx === q.answer) btn.classList.add('correct');
      if (idx === selectedOption && selectedOption !== q.answer) btn.classList.add('wrong');
    });
    if (selectedOption === q.answer) {
      levelScore += lv.pointsPerQ;
      I.showFeedback(feedbackEl, 'success', 'Benar! +' + lv.pointsPerQ + ' poin.');
    } else {
      I.showFeedback(feedbackEl, 'error', 'Belum tepat. Perhatikan pembahasan di bawah ya.');
    }
    explanationText.textContent = q.explanation;
    explanationEl.classList.add('show');
    scoreEl.textContent = (totalScore() + levelScore);
    nextBtn.textContent = (qIndex < lv.questions.length - 1) ? 'Soal Berikutnya' : 'Lihat Hasil Level';
    progressFill.style.width = Math.round(((qIndex + 1) / lv.questions.length) * 100) + '%';
    return true;
  }

  function finishLevel() {
    const lv = levels[currentLevel];
    // save score
    I.updateProgress(p => {
      const prevBest = p.tantangan[lv.key] ? (p.tantangan[lv.key + '_score'] || 0) : 0;
      // only add the difference if replaying? simpler: store per-level best, recompute total
      p.tantangan[lv.key] = true;
      p.tantangan[lv.key + '_score'] = Math.max(prevBest, levelScore);
      // recompute total
      let total = 0;
      levels.forEach(l => { total += (p.tantangan[l.key + '_score'] || 0); });
      p.tantangan.score = total;
      // mark simulasi used as well
      p.simulasi = true;
      return p;
    });
    updateBadges();
    scoreEl.textContent = totalScore();
    cardEl.classList.add('hidden');
    levelCompleteEl.classList.remove('hidden');
    levelCompleteTitle.textContent = 'Level ' + (currentLevel + 1) + ' Selesai!';
    levelCompleteText.textContent = 'Kamu mendapatkan ' + levelScore + ' poin di level "' + lv.name + '". ' + (currentLevel < levels.length - 1 ? 'Level berikutnya sudah terbuka!' : 'Selamat, semua level sudah kamu selesaikan!');
    nextLevelBtn.style.display = currentLevel < levels.length - 1 ? 'inline-flex' : 'none';
  }

  nextBtn.addEventListener('click', () => {
    if (!answered) {
      const ok = checkAnswer();
      if (!ok) return;
      return;
    }
    // go next
    const lv = levels[currentLevel];
    if (qIndex < lv.questions.length - 1) {
      qIndex++;
      renderQuestion();
    } else {
      finishLevel();
    }
  });

  prevBtn.addEventListener('click', () => {
    // allow going back only for viewing? simplify: disable after answer flow; we'll just not support going back to answered
    if (qIndex > 0 && !answered) {
      qIndex--;
      renderQuestion();
    }
  });

  retryLevelBtn.addEventListener('click', () => loadLevel(currentLevel));
  nextLevelBtn.addEventListener('click', () => {
    if (currentLevel < levels.length - 1) loadLevel(currentLevel + 1);
  });

  // determine starting level (first incomplete)
  function startChallenges() {
    const p = I.loadProgress();
    let start = 0;
    for (let i = 0; i < levels.length; i++) {
      if (!p.tantangan[levels[i].key]) { start = i; break; }
      if (i === levels.length - 1) start = i;
    }
    loadLevel(start);
  }

  // expose tab switch for footer link
  document.getElementById('footerLineLink')?.addEventListener('click', (e) => {
    e.preventDefault();
    showTab('tab-line');
    window.scrollTo({ top: document.querySelector('.sim-tabs').offsetTop - 100, behavior: 'smooth' });
  });

  // If page opened with hash, switch to correct tab/section
  const h = window.location.hash;
  if (h === '#tab-line' || h === '#tab-sign' || h === '#tab-solver') {
    showTab(h.replace('#',''));
    setTimeout(() => {
      const tabsEl = document.querySelector('.sim-tabs');
      if (tabsEl) window.scrollTo({ top: tabsEl.getBoundingClientRect().top + window.scrollY - 100, behavior: 'smooth' });
    }, 80);
  }
  if (h === '#tantangan') {
    setTimeout(() => {
      const el = document.getElementById('tantangan');
      if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 90, behavior: 'smooth' });
    }, 80);
  }
  startChallenges();

  window.addEventListener('hashchange', () => {
    const hh = window.location.hash;
    if (hh === '#tab-line' || hh === '#tab-sign' || hh === '#tab-solver') {
      showTab(hh.replace('#',''));
      const tabsEl = document.querySelector('.sim-tabs');
      if (tabsEl) window.scrollTo({ top: tabsEl.getBoundingClientRect().top + window.scrollY - 100, behavior: 'smooth' });
    } else if (hh === '#tantangan' || hh === '#diskusi') {
      const el = document.querySelector(hh);
      if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 90, behavior: 'smooth' });
    }
  });
})();


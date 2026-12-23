// quiz.js - Evaluasi & Refleksi
(function () {
  'use strict';
  const I = window.INEQUALIA;

  const questions = [
    {
      type: 'Pilihan Ganda',
      topic: 'Konsep PtLSV',
      q: 'Manakah di bawah ini yang merupakan pertidaksamaan linear satu variabel?',
      options: ['2x + 3 = 9', 'x^2 - 1 > 0', '3x - 5 <= 10', 'x + y < 7'],
      answer: 2,
      explanation: '3x - 5 <= 10 memiliki satu variabel (x), berpangkat satu, dan menggunakan tanda pertidaksamaan (<=).'
    },
    {
      type: 'Pilihan Ganda',
      topic: 'Simbol Pertidaksamaan',
      q: 'Kalimat "nilai ulangan Budi tidak kurang dari 75" dapat ditulis sebagai...',
      options: ['n < 75', 'n <= 75', 'n > 75', 'n >= 75'],
      answer: 3,
      explanation: '"Tidak kurang dari 75" berarti 75 boleh, dan lebih dari 75 juga boleh. Jadi n >= 75.'
    },
    {
      type: 'Benar / Salah',
      topic: 'Sifat Pertidaksamaan',
      q: 'Pernyataan: "Jika kedua ruas pertidaksamaan dikurangi bilangan yang sama, tanda pertidaksamaan harus dibalik."',
      options: ['Benar', 'Salah'],
      answer: 1,
      explanation: 'Salah. Mengurangi (atau menambah) kedua ruas dengan bilangan yang sama TIDAK mengubah tanda pertidaksamaan. Yang membalik tanda adalah mengali/membagi dengan bilangan negatif.'
    },
    {
      type: 'Pilihan Ganda',
      topic: 'Penyelesaian PtLSV',
      q: 'Penyelesaian dari 2x + 4 < 12 adalah...',
      options: ['x < 2', 'x < 4', 'x > 4', 'x < 8'],
      answer: 1,
      explanation: '2x + 4 < 12 -> 2x < 12 - 4 -> 2x < 8 -> x < 4.'
    },
    {
      type: 'Pilihan Ganda',
      topic: 'Aturan Tanda Berubah',
      q: 'Penyelesaian dari -2x + 6 >= 12 adalah...',
      options: ['x >= -3', 'x <= -3', 'x >= 3', 'x <= 3'],
      answer: 1,
      explanation: '-2x + 6 >= 12 -> -2x >= 6 -> x <= -3. Tanda dibalik karena dibagi dengan -2 (bilangan negatif).'
    },
    {
      type: 'Pilihan Ganda',
      topic: 'Garis Bilangan',
      q: 'Penyelesaian x > 3 ditunjukkan pada garis bilangan dengan...',
      options: ['Titik penuh di 3, arah ke kanan', 'Titik kosong di 3, arah ke kanan', 'Titik kosong di 3, arah ke kiri', 'Titik penuh di 3, arah ke kiri'],
      answer: 1,
      explanation: 'Tanda > berarti 3 tidak termasuk (titik kosong) dan nilainya lebih besar dari 3 (arah ke kanan).'
    },
    {
      type: 'Isian Singkat',
      topic: 'Uji Penyelesaian',
      q: 'Apakah x = 2 memenuhi 3x - 1 <= 8? Jawab "ya" atau "tidak".',
      answerText: ['ya'],
      explanation: 'Substitusi x = 2: 3(2) - 1 = 5. Karena 5 <= 8 benar, maka jawabannya "ya".'
    },
    {
      type: 'Isian Singkat',
      topic: 'PtLSV (Variabel Dua Ruas)',
      q: 'Selesaikan: 3x + 2 > x + 10. Tulis jawaban dalam bentuk seperti x > 4.',
      answerText: ['x>4', 'x > 4'],
      explanation: '3x + 2 > x + 10 -> 3x - x > 10 - 2 -> 2x > 8 -> x > 4.'
    },
    {
      type: 'Pilihan Ganda',
      topic: 'Soal Kontekstual',
      q: 'Sebuah lift hanya boleh membawa beban maksimal 300 kg. Jika berat rata-rata setiap orang 60 kg dan x menyatakan banyak orang, model pertidaksamaan yang tepat adalah...',
      options: ['60x < 300', '60x <= 300', '60x >= 300', 'x + 60 <= 300'],
      answer: 1,
      explanation: 'Total berat = 60x dan tidak boleh melebihi 300 kg, sehingga 60x <= 300.'
    },
    {
      type: 'Pilihan Ganda',
      topic: 'Soal Kontekstual',
      q: 'Dari pertidaksamaan 60x <= 300, banyak orang maksimal yang boleh naik lift adalah...',
      options: ['4 orang', '5 orang', '6 orang', '7 orang'],
      answer: 1,
      explanation: '60x <= 300 -> x <= 5. Jadi banyak orang maksimal adalah 5 orang.'
    }
  ];
  let current = 0;
  const answers = new Array(questions.length).fill(null); // store selected index or string

  const evalCurrent = document.getElementById('evalCurrent');
  const evalTotal = document.getElementById('evalTotal');
  const evalAnsweredLabel = document.getElementById('evalAnsweredLabel');
  const evalProgressFill = document.getElementById('evalProgressFill');
  const evalType = document.getElementById('evalType');
  const evalTopic = document.getElementById('evalTopic');
  const evalQuestion = document.getElementById('evalQuestion');
  const evalAnswerArea = document.getElementById('evalAnswerArea');
  const evalFeedback = document.getElementById('evalFeedback');
  const evalPrev = document.getElementById('evalPrev');
  const evalNext = document.getElementById('evalNext');
  const evalCard = document.getElementById('evalCard');
  const evalResultWrap = document.getElementById('evalResultWrap');
  const evalProgressBarWrap = document.getElementById('evalProgressBarWrap');

  function normalizeIsian(s) {
    return (s || '')
      .toLowerCase()
      .trim()
      .replace(/\s+/g, '')
      .replace(/≤/g, '<=')
      .replace(/≥/g, '>=')
      .replace(/−/g, '-')
      .replace(/–/g, '-');
  }

  function answeredCount() {
    return answers.filter(a => a !== null && a !== '').length;
  }

  function renderQuestion() {
    const q = questions[current];
    evalCurrent.textContent = String(current + 1);
    evalTotal.textContent = String(questions.length);
    evalAnsweredLabel.textContent = answeredCount() + ' soal terjawab';
    evalProgressFill.style.width = Math.round((answeredCount() / questions.length) * 100) + '%';
    evalType.textContent = q.type;
    evalTopic.textContent = q.topic;
    evalQuestion.textContent = q.q;
    I.hideFeedback(evalFeedback);
    evalAnswerArea.innerHTML = '';

    if (q.options) {
      const wrap = document.createElement('div');
      wrap.className = 'quiz-options';
      q.options.forEach((opt, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'quiz-option' + (answers[current] === idx ? ' selected' : '');
        btn.innerHTML = '<span class="opt-letter">' + String.fromCharCode(65 + idx) + '</span><span>' + opt + '</span>';
        btn.addEventListener('click', () => {
          answers[current] = idx;
          wrap.querySelectorAll('.quiz-option').forEach(b => b.classList.remove('selected'));
          btn.classList.add('selected');
          evalAnsweredLabel.textContent = answeredCount() + ' soal terjawab';
          evalProgressFill.style.width = Math.round((answeredCount() / questions.length) * 100) + '%';
        });
        wrap.appendChild(btn);
      });
      evalAnswerArea.appendChild(wrap);
    } else {
      const inp = document.createElement('input');
      inp.type = 'text';
      inp.className = 'quiz-input';
      inp.placeholder = 'Ketik jawabanmu di sini...';
      inp.value = answers[current] || '';
      inp.addEventListener('input', () => {
        answers[current] = inp.value;
        evalAnsweredLabel.textContent = answeredCount() + ' soal terjawab';
        evalProgressFill.style.width = Math.round((answeredCount() / questions.length) * 100) + '%';
      });
      evalAnswerArea.appendChild(inp);
      const hint = document.createElement('p');
      hint.className = 'helper-text';
      hint.textContent = 'Contoh format jawaban: x <= 5 atau x < -4';
      evalAnswerArea.appendChild(hint);
    }

    evalPrev.disabled = current === 0;
    evalNext.textContent = current === questions.length - 1 ? 'Kumpulkan Jawaban' : 'Selanjutnya';
  }

  function isCorrect(q, ans) {
    if (q.options) return ans === q.answer;
    const norm = normalizeIsian(ans);
    return q.answerText.some(a => normalizeIsian(a) === norm);
  }

  function getUserAnswerText(q, ans) {
    if (ans === null || ans === '') return '(Tidak dijawab)';
    if (q.options) return q.options[ans];
    return ans;
  }

  function getCorrectAnswerText(q) {
    if (q.options) return q.options[q.answer];
    return q.answerText[0].replace('<=', '≤').replace('>=', '≥');
  }

  function showResults() {
    let correct = 0;
    questions.forEach((q, i) => { if (isCorrect(q, answers[i])) correct++; });
    const percent = Math.round((correct / questions.length) * 100);

    evalCard.classList.add('hidden');
    evalProgressBarWrap.classList.add('hidden');
    evalResultWrap.classList.remove('hidden');

    const scoreRing = document.getElementById('scoreRing');
    scoreRing.style.setProperty('--score-pct', String(percent));
    document.getElementById('scoreNum').textContent = String(percent);
    document.getElementById('resultCorrect').textContent = String(correct) + '/' + questions.length;
    document.getElementById('resultPercent').textContent = percent + '%';

    let level = '';
    let msg = '';
    if (percent >= 90) { level = 'Sangat Baik'; msg = 'Luar biasa! Kamu memahami materi PtLSV dengan sangat baik. Pertahankan ya!'; }
    else if (percent >= 75) { level = 'Baik'; msg = 'Bagus! Pemahamanmu sudah baik. Coba pelajari lagi bagian yang masih keliru agar semakin mantap.'; }
    else if (percent >= 60) { level = 'Cukup'; msg = 'Kamu sudah cukup paham, tetapi masih ada beberapa konsep yang perlu diperkuat. Yuk ulangi materi dan simulasi!'; }
    else { level = 'Perlu Bimbingan'; msg = 'Jangan menyerah! Coba baca kembali materi, gunakan simulasi, dan perhatikan pembahasan di bawah ini.'; }

    document.getElementById('resultLevel').textContent = level;
    document.getElementById('resultTitle').textContent = percent >= 75 ? 'Kerja Bagus!' : 'Terus Semangat!';
    document.getElementById('resultMessage').textContent = msg;

    // review
    const reviewList = document.getElementById('reviewList');
    reviewList.innerHTML = '';
    questions.forEach((q, i) => {
      const ok = isCorrect(q, answers[i]);
      const item = document.createElement('div');
      item.className = 'review-item ' + (ok ? 'correct' : 'wrong');
      item.innerHTML =
        '<p class="review-q">' + (i+1) + '. ' + q.q + '</p>' +
        '<p class="review-a"><strong>Jawabanmu:</strong> ' + getUserAnswerText(q, answers[i]) + ' ' + (ok ? '<span style="color:#1a7a5a; font-weight:700;">(Benar)</span>' : '<span style="color:#c44f3a; font-weight:700;">(Belum tepat)</span>') + '</p>' +
        (!ok ? '<p class="review-a"><strong>Jawaban benar:</strong> ' + getCorrectAnswerText(q) + '</p>' : '') +
        '<p class="review-a" style="margin-top:6px;"><strong>Pembahasan:</strong> ' + q.explanation + '</p>';
      reviewList.appendChild(item);
    });

    // save progress
    I.updateProgress(p => {
      p.evaluasi.completed = true;
      p.evaluasi.score = correct;
      p.evaluasi.total = questions.length;
      p.evaluasi.percent = percent;
      return p;
    });

    window.scrollTo({ top: document.getElementById('evaluasi').offsetTop - 90, behavior: 'smooth' });
  }

  evalNext.addEventListener('click', () => {
    // require answer
    const a = answers[current];
    if (a === null || a === '') {
      I.showFeedback(evalFeedback, 'hint', 'Jawab dulu soal ini ya sebelum lanjut.');
      return;
    }
    if (current < questions.length - 1) {
      current++;
      renderQuestion();
      window.scrollTo({ top: document.getElementById('evaluasi').offsetTop - 90, behavior: 'smooth' });
    } else {
      // confirm all answered? if some missing, warn
      const missing = answers.findIndex(x => x === null || x === '');
      if (missing !== -1) {
        I.showFeedback(evalFeedback, 'hint', 'Masih ada soal yang belum dijawab (Soal ' + (missing+1) + '). Silakan lengkapi dulu.');
        return;
      }
      showResults();
    }
  });

  evalPrev.addEventListener('click', () => {
    if (current > 0) {
      current--;
      renderQuestion();
    }
  });

  document.getElementById('retryEval').addEventListener('click', () => {
    for (let i = 0; i < answers.length; i++) answers[i] = null;
    current = 0;
    evalResultWrap.classList.add('hidden');
    evalCard.classList.remove('hidden');
    evalProgressBarWrap.classList.remove('hidden');
    renderQuestion();
    window.scrollTo({ top: document.getElementById('evaluasi').offsetTop - 90, behavior: 'smooth' });
  });

  /* Reflection */
  const refQ1 = document.getElementById('refQ1');
  const refQ2 = document.getElementById('refQ2');
  const refQ3 = document.getElementById('refQ3');
  const refQ4 = document.getElementById('refQ4');
  const saveReflection = document.getElementById('saveReflection');
  const reflectionFeedback = document.getElementById('reflectionFeedback');

  function loadReflection() {
    const p = I.loadProgress();
    const n = p.reflectionNotes || {};
    refQ1.value = n.q1 || '';
    refQ2.value = n.q2 || '';
    refQ3.value = n.q3 || '';
    refQ4.value = n.q4 || '';
  }

  saveReflection.addEventListener('click', () => {
    const notes = { q1: refQ1.value.trim(), q2: refQ2.value.trim(), q3: refQ3.value.trim(), q4: refQ4.value.trim() };
    const filled = Object.values(notes).some(v => v.length > 0);
    I.updateProgress(p => {
      p.reflectionNotes = notes;
      p.refleksi = filled;
      return p;
    });
    if (filled) {
      I.showFeedback(reflectionFeedback, 'success', 'Refleksimu berhasil disimpan. Terima kasih sudah belajar dengan sungguh-sungguh!');
    } else {
      I.showFeedback(reflectionFeedback, 'hint', 'Tulis minimal satu jawaban refleksi dulu ya, lalu simpan.');
    }
  });

  // init
  renderQuestion();
  loadReflection();
})();


// home.js - apersepsi interaction
(function () {
  'use strict';
  const I = window.INEQUALIA;
  const choices = document.querySelectorAll('#ap-model-choices .choice-btn');
  const feedback = document.getElementById('ap-feedback');
  const result = document.getElementById('ap-result');
  const checkBtn = document.getElementById('ap-check');
  const resetBtn = document.getElementById('ap-reset');
  const known = document.getElementById('ap-known');
  const asked = document.getElementById('ap-asked');
  const guess = document.getElementById('ap-guess');
  let selectedModel = '';

  if (!checkBtn) return;

  choices.forEach(btn => {
    btn.addEventListener('click', () => {
      choices.forEach(b => b.classList.remove('selected', 'wrong', 'correct'));
      btn.classList.add('selected');
      selectedModel = btn.dataset.value || '';
      I.hideFeedback(feedback);
    });
  });

  function normalize(t) { return (t || '').toLowerCase().replace(/\s+/g, ' ').trim(); }

  checkBtn.addEventListener('click', () => {
    const knownVal = normalize(known.value);
    const askedVal = normalize(asked.value);
    const guessVal = parseInt(guess.value, 10);

    // basic validation
    if (!knownVal || !askedVal || !guess.value || !selectedModel) {
      I.showFeedback(feedback, 'hint', 'Lengkapi dulu semua jawaban ya. Isi informasi yang diketahui, yang ditanyakan, perkiraan, dan pilih model matematika.');
      return;
    }

    const knownOk = (knownVal.includes('20000') || knownVal.includes('20.000') || knownVal.includes('20 000')) && (knownVal.includes('3000') || knownVal.includes('3.000') || knownVal.includes('3 000'));
    const askedOk = askedVal.includes('pensil') || askedVal.includes('banyak') || askedVal.includes('berapa') || askedVal.includes('maksimal');
    const modelOk = selectedModel === '3000x<=20000';
    const guessOk = guessVal === 6;

    // mark model choices
    choices.forEach(b => {
      b.classList.remove('wrong', 'correct');
      if (b.dataset.value === '3000x<=20000') b.classList.add('correct');
      else if (b.classList.contains('selected') && !modelOk) b.classList.add('wrong');
    });

    known.classList.toggle('input-correct', knownOk);
    known.classList.toggle('input-wrong', !knownOk);
    asked.classList.toggle('input-correct', askedOk);
    asked.classList.toggle('input-wrong', !askedOk);
    guess.classList.toggle('input-correct', guessOk);
    guess.classList.toggle('input-wrong', !guessOk);

    if (knownOk && askedOk && modelOk && guessOk) {
      I.showFeedback(feedback, 'success', 'Jawabanmu tepat! Kamu berhasil memahami masalahnya dan membentuk model pertidaksamaan dengan benar.');
      result.classList.add('show');
      I.updateProgress(p => { p.apersepsi = true; return p; });
      I.renderHomeProgress();
    } else {
      let hints = [];
      if (!knownOk) hints.push('Pastikan informasi yang diketahui menyebutkan uang Rp20.000 dan harga pensil Rp3.000.');
      if (!askedOk) hints.push('Bagian yang ditanyakan adalah banyak pensil maksimal yang dapat dibeli.');
      if (!guessOk) hints.push('Coba hitung lagi: 3000 × 6 = 18.000 (cukup), tapi 3000 × 7 = 21.000 (kelebihan).');
      if (!modelOk) hints.push('Karena uangnya "tidak boleh lebih dari" Rp20.000, tanda yang tepat adalah "≤" (kurang dari atau sama dengan).');
      I.showFeedback(feedback, 'hint', 'Hampir! ' + hints.join(' '));
      // still show model explanation if model correct but others not
      if (modelOk) {
        result.classList.add('show');
        I.updateProgress(p => { p.apersepsi = true; return p; });
        I.renderHomeProgress();
      } else {
        result.classList.remove('show');
      }
    }
  });

  resetBtn.addEventListener('click', () => {
    known.value = '';
    asked.value = '';
    guess.value = '';
    selectedModel = '';
    [known, asked, guess].forEach(el => el.classList.remove('input-correct','input-wrong'));
    choices.forEach(b => b.classList.remove('selected','correct','wrong'));
    I.hideFeedback(feedback);
    result.classList.remove('show');
  });

  // Render progress on load
  document.addEventListener('DOMContentLoaded', () => {
    I.renderHomeProgress();

    // Fallback for "Mulai Belajar" buttons if browser/hash behavior is inconsistent
    document.querySelectorAll('a[href="#apersepsi"]').forEach(a => {
      a.addEventListener('click', (e) => {
        // main.js also handles this, but this ensures it works on home
        const target = document.getElementById('apersepsi');
        if (!target) return;
        e.preventDefault();
        history.pushState(null, '', '#apersepsi');
        if (typeof I.smoothScrollToHash === 'function') {
          I.smoothScrollToHash('#apersepsi', 'smooth');
        } else {
          const y = target.getBoundingClientRect().top + window.scrollY - 90;
          window.scrollTo({ top: y, behavior: 'smooth' });
        }
      });
    });
  });
})();

function escHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function renderWordTokens(text) {
  return text
    .split(/(\s+)/)
    .map((token) => {
      if (!token.trim()) return token;
      const lookupWord = token.replace(/[^\u0C80-\u0CFF]/g, '');
      if (!lookupWord) return escHtml(token);
      return `<button class="word-chip" type="button" data-word="${escHtml(lookupWord)}">${escHtml(token)}</button>`;
    })
    .join('');
}

function statusPillClass(status) {
  return `status-pill status-pill--${status}`;
}

function statusLabel(status) {
  if (status === 'verified') return 'ದೃಢೀಕೃತ';
  if (status === 'heuristic') return 'ಊಹಾತ್ಮಕ';
  if (status === 'verify') return 'ಪರಿಶೀಲನೆ';
  return status;
}

function familyLabel(family) {
  if (family === 'shatpadi') return 'ಷಟ್ಪದಿ';
  if (family === 'matra') return 'ಮಾತ್ರಾ ಛಂದಸ್ಸು';
  if (family === 'accha-kannada') return 'ಅಚ್ಚ ಕನ್ನಡ ಅಕ್ಕರ';
  if (family === 'vritta') return 'ವೃತ್ತ';
  return family;
}

function typeLabel(type) {
  if (type === 'matra') return 'ಮಾತ್ರಾ ಛಂದಸ್ಸು';
  if (type === 'vritta') return 'ವೃತ್ತ';
  return type;
}

function formatMatraPattern(meter) {
  if (Array.isArray(meter.matraPerPada)) {
    return meter.matraPerPada.join(' / ');
  }
  if (typeof meter.matraPerPada === 'number') {
    return `ಪ್ರತಿ ಪಾದಕ್ಕೆ ಸುಮಾರು ${meter.matraPerPada}`;
  }
  return 'ಈ ರೂಪಕ್ಕೆ ಮಾತ್ರೆ ವಿನ್ಯಾಸ ಇನ್ನೂ ವಿವರವಾಗಿ ದೃಢೀಕರಿಸಬೇಕಿದೆ.';
}

function supportText(meter) {
  if (meter.support === 'verified') return 'ಈ ಛಂದಸ್ಸಿನ ನಿಯಮಗಳು ಆಪ್ನಲ್ಲಿ ದೃಢೀಕೃತ ರೂಪದಲ್ಲಿ ಗುರುತಿಸಲಾಗುತ್ತಿವೆ.';
  if (meter.support === 'heuristic') return 'ಈ ಛಂದಸ್ಸಿಗೆ ಈಗಿನ ಗುರುತಿಸುವಿಕೆ ಮಾದರಿ-ಆಧಾರಿತ ಊಹಾತ್ಮಕ ನಿಯಮಗಳ ಮೇಲೆ ನಡೆಯುತ್ತದೆ.';
  return 'ಈ ಛಂದಸ್ಸಿಗೆ ಇನ್ನೂ ಪಠ್ಯಾಧಾರಿತ ದೃಢೀಕರಣ ಮತ್ತು ನಿಯಮ ಶುದ್ಧೀಕರಣ ಬೇಕಿದೆ.';
}

function buildRuleHints(meter) {
  const hints = [];

  if (meter.padaCount === -1) {
    hints.push('ಪಾದಗಳ ಸಂಖ್ಯೆ ಸ್ಥಿರವಾಗಿಲ್ಲ; ಪ್ರವಾಹರೂಪದ ಸಾಲು ವಿನ್ಯಾಸವನ್ನು ನೋಡಬೇಕು.');
  } else {
    hints.push(`${meter.padaCount} ಪಾದಗಳ ರೂಪವಾಗಿ ಪ್ರಸ್ತುತ ಪರಿಗಣಿಸಲಾಗಿದೆ.`);
  }

  if (meter.family === 'shatpadi') {
    hints.push('ಷಟ್ಪದಿ ಕುಟುಂಬದಲ್ಲಿ ಸಾಮಾನ್ಯವಾಗಿ 1-2 ಮತ್ತು 4-5 ಪಾದಗಳು ಪರಸ್ಪರ ಸಮೀಪವಾಗಿದ್ದು, 3 ಮತ್ತು 6 ಪಾದಗಳು ದೀರ್ಘವಾಗಿರಬಹುದು.');
  }

  if (meter.family === 'accha-kannada') {
    hints.push('ಅಕ್ಕರ ರೂಪಗಳಲ್ಲಿ ಸಮಪಾದ ಸ್ವಭಾವ ಮತ್ತು ಸಮೀಪ ಮಾತ್ರೆ-ಸಮತೋಲನ ಪ್ರಮುಖ ಸೂಚಕಗಳಾಗಿವೆ.');
  }

  if (meter.type === 'vritta') {
    hints.push('ವೃತ್ತಗಳಲ್ಲಿ ಲಘು-ಗುರು ಕ್ರಮವೇ ಮುಖ್ಯ; app ಈಗ syllable shape ಮತ್ತು ಗಣಸಮಾನ ವಿನ್ಯಾಸವನ್ನು ಹೋಲಿಸುತ್ತದೆ.');
  } else {
    hints.push('ಮಾತ್ರಾ ಆಧಾರಿತ ರೂಪಗಳಿಗೆ app ಒಟ್ಟು ಮಾತ್ರೆ ಮತ್ತು ಪಾದ ಉದ್ದದ ಆಕಾರವನ್ನು ಹೋಲಿಸುತ್ತದೆ.');
  }

  if (meter.special) {
    hints.push(`ಈ ಛಂದಸ್ಸಿಗೆ ವಿಶೇಷ ಗುರುತಿಸುವಿಕೆ: ${meter.special}.`);
  }

  return hints;
}

function renderSamplePoem(text) {
  return text
    .split('\n')
    .map((line) => `<div class="sample-poem__line">${renderWordTokens(line)}</div>`)
    .join('');
}

async function showWordPopup(word, target) {
  const popup = document.getElementById('wordPopup');
  popup.classList.remove('hidden');
  popup.innerHTML = '<div class="empty-state" style="margin:0">ಪದಾರ್ಥ ತರಲಾಗುತ್ತಿದೆ...</div>';

  const rect = target.getBoundingClientRect();
  popup.style.left = `${Math.min(window.innerWidth - 380, Math.max(12, rect.left))}px`;
  popup.style.top = `${Math.min(window.innerHeight - 260, rect.bottom + 10)}px`;

  try {
    const response = await fetch(`/api/pada?word=${encodeURIComponent(word)}`);
    const payload = await response.json();

    if (!response.ok) {
      popup.innerHTML = `<div class="empty-state" style="margin:0">${escHtml(payload.error || 'ಪದಾರ್ಥ ಸಿಗಲಿಲ್ಲ.')}</div>`;
      return;
    }

    const meanings = payload.meanings.length
      ? `<ul>${payload.meanings
          .map((item) => `<li><strong>${escHtml(item.meaning)}</strong>${item.description ? ` - ${escHtml(item.description)}` : ''}</li>`)
          .join('')}</ul>`
      : '<p class="sample-note">ಅರ್ಥ ಲಭ್ಯವಿಲ್ಲ.</p>';

    const related = payload.related.length
      ? `<p class="sample-note"><strong>ಸಂಬಂಧಿತ ಪದಗಳು:</strong> ${payload.related.map(escHtml).join(', ')}</p>`
      : '';

    popup.innerHTML = `
      <h4>${escHtml(payload.word)}</h4>
      ${meanings}
      ${related}
      <a class="popup-link" href="${escHtml(payload.sourceUrl)}" target="_blank" rel="noreferrer">pada.sanchaya.net ನಲ್ಲಿ ತೆರೆ</a>
    `;
  } catch (error) {
    popup.innerHTML = `<div class="empty-state" style="margin:0">${escHtml(error.message)}</div>`;
  }
}

async function loadMeterPage() {
  const meterKey = decodeURIComponent(window.location.pathname.split('/').filter(Boolean).pop() || '');
  const container = document.getElementById('meterDetail');

  try {
    const response = await fetch('/api/catalog');
    const payload = await response.json();
    const meter = payload.groups.flatMap((group) => group.items).find((item) => item.key === meterKey);
    const sample = payload.samples.find((item) => item.meterKey === meterKey);

    if (!meter) {
      document.title = 'ಛಂದಸ್ಸು ಸಂಚಯ | ಛಂದಸ್ಸು ಸಿಗಲಿಲ್ಲ';
      container.innerHTML = '<div class="empty-state">ಅಭ್ಯರ್ಥಿತ ಛಂದಸ್ಸಿನ ಪುಟ ಸಿಗಲಿಲ್ಲ.</div>';
      return;
    }

    const hints = buildRuleHints(meter);
    document.title = `${meter.nameKn} | ಛಂದಸ್ಸು ಸಂಚಯ`;

    container.innerHTML = `
      <div class="meter-header">
        <div>
          <p class="eyebrow">${escHtml(familyLabel(meter.family))}</p>
          <h2>${escHtml(meter.nameKn)}</h2>
          <p class="sample-card__meta">${escHtml(meter.nameEn)}</p>
        </div>
        <span class="${statusPillClass(sample?.status || meter.support)}">${escHtml(statusLabel(sample?.status || meter.support))}</span>
      </div>

      <div class="meter-grid">
        <article class="table-card">
          <div class="table-card__header">
            <h3>ಮೂಲ ಪರಿಚಯ</h3>
          </div>
          <p class="meter-copy">${escHtml(meter.descKn)}</p>
          <p class="meter-copy">${escHtml(supportText(meter))}</p>
        </article>

        <article class="table-card">
          <div class="table-card__header">
            <h3>ರೂಪರೇಖೆ</h3>
          </div>
          <dl class="meter-facts">
            <div><dt>ಕುಟುಂಬ</dt><dd>${escHtml(familyLabel(meter.family))}</dd></div>
            <div><dt>ವರ್ಗ</dt><dd>${escHtml(typeLabel(meter.type))}</dd></div>
            <div><dt>ಪಾದಗಳು</dt><dd>${meter.padaCount === -1 ? 'ಸ್ಥಿರವಲ್ಲ' : escHtml(meter.padaCount)}</dd></div>
            <div><dt>ಮಾತ್ರೆ ವಿನ್ಯಾಸ</dt><dd>${escHtml(formatMatraPattern(meter))}</dd></div>
          </dl>
        </article>
      </div>

      <article class="table-card">
        <div class="table-card__header">
          <h3>ಗುರುತಿಸುವಿಕೆ ಸೂಚನೆಗಳು</h3>
        </div>
        <div class="guide-list">
          ${hints.map((hint) => `<div class="guide-list__item">${escHtml(hint)}</div>`).join('')}
        </div>
      </article>

      ${
        sample
          ? `
            <article class="table-card">
              <div class="table-card__header">
                <div>
                  <h3>ಮಾದರಿ ಪದ್ಯ</h3>
                  <p>${escHtml(sample.author)} • ${escHtml(sample.site)}</p>
                </div>
              </div>
              <div class="sample-poem">${renderSamplePoem(sample.text)}</div>
              <p class="sample-note">ಪದ್ಯದ ಪದಗಳ ಮೇಲೆ ಕ್ಲಿಕ್ ಮಾಡಿದರೆ pada.sanchaya.net ನಿಂದ ಅರ್ಥ ತೋರಿಸಲಾಗುತ್ತದೆ.</p>
              <p class="meter-copy">${escHtml(sample.note)}</p>
              <div class="card-actions">
                <a class="sample-button sample-button--link" href="${escHtml(sample.sourceUrl)}" target="_blank" rel="noreferrer">ಮೂಲ ತಾಣ ನೋಡಿ</a>
                <a class="sample-button sample-button--link" href="/?tab=samples">ಮುಖ್ಯ ಪುಟದ ಮಾದರಿಗಳಿಗೆ ಹೋಗಿ</a>
              </div>
            </article>
          `
          : ''
      }
    `;
  } catch (error) {
    container.innerHTML = `<div class="empty-state">${escHtml(error.message)}</div>`;
  }
}

loadMeterPage();

document.addEventListener('click', (event) => {
  const target = event.target;
  if (target instanceof HTMLElement && target.closest('.word-chip')) {
    const chip = target.closest('.word-chip');
    if (chip instanceof HTMLElement) {
      showWordPopup(chip.dataset.word || '', chip);
    }
    return;
  }

  if (!(target instanceof HTMLElement) || !target.closest('.word-popup')) {
    const popup = document.getElementById('wordPopup');
    if (popup) popup.classList.add('hidden');
  }
});

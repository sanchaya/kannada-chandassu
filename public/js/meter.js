function escHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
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

async function loadMeterPage() {
  const meterKey = decodeURIComponent(window.location.pathname.split('/').filter(Boolean).pop() || '');
  const container = document.getElementById('meterDetail');

  try {
    const response = await fetch('/api/catalog');
    const payload = await response.json();
    const meter = payload.groups.flatMap((group) => group.items).find((item) => item.key === meterKey);
    const sample = payload.samples.find((item) => item.meterKey === meterKey);

    if (!meter) {
      document.title = 'ಛಂದಸ್ಸು ಸಿಗಲಿಲ್ಲ';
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
              <pre class="sample-poem">${escHtml(sample.text)}</pre>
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

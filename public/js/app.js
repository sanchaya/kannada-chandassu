const state = {
  catalog: null,
  samplesByMeter: new Map(),
};

const TAB_NAMES = {
  analyzer: 'ವಿಶ್ಲೇಷಕ',
  samples: 'ಮಾದರಿಗಳು',
  guides: 'ಛಂದಸ್ಸು ವಿವರಣೆ',
};

const STATUS_LABELS = {
  verified: 'ದೃಢೀಕೃತ',
  heuristic: 'ಊಹಾತ್ಮಕ',
  verify: 'ಪರಿಶೀಲನೆ',
};

const CONFIDENCE_LABELS = {
  exact: 'ನಿಖರ',
  close: 'ಹತ್ತಿರ',
  possible: 'ಸಾಧ್ಯ',
  weak: 'ದುರ್ಬಲ',
  none: 'ಇಲ್ಲ',
};

const FAMILY_LABELS = {
  shatpadi: 'ಷಟ್ಪದಿ',
  matra: 'ಮಾತ್ರಾ ಛಂದಸ್ಸು',
  'accha-kannada': 'ಅಚ್ಚ ಕನ್ನಡ ಅಕ್ಕರ',
  vritta: 'ವೃತ್ತ',
};

const TYPE_LABELS = {
  matra: 'ಮಾತ್ರಾ ಛಂದಸ್ಸು',
  vritta: 'ವೃತ್ತ',
};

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

function badgeClass(confidence) {
  return `badge badge--${confidence || 'weak'}`;
}

function statusPillClass(status) {
  return `status-pill status-pill--${status}`;
}

function statusLabel(status) {
  return STATUS_LABELS[status] || status;
}

function confidenceLabel(confidence) {
  return CONFIDENCE_LABELS[confidence] || confidence;
}

function familyLabel(family) {
  return FAMILY_LABELS[family] || family;
}

function typeLabel(type) {
  return TYPE_LABELS[type] || type;
}

function createMeterCard(meter, sample, options = {}) {
  const note = options.note ?? sample?.note ?? meter.descKn;
  const buttons = [
    `<button class="sample-button" type="button" data-meter="${escHtml(meter.key)}">ಮಾದರಿ ತುಂಬಿಸಿ</button>`,
    `<a class="sample-button sample-button--link" href="/meters/${encodeURIComponent(meter.key)}">ವಿವರ ನೋಡಿ</a>`,
  ];

  return `
    <article class="sample-card">
      <div class="sample-card__top">
        <div>
          <h4>${escHtml(meter.nameKn)}</h4>
          <p class="sample-card__meta">${escHtml(meter.nameEn)}</p>
        </div>
        <span class="${statusPillClass(sample?.status || meter.support)}">${escHtml(statusLabel(sample?.status || meter.support))}</span>
      </div>
      <p class="sample-note">${escHtml(note)}</p>
      <div class="card-actions">
        ${buttons.join('')}
      </div>
    </article>
  `;
}

async function fetchCatalog() {
  const response = await fetch('/api/catalog');
  const payload = await response.json();
  state.catalog = payload;
  payload.samples.forEach((sample) => {
    state.samplesByMeter.set(sample.meterKey, sample);
  });
  renderCatalog(payload, '#catalogGroups');
  renderCatalog(payload, '#guideGroups', {
    note: 'ಕುಟುಂಬ, ಪಾದ ವಿನ್ಯಾಸ, ಮಾತ್ರೆ, ಮತ್ತು ಮಾದರಿ ಪದ್ಯವನ್ನು ಪ್ರತ್ಯೇಕ ವಿವರಣೆ ಪುಟದಲ್ಲಿ ನೋಡಬಹುದು.',
  });
}

function renderCatalog(payload, selector, options = {}) {
  const container = $(selector);
  container.empty();

  payload.groups.forEach((group) => {
    const groupEl = $(`
      <div class="catalog-group">
        <p class="eyebrow">${escHtml(group.labelEn)}</p>
        <h3>${escHtml(group.labelKn)}</h3>
        <div class="sample-grid"></div>
      </div>
    `);

    const sampleGrid = groupEl.find('.sample-grid');

    group.items.forEach((meter) => {
      const sample = state.samplesByMeter.get(meter.key);
      sampleGrid.append(createMeterCard(meter, sample, options));
    });

    container.append(groupEl);
  });
}

function renderSummary(summary) {
  const items = [
    { label: 'ಪಾದಗಳು', value: summary.padaCount },
    { label: 'ಅಕ್ಷರಗಳು', value: summary.totalAksharas },
    { label: 'ಮಾತ್ರೆಗಳು', value: summary.totalMatras },
  ];

  $('#summaryGrid').html(
    items
      .map(
        (item) => `
          <div class="summary-item">
            <div class="summary-item__label">${escHtml(item.label)}</div>
            <div class="summary-item__value">${escHtml(item.value)}</div>
          </div>
        `,
      )
      .join(''),
  );
}

function renderPadas(padas) {
  $('#padaRows').html(
    padas
      .map(
        (pada, index) => `
          <div class="pada-row">
            <div class="pada-meta">
              <span>ಪಾದ ${index + 1}</span>
              <span>${pada.aksharaCount} ಅಕ್ಷರ</span>
              <span>${pada.matraCount} ಮಾತ್ರೆ</span>
            </div>
            <div class="pada-text">${renderWordTokens(pada.text)}</div>
            <div class="lg-strip" aria-label="ಲಘು ಗುರು ಕ್ರಮ">
              ${pada.lg
                .map(
                  (value) =>
                    `<span class="lg-chip ${value === 'G' ? 'lg-chip--g' : 'lg-chip--l'}" title="${value === 'G' ? 'ಗುರು' : 'ಲಘು'}">${value === 'G' ? '–' : '⏑'}</span>`,
                )
                .join('')}
            </div>
          </div>
        `,
      )
      .join(''),
  );
}

function renderCandidates(candidates) {
  $('#candidateList').html(
    candidates
      .map(
        (candidate) => `
          <div class="candidate-item">
            <div>
              <strong>${escHtml(candidate.meterNameKn)}</strong>
              <div class="candidate-note">${escHtml(candidate.meterNameEn)} • ${escHtml(familyLabel(candidate.family))}</div>
            </div>
            <div style="text-align:right">
              <div class="${badgeClass(candidate.confidence)}">${escHtml(confidenceLabel(candidate.confidence))}</div>
              <div class="candidate-note">ಅಂಕ ${escHtml(candidate.score)}</div>
            </div>
          </div>
        `,
      )
      .join(''),
  );
}

function renderAnalysis(payload) {
  $('#analysisState').addClass('hidden');
  $('#analysisResult').removeClass('hidden');

  const best = payload.bestMatch;
  if (best) {
    $('#bestMatchName').html(
      `${escHtml(best.meterNameKn)} <a class="inline-meter-link" href="/meters/${encodeURIComponent(best.meterKey)}">ವಿವರ ನೋಡಿ</a>`,
    );
    $('#bestMatchMeta').text(`${best.meterNameEn} • ${familyLabel(best.family)} • ${statusLabel(best.support)}`);
    $('#bestMatchExplanation').text(best.explanation);
    $('#confidenceBadge')
      .attr('class', badgeClass(best.confidence))
      .text(confidenceLabel(best.confidence));
  } else {
    $('#bestMatchName').text('ಗುರುತಿಸಲಾಗಲಿಲ್ಲ');
    $('#bestMatchMeta').text('ಖಚಿತ ಹೊಂದಾಣಿಕೆ ಕಂಡುಬಂದಿಲ್ಲ');
    $('#bestMatchExplanation').text('ಪದ್ಯವು ಈಗಿನ ನಿಯಮಗಳಿಗೆ ಸ್ಪಷ್ಟವಾಗಿ ಹೊಂದಲಿಲ್ಲ.');
    $('#confidenceBadge')
      .attr('class', badgeClass('weak'))
      .text(confidenceLabel('none'));
  }

  renderSummary(payload.summary);
  renderPadas(payload.padas);
  renderCandidates(payload.candidates);
}

async function analyzeCurrentText() {
  const text = $('#poemInput').val().trim();
  if (!text) {
    $('#analysisState').removeClass('hidden').text('ಮೊದಲು ಪದ್ಯವನ್ನು ನಮೂದಿಸಿ.');
    $('#analysisResult').addClass('hidden');
    return;
  }

  $('#analysisState').removeClass('hidden').text('ವಿಶ್ಲೇಷಿಸಲಾಗುತ್ತಿದೆ...');
  $('#analysisResult').addClass('hidden');

  const response = await fetch('/api/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      text,
      lastGuru: $('#lastGuruToggle').is(':checked'),
    }),
  });

  const payload = await response.json();

  if (!response.ok) {
    $('#analysisState').removeClass('hidden').text(payload.error || 'ವಿಶ್ಲೇಷಣೆ ವಿಫಲವಾಯಿತು.');
    return;
  }

  activateTab('analyzer');
  renderAnalysis(payload);
}

async function showWordPopup(word, target) {
  const popup = $('#wordPopup');
  popup.removeClass('hidden').html('<div class="empty-state" style="margin:0">ಪದಾರ್ಥ ತರಲಾಗುತ್ತಿದೆ...</div>');

  const rect = target.getBoundingClientRect();
  popup.css({
    left: `${Math.min(window.innerWidth - 380, Math.max(12, rect.left))}px`,
    top: `${Math.min(window.innerHeight - 260, rect.bottom + 10)}px`,
  });

  try {
    const response = await fetch(`/api/pada?word=${encodeURIComponent(word)}`);
    const payload = await response.json();

    if (!response.ok) {
      popup.html(`<div class="empty-state" style="margin:0">${escHtml(payload.error || 'ಪದಾರ್ಥ ಸಿಗಲಿಲ್ಲ.')}</div>`);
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

    popup.html(`
      <h4>${escHtml(payload.word)}</h4>
      ${meanings}
      ${related}
      <a class="popup-link" href="${escHtml(payload.sourceUrl)}" target="_blank" rel="noreferrer">pada.sanchaya.net ನಲ್ಲಿ ತೆರೆ</a>
    `);
  } catch (error) {
    popup.html(`<div class="empty-state" style="margin:0">${escHtml(error.message)}</div>`);
  }
}

function initIme() {
  const $input = $('#poemInput');
  $.ime.setPath('/vendor/jquery.ime/');
  $.ime.load('kn-transliteration').done(() => {
    $input.ime({ showSelector: false, imePath: '/vendor/jquery.ime/' });
    const ime = $input.data('ime');

    if (ime) {
      ime.enable();
      ime.setLanguage('kn');
      ime.setIM('kn-transliteration');
    }
  });
}

function loadSample(meterKey) {
  const sample = state.samplesByMeter.get(meterKey);
  if (!sample) return;
  $('#poemInput').val(sample.text);
  activateTab('analyzer');
  analyzeCurrentText();
}

function activateTab(tabKey) {
  $('.tab-button').removeClass('is-active').attr('aria-selected', 'false');
  $('.tab-panel').removeClass('is-active');
  $(`.tab-button[data-tab="${tabKey}"]`).addClass('is-active').attr('aria-selected', 'true');
  $(`.tab-panel[data-panel="${tabKey}"]`).addClass('is-active');
  document.title = tabKey === 'analyzer' ? 'ಛಂದಸ್ಸು ಸಂಚಯ' : `${TAB_NAMES[tabKey]} | ಛಂದಸ್ಸು ಸಂಚಯ`;
  const nextUrl = new URL(window.location.href);
  nextUrl.searchParams.set('tab', tabKey);
  window.history.replaceState({}, '', nextUrl);
}

$(async function onReady() {
  initIme();
  await fetchCatalog();
  const initialTab = new URL(window.location.href).searchParams.get('tab');
  if (initialTab && TAB_NAMES[initialTab]) {
    activateTab(initialTab);
  }

  $('#analyzeButton').on('click', analyzeCurrentText);
  $('#clearButton').on('click', () => {
    $('#poemInput').val('');
    $('#analysisResult').addClass('hidden');
    $('#analysisState').removeClass('hidden').text('ಪದ್ಯವನ್ನು ವಿಶ್ಲೇಷಿಸಿದ ನಂತರ ಇಲ್ಲಿ ಛಂದಸ್ಸು, ಲಘು-ಗುರು, ಮತ್ತು ಪದಾರ್ಥ ಸಹಾಯ ಕಾಣಿಸುತ್ತದೆ.');
  });

  $(document).on('click', '.sample-button[data-meter]', function onSampleClick() {
    loadSample($(this).data('meter'));
  });

  $(document).on('click', '.tab-button', function onTabClick() {
    activateTab($(this).data('tab'));
  });

  $(document).on('click', '.word-chip', function onWordClick() {
    showWordPopup($(this).data('word'), this);
  });

  $(document).on('click', (event) => {
    if (!$(event.target).closest('.word-popup, .word-chip').length) {
      $('#wordPopup').addClass('hidden');
    }
  });
});

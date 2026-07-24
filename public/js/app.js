const state = {
  catalog: null,
  samplesByMeter: new Map(),
  sampleSearch: '',
  sampleStatus: 'all',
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

function formatMatraPattern(meter) {
  if (Array.isArray(meter.matraPerPada)) return meter.matraPerPada.join(' / ');
  if (typeof meter.matraPerPada === 'number') return `ಪ್ರತಿ ಪಾದಕ್ಕೆ ಸುಮಾರು ${meter.matraPerPada}`;
  return 'ಇನ್ನೂ ನಿರ್ದಿಷ್ಟೀಕರಿಸಬೇಕಿದೆ';
}

function supportSummary(status) {
  if (status === 'verified') return 'ಈ ಮಾದರಿ ಮತ್ತು ನಿಯಮಜಾಲವನ್ನು ಆಧಾರ ರೂಪವಾಗಿ ಬಳಸಬಹುದು.';
  if (status === 'heuristic') return 'ಈ ಮಾದರಿ ಹೋಲಿಕೆಗಾಗಿ ಉಪಯುಕ್ತ, ಆದರೆ ಅಂತಿಮ ಪಾಠನಿರ್ಣಯಕ್ಕೆ ಹೆಚ್ಚುವರಿ ಪರಿಶೀಲನೆ ಸೂಕ್ತ.';
  return 'ಈ ಮಾದರಿಯನ್ನು ಸಂಶೋಧನಾ ಕರಡು ಉದಾಹರಣೆಯಾಗಿ ಬಳಸಬೇಕು; ಪಠ್ಯ ಹಾಗೂ ನಿಯಮ ಎರಡಕ್ಕೂ ಮರುಪರಿಶೀಲನೆ ಅಗತ್ಯ.';
}

function sampleStats(text) {
  const lines = String(text || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  const words = lines
    .join(' ')
    .split(/\s+/)
    .map((word) => word.trim())
    .filter(Boolean);

  return {
    lineCount: lines.length,
    wordCount: words.length,
  };
}

function familyStatusCounts(items) {
  return items.reduce(
    (acc, meter) => {
      const sample = state.samplesByMeter.get(meter.key);
      const status = sample?.status || meter.support;
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    },
    { verified: 0, heuristic: 0, verify: 0 },
  );
}

function normalizeSearch(value) {
  return String(value || '').trim().toLowerCase();
}

function getFilteredSampleGroups(payload) {
  const query = normalizeSearch(state.sampleSearch);
  if (!query && state.sampleStatus === 'all') {
    return payload.groups.map((group) => ({ ...group, visibleItems: group.items }));
  }

  return payload.groups
    .map((group) => {
      const visibleItems = group.items.filter((meter) => {
        const sample = state.samplesByMeter.get(meter.key);
        const status = sample?.status || meter.support;
        const haystack = [
          meter.nameKn,
          meter.nameEn,
          meter.descKn,
          meter.family,
          sample?.title,
          sample?.author,
          sample?.site,
          sample?.note,
          sample?.text,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();

        const matchesQuery = !query || haystack.includes(query);
        const matchesStatus = state.sampleStatus === 'all' || status === state.sampleStatus;
        return matchesQuery && matchesStatus;
      });

      return { ...group, visibleItems };
    })
    .filter((group) => group.visibleItems.length);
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

function createSampleTabs(payload) {
  const container = $('#sampleBrowser');
  const meta = $('#sampleBrowserMeta');
  container.empty();
  meta.empty();

  const groups = getFilteredSampleGroups(payload);
  const totalVisible = groups.reduce((sum, group) => sum + group.visibleItems.length, 0);
  const totalAll = payload.groups.reduce((sum, group) => sum + group.items.length, 0);

  meta.text(
    state.sampleSearch || state.sampleStatus !== 'all'
      ? `ಒಟ್ಟು ${totalVisible} ಮಾದರಿಗಳು ಕಂಡುಬಂದಿವೆ (${totalAll}ರಲ್ಲಿ).`
      : `ಒಟ್ಟು ${totalAll} ಛಂದಸ್ಸು ಮಾದರಿಗಳು ಲಭ್ಯವಿವೆ.`,
  );

  if (!groups.length) {
    container.html('<div class="empty-state">ಈ ಹುಡುಕಾಟಕ್ಕೆ ಹೊಂದುವ ಮಾದರಿಗಳು ಸಿಗಲಿಲ್ಲ.</div>');
    return;
  }

  if (!payload.groups.length) {
    container.html('<div class="empty-state">ಮಾದರಿಗಳು ಇನ್ನೂ ಲಭ್ಯವಾಗಿಲ್ಲ.</div>');
    return;
  }

  const familyTabs = $('<div class="sample-family-tabs" role="tablist" aria-label="ಛಂದಸ್ಸು ಕುಟುಂಬಗಳು"></div>');
  const familyPanels = $('<div class="sample-family-panels"></div>');

  groups.forEach((group, groupIndex) => {
    const familyActive = groupIndex === 0;
    const familyId = `sample-family-${groupIndex}`;
    const familyPanelId = `sample-family-panel-${groupIndex}`;
    const statusCounts = familyStatusCounts(group.visibleItems);

    familyTabs.append(`
      <button
        class="sample-family-tab${familyActive ? ' is-active' : ''}"
        type="button"
        role="tab"
        aria-selected="${familyActive ? 'true' : 'false'}"
        aria-controls="${familyPanelId}"
        id="${familyId}"
        data-family-index="${groupIndex}"
      >
        ${escHtml(group.labelKn)} <span class="sample-tab-count">${group.visibleItems.length}</span>
      </button>
    `);

    const meterTabs = $('<div class="sample-meter-tabs" role="tablist" aria-label="ಛಂದಸ್ಸು ಪಟ್ಟಿ"></div>');
    const meterPanels = $('<div class="sample-meter-panels"></div>');

    group.visibleItems.forEach((meter, meterIndex) => {
      const sample = state.samplesByMeter.get(meter.key);
      const status = sample?.status || meter.support;
      const stats = sampleStats(sample?.text);
      const meterActive = meterIndex === 0;
      const meterTabId = `sample-meter-tab-${groupIndex}-${meterIndex}`;
      const meterPanelId = `sample-meter-panel-${groupIndex}-${meterIndex}`;
      const sourceLabel = sample?.site || 'sanchaya.net';
      const sourceLink = sample?.sourceUrl
        ? `<a class="inline-meter-link" href="${escHtml(sample.sourceUrl)}" target="_blank" rel="noreferrer">${escHtml(sourceLabel)}</a>`
        : escHtml(sourceLabel);

      meterTabs.append(`
        <button
          class="sample-meter-tab${meterActive ? ' is-active' : ''}"
          type="button"
          role="tab"
          aria-selected="${meterActive ? 'true' : 'false'}"
          aria-controls="${meterPanelId}"
          id="${meterTabId}"
          data-family-index="${groupIndex}"
          data-meter-index="${meterIndex}"
        >
          ${escHtml(meter.nameKn)}
        </button>
      `);

      meterPanels.append(`
        <section
          class="sample-meter-panel${meterActive ? ' is-active' : ''}"
          role="tabpanel"
          id="${meterPanelId}"
          aria-labelledby="${meterTabId}"
        >
          <div class="sample-research-banner">
            <strong>ಸಂಶೋಧನಾ ಟಿಪ್ಪಣಿ:</strong> ${escHtml(supportSummary(status))}
          </div>
          <div class="sample-meter-panel__header">
            <div>
              <div class="sample-meter-panel__title-row">
                <h3>${escHtml(meter.nameKn)}</h3>
                <span class="${statusPillClass(status)}">${escHtml(statusLabel(status))}</span>
              </div>
              <p class="sample-card__meta">${escHtml(meter.nameEn)} • ${escHtml(familyLabel(meter.family))}</p>
            </div>
            <div class="sample-meter-panel__meta">
              <span>${meterIndex + 1} / ${group.visibleItems.length}</span>
            </div>
          </div>
          <dl class="sample-facts">
            <div><dt>ಪಾದಗಳು</dt><dd>${meter.padaCount === -1 ? 'ಸ್ಥಿರವಲ್ಲ' : escHtml(meter.padaCount)}</dd></div>
            <div><dt>ಮಾತ್ರೆ ವಿನ್ಯಾಸ</dt><dd>${escHtml(formatMatraPattern(meter))}</dd></div>
            <div><dt>ಮಾದರಿ ಸಾಲುಗಳು</dt><dd>${escHtml(stats.lineCount)}</dd></div>
            <div><dt>ಪದಗಳ ಸಂಖ್ಯೆ</dt><dd>${escHtml(stats.wordCount)}</dd></div>
          </dl>
          <p class="sample-note">${escHtml(sample?.note || meter.descKn)}</p>
          <div class="sample-source">
            <span>ಕವಿ: ${escHtml(sample?.author || 'ಅಜ್ಞಾತ')}</span>
            <span>ಮೂಲ: ${sourceLink}</span>
          </div>
          <div class="sample-poem">${renderWordTokens(sample?.text || 'ಮಾದರಿ ಪದ್ಯ ಇನ್ನೂ ಸೇರಿಸಲಾಗಿಲ್ಲ.')}</div>
          <div class="card-actions">
            <button class="sample-button" type="button" data-meter="${escHtml(meter.key)}">ಮಾದರಿ ತುಂಬಿಸಿ</button>
            <a class="sample-button sample-button--link" href="/meters/${encodeURIComponent(meter.key)}">ವಿವರ ನೋಡಿ</a>
            <button class="ghost-button sample-nav-button" type="button" data-sample-nav="prev" data-family-index="${groupIndex}" data-meter-index="${meterIndex}">ಹಿಂದಿನದು</button>
            <button class="ghost-button sample-nav-button" type="button" data-sample-nav="next" data-family-index="${groupIndex}" data-meter-index="${meterIndex}">ಮುಂದಿನದು</button>
          </div>
        </section>
      `);
    });

    const familyPanel = $(`
      <section
        class="sample-family-panel${familyActive ? ' is-active' : ''}"
        role="tabpanel"
        id="${familyPanelId}"
        aria-labelledby="${familyId}"
        data-family-panel="${groupIndex}"
      >
        <div class="sample-family-summary">
          <div class="sample-family-summary__title">
            <h3>${escHtml(group.labelKn)}</h3>
            <p class="sample-card__meta">${escHtml(group.labelEn)}</p>
          </div>
          <div class="sample-family-summary__stats">
            <span class="status-pill status-pill--verified">${statusCounts.verified} ದೃಢೀಕೃತ</span>
            <span class="status-pill status-pill--heuristic">${statusCounts.heuristic} ಊಹಾತ್ಮಕ</span>
            <span class="status-pill status-pill--verify">${statusCounts.verify} ಪರಿಶೀಲನೆ</span>
          </div>
        </div>
      </section>
    `);

    familyPanel.append(meterTabs, meterPanels);
    familyPanels.append(familyPanel);
  });

  container.append(familyTabs, familyPanels);
}

async function fetchCatalog() {
  const response = await fetch('/api/catalog');
  const payload = await response.json();
  state.catalog = payload;
  payload.samples.forEach((sample) => {
    state.samplesByMeter.set(sample.meterKey, sample);
  });
  createSampleTabs(payload);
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
  document.title = tabKey === 'analyzer' ? 'ಛಂದಸ್ಸು ಸಂಚಯ | ಕನ್ನಡ ಛಂದಸ್ಸಿನ ವಿಶ್ಲೇಷಣೆ' : `${TAB_NAMES[tabKey]} | ಛಂದಸ್ಸು ಸಂಚಯ`;
  const nextUrl = new URL(window.location.href);
  nextUrl.searchParams.set('tab', tabKey);
  window.history.replaceState({}, '', nextUrl);
}

function activateSampleFamily(index) {
  $('.sample-family-tab').removeClass('is-active').attr('aria-selected', 'false');
  $(`.sample-family-tab[data-family-index="${index}"]`).addClass('is-active').attr('aria-selected', 'true');
  $('.sample-family-panel').removeClass('is-active');
  $(`.sample-family-panel[data-family-panel="${index}"]`).addClass('is-active');
}

function activateSampleMeter(familyIndex, meterIndex) {
  $(`.sample-meter-tab[data-family-index="${familyIndex}"]`).removeClass('is-active').attr('aria-selected', 'false');
  $(`.sample-meter-tab[data-family-index="${familyIndex}"][data-meter-index="${meterIndex}"]`)
    .addClass('is-active')
    .attr('aria-selected', 'true');

  const familyPanel = $(`.sample-family-panel[data-family-panel="${familyIndex}"]`);
  familyPanel.find('.sample-meter-panel').removeClass('is-active');
  familyPanel.find(`#sample-meter-panel-${familyIndex}-${meterIndex}`).addClass('is-active');
}

function moveSampleMeter(familyIndex, meterIndex, direction) {
  const tabs = $(`.sample-meter-tab[data-family-index="${familyIndex}"]`);
  if (!tabs.length) return;

  const nextIndex = direction === 'next' ? meterIndex + 1 : meterIndex - 1;
  if (nextIndex < 0 || nextIndex >= tabs.length) return;
  activateSampleMeter(familyIndex, nextIndex);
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

  $(document).on('click', '.sample-family-tab', function onSampleFamilyClick() {
    activateSampleFamily($(this).data('family-index'));
  });

  $(document).on('click', '.sample-meter-tab', function onSampleMeterClick() {
    activateSampleMeter($(this).data('family-index'), $(this).data('meter-index'));
  });

  $(document).on('click', '.sample-nav-button', function onSampleNavClick() {
    moveSampleMeter($(this).data('family-index'), $(this).data('meter-index'), $(this).data('sample-nav'));
  });

  $('#sampleSearch').on('input', function onSampleSearch() {
    state.sampleSearch = $(this).val();
    createSampleTabs(state.catalog);
  });

  $('#sampleStatusFilter').on('change', function onSampleStatusFilter() {
    state.sampleStatus = $(this).val();
    createSampleTabs(state.catalog);
  });

  $('#sampleSearchClear').on('click', () => {
    state.sampleSearch = '';
    state.sampleStatus = 'all';
    $('#sampleSearch').val('');
    $('#sampleStatusFilter').val('all');
    createSampleTabs(state.catalog);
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

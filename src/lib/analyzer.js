const { METER_CATALOG, METER_GROUPS } = require('./meter-catalog');

const segmenter = new Intl.Segmenter('kn', { granularity: 'grapheme' });

const VIRAMA = 0x0ccd;
const ANUSVARA = 0x0c82;
const VISARGA = 0x0c83;

const GURU_VOWELS_IND = new Set([0x0c86, 0x0c88, 0x0c8a, 0x0c8f, 0x0c90, 0x0c93, 0x0c94]);
const GURU_MATRAS = new Set([0x0cbe, 0x0cc0, 0x0cc2, 0x0cc4, 0x0cc7, 0x0cc8, 0x0ccb, 0x0ccc]);

function splitPadas(text) {
  return String(text)
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

function isKannadaProsodic(grapheme) {
  const cp = grapheme.codePointAt(0);
  if (cp < 0x0c80 || cp > 0x0cff) return false;
  if (cp === ANUSVARA || cp === VISARGA || cp === VIRAMA) return false;
  return true;
}

function segmentAksharas(pada) {
  const cleaned = pada.replace(/[.,;:!?()[\]{}"']/g, '');
  const all = [...segmenter.segment(cleaned)].map((segment) => segment.segment);
  return all.filter(isKannadaProsodic);
}

function hasCodepoint(grapheme, allowed) {
  for (let index = 0; index < grapheme.length; ) {
    const cp = grapheme.codePointAt(index);
    if (allowed.has(cp)) return true;
    index += cp > 0xffff ? 2 : 1;
  }
  return false;
}

function hasAnusvara(grapheme) {
  return hasCodepoint(grapheme, new Set([ANUSVARA]));
}

function hasVisarga(grapheme) {
  return hasCodepoint(grapheme, new Set([VISARGA]));
}

function nextIsConjunct(nextAkshara) {
  if (!nextAkshara) return false;
  for (let index = 0; index < nextAkshara.length; ) {
    const cp = nextAkshara.codePointAt(index);
    if (cp === VIRAMA) return true;
    index += cp > 0xffff ? 2 : 1;
  }
  return false;
}

function classifyLG(aksharas, lastGuru = true) {
  const lg = [];
  const matras = [];

  aksharas.forEach((grapheme, index) => {
    let guru = false;

    if (hasCodepoint(grapheme, GURU_VOWELS_IND) || hasCodepoint(grapheme, GURU_MATRAS)) {
      guru = true;
    }

    if (!guru && hasAnusvara(grapheme)) guru = true;
    if (!guru && hasVisarga(grapheme)) guru = true;
    if (!guru && nextIsConjunct(aksharas[index + 1])) guru = true;
    if (!guru && lastGuru && index === aksharas.length - 1) guru = true;

    lg.push(guru ? 'G' : 'L');
    matras.push(guru ? 2 : 1);
  });

  return { lg, matras };
}

function totalMatras(matraArr) {
  return matraArr.reduce((sum, item) => sum + item, 0);
}

function average(values) {
  if (!values.length) return 0;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function spread(values) {
  if (!values.length) return 0;
  return Math.max(...values) - Math.min(...values);
}

function supportPenalty(meter) {
  if (meter.support === 'verify') return 2.5;
  if (meter.support === 'heuristic') return 0.5;
  return 0;
}

function countMismatches(actual, expected) {
  if (actual.length !== expected.length) {
    return Math.abs(actual.length - expected.length) + 999;
  }

  let mismatches = 0;
  for (let index = 0; index < actual.length; index += 1) {
    if (actual[index] !== expected[index]) mismatches += 1;
  }
  return mismatches;
}

function tryVrittaMatch(padaData) {
  const results = [];

  Object.values(METER_CATALOG).forEach((meter) => {
    if (meter.type !== 'vritta') return;

    if (meter.special === 'anushtup') {
      if (padaData.length === 4 && padaData.every((pada) => pada.aksharas.length === 8)) {
        results.push({ meter, score: 0.8, note: 'Akshara count match' });
      }
      return;
    }

    if (!meter.patternStr) return;

    const padas = padaData.slice(0, meter.padaCount);
    let totalMismatch = 0;
    let countedPadas = 0;

    padas.forEach((pada) => {
      const actual = pada.lg.join('');
      if (!actual) return;
      totalMismatch += countMismatches(actual, meter.patternStr);
      countedPadas += 1;
    });

    if (countedPadas > 0) {
      results.push({ meter, score: totalMismatch / countedPadas });
    }
  });

  return results.sort((left, right) => left.score - right.score);
}

function tryMatraMatch(padaData) {
  const matraCounts = padaData.map((pada) => totalMatras(pada.matras));
  const results = [];

  Object.values(METER_CATALOG).forEach((meter) => {
    if (meter.type !== 'matra') return;

    if (Array.isArray(meter.matraPerPada) && meter.padaCount > 0) {
      if (padaData.length !== meter.padaCount) return;

      let diff = 0;
      meter.matraPerPada.forEach((expected, index) => {
        diff += Math.abs((matraCounts[index] || 0) - expected);
      });

      results.push({ meter, score: diff / meter.matraPerPada.length + supportPenalty(meter) });
      return;
    }

    if (meter.special === 'ragale') {
      if (padaData.length < 4) return;
      const diff = matraCounts.reduce((sum, count) => sum + Math.abs(count - meter.matraPerPada), 0);
      results.push({ meter, score: diff / matraCounts.length + 2 + supportPenalty(meter) });
      return;
    }

    if (meter.special === 'shatpadi' && padaData.length === 6) {
      const firstHalf = matraCounts.slice(0, 3);
      const secondHalf = matraCounts.slice(3, 6);
      const score =
        Math.abs(average(firstHalf) - average(secondHalf)) / 2 +
        Math.abs(firstHalf[0] - firstHalf[1]) / 3 +
        Math.abs(secondHalf[0] - secondHalf[1]) / 3 +
        Math.abs(firstHalf[2] - secondHalf[2]) / 2;
      results.push({ meter, score: score + 1 + supportPenalty(meter) });
      return;
    }

    if (meter.special === 'kanda' && padaData.length === 4) {
      const oddAverage = average([matraCounts[0], matraCounts[2]]);
      const evenAverage = average([matraCounts[1], matraCounts[3]]);
      const score =
        Math.abs(matraCounts[0] - matraCounts[2]) / 2 +
        Math.abs(matraCounts[1] - matraCounts[3]) / 2 +
        Math.abs((evenAverage - oddAverage) - 8);
      results.push({ meter, score: score + supportPenalty(meter) });
      return;
    }

    if (meter.special === 'tripadi' && padaData.length >= 3) {
      const counts = matraCounts.slice(0, 3);
      const firstTwoAverage = average([counts[0], counts[1]]);
      const similarity = Math.abs(counts[0] - counts[1]);
      const growthPenalty = counts[2] > firstTwoAverage ? Math.abs(counts[2] / Math.max(firstTwoAverage, 1) - 3) : 8;
      const score = similarity + growthPenalty * 2;
      results.push({ meter, score: score + supportPenalty(meter) });
      return;
    }

    if (meter.special === 'sangatya' && padaData.length === 4) {
      const score = spread(matraCounts) / 2 + Math.abs(average(matraCounts) - 24) / 2;
      results.push({ meter, score: score + supportPenalty(meter) });
      return;
    }

    if (meter.key === 'chaupaadi' && padaData.length === 4) {
      const score = spread(matraCounts) + Math.abs(average(matraCounts) - 18) / 2;
      results.push({ meter, score: score + supportPenalty(meter) });
      return;
    }

    if (meter.key === 'utsaha' && padaData.length === 4) {
      const score = spread(matraCounts) + Math.abs(average(matraCounts) - 32) / 2;
      results.push({ meter, score: score + supportPenalty(meter) });
      return;
    }

    if (meter.special === 'eale' && padaData.length === 2) {
      const score = Math.abs(matraCounts[0] - matraCounts[1] - 4);
      results.push({ meter, score: score + supportPenalty(meter) });
    }
  });

  return results.sort((left, right) => left.score - right.score);
}

function deriveConfidence(kind, score, delta = 0) {
  if (kind === 'vritta') {
    if (score === 0) return 'exact';
    if (score <= 2) return 'close';
    if (score <= 6 || delta >= 5) return 'possible';
    return 'weak';
  }

  if (score <= 1) return 'exact';
  if (score <= 4) return 'close';
  if (score <= 12 || delta >= 6) return 'possible';
  return 'weak';
}

function explainShape(meter, matraCounts) {
  if (meter.key === 'tripadi') {
    return `ಮೂರು ಪಾದಗಳಲ್ಲಿ ಮೊದಲ ಎರಡು ಪಾದಗಳು ಸಮೀಪ ಉದ್ದದಲ್ಲಿದ್ದು ಮೂರನೇ ಪಾದವು ದೀರ್ಘವಾಗಿದೆ (${matraCounts.join(', ')} ಮಾತ್ರೆಗಳು).`;
  }

  if (meter.family === 'shatpadi') {
    return `ಆರು ಪಾದಗಳ ವಿನ್ಯಾಸವನ್ನು ಆಧರಿಸಿ ಶಟ್ಪದಿ ಕುಟುಂಬಕ್ಕೆ ಹೋಲಿಸಲಾಗಿದೆ (${matraCounts.join(', ')} ಮಾತ್ರೆಗಳು).`;
  }

  if (meter.key === 'kanda') {
    return `1/3 ಮತ್ತು 2/4 ಪಾದಗಳ ಪರಸ್ಪರ ಸಂಬಂಧವನ್ನು ಆಧರಿಸಿ ಕಂದ ರೂಪಕ್ಕೆ ಹೋಲಿಸಲಾಗಿದೆ (${matraCounts.join(', ')} ಮಾತ್ರೆಗಳು).`;
  }

  if (meter.key === 'chaupaadi' || meter.key === 'utsaha') {
    return `ನಾಲ್ಕು ಪಾದಗಳ ಸಮೀಪ ಸಮಮಾತ್ರೆ ವಿನ್ಯಾಸ ಕಂಡಿದೆ (${matraCounts.join(', ')} ಮಾತ್ರೆಗಳು).`;
  }

  if (meter.key === 'ragale') {
    return `ಬಹುಪಾದೀಯ ಸರಾಸರಿ ಮಾತ್ರಾವಿನ್ಯಾಸವನ್ನು ಆಧರಿಸಿ ರಗಳೆ ಹೋಲಿಕೆ ಮಾಡಲಾಗಿದೆ (${matraCounts.join(', ')} ಮಾತ್ರೆಗಳು).`;
  }

  return '';
}

function buildExplanation(match, matraCounts) {
  if (!match) {
    return 'ಈ ಪದ್ಯವು ಈಗಿರುವ ನಿಯಮಗಳಿಗೆ ನಿಖರವಾಗಿ ಹೊಂದಿಕೆಯಾಗಲಿಲ್ಲ. ವಚನ, ಮುಕ್ತ ರೂಪ, ಅಥವಾ ಇನ್ನೂ ಸೇರಿಸಬೇಕಾದ ಛಂದಸ್ಸಾಗಿರಬಹುದು.';
  }

  const { meter, score, delta } = match;
  const confidence = deriveConfidence(meter.type, score, delta);
  const supportNote = meter.support === 'verify' ? ' ಈ ಛಂದಸ್ಸಿನ ನಿಯಮಾವಳಿ ಇನ್ನೂ ಪರಿಶೀಲನಾ ಹಂತದಲ್ಲಿದೆ.' : '';
  const shapeNote = meter.type === 'matra' ? ` ${explainShape(meter, matraCounts)}` : '';

  if (meter.type === 'vritta') {
    return `${meter.nameKn} ಕಡೆಗೆ ${confidence} ಹೊಂದಾಣಿಕೆ ಕಂಡಿದೆ. ${meter.descKn}${supportNote}`;
  }

  return `${meter.nameKn} ಕಡೆಗೆ ${confidence} ಮಾತ್ರಾ ಹೊಂದಾಣಿಕೆ ಕಂಡಿದೆ. ${meter.descKn}${shapeNote}${supportNote}`;
}

function filterCandidates(candidates) {
  return candidates.filter((candidate) => {
    if (candidate.meter.type === 'vritta') return candidate.score < 50;
    return candidate.score < 40;
  });
}

function rankCandidates(vrittaMatches, matraMatches) {
  const candidates = filterCandidates([...vrittaMatches, ...matraMatches]).sort((left, right) => left.score - right.score);
  const best = candidates[0] || null;
  const next = candidates[1] || null;
  const delta = best && next ? Math.max(0, next.score - best.score) : 0;

  if (best) best.delta = delta;

  return { candidates, best, delta };
}

function analyzeText(text, options = {}) {
  const padas = splitPadas(text);
  const lastGuru = options.lastGuru !== false;

  if (!padas.length) {
    return { error: 'ಪದ್ಯ ಪಠ್ಯವನ್ನು ನಮೂದಿಸಿ.' };
  }

  const padaData = padas.map((padaText) => {
    const aksharas = segmentAksharas(padaText);
    const { lg, matras } = classifyLG(aksharas, lastGuru);

    return {
      text: padaText,
      aksharas,
      lg,
      matras,
      aksharaCount: aksharas.length,
      matraCount: totalMatras(matras),
    };
  });

  const vrittaMatches = tryVrittaMatch(padaData);
  const matraMatches = tryMatraMatch(padaData);
  const { candidates, best, delta } = rankCandidates(vrittaMatches, matraMatches);
  const matraCounts = padaData.map((pada) => pada.matraCount);
  const confidence = best ? deriveConfidence(best.meter.type, best.score, delta) : 'none';

  return {
    input: text,
    padas: padaData,
    summary: {
      padaCount: padaData.length,
      totalAksharas: padaData.reduce((sum, pada) => sum + pada.aksharaCount, 0),
      totalMatras: padaData.reduce((sum, pada) => sum + pada.matraCount, 0),
    },
    bestMatch: best
      ? {
          meterKey: best.meter.key,
          meterNameKn: best.meter.nameKn,
          meterNameEn: best.meter.nameEn,
          family: best.meter.family,
          support: best.meter.support,
          score: Number(best.score.toFixed(2)),
          confidence,
          explanation: buildExplanation(best, matraCounts),
        }
      : null,
    candidates: candidates.slice(0, 5).map((candidate) => ({
      meterKey: candidate.meter.key,
      meterNameKn: candidate.meter.nameKn,
      meterNameEn: candidate.meter.nameEn,
      family: candidate.meter.family,
      support: candidate.meter.support,
      type: candidate.meter.type,
      score: Number(candidate.score.toFixed(2)),
      confidence: deriveConfidence(candidate.meter.type, candidate.score, candidate.delta || 0),
    })),
  };
}

function getCatalogPayload() {
  const groups = METER_GROUPS.map((group) => ({
    ...group,
    items: group.meters.map((key) => METER_CATALOG[key]),
  }));

  return {
    groups,
    meters: Object.values(METER_CATALOG),
  };
}

module.exports = {
  analyzeText,
  getCatalogPayload,
  splitPadas,
};

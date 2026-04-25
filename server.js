const express = require('express');
const path = require('path');
const cheerio = require('cheerio');

const { analyzeText, getCatalogPayload } = require('./src/lib/analyzer');
const { SAMPLE_LIBRARY } = require('./src/data/samples');

const app = express();
const port = process.env.PORT || 4173;
const padaCache = new Map();

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/vendor/jquery', express.static(path.join(__dirname, 'node_modules/jquery/dist')));
app.use('/vendor/jquery.ime', express.static(path.join(__dirname, 'node_modules/jquery.ime/dist/jquery.ime')));

app.get('/api/catalog', (req, res) => {
  res.json({
    ...getCatalogPayload(),
    samples: SAMPLE_LIBRARY,
  });
});

app.post('/api/analyze', (req, res) => {
  const text = typeof req.body?.text === 'string' ? req.body.text : '';
  const lastGuru = req.body?.lastGuru !== false;

  const result = analyzeText(text, { lastGuru });
  if (result.error) {
    res.status(400).json(result);
    return;
  }

  res.json(result);
});

app.get('/api/pada', async (req, res) => {
  const rawWord = typeof req.query.word === 'string' ? req.query.word : '';
  const word = rawWord.trim().replace(/[^\u0C80-\u0CFF]/g, '');

  if (!word) {
    res.status(400).json({ error: 'ಪದವನ್ನು ನೀಡಿ.' });
    return;
  }

  if (padaCache.has(word)) {
    res.json(padaCache.get(word));
    return;
  }

  try {
    const response = await fetch(`https://pada.sanchaya.net/?search=${encodeURIComponent(word)}`);
    const html = await response.text();
    const $ = cheerio.load(html);

    const meanings = [];
    $('.main-meaning-section').find('p').each((_, element) => {
      const meaning = $(element).find('.word-meaning').text().trim();
      const description = $(element).find('.word-description').text().trim();

      if (meaning) {
        meanings.push({
          meaning,
          description,
        });
      }
    });

    const related = [];
    $('.meaning-section ul li a').each((_, element) => {
      const relatedWord = $(element).text().trim();
      if (relatedWord) related.push(relatedWord);
    });

    const payload = {
      word,
      sourceUrl: `https://pada.sanchaya.net/?search=${encodeURIComponent(word)}`,
      meanings: meanings.slice(0, 4),
      related: related.slice(0, 8),
    };

    padaCache.set(word, payload);
    res.json(payload);
  } catch (error) {
    res.status(502).json({
      error: 'ಪದ ಸಂಚಯದಿಂದ ಅರ್ಥವನ್ನು ಪಡೆಯಲು ಆಗಲಿಲ್ಲ.',
      detail: error.message,
    });
  }
});

app.get('/meters/:meterKey', (req, res) => {
  res.sendFile(path.join(__dirname, 'public/meter.html'));
});

app.use((req, res, next) => {
  if (req.path.startsWith('/api/') || req.path.startsWith('/vendor/')) {
    next();
    return;
  }

  res.sendFile(path.join(__dirname, 'public/index.html'));
});

app.listen(port, () => {
  console.log(`Kannada Chandassu app running at http://localhost:${port}`);
});

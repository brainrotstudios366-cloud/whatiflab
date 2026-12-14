// node render.js in.html out.pdf [pngdir]  -> PDF (A4) + overflow report + optional page PNGs for review
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  const [inp, out, pngdir] = process.argv.slice(2);
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 1 });
  await p.goto('file://' + path.resolve(inp)); await p.evaluate(() => document.fonts.ready);
  const rep = await p.evaluate(() => [...document.querySelectorAll('.page')].map((pg, i) => {
    const foot = pg.querySelector('.foot'); const lim = foot ? foot.getBoundingClientRect().top - 2 : pg.getBoundingClientRect().bottom;
    let maxB = 0; pg.querySelectorAll('*').forEach(e => { if (e.closest('.foot')) return; const r = e.getBoundingClientRect(); if (r.height > 0) maxB = Math.max(maxB, r.bottom) });
    const cols = [...pg.querySelectorAll('.cols2')].some(c => c.scrollWidth > c.clientWidth + 2);
    return { i: i + 1, over: Math.round(maxB - lim), cols };
  }));
  rep.forEach(r => { if (r.over > 0 || r.cols) console.log('OVERFLOW page', r.i, r.over + 'px', r.cols ? 'columns' : '') });
  console.log('pages', rep.length, 'free px per page:', rep.map(r => -r.over).join(' '));
  await p.pdf({ path: out, format: 'A4', printBackground: true, preferCSSPageSize: true });
  if (pngdir) { fs.mkdirSync(pngdir, { recursive: true }); const n = rep.length;
    for (let i = 0; i < n; i++) { const el = (await p.$$('.page'))[i]; await el.screenshot({ path: `${pngdir}/p${String(i + 1).padStart(2, '0')}.png` }); } }
  await b.close();
})();

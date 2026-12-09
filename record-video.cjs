const { chromium } = require('/home/hatch/workspace/scratch/playwright-shots/node_modules/playwright');
const fs = require('fs');
const path = require('path');

const DIR = '/home/hatch/workspace/hackathon-arbiter-hacks/demo-video';
const APP = 'file:///home/hatch/workspace/hackathon-arbiter-hacks/index.html';

// Target video length per segment (ms) — each >= its narration audio length.
const TARGET = { s1: 26000, s2: 29000, s3: 28000, s4: 24000, s5: 17000, s6: 13000 };
const offsets = {};
const t0 = Date.now();
const now = () => Date.now() - t0;
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function seg(name, fn) {
  const start = now();
  offsets[name] = { startMs: start, targetMs: TARGET[name] };
  await fn();
  const elapsed = now() - start;
  if (elapsed < TARGET[name]) await sleep(TARGET[name] - elapsed);
  offsets[name].actualMs = now() - start;
  console.log(name, 'segment:', offsets[name].actualMs + 'ms');
}

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    recordVideo: { dir: DIR, size: { width: 1280, height: 720 } },
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));

  await page.goto(APP, { waitUntil: 'load' });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'load' });
  await sleep(1200); // settle; video clock starts at page creation, close enough

  // ---- S1: problem (home hero) ----
  await seg('s1', async () => {
    await sleep(6000); // hero stat on screen
    await page.evaluate(() => window.scrollTo({ top: 420, behavior: 'smooth' }));
    await sleep(6000); // impact stats
    await page.evaluate(() => window.scrollTo({ top: 900, behavior: 'smooth' }));
    await sleep(6000); // four bins
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
    await sleep(3000);
  });

  // ---- S2: guide ----
  await seg('s2', async () => {
    await page.click('nav button[data-page="guide"]');
    await sleep(1200);
    await page.type('#search', 'baterai', { delay: 90 });
    await sleep(1500);
    await page.locator('#itemGrid .item').first().click();
    await sleep(6000); // detail sheet: hazardous
    await page.click('#sheetCard .btn');
    await sleep(1200);
    await page.fill('#search', '');
    await page.type('#search', 'botol plastik', { delay: 80 });
    await sleep(1500);
    await page.locator('#itemGrid .item').first().click();
    await sleep(6000); // detail sheet: recyclable
    await page.click('#sheetCard .btn');
    await sleep(1000);
  });

  // ---- S3: game (10 rounds, 1 deliberate mistake on round 4) ----
  await seg('s3', async () => {
    await page.click('nav button[data-page="game"]');
    await sleep(2500);
    await page.click('#gameStart .btn');
    await sleep(600);
    for (let r = 1; r <= 10; r++) {
      const name = await page.textContent('#gItemName');
      const bin = await page.evaluate((nm) => {
        const it = ITEMS.find(x => x.id === nm || x.en === nm);
        return it ? it.bin : null;
      }, name);
      let pick = bin;
      if (r === 4) pick = bin === 'daur' ? 'organik' : 'daur'; // deliberate mistake -> red feedback
      await page.locator(`#binBtns .bin-btn[onclick*="${pick}"]`).click();
      await sleep(1900);
    }
    await sleep(4500); // end screen
  });

  // ---- S4: log ----
  await seg('s4', async () => {
    await page.click('nav button[data-page="log"]');
    await sleep(1500);
    await page.click('#logCats button[data-bin="daur"]');
    await page.click('#kgRow .kg[data-kg="1"]');
    await page.click('#page-log .btn.block');
    await sleep(2500);
    await page.click('#logCats button[data-bin="organik"]');
    await page.click('#kgRow .kg[data-kg="0.5"]');
    await page.click('#page-log .btn.block');
    await sleep(2500);
    await page.evaluate(() => document.querySelector('#page-log .card:nth-of-type(3)').scrollIntoView({ behavior: 'smooth', block: 'start' }));
    await sleep(7000); // totals + CO2 on screen
  });

  // ---- S5: bank sampah ----
  await seg('s5', async () => {
    await page.click('nav button[data-page="bank"]');
    await sleep(2000);
    await page.evaluate(() => window.scrollTo({ top: 500, behavior: 'smooth' }));
    await sleep(3000);
    await page.fill('#bsName', 'Bank Sampah Mekar Sari');
    await page.fill('#bsInfo', 'Jl. Merdeka No. 12, Sabtu 08.00');
    await sleep(1200);
    await page.click('.add-form .btn');
    await sleep(3000);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
  });

  // ---- S6: closing (EN toggle + home) ----
  await seg('s6', async () => {
    await page.click('#langBtn');
    await sleep(3500);
    await page.click('nav button[data-page="home"]');
    await sleep(4000);
  });

  await ctx.close();
  await browser.close();
  offsets.totalMs = now();
  fs.writeFileSync(path.join(DIR, 'offsets.json'), JSON.stringify(offsets, null, 2));
  console.log('TOTAL screen video:', Math.round(now() / 1000) + 's');
  console.log('JS errors:', errors.length ? errors : 'NONE');
})().catch(e => { console.error('RECORD FAILED:', e); process.exit(1); });

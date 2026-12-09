const { chromium } = require('/home/hatch/workspace/scratch/playwright-shots/node_modules/playwright');
const fs = require('fs');
const path = require('path');

(async () => {
  const out = '/home/hatch/workspace/hackathon-arbiter-hacks/screenshots';
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  page.on('pageerror', e => errors.push('PAGEERROR: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('CONSOLE: ' + m.text()); });

  const file = 'file:///home/hatch/workspace/hackathon-arbiter-hacks/index.html';
  await page.goto(file, { waitUntil: 'load' });
  await page.waitForTimeout(500);

  // 1. Home
  await page.screenshot({ path: path.join(out, '01-home.png') });

  // 2. Guide + search
  await page.click('nav button[data-page="guide"]');
  await page.fill('#search', 'botol');
  await page.waitForTimeout(300);
  const count = await page.locator('#itemGrid .item').count();
  console.log('search "botol" -> items:', count);
  await page.screenshot({ path: path.join(out, '02-guide-search.png') });
  // open detail sheet
  await page.locator('#itemGrid .item').first().click();
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(out, '03-guide-detail.png') });
  await page.click('#sheetCard .btn');
  await page.fill('#search', '');
  await page.waitForTimeout(200);

  // 3. Game — play 10 rounds by clicking correct bin (read from DOM? use item name -> find bin via evaluate)
  await page.click('nav button[data-page="game"]');
  await page.click('#gameStart .btn');
  await page.waitForTimeout(300);
  for (let r = 0; r < 10; r++) {
    const name = await page.textContent('#gItemName');
    // ITEMS is a top-level const in the page script — reachable from evaluate's global scope
    const correctBin = await page.evaluate((nm) => {
      const it = ITEMS.find(x => x.id === nm || x.en === nm);
      return it ? it.bin : null;
    }, name);
    if (!correctBin) {
      await page.locator('#binBtns .bin-btn').first().click();
    } else {
      await page.locator(`#binBtns .bin-btn[onclick*="${correctBin}"]`).click();
    }
    await page.waitForTimeout(1600);
  }
  await page.waitForTimeout(500);
  const endVisible = await page.isVisible('#gameEnd');
  const endScore = await page.textContent('#endScore');
  console.log('game end visible:', endVisible, '| score:', endScore);
  await page.screenshot({ path: path.join(out, '04-game-end.png') });

  // 4. Log — add 2 entries
  await page.click('nav button[data-page="log"]');
  await page.click('#logCats button[data-bin="daur"]');
  await page.click('#kgRow .kg[data-kg="1"]');
  await page.click('#page-log .btn.block');
  await page.waitForTimeout(300);
  await page.click('#logCats button[data-bin="organik"]');
  await page.click('#kgRow .kg[data-kg="0.5"]');
  await page.click('#page-log .btn.block');
  await page.waitForTimeout(300);
  const goalText = await page.textContent('#goalText');
  console.log('weekly goal text:', goalText);
  await page.screenshot({ path: path.join(out, '05-log.png') });

  // 5. Bank sampah + add one
  await page.click('nav button[data-page="bank"]');
  await page.fill('#bsName', 'Bank Sampah Mekar Sari');
  await page.fill('#bsInfo', 'Jl. Merdeka No. 12, Sabtu 08.00');
  await page.click('.add-form .btn');
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(out, '06-bank.png') });

  // 6. EN toggle
  await page.click('#langBtn');
  await page.waitForTimeout(300);
  const h2 = await page.textContent('#page-bank h2');
  console.log('EN bank title:', h2);
  await page.screenshot({ path: path.join(out, '07-bank-en.png') });

  // 7. Desktop home shot
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.click('nav button[data-page="home"]');
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(out, '08-home-desktop.png') });

  console.log('JS errors:', errors.length ? errors : 'NONE');
  await browser.close();
})().catch(e => { console.error('TEST FAILED:', e); process.exit(1); });

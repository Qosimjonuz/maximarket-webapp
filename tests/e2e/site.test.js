// Brauzer testlari (API soxta javoblar bilan, tashqi tarmoqsiz): node tests/e2e/site.test.js
const http = require('http');
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { launch } = require('./pw');

const ROOT = path.join(__dirname, '..', '..');
const API = 'https://maximarketbot-production.up.railway.app';
const TYPES = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp',
  '.json': 'application/json', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.svg': 'image/svg+xml' };

function serve() {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      let p = decodeURIComponent(req.url.split('?')[0]);
      if (p.endsWith('/')) p += 'index.html';
      const f = path.join(ROOT, path.normalize(p));
      if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
      fs.createReadStream(f).pipe(res);
    });
    srv.listen(0, '127.0.0.1', () => resolve(srv));
  });
}

const TG_STUB = "window.Telegram={WebApp:{initData:'x=1',initDataUnsafe:{user:{id:1}},ready(){},expand(){},setHeaderColor(){}," +
  "setBackgroundColor(){},openLink(u){window.__opened=u},showConfirm(m,cb){cb(false)},HapticFeedback:{impactOccurred(){},notificationOccurred(){}}}}";
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
const PRODUCTS = [1, 2, 3].map((i) => ({ id: 'a'.repeat(23) + i, name: 'Mahsulot ' + i, price: 100000 * i, discount_price: 0,
  images: [], category: 'Uy', description: 'Test', colors: [] }));

async function page(browser, base, onApi) {
  const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  await p.route('https://telegram.org/**', (r) => r.fulfill({ contentType: 'application/javascript', body: TG_STUB }));
  await p.route(API + '/**', async (r) => {
    const d = (await onApi(r.request())) || { success: true };
    await r.fulfill({ contentType: 'application/json', headers: CORS, body: JSON.stringify(d) });
  });
  return { p, errors };
}

async function testHome(browser, base) {
  const { p, errors } = await page(browser, base, (req) => (req.url().includes('/api/products') ? { products: PRODUCTS } : null));
  await p.goto(base + '/index.html');
  await p.waitForSelector('.product-card-h, .big-product-card', { timeout: 10000 });
  assert.strictEqual(await p.evaluate(() => BANNER_DELAY), 12000, 'banner 12 soniyada almashsin');
  assert.strictEqual(await p.$$eval('.banner-nav', (x) => x.length), 0, '< > tugmalari olib tashlangan bo\'lishi kerak');
  const active = () => p.$$eval('#banner-dots span', (d) => d.findIndex((x) => x.classList.contains('active')));
  const n = await p.$$eval('#banner-dots span', (d) => d.length);
  const a0 = await active();
  const b = await (await p.$('#banner-carousel')).boundingBox();
  const swipe = async (from, to) => {
    await p.mouse.move(b.x + b.width * from, b.y + b.height / 2); await p.mouse.down();
    await p.mouse.move(b.x + b.width * to, b.y + b.height / 2, { steps: 5 }); await p.mouse.up();
    await p.waitForTimeout(200);
  };
  await swipe(0.8, 0.2);
  assert.strictEqual(await active(), (a0 + 1) % n, 'chapga surish: keyingi banner');
  await swipe(0.2, 0.8);
  assert.strictEqual(await active(), a0, 'o\'ngga surish: oldingi banner');
  assert.deepStrictEqual(errors, [], 'bosh sahifada JS xato');
  await p.close();
  console.log('✓ bosh sahifa: mahsulotlar chiqadi, banner 12 s va surish bilan');
}

async function testStudio(browser, base) {
  let n = 0, body = null;
  const { p, errors } = await page(browser, base, (req) => {
    const u = req.url();
    if (u.includes('/upload')) { n++; return n === 1 ? { file: { id: 'v1', kind: 'video', duration: 6, url: '/m/v1' } } : { file: { id: 'a1', kind: 'audio', duration: 20, url: '/m/a1' } }; }
    if (u.includes('/config')) return { success: true, links: { instagram: 'https://www.instagram.com/maximarket.uz' } };
    if (u.includes('/render')) { body = JSON.parse(req.postData()); return { success: false, error: 'test' }; }
    return { success: true, files: [] };
  });
  await p.goto(base + '/studio/index.html');
  assert.ok(await p.$eval('#frames button[data-frame=f1]', (b) => b.classList.contains('active')), 'yangi loyihada f1 ramka yoqilgan bo\'lishi kerak');
  assert.strictEqual(await p.$eval('#fscale', (e) => e.value), '90', 'ramka standart 90%');
  await p.setInputFiles('#add-media', { name: 'a.mp4', mimeType: 'video/mp4', buffer: Buffer.from('test') });
  await p.waitForFunction(() => document.querySelectorAll('#clips .card').length === 1);
  await p.waitForTimeout(300);
  const seek = (v) => p.evaluate((v) => { const s = document.getElementById('scrub'); s.value = v; s.dispatchEvent(new Event('input')); }, v);
  await seek(2); await p.click('#split');
  await seek(4); await p.click('#split');
  assert.strictEqual(await p.$$eval('#clips .card', (x) => x.length), 3, 'klip 3 bo\'lakka bo\'linishi kerak');
  await p.click('#clips .card:nth-child(2) .clip-actions button:has-text("🗑")');
  await p.click('#frames button[data-frame=f2]');
  const slide = (id, v) => p.evaluate(([id, v]) => { const s = document.getElementById(id); s.value = v; s.dispatchEvent(new Event('input')); }, [id, v]);
  await slide('fscale', 80);
  await p.click('#banners button[data-banner=b2]');
  await slide('bscale', 60); await slide('by', 75); await slide('bx', 40);
  const pb = await p.$eval('#pbn', (e) => ({ w: e.style.width, top: e.style.top, vis: getComputedStyle(e).display !== 'none' }));
  assert.deepStrictEqual(pb, { w: '60%', top: '75%', vis: true }, 'plashka ko\'rinishi');
  // qo'l bilan: bir barmoq bilan 10% chapga va tepaga surish, keyin ikki barmoq bilan 2 barobar kichraytirish
  const g = await p.evaluate(() => {
    const L = document.getElementById('layer'), st = document.getElementById('stage').getBoundingClientRect();
    const r = document.getElementById('pbn').getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    const ev = (t, id, cx, cy) => L.dispatchEvent(new PointerEvent(t, { pointerId: id, clientX: cx, clientY: cy, bubbles: true, cancelable: true, pointerType: 'touch' }));
    const x2 = x - st.width * 0.1, y2 = y - st.height * 0.1;
    ev('pointerdown', 1, x, y); ev('pointermove', 1, x2, y2); ev('pointerup', 1, x2, y2);
    ev('pointerdown', 1, x2 - 40, y2); ev('pointerdown', 2, x2 + 40, y2);
    ev('pointermove', 1, x2 - 20, y2); ev('pointermove', 2, x2 + 20, y2);
    ev('pointerup', 1, x2 - 20, y2); ev('pointerup', 2, x2 + 20, y2);
    return ['bscale', 'bx', 'by'].map((id) => +document.getElementById(id).value);
  });
  assert.deepStrictEqual(g, [30, 30, 65], 'plashkani barmoq bilan surish va kichraytirish');
  await p.click('.tabs button[data-tab=music]');
  await p.setInputFiles('#add-music', { name: 'v.m4a', mimeType: 'audio/mp4', buffer: Buffer.from('test') });
  await p.waitForSelector('#music-segs .seg-card');
  await seek(1); await p.click('#music-split');
  await seek(2); await p.click('#music-split');
  await p.click('#music-segs .seg-card:nth-child(2) button:has-text("🗑")');
  await p.click('.tabs button[data-tab=post]');
  await p.click('#social-links .btn');
  assert.strictEqual(await p.evaluate(() => window.__opened), 'https://www.instagram.com/maximarket.uz');
  await p.click('#render');
  await p.waitForFunction(() => !document.getElementById('render').disabled);
  const pr = body.project;
  assert.deepStrictEqual(pr.clips.map((c) => [c.start, c.end]), [[0, 2], [4, 6]]);
  assert.deepStrictEqual(pr.music.segments, [{ start: 0, end: 1 }, { start: 2, end: 20 }]);
  assert.strictEqual(pr.frame, 'f2');
  assert.deepStrictEqual([pr.frame_scale, pr.banner, pr.banner_scale, pr.banner_x, pr.banner_y].map((v) => typeof v === 'number' ? Math.round(v * 100) / 100 : v), [0.8, 'b2', 0.3, 0.3, 0.65]);
  assert.deepStrictEqual(errors, [], 'studio\'da JS xato');
  await p.close();
  console.log('✓ MaxiStudio: kesish, ovoz bo\'laklari, hoshiya o\'lchami, plashka (qo\'l bilan ham), sahifa tugmasi');
}

async function testStudioMenu(browser, base) {
  const { p, errors } = await page(browser, base, () => ({ success: true }));
  await p.goto(base + '/studio/menu/index.html');
  await p.waitForSelector('#tools .tool');
  assert.strictEqual(await p.$$eval('#tools .tool', (x) => x.length), 6, 'menyuda 6 vosita bo\'lishi kerak');
  await p.click('#tools .tool:nth-child(2)');
  assert.strictEqual(await p.evaluate(() => window.__opened), 'https://vocalremover.org/');
  await p.click('#tools .tool:nth-child(3)');
  assert.strictEqual(await p.evaluate(() => window.__opened), 'https://voicelab.uz/speech-to-text');
  await p.click('#tools .tool:nth-child(4)');
  assert.strictEqual(await p.evaluate(() => window.__opened), 'https://aroratools.com/tools/split-audio/');
  await p.click('#tools .tool:nth-child(5)');
  assert.strictEqual(await p.evaluate(() => window.__opened), 'https://adverthunt.com/tools/meta-ads-downloader');
  await p.click('#tools .tool:nth-child(6)');
  assert.strictEqual(await p.evaluate(() => window.__opened), 'https://pinetools.com/split-image');
  await p.click('#tools .tool:nth-child(1)');
  await p.waitForURL('**/studio/');
  assert.deepStrictEqual(errors, [], 'menyuda JS xato');
  await p.close();
  console.log('✓ MaxiStudio menyu: 6 vosita, tashqi havolalar, muharrirga o\'tish');
}

async function testPixelFunnel(browser, base) {
  const { p, errors } = await page(browser, base, (req) => (req.url().includes('/api/products') ? { products: PRODUCTS.map((x) => ({ ...x, title: x.name, discount_price: 150000 })) } : null));
  await p.route('https://connect.facebook.net/**', (r) => r.fulfill({ contentType: 'application/javascript', body: '' }));
  await p.goto(base + '/product/index.html?id=' + PRODUCTS[0].id);
  await p.waitForSelector('#form');
  await p.setViewportSize({ width: 390, height: 844 });
  const lay = await p.evaluate(() => {
    const f = document.getElementById('form').getBoundingClientRect(), d = document.getElementById('desc').getBoundingClientRect();
    const btn = document.getElementById('submit').getBoundingClientRect();
    return { formTop: f.top, descTop: d.top, btnBottom: btn.bottom };
  });
  assert.ok(lay.formTop < lay.descTop, 'buyurtma formasi tavsifdan oldin bo\'lishi kerak');
  assert.ok(lay.formTop < 844 * 0.8, 'buyurtma formasi birinchi ekranda ko\'rinishi kerak: ' + lay.formTop);
  await p.evaluate(() => document.getElementById('form').scrollIntoView());
  await p.waitForFunction(() => document.getElementById('bar').classList.contains('hide'));
  await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await p.waitForFunction(() => !document.getElementById('bar').classList.contains('hide'));
  assert.strictEqual(await p.getAttribute('#goHome', 'href'), '/', 'pastdagi tugma bosh sahifaga olib boradi');
  await p.focus('#name'); await p.focus('#phone');
  await p.fill('#name', 'Test Mijoz'); await p.fill('#phone', '+998901234567');
  await p.click('#submit');
  await p.waitForFunction(() => /qabul/.test(document.getElementById('status').textContent));
  const ev = await p.evaluate(() => (window.fbq.queue || []).filter((a) => a[0] === 'track').map((a) => [a[1], a[2]]));
  const names = ev.map((e) => e[0]);
  assert.deepStrictEqual(names, ['PageView', 'ViewContent', 'AddToCart', 'InitiateCheckout', 'Lead', 'Purchase'], 'hodisalar tartibi (AddToCart bir marta): ' + names);
  const pur = ev[5][1];
  assert.strictEqual(pur.currency, 'UZS'); assert.strictEqual(pur.value, 150000); assert.deepStrictEqual(pur.content_ids, [PRODUCTS[0].id]);
  assert.ok(!/Test Mijoz|998901234567/.test(JSON.stringify(ev)), 'ism/telefon pixelga ketmasligi kerak');
  assert.deepStrictEqual(errors, [], 'mahsulot sahifasida JS xato');
  await p.close();
  console.log('✓ pixel: ViewContent, AddToCart, InitiateCheckout, Lead, Purchase (UZS, shaxsiy ma\'lumotsiz)');
}

async function testNewYear(browser, base) {
  // Toshkent = UTC+5. 15-dekabr: bezaklar bor; 3-yanvar 00:00:01: hammasi o'chgan
  const run = async (iso) => {
    const { p, errors } = await page(browser, base, (req) => (req.url().includes('/api/products') ? { products: PRODUCTS } : null));
    await p.clock.install({ time: new Date(iso) });
    await p.goto(base + '/index.html');
    await p.waitForSelector('.product-card-h, .big-product-card', { timeout: 10000 });
    const r = await p.evaluate(() => ({
      on: document.documentElement.classList.contains('ny-on'),
      hat: !!document.querySelector('.ny-hat'),
      snow: document.querySelectorAll('.ny-flake').length, bar: (document.querySelector('.ny-bar') || {}).textContent || '',
      cats: [...document.querySelectorAll('.category-btn.ny-cat')].map((b) => b.dataset.v),
    }));
    assert.deepStrictEqual(errors, [], 'Yangi yil: JS xato');
    return { p, r };
  };
  let { p, r } = await run('2026-12-15T07:00:00Z');
  assert.ok(r.on && r.hat && r.snow > 0, 'dekabrda bezaklar bo\'lishi kerak');
  assert.ok(/Yangi yilga qoldi:\s*16 kun/.test(r.bar), 'taymer 31-dekabrgacha: ' + r.bar);
  assert.ok(/27-dekabrgacha/.test(r.bar), 'yetkazib berish eslatmasi');
  assert.deepStrictEqual(r.cats, ['ny', 'ny100', 'ny200']);
  await p.click('.category-btn[data-v="ny100"]');
  await p.waitForTimeout(200);
  const ids = await p.$$eval('#main-grid [data-id]', (x) => [...new Set(x.map((e) => e.getAttribute('data-id')))]);
  assert.deepStrictEqual(ids, [PRODUCTS[0].id], '100 minggacha filtri: ' + ids);
  await p.close();
  ({ p, r } = await run('2027-01-02T18:59:30Z'));
  assert.ok(r.on && /Yangi yilingiz bilan/.test(r.bar), '2-yanvar kechqurun hali bor, bayram tabrigi');
  await p.close();
  ({ p, r } = await run('2027-01-02T19:00:01Z'));
  assert.ok(!r.on && !r.hat && r.snow === 0 && !r.bar && r.cats.length === 0, '3-yanvar 00:00 da hammasi o\'chgan');
  await p.close();
  console.log('✓ Yangi yil: bezaklar, 31-dekabr taymeri, byudjet filtri, 2-yanvar 23:59 da o\'chadi');
}

async function testLang(browser, base) {
  const prods = PRODUCTS.map((x) => ({ ...x, title: x.name + ' &#x27;uz', title_ru: 'Товар <b>' + x.id.slice(-1), description: 'Tavsif', description_ru: 'Описание &amp; детали' }));
  const { p, errors } = await page(browser, base, (req) => (req.url().includes('/api/products') ? { products: prods } : null));
  await p.addInitScript(() => { try { localStorage.setItem('mm_lang', 'ru'); } catch (e) {} });
  await p.goto(base + '/index.html');
  await p.waitForSelector('.product-card-h, .big-product-card', { timeout: 10000 });
  await p.waitForTimeout(200);
  const r = await p.evaluate(() => ({
    lang: document.documentElement.lang, code: document.querySelector('[data-lang-code]').textContent,
    ph: document.getElementById('search-input').placeholder,
    buy: document.querySelector('.buy-btn-h').textContent.trim(),
  }));
  assert.deepStrictEqual(r, { lang: 'ru', code: 'RU', ph: 'Поиск товаров...', buy: 'Купить' }, JSON.stringify(r));
  const titles = await p.$$eval('.product-title-h', (x) => x.map((e) => e.textContent));
  assert.ok(titles.length && titles.every((t) => /^Товар <b>\d$/.test(t)), 'mahsulot nomi rus tilida va xavfsiz: ' + titles);
  assert.strictEqual(await p.$$eval('.product-title-h b', (x) => x.length), 0, 'nomdagi HTML ishlamasligi kerak');
  await p.click('.lang-btn');
  assert.strictEqual(await p.$$eval('.lang-item', (x) => x.length), 3, 'til menyusi: 3 til');
  await p.goto(base + '/product/index.html?id=' + prods[0].id);
  await p.waitForFunction(() => /Товар/.test(document.title), null, { timeout: 10000 });
  await p.waitForFunction(() => /Описание & детали/.test(document.getElementById('desc').textContent), null, { timeout: 10000 });
  assert.deepStrictEqual(errors, [], 'til: JS xato');
  await p.close();
  console.log('✓ til: rus tilida interfeys, til menyusi (uz, ru, en)');
}

async function testResilienceXss(browser, base) {
  // telegram.org ochilmasa ham sayt ishlashi kerak; API'dan kelgan matn HTML bo'lib bajarilmasligi kerak
  const evil = '<img src=x onerror="window.__xss=1">';
  const prods = [{ ...PRODUCTS[0], sizes: [evil], description: evil + '\nIkkinchi qator' }];
  const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  await p.route('https://telegram.org/**', (r) => r.abort());
  await p.route(API + '/**', (r) => r.fulfill({ contentType: 'application/json', headers: CORS,
    body: JSON.stringify(r.request().url().includes('/api/products') ? { products: prods } : { success: true }) }));
  await p.goto(base + '/index.html');
  await p.waitForSelector('.product-card-h, .big-product-card', { timeout: 10000 });
  await p.evaluate((id) => openModal(id), prods[0].id);
  await p.waitForSelector('#modal-sizes .size-btn');
  await p.waitForTimeout(300);
  assert.strictEqual(await p.evaluate(() => window.__xss), undefined, 'XSS bajarilmasligi kerak');
  assert.strictEqual(await p.$$eval('#modal-sizes img, #modal-description img', (x) => x.length), 0, 'img teg yaratilmasin');
  assert.ok((await p.textContent('#modal-description')).includes('<img'), 'tavsif oddiy matn bo\'lib chiqsin');
  assert.deepStrictEqual(errors, [], 'telegram.org yo\'qligida JS xato');
  await p.close();
  console.log('✓ telegram.org ochilmasa ham ishlaydi; mahsulot matnidagi HTML bajarilmaydi');
}

(async () => {
  const srv = await serve();
  const base = 'http://127.0.0.1:' + srv.address().port;
  const browser = await launch();
  try {
    await testHome(browser, base);
    await testNewYear(browser, base);
    await testLang(browser, base);
    await testStudio(browser, base);
    await testStudioMenu(browser, base);
    await testPixelFunnel(browser, base);
    await testResilienceXss(browser, base);
  } finally {
    await browser.close(); srv.close();
  }
})().catch((e) => { console.error('✗', e.message); process.exit(1); });

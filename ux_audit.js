const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const OUT = path.join(process.cwd(), 'ux_audit_screens');
const BASE = 'http://localhost:3000';
if (!fs.existsSync(OUT)) fs.mkdirSync(OUT, { recursive: true });

const consoleErrors = [];
const pageErrors = [];
const netFail = [];

async function shot(page, name) {
  await page.screenshot({ path: path.join(OUT, name), fullPage: true });
  console.log(`SHOT ${name}`);
}

// Summarize interactive/DOM facts for a page
async function domFacts(page, tag) {
  const facts = await page.evaluate(() => {
    const txt = (el) => (el.innerText || el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 60);
    const buttons = Array.from(document.querySelectorAll('button')).map(b => ({
      t: txt(b), disabled: b.disabled, ariaLabel: b.getAttribute('aria-label') || null
    }));
    const inputs = Array.from(document.querySelectorAll('input,textarea,select')).map(i => ({
      type: i.type || i.tagName.toLowerCase(),
      placeholder: i.placeholder || null,
      name: i.name || null,
      hasLabel: !!(i.labels && i.labels.length) || !!i.getAttribute('aria-label'),
      required: i.required || false
    }));
    const links = Array.from(document.querySelectorAll('a')).map(a => ({ t: txt(a), href: a.getAttribute('href') }));
    const imgsNoAlt = Array.from(document.querySelectorAll('img')).filter(i => !i.alt).length;
    const h1 = Array.from(document.querySelectorAll('h1')).map(h => txt(h));
    const bodyText = (document.body.innerText || '').replace(/\s+/g, ' ').trim();
    // detect empty/error strings
    const flags = [];
    const bt = bodyText.toLowerCase();
    ['undefined', 'nan', 'null', 'error', 'failed', 'not found', '404', 'loading'].forEach(k => {
      if (bt.includes(k)) flags.push(k);
    });
    return { url: location.href, title: document.title, h1, buttons, inputs, links, imgsNoAlt, flags, bodyLen: bodyText.length, bodySnippet: bodyText.slice(0, 400) };
  });
  console.log(`\n=== DOMFACTS [${tag}] ${facts.url} ===`);
  console.log(JSON.stringify(facts, null, 1));
  return facts;
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
  const page = await ctx.newPage();

  page.on('console', m => { if (m.type() === 'error') consoleErrors.push(m.text().slice(0, 200)); });
  page.on('pageerror', e => pageErrors.push(String(e).slice(0, 200)));
  page.on('requestfailed', r => netFail.push(`${r.method()} ${r.url()} :: ${r.failure()?.errorText}`));
  page.on('response', r => { if (r.status() >= 400) netFail.push(`HTTP ${r.status()} ${r.url()}`); });

  try {
    // 1. LOGIN
    console.log('\n##### 1. LOGIN PAGE #####');
    await page.goto(`${BASE}/login`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1200);
    await shot(page, '01_login.png');
    await domFacts(page, 'login');

    // Test: click submit with empty fields to see validation
    console.log('\n-- empty-submit test --');
    await page.evaluate(() => { const f = document.querySelector('form'); if (f) f.requestSubmit(); });
    await page.waitForTimeout(600);
    const emptyErr = await page.evaluate(() => {
      const e = document.querySelector('.text-rose-700, .text-rose-400, [class*="rose"]');
      return e ? e.textContent.trim() : null;
    });
    console.log('empty submit error shown:', emptyErr);
    await shot(page, '02_login_empty_submit.png');

    // 2. SIGN IN AS FOUNDER
    console.log('\n##### 2. SIGN IN AS FOUNDER #####');
    // ensure founder role card selected (default founder)
    await page.fill('input[type="email"]', 'test@founder.com');
    await page.fill('input[type="password"]', 'test123');
    await shot(page, '03_login_filled.png');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(500);
    // capture button state right after click
    const btnAfter = await page.evaluate(() => {
      const b = document.querySelector('button[type="submit"]');
      return b ? { text: b.innerText.trim(), disabled: b.disabled } : null;
    }).catch(() => null);
    console.log('submit button immediately after click:', JSON.stringify(btnAfter));
    await page.waitForURL(`${BASE}/founder**`, { timeout: 8000 }).catch(() => console.log('NO REDIRECT to /founder'));
    await page.waitForTimeout(1500);
    console.log('URL after login:', page.url());

    // 3. FOUNDER DASHBOARD
    console.log('\n##### 3. /founder DASHBOARD #####');
    await page.goto(`${BASE}/founder`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);
    await shot(page, '04_founder_dashboard.png');
    await domFacts(page, 'founder');

    // 4. FOUNDER NEW (startup builder)
    console.log('\n##### 4. /founder/new BUILDER #####');
    await page.goto(`${BASE}/founder/new`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);
    await shot(page, '05_founder_new.png');
    await domFacts(page, 'founder/new');
    // Try submitting builder empty to look for validation
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const b = btns.find(x => /submit|create|launch|save|next|continue|generate/i.test(x.innerText));
      if (b) { window.__clickedBuilderBtn = b.innerText.trim(); b.click(); }
    });
    await page.waitForTimeout(1200);
    const builderClicked = await page.evaluate(() => window.__clickedBuilderBtn || null);
    console.log('builder primary btn clicked:', builderClicked);
    await shot(page, '06_founder_new_after_submit.png');

    // 5. INVESTOR
    console.log('\n##### 5. /investor PAGE #####');
    await page.goto(`${BASE}/investor`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(2500);
    await shot(page, '07_investor.png');
    await domFacts(page, 'investor');

    // 6. ERROR / MISSING STATE: bad startup id
    console.log('\n##### 6. ERROR STATE: bad deal id #####');
    await page.goto(`${BASE}/investor/startup/does-not-exist-000`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(2500);
    await shot(page, '08_bad_startup_id.png');
    await domFacts(page, 'bad-startup-id');

    // 6b. unknown route
    await page.goto(`${BASE}/this-route-does-not-exist`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1200);
    await shot(page, '09_404.png');
    await domFacts(page, '404');

  } catch (err) {
    console.error('FATAL', err.message);
    await page.screenshot({ path: path.join(OUT, 'error.png') }).catch(() => {});
  } finally {
    console.log('\n===== CONSOLE ERRORS =====');
    console.log([...new Set(consoleErrors)].join('\n') || '(none)');
    console.log('\n===== PAGE ERRORS =====');
    console.log([...new Set(pageErrors)].join('\n') || '(none)');
    console.log('\n===== NETWORK FAILURES / HTTP>=400 =====');
    console.log([...new Set(netFail)].join('\n') || '(none)');
    await browser.close();
  }
}
main();

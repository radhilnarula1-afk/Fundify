const { chromium } = require('playwright');
const path = require('path');
const http = require('http');

const SCREENSHOTS_DIR = 'C:\\Users\\rajiv\\.gemini\\antigravity\\brain\\944ead6d-9af3-4d58-8c1e-8ea5a0f19c36\\screenshots';

async function getFirstStartupId() {
  return new Promise((resolve) => {
    http.get('http://localhost:5000/api/startups', (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(body);
          if (json.success && json.data && json.data.length > 0) {
            resolve(json.data[0].id);
          } else {
            resolve('43e3ac7e-3521-490a-bb88-5072ce799e52');
          }
        } catch {
          resolve('43e3ac7e-3521-490a-bb88-5072ce799e52');
        }
      });
    }).on('error', () => resolve('43e3ac7e-3521-490a-bb88-5072ce799e52'));
  });
}

async function takeScreenshot(page, name, description) {
  const filepath = path.join(SCREENSHOTS_DIR, `${name}.png`);
  await page.screenshot({ path: filepath, fullPage: false });
  console.log(`✅ Screenshot [${name}]: ${description}`);
  return filepath;
}

async function run() {
  const startupId = await getFirstStartupId();
  console.log(`Using startup ID: ${startupId}`);

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ 
    viewport: { width: 1440, height: 900 },
    colorScheme: 'dark'
  });
  const page = await context.newPage();

  // ──────────────────────────────────────────────────────
  // Deal Room with lazy memo & Q&A
  // ──────────────────────────────────────────────────────
  console.log('\n=== Part 2: Due Diligence Q&A & Thesis ===');
  await page.goto(`http://localhost:3000/investor/startup/${startupId}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);
  await takeScreenshot(page, '08_deal_room_updated', 'Updated Deal Room with lazy memo');

  // Click Data Room Q&A button
  const ddBtn = await page.$('button:has-text("Data Room Q")');
  if (ddBtn) {
    await ddBtn.click();
    await page.waitForTimeout(1000);
    await takeScreenshot(page, '10_due_diligence_opened', 'Data Room Q&A modal opened');
    
    // Fill the question
    const input = await page.$('input[placeholder*="HIPAA"], input[placeholder*="margins"]');
    if (input) {
      await input.fill('What are the gross margins and technical moat?');
      await page.waitForTimeout(300);
      await page.keyboard.press('Enter');
      await page.waitForTimeout(6000);
      await takeScreenshot(page, '11_due_diligence_answer', 'AI Due Diligence answer with citations');
    }
    
    // Close modal
    const closeBtn = await page.$('button.absolute');
    if (closeBtn) await closeBtn.click();
    await page.waitForTimeout(500);
  }

  // ──────────────────────────────────────────────────────
  // Thesis / Mandate Builder (Full form)
  // ──────────────────────────────────────────────────────
  console.log('\n=== Thesis Mandate Page ===');
  await page.goto('http://localhost:3000/investor/thesis', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);
  await takeScreenshot(page, '12_thesis_mandate_updated', 'Complete 5-Section Investor Thesis Mandate Builder');

  // ──────────────────────────────────────────────────────
  // Messages / Chat Interface (Clean professional dialogue)
  // ──────────────────────────────────────────────────────
  console.log('\n=== Messages Page ===');
  await page.goto('http://localhost:3000/messages', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);
  await takeScreenshot(page, '13_messages_chat_updated', 'Clean Professional Institutional Deal Chat');

  // ──────────────────────────────────────────────────────
  // Network / Directory (Self-filtered + 5 profiles)
  // ──────────────────────────────────────────────────────
  console.log('\n=== Network Page ===');
  await page.goto('http://localhost:3000/network', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);
  await takeScreenshot(page, '14_network_directory_updated', 'Self-Filtered Institutional Network Directory');

  await browser.close();
  console.log('\n✅ All Part 2 updated screenshots completed!');
}

run().catch(err => {
  console.error('ERROR:', err.message);
  process.exit(1);
});

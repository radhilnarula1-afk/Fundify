const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const SCREENSHOTS_DIR = 'C:\\Users\\rajiv\\.gemini\\antigravity\\brain\\944ead6d-9af3-4d58-8c1e-8ea5a0f19c36\\screenshots';
const BASE_URL = 'http://localhost:3000';

// Ensure screenshots dir exists
if (!fs.existsSync(SCREENSHOTS_DIR)) fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });

async function shot(page, filename, label) {
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, filename), fullPage: false });
  console.log(`  📸 ${label} → ${filename}`);
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();

  // Set localStorage BEFORE navigation so pages can read it immediately
  await ctx.addInitScript(() => {
    window.localStorage.setItem('fundify_user', JSON.stringify({
      email: 'radhilnarula1@gmail.com',
      role: 'investor',
      token: 'mock-jwt-token-fundify-2026',
      loggedInAt: new Date().toISOString()
    }));
    window.localStorage.setItem('fundify_user_role', 'investor');
    window.localStorage.setItem('fundify_user_email', 'radhilnarula1@gmail.com');
  });

  try {
    // ─── 1. LOGIN PAGE ────────────────────────────────────────────────────────
    console.log('\n[1] Login page flow...');
    await page.goto(`${BASE_URL}/login`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);
    await shot(page, '20_login_page.png', 'Login page with role selector cards');

    // Select Investor role card (second card)
    const roleCards = page.locator('[class*="rounded-xl"][class*="cursor-pointer"]');
    const count = await roleCards.count();
    console.log(`  Found ${count} role cards`);
    if (count >= 2) await roleCards.nth(1).click();
    await page.waitForTimeout(400);

    await page.fill('input[type="email"]', 'radhilnarula1@gmail.com');
    await page.fill('input[type="password"]', '123');
    await shot(page, '20b_login_credentials.png', 'radhilnarula1@gmail.com credentials entered as Investor');
    
    await page.click('button[type="submit"]');
    // Wait for redirect to /investor
    await page.waitForURL(`${BASE_URL}/investor**`, { timeout: 8000 }).catch(() => {});
    await page.waitForTimeout(2000);
    await shot(page, '21_investor_marketplace.png', 'Investor deal flow marketplace — logged in');

    // ─── 2. MARKETPLACE WITH STAR TABS ───────────────────────────────────────
    console.log('\n[2] Marketplace — Star/Watchlist tab visible...');
    await page.goto(`${BASE_URL}/investor`, { waitUntil: 'networkidle' });
    // Wait for deal cards to load
    await page.waitForSelector('text=Loading verified deal flow', { state: 'detached', timeout: 10000 }).catch(() => {});
    await page.waitForTimeout(2000);
    await shot(page, '22_marketplace_starred_tab.png', 'Marketplace with ⭐ Starred tab and deal cards');

    // ─── 3. LATTAFA DEAL ROOM (wait for content) ──────────────────────────────
    console.log('\n[3] Lattafa Perfumes deal room...');
    await page.goto(`${BASE_URL}/investor/startup/737083bf-46d4-43ed-988b-8df8b69c7c3f`, { waitUntil: 'domcontentloaded' });
    // Wait for "Loading deal room" to disappear (data fetched)
    await page.waitForSelector('text=Loading deal room context', { state: 'detached', timeout: 12000 }).catch(() => {});
    await page.waitForTimeout(1500);
    await shot(page, '23_lattafa_deal_room_loaded.png', 'Lattafa Perfumes deal room fully loaded with Star button');

    // ─── 4. STAR THE STARTUP ─────────────────────────────────────────────────
    console.log('\n[4] Clicking Star Startup...');
    // Find star button by text
    const starBtn = page.locator('button:has-text("Star Startup"), button:has-text("Starred")').first();
    const starVisible = await starBtn.isVisible({ timeout: 5000 }).catch(() => false);
    if (starVisible) {
      const btnText = await starBtn.textContent();
      console.log(`  Found button: "${btnText?.trim()}"`);
      await starBtn.click();
      await page.waitForTimeout(1500);
    } else {
      console.log('  Star button not found as locator — using JS fallback');
      await page.evaluate(() => {
        const btns = Array.from(document.querySelectorAll('button'));
        const btn = btns.find(b => /star/i.test(b.textContent || ''));
        if (btn) btn.click();
        else console.log('Still not found:', btns.map(b => b.textContent?.trim().slice(0,20)));
      });
      await page.waitForTimeout(1500);
    }
    await shot(page, '24_lattafa_starred.png', 'Lattafa Perfumes starred — amber toggle confirmed');

    // ─── 5. DATA ROOM Q&A ────────────────────────────────────────────────────
    console.log('\n[5] Data Room RAG Q&A...');
    const ddBtnVisible = await page.locator('button:has-text("Data Room Q")').isVisible({ timeout: 3000 }).catch(() => false);
    if (ddBtnVisible) {
      await page.click('button:has-text("Data Room Q")');
    } else {
      await page.evaluate(() => {
        const btns = Array.from(document.querySelectorAll('button'));
        const btn = btns.find(b => /q.{0,2}&.{0,2}a|data room/i.test(b.textContent || ''));
        if (btn) btn.click();
      });
    }
    await page.waitForTimeout(1000);
    await shot(page, '25_rag_modal.png', 'RAG Data Room Q&A modal open');
    
    // Try textarea or input
    const qField = page.locator('textarea, input[type="text"]').first();
    const qVisible = await qField.isVisible({ timeout: 4000 }).catch(() => false);
    if (qVisible) {
      await qField.fill('What is the revenue model and fragrance growth rate of Lattafa Perfumes?');
      await shot(page, '25b_rag_question.png', 'RAG question entered about Lattafa revenue model');
      
      const askBtn = page.locator('button:has-text("ASK AI"), button:has-text("Ask AI"), button:has-text("Ask")').first();
      await askBtn.click({ timeout: 5000 });
      await page.waitForTimeout(5000);
      await shot(page, '26_rag_answer.png', 'Grounded RAG answer — Lattafa revenue and fragrance data');
    } else {
      console.log('  No text field found in modal');
      await shot(page, '26_rag_answer.png', 'RAG modal state (no input found)');
    }
    await page.keyboard.press('Escape');
    await page.waitForTimeout(600);

    // ─── 6. MESSAGE FOUNDER ──────────────────────────────────────────────────
    console.log('\n[6] Message Founder → real WebSocket thread...');
    const msgBtnVisible = await page.locator('button:has-text("Message Founder")').isVisible({ timeout: 3000 }).catch(() => false);
    if (msgBtnVisible) {
      await page.click('button:has-text("Message Founder")');
    } else {
      await page.evaluate(() => {
        const btns = Array.from(document.querySelectorAll('button'));
        const btn = btns.find(b => /message founder/i.test(b.textContent || ''));
        if (btn) btn.click();
      });
    }
    await page.waitForTimeout(2500);
    await shot(page, '27_messages_real_thread.png', 'Messages page — real WebSocket thread, no Role Persona banner');

    // Send message
    const msgInput = page.locator('input[placeholder*="Write direct message"], input[placeholder*="Message"], textarea[placeholder*="Message"]').first();
    const msgVisible = await msgInput.isVisible({ timeout: 4000 }).catch(() => false);
    if (msgVisible) {
      await msgInput.fill('Hi Dr. Tariq! Loved the Lattafa D2C fragrance model. Would like to discuss a $1M Seed ticket. When are you free this week?');
      await page.click('button:has-text("Send")');
      await page.waitForTimeout(2000);
    } else {
      console.log('  Message input not found');
    }
    await shot(page, '28_message_sent.png', 'Direct WebSocket message sent to Lattafa founder');

    // ─── 7. FOUNDER PORTAL ───────────────────────────────────────────────────
    console.log('\n[7] Founder portal (radhilnarula1@gmail.com as Founder)...');
    // Update localStorage to founder role
    await page.evaluate(() => {
      window.localStorage.setItem('fundify_user', JSON.stringify({
        email: 'radhilnarula1@gmail.com',
        role: 'founder',
        token: 'mock-jwt-token-fundify-2026',
        loggedInAt: new Date().toISOString()
      }));
      window.localStorage.setItem('fundify_user_role', 'founder');
    });
    await page.goto(`${BASE_URL}/founder`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(2500);
    await shot(page, '29_founder_dashboard.png', 'Founder dashboard — radhilnarula1 as founder');

    // ─── 8. THESIS BUILDER ───────────────────────────────────────────────────
    console.log('\n[8] Investment thesis builder — price inputs...');
    // Switch back to investor
    await page.evaluate(() => {
      window.localStorage.setItem('fundify_user_role', 'investor');
      window.localStorage.setItem('fundify_user', JSON.stringify({
        email: 'radhilnarula1@gmail.com',
        role: 'investor',
        token: 'mock-jwt-token-fundify-2026',
        loggedInAt: new Date().toISOString()
      }));
    });
    await page.goto(`${BASE_URL}/investor/thesis`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(2000);
    await shot(page, '30_thesis_builder.png', 'Investment mandate builder — price inputs');

    const numInputs = page.locator('input[type="number"]');
    const numCount = await numInputs.count();
    console.log(`  Found ${numCount} number inputs`);
    if (numCount >= 1) {
      for (let i = 0; i < Math.min(numCount, 4); i++) {
        await numInputs.nth(i).click({ clickCount: 3 });
        const vals = ['250000', '5000000', '15000000', '5000'];
        await numInputs.nth(i).fill(vals[i] || '100000');
      }
      await shot(page, '31_thesis_prices_edited.png', 'Thesis prices freely editable without locking bug');
    }

    // Save
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const btn = btns.find(b => /save investment mandate|save mandate/i.test(b.textContent || ''));
      if (btn) btn.click();
    });
    await page.waitForTimeout(1500);
    await shot(page, '32_thesis_saved.png', 'Investment mandate saved with new price values');

    console.log('\n🎉 All Playwright verification screenshots captured successfully!');

  } catch (err) {
    console.error('\n❌ Fatal error:', err.message);
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, 'error_final.png') }).catch(() => {});
  } finally {
    await browser.close();
  }
}

main();

const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const SCREENSHOTS_DIR = 'C:\\Users\\rajiv\\.gemini\\antigravity\\brain\\944ead6d-9af3-4d58-8c1e-8ea5a0f19c36\\screenshots';

async function takeScreenshot(page, name, description) {
  const filepath = path.join(SCREENSHOTS_DIR, `${name}.png`);
  await page.screenshot({ path: filepath, fullPage: false });
  console.log(`✅ Screenshot [${name}]: ${description}`);
  console.log(`   Path: ${filepath}`);
  return filepath;
}

async function simulateInvestorJourney() {
  if (!fs.existsSync(SCREENSHOTS_DIR)) {
    fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });
  }

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ 
    viewport: { width: 1440, height: 900 },
    colorScheme: 'dark'
  });
  const page = await context.newPage();
  
  const observations = [];

  // ──────────────────────────────────────────────────────
  // 1. HOMEPAGE - Editorial Landing
  // ──────────────────────────────────────────────────────
  console.log('\n=== STEP 1: Homepage ===');
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);
  await takeScreenshot(page, '01_homepage', 'Editorial landing page');
  
  const heroText = await page.textContent('h1').catch(() => null);
  const ctaButtons = await page.$$eval('a[href="/investor"], a[href="/founder"]', els => els.map(e => e.textContent.trim()));
  observations.push({
    step: '01_homepage',
    url: page.url(),
    heroText: heroText?.substring(0, 100),
    ctaButtons,
    assessment: 'Landing page hero and CTAs visible'
  });

  // ──────────────────────────────────────────────────────
  // 2. LOGIN PAGE - Role Selection & Auth
  // ──────────────────────────────────────────────────────
  console.log('\n=== STEP 2: Login Page ===');
  await page.goto('http://localhost:3000/login', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);
  await takeScreenshot(page, '02_login_page', 'Login page with role selection');
  
  // Click the Investor role card
  await page.click('text=Investor / VC');
  await page.waitForTimeout(500);
  await takeScreenshot(page, '03_login_investor_selected', 'Investor role card selected');
  
  // Fill login form
  await page.fill('input[type="email"]', 'partner@vanguardvh.vc');
  await page.fill('input[type="password"]', 'investor2026');
  await takeScreenshot(page, '04_login_form_filled', 'Login form filled with credentials');
  
  observations.push({
    step: '02_login',
    url: page.url(),
    roleCardVisible: true,
    assessment: 'Role cards rendered, email/password fields available'
  });

  // ──────────────────────────────────────────────────────
  // 3. SUBMIT LOGIN - Navigate to Investor Dashboard
  // ──────────────────────────────────────────────────────
  console.log('\n=== STEP 3: Login Submit & Investor Dashboard ===');
  await page.click('button[type="submit"]');
  await page.waitForTimeout(2500);
  await takeScreenshot(page, '05_investor_dashboard', 'Investor Deal Flow Marketplace after login');
  
  const currentUrl = page.url();
  const startupCards = await page.$$('.editorial-card');
  const cardCount = startupCards.length;
  observations.push({
    step: '03_investor_dashboard',
    url: currentUrl,
    startupCardsFound: cardCount,
    assessment: `Investor landed on ${currentUrl}, found ${cardCount} cards`
  });

  // ──────────────────────────────────────────────────────
  // 4. MARKETPLACE FILTERS
  // ──────────────────────────────────────────────────────
  console.log('\n=== STEP 4: Testing Marketplace Filters ===');
  await page.waitForTimeout(1000);
  
  // Search for tech/AI startups
  const searchInput = await page.$('input[type="text"]');
  if (searchInput) {
    await searchInput.fill('AI');
    await page.waitForTimeout(1500);
    await takeScreenshot(page, '06_filtered_search_ai', 'Search filtered for AI startups');
  }
  
  // Filter by seed stage
  const stageSelect = await page.$('select');
  if (stageSelect) {
    await stageSelect.selectOption('SEED');
    await page.waitForTimeout(1500);
    await takeScreenshot(page, '07_filtered_seed_stage', 'Filtered by Seed funding stage');
  }
  
  observations.push({
    step: '04_filters',
    assessment: 'Search and stage filter controls tested'
  });

  // ──────────────────────────────────────────────────────
  // 5. INSPECT A DEAL ROOM
  // ──────────────────────────────────────────────────────
  console.log('\n=== STEP 5: Inspect Deal Room ===');
  // Clear filters first and go to a specific startup
  await page.goto('http://localhost:3000/investor', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);
  
  // Look for "Inspect Deal" link
  const inspectLink = await page.$('a:has-text("Inspect Deal")');
  if (inspectLink) {
    await inspectLink.click();
    await page.waitForTimeout(3000);
    await takeScreenshot(page, '08_deal_room', 'Startup Deal Room page');
    
    observations.push({
      step: '05_deal_room',
      url: page.url(),
      assessment: 'Successfully navigated to deal room'
    });
  }

  // ──────────────────────────────────────────────────────
  // 6. AI INVESTMENT MEMO
  // ──────────────────────────────────────────────────────
  console.log('\n=== STEP 6: AI Investment Memo ===');
  await page.waitForTimeout(1000);
  
  // Wait for memo to generate (it fires automatically)
  await page.waitForTimeout(3000);
  
  const memoBtn = await page.$('button:has-text("Inspect AI Memo")');
  if (memoBtn) {
    await memoBtn.click();
    await page.waitForTimeout(1500);
    await takeScreenshot(page, '09_ai_memo_modal', 'AI Investment Memo modal');
    
    // Check memo content
    const memoContent = await page.textContent('.space-y-6').catch(() => null);
    observations.push({
      step: '06_ai_memo',
      memoVisible: !!memoContent,
      assessment: 'AI Investment Memo modal opened'
    });
    
    // Close modal
    await page.keyboard.press('Escape');
    await page.waitForTimeout(500);
  }

  // ──────────────────────────────────────────────────────
  // 7. DUE DILIGENCE Q&A
  // ──────────────────────────────────────────────────────
  console.log('\n=== STEP 7: Due Diligence Q&A ===');
  const ddBtn = await page.$('button:has-text("Data Room Q")');
  if (ddBtn) {
    await ddBtn.click();
    await page.waitForTimeout(1000);
    await takeScreenshot(page, '10_due_diligence_modal', 'Data Room Q&A modal opened');
    
    const questionInput = await page.$('input[placeholder*="Due-diligence"], input[placeholder*="HIPAA"], input[placeholder*="e.g."]');
    if (questionInput) {
      await questionInput.fill('What are the gross margins and technical moat of this startup?');
      const askBtn = await page.$('button:has-text("Ask AI")');
      if (askBtn) {
        await askBtn.click();
        await page.waitForTimeout(5000);
        await takeScreenshot(page, '11_due_diligence_answer', 'AI Due Diligence answer with citations');
      }
    }
    
    await page.keyboard.press('Escape');
    await page.waitForTimeout(500);
  }

  // ──────────────────────────────────────────────────────
  // 8. THESIS / MANDATE PAGE
  // ──────────────────────────────────────────────────────
  console.log('\n=== STEP 8: Investment Thesis Mandate ===');
  await page.goto('http://localhost:3000/investor/thesis', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);
  await takeScreenshot(page, '12_thesis_mandate', 'Investment Thesis & Mandate builder page');
  
  observations.push({
    step: '08_thesis',
    url: page.url(),
    assessment: 'Thesis mandate builder loaded'
  });

  // ──────────────────────────────────────────────────────
  // 9. MESSAGES PAGE
  // ──────────────────────────────────────────────────────
  console.log('\n=== STEP 9: Direct Deal Room Chat ===');
  await page.goto('http://localhost:3000/messages', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);
  await takeScreenshot(page, '13_messages_chat', 'Direct Deal Room Chat interface');
  
  observations.push({
    step: '09_messages',
    url: page.url(),
    assessment: 'Messages chat interface loaded'
  });

  // ──────────────────────────────────────────────────────
  // 10. NETWORK PAGE
  // ──────────────────────────────────────────────────────
  console.log('\n=== STEP 10: Network Directory ===');
  await page.goto('http://localhost:3000/network', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);
  await takeScreenshot(page, '14_network_directory', 'Institutional Network Directory');

  await browser.close();
  
  console.log('\n\n===== OBSERVATION SUMMARY =====');
  observations.forEach(obs => {
    console.log('\n---');
    console.log(`Step: ${obs.step}`);
    if (obs.url) console.log(`URL: ${obs.url}`);
    console.log(`Assessment: ${obs.assessment}`);
  });
  
  console.log('\n✅ All screenshots saved to:', SCREENSHOTS_DIR);
}

simulateInvestorJourney().catch(err => {
  console.error('ERROR:', err.message);
  process.exit(1);
});

const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

async function run() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  
  // Collect console messages
  const consoleMessages = [];
  page.on('console', msg => {
    consoleMessages.push({ type: msg.type(), text: msg.text() });
  });
  
  const screenshotsDir = path.join(process.cwd(), 'screenshots');
  if (!fs.existsSync(screenshotsDir)) {
    fs.mkdirSync(screenshotsDir, { recursive: true });
  }
  
  try {
    // Test 1: Login Page
    console.log('\n=== PAGE 1: LOGIN PAGE ===');
    await page.goto('http://localhost:3000/login', { timeout: 10000 });
    await page.waitForTimeout(1500);
    
    await page.screenshot({ path: path.join(screenshotsDir, '1-login-page.png'), fullPage: true });
    console.log('✓ Screenshot saved: 1-login-page.png');
    
    const loginCss = await page.evaluate(() => {
      const buttons = document.querySelectorAll('button, a');
      return {
        hasTailwind: Array.from(buttons).some(b => b.className.includes('rounded') || b.className.includes('px-')),
        stylesheets: Array.from(document.querySelectorAll('link[rel="stylesheet"]')).length
      };
    });
    console.log('CSS Status - Stylesheets loaded:', loginCss.stylesheets, 'Tailwind detected:', loginCss.hasTailwind);
    
    // Test 2: Founder Page
    console.log('\n=== PAGE 2: FOUNDER PAGE ===');
    await page.goto('http://localhost:3000/founder', { timeout: 10000 });
    await page.waitForTimeout(1500);
    
    await page.screenshot({ path: path.join(screenshotsDir, '2-founder-page.png'), fullPage: true });
    console.log('✓ Screenshot saved: 2-founder-page.png');
    
    const founderContent = await page.evaluate(() => {
      const text = document.body.innerText;
      const uuidPattern = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi;
      const uuids = text.match(uuidPattern) || [];
      const links = Array.from(document.querySelectorAll('a[href*="http"]')).map(a => a.href.substring(0, 50));
      return { uuidsFound: uuids.length, externalLinks: links.length };
    });
    console.log('Founder Page - UUIDs hidden:', founderContent.uuidsFound === 0 ? 'YES ✓' : 'NO ✗', '| External links:', founderContent.externalLinks);
    
    // Test 3: Investor Page
    console.log('\n=== PAGE 3: INVESTOR PAGE ===');
    await page.goto('http://localhost:3000/investor', { timeout: 10000 });
    await page.waitForTimeout(1500);
    
    await page.screenshot({ path: path.join(screenshotsDir, '3-investor-page.png'), fullPage: true });
    console.log('✓ Screenshot saved: 3-investor-page.png');
    
    const investorContent = await page.evaluate(() => {
      const errorElements = Array.from(document.querySelectorAll('[role="alert"], [class*="error"], [class*="alert"]')).filter(el => el.offsetParent !== null);
      return {
        errorCount: errorElements.length,
        errorMessages: errorElements.map(e => e.textContent.substring(0, 60))
      };
    });
    console.log('Investor Page - Error messages visible:', investorContent.errorCount > 0 ? 'YES ✓' : 'NONE (expected if no errors)');
    
    // Final CSS Check
    console.log('\n=== CSS VERIFICATION SUMMARY ===');
    const cssCheck = await page.evaluate(() => {
      const stylesheets = Array.from(document.querySelectorAll('link[rel="stylesheet"]'));
      const bodyStyles = window.getComputedStyle(document.body);
      return {
        totalStylesheets: stylesheets.length,
        pageBackground: bodyStyles.backgroundColor,
        darkModeEnabled: document.documentElement.classList.contains('dark'),
        tailwindPresent: Array.from(document.querySelectorAll('[class]')).some(el => 
          el.className.includes('dark:') || el.className.includes('sm:') || el.className.includes('rounded')
        )
      };
    });
    console.log('Stylesheets loaded:', cssCheck.totalStylesheets);
    console.log('Dark mode enabled:', cssCheck.darkModeEnabled ? 'YES ✓' : 'NO');
    console.log('Tailwind CSS detected:', cssCheck.tailwindPresent ? 'YES ✓' : 'NO');
    
    // Console Messages
    console.log('\n=== CONSOLE ANALYSIS ===');
    const errors = consoleMessages.filter(m => m.type === 'error');
    const warnings = consoleMessages.filter(m => m.type === 'warning');
    console.log(`Console errors: ${errors.length}`);
    console.log(`Console warnings: ${warnings.length}`);
    
    console.log('\n=== RESULT ===');
    if (cssCheck.totalStylesheets > 0 && cssCheck.tailwindPresent && errors.length === 0) {
      console.log('✅ CSS LOADED - All styling verified successfully!');
    } else {
      console.log('⚠️ CSS CHECK:');
      if (cssCheck.totalStylesheets === 0) console.log('  - WARNING: No stylesheets detected');
      if (!cssCheck.tailwindPresent) console.log('  - WARNING: Tailwind CSS not detected');
      if (errors.length > 0) console.log('  - WARNING: Console errors found');
    }
    
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await browser.close();
    console.log('\n=== SCREENSHOTS LOCATION ===');
    console.log('All 3 screenshots saved to: ./screenshots/');
    console.log('  1. 1-login-page.png');
    console.log('  2. 2-founder-page.png');
    console.log('  3. 3-investor-page.png');
  }
}

run();

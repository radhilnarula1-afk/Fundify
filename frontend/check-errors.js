const { chromium } = require('playwright');

async function run() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newContext().then(ctx => ctx.newPage());
  
  const messages = [];
  page.on('console', msg => {
    if (msg.type() === 'error') {
      messages.push(msg.text());
    }
  });
  
  await page.goto('http://localhost:3000/login', { timeout: 10000 });
  await page.waitForTimeout(2000);
  
  console.log('Console Errors:');
  messages.forEach((msg, i) => {
    console.log(`${i + 1}. ${msg.substring(0, 200)}`);
  });
  
  await browser.close();
}

run();

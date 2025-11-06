const { chromium } = require('playwright-extra');
const stealth = require('puppeteer-extra-plugin-stealth');
const fs = require('fs');

chromium.use(stealth());

async function getUsdtPlnPrice(): Promise<number | null> {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  try {
    await page.goto('https://shitcoins.club/');

    // Try to click the cookie consent button, but don't fail if it's not there
    try {
      const acceptButton = await page.waitForSelector('button:has-text("Akceptuję")', { timeout: 5000 }); // 5 second timeout
      if (acceptButton) {
        await acceptButton.click();
      }
    } catch (e) {
      console.log('Cookie consent button not found or timed out, continuing...');
    }

    // This is the new, more robust selector
    const usdtLabel = page.getByText('USDT');
    const priceElement = usdtLabel.locator('..').locator('div').last();
    const priceText = await priceElement.textContent();

    if (priceText) {
        const price = parseFloat(priceText.replace(' PLN', '').replace(',', '.'));
        return price;
    }

  } catch (error) {
    console.error('Error scraping price:', error);
    if (!fs.existsSync('screenshots')) {
      fs.mkdirSync('screenshots');
    }
    await page.screenshot({ path: `screenshots/error-${Date.now()}.png` });
  } finally {
    await browser.close();
  }
  return null;
}

module.exports = { getUsdtPlnPrice };

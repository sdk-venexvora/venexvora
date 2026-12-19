/**
 * Playwright browser setup for Railway signup automation
 * More reliable than Puppeteer with better selectors and auto-download
 */
const { chromium } = require('playwright');

let browserInstance = null;

module.exports.playwrightSetup = {
  async get() {
    if (!browserInstance) {
      logger.info('Membuka Playwright browser...');
      browserInstance = await chromium.launch({
        headless: true,
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-accelerated-2d-canvas',
          '--no-first-run',
          '--no-zygote',
          '--disable-gpu',
        ],
      });
      logger.info('Playwright browser siap digunakan.');
    }
    return browserInstance;
  },

  async close() {
    if (browserInstance) {
      await browserInstance.close();
      browserInstance = null;
      logger.info('Playwright browser ditutup.');
    }
  },
};

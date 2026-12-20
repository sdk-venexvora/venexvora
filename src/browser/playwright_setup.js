/**
 * Playwright browser setup.
 * Railway dilindungi Cloudflare Turnstile: mode headless hampir selalu
 * ditolak. Kalau ada DISPLAY (xvfb), jalankan headed supaya Turnstile bisa
 * selesai otomatis.
 */
const { chromium } = require('playwright');
const logger = require('../utils/logger');

let browserInstance = null;

module.exports.playwrightSetup = {
  async get() {
    if (!browserInstance) {
      const headed = !!process.env.DISPLAY;
      logger.info(`Membuka Playwright browser (${headed ? 'headed via xvfb' : 'headless'})...`);
      browserInstance = await chromium.launch({
        headless: !headed,
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--no-first-run',
          '--disable-blink-features=AutomationControlled',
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

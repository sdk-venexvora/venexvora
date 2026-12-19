const puppeteer = require('puppeteer-core');
const chromium = require('@sparticuz/chromium');
const logger = require('../../utils/logger');

let browserInstance = null;

module.exports.browserPool = {
  async get() {
    if (!browserInstance) {
      logger.info('Meluncurkan Chromium (headless)...');
      const executablePath = await chromium.executablePath();
      browserInstance = await puppeteer.launch({
        executablePath,
        args: chromium.args,
        headless: chromium.headless,
        defaultViewport: chromium.defaultViewport,
        ignoreHTTPSErrors: true,
      });
      logger.info('Chromium siap digunakan.');
    }
    return browserInstance;
  },

  async close() {
    if (browserInstance) {
      await browserInstance.close();
      browserInstance = null;
      logger.info('Chromium ditutup.');
    }
  },
};

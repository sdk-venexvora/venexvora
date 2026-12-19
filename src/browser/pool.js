const puppeteer = require('puppeteer-core');
const logger = require('../../utils/logger');

let browserInstance = null;

module.exports.browserPool = {
  async get() {
    if (!browserInstance) {
      logger.info('Meluncurkan Chromium (headless)...');
      const executablePath = process.env.PUPPETEER_EXECUTABLE_PATH || '/usr/bin/chromium';
      browserInstance = await puppeteer.launch({
        executablePath,
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-accelerated-2d-canvas',
          '--no-first-run',
          '--no-zygote',
          '--disable-gpu',
          '--single-process',
        ],
        headless: true,
        defaultViewport: { width: 1920, height: 1080 },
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

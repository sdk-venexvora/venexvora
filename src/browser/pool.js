const { playwrightSetup } = require('./playwright_setup');
const logger = require('../../utils/logger');

module.exports.browserPool = {
  async get() {
    if (!global.browserInstance) {
      logger.info('Menginisialisasi Playwright browser...');
      global.browserInstance = await playwrightSetup.get();
    }
    return global.browserInstance;
  },

  async close() {
    if (global.browserInstance) {
      await playwrightSetup.close();
      delete global.browserInstance;
      logger.info('Playwright browser ditutup.');
    }
  },
};

const logger = require('../../utils/logger');

module.exports.isolatedContext = {
  async create(browser, userId, cookies = []) {
    const context = await browser.newContext({
      storageState: { cookies },
    });
    logger.debug(`[${userId}] Browser context terisolasi dibuat`);
    return context;
  },

  async close(context) {
    await context.close();
    logger.debug('Browser context ditutup');
  },
};

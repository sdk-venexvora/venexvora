const RAILWAY = require('./selectors').RAILWAY;
const { browserPool } = require('../pool');
const logger = require('../../utils/logger');

module.exports.RailwaySignup = {
  /**
   * Step 1: Open signup page, fill email, click continue
   * Returns page + context (kept open for OTP step)
   */
  async submitEmail(email) {
    const browser = await browserPool.get();
    const context = await browser.newContext();
    const page = await context.newPage();

    try {
      logger.info(`Membuka halaman signup Railway untuk ${email}`);
      await page.goto(RAILWAY.signupPage, { waitUntil: 'domcontentloaded', timeout: 60000 });

      await page.waitForSelector(RAILWAY.emailInput, { timeout: 30000 });
      await page.fill(RAILWAY.emailInput, email);
      await page.click(RAILWAY.continueButton);

      logger.info('Email terkirim, menunggu OTP...');
      return { page, context };
    } catch (err) {
      await context.close().catch(() => {});
      throw err;
    }
  },

  /**
   * Step 2: Wait for OTP input, fill OTP, submit
   * Returns cookies
   */
  async submitOTP(page, otp) {
    logger.info('Menunggu input OTP...');
    await page.waitForSelector(RAILWAY.otpInput, { timeout: 120000 });

    logger.info('Mengisi OTP...');
    await page.fill(RAILWAY.otpInput, otp);
    await page.keyboard.press('Enter');

    await page.waitForLoadState('networkidle', { timeout: 30000 }).catch(() => {});

    const cookies = await page.context().cookies();
    logger.info(`Diekstrak ${cookies.length} cookie dari Railway`);
    return cookies;
  },
};

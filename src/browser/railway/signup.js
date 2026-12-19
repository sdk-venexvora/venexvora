const { selectors } = require('./selectors');
const { browserPool } = require('../../pool');
const logger = require('../../../utils/logger');

module.exports.RailwaySignup = {
  /**
   * Step 1: Open signup page, fill email, click continue
   * Returns page for further use
   */
  async submitEmail(email) {
    const browser = await browserPool.get();
    const context = await browser.newContext();
    const page = await context.newPage();

    try {
      logger.info(`Membuka halaman signup Railway untuk ${email}`);
      await page.goto(selectors.RAILWAY.signupPage, { waitUntil: 'domcontentloaded', timeout: 60000 });
      
      // Wait for email input
      await page.waitForSelector(selectors.RAILWAY.emailInput, { timeout: 30000 });
      
      // Fill email
      await page.click(selectors.RAILWAY.emailInput);
      await page.keyboard.type(email, { delay: 50 });
      
      // Click continue
      await page.click(selectors.RAILWAY.continueButton);
      
      logger.info(`Email terkirim, menunggu OTP...`);
      
      // Return page and context for next step
      return { page, context };
    } catch (err) {
      await context.close();
      throw err;
    }
  },

  /**
   * Step 2: Wait for OTP input, fill OTP, submit
   * Returns cookies
   */
  async submitOTP(page, otp) {
    try {
      logger.info('Menunggu input OTP...');
      await page.waitForSelector(selectors.RAILWAY.otpInput, { timeout: 120000 });
      
      logger.info('Mengisi OTP...');
      await page.click(selectors.RAILWAY.otpInput);
      await page.keyboard.type(otp, { delay: 50 });
      await page.keyboard.press('Enter');
      
      // Wait for navigation or success
      await page.waitForLoadState('networkidle', { timeout: 30000 });
      
      // Extract cookies
      const cookies = await page.context().cookies();
      logger.info(`Diekstrak ${cookies.length} cookie dari Railway`);
      
      return cookies;
    } catch (err) {
      throw err;
    }
  },

  /**
   * Full flow: submit email, wait for OTP, submit OTP, return cookies
   * This is called from bot when user sends OTP
   */
  async verifyOTP(userId, otp, email) {
    let context = null;
    let page = null;
    
    try {
      logger.info(`Mulai signup Railway untuk ${email}`);
      
      // Step 1: Submit email
      const { page: p, context: ctx } = await this.submitEmail(email);
      page = p;
      context = ctx;
      
      // Step 2: Submit OTP (user provides this via Telegram)
      const cookies = await this.submitOTP(page, otp);
      
      // Get user ID from page
      const userId = await page.evaluate(() => {
        return document.body.dataset.userId || localStorage.getItem('railwayUserId') || 'unknown';
      });
      
      await context.close();
      
      return { cookies, userId };
    } catch (err) {
      if (context) await context.close();
      logger.error(`Railway signup gagal: ${err.message}`);
      throw new Error(`Gagal signup Railway: ${err.message}`);
    }
  },
};

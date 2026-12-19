const { selectors } = require('./selectors');
const logger = require('../../../utils/logger');

module.exports.RailwaySignup = {
  async openSignupPage(page) {
    await page.goto(selectors.RAILWAY.signupPage, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForSelector(selectors.RAILWAY.emailInput, { timeout: 30000 });
  },

  async fillEmail(page, email) {
    await page.click(selectors.RAILWAY.emailInput);
    await page.keyboard.type(email, { delay: 50 });
    await page.click(selectors.RAILWAY.continueButton);
  },

  async waitForOTPInput(page, timeoutMs = 120000) {
    await page.waitForSelector(selectors.RAILWAY.otpInput, { timeout: timeoutMs });
  },

  async fillOTP(page, otp) {
    await page.click(selectors.RAILWAY.otpInput);
    await page.keyboard.type(otp, { delay: 50 });
    await page.keyboard.press('Enter');
  },

  async extractCookies(page) {
    const cookies = await page.cookies();
    logger.info(`Diekstrak ${cookies.length} cookie dari Railway`);
    return cookies;
  },

  async verifyOTP(userId, otp, email) {
    /* Stub: integrasi nyata dengan Puppeteer harus diuji secara manual
       karena selector Railway berubah-ubah dan dilindungi Cloudflare. */
    throw new Error('Automatisasi OTP melalui Puppeteer masih perlu pengujian manual selector Railway.');
  },
};

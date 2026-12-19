const RAILWAY = require('./selectors').RAILWAY;
const { browserPool } = require('../pool');
const logger = require('../../utils/logger');

module.exports.RailwaySignup = {
  /**
   * Step 1: Open login page, fill email, click continue
   * Returns page + context (kept open for OTP step)
   */
  async submitEmail(email) {
    const browser = await browserPool.get();
    const context = await browser.newContext({
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      viewport: { width: 1920, height: 1080 },
    });
    const page = await context.newPage();

    try {
      logger.info(`Membuka halaman login Railway untuk ${email}`);
      await page.goto(RAILWAY.signupPage, { waitUntil: 'domcontentloaded', timeout: 60000 });

      // Cek apakah kena Cloudflare challenge
      await page.waitForTimeout(3000);
      const title = await page.title();
      logger.info(`Judul halaman: ${title}`);

      if (title.toLowerCase().includes('just a moment') || title.toLowerCase().includes('cloudflare')) {
        throw new Error('Halaman diblokir Cloudflare. Coba lagi nanti.');
      }

      await page.waitForSelector(RAILWAY.emailInput, { timeout: 30000 });

      // Isi email dan klik continue
      await page.fill(RAILWAY.emailInput, email);
      logger.info(`Email diisi: ${email}`);

      await page.click(RAILWAY.continueButton);
      logger.info('Tombol continue diklik, menunggu respons...');

      // Tunggu apakah muncul OTP input ATAU pesan error
      await page.waitForTimeout(5000);

      // Screenshot untuk debug (disimpan di folder bot)
      await page.screenshot({ path: `/tmp/railway-debug-${Date.now()}.png` }).catch(() => {});

      const otpVisible = await page.isVisible(RAILWAY.otpInput).catch(() => false);
      if (otpVisible) {
        logger.info('Form OTP terlihat - email berhasil dikirim ke Railway');
      } else {
        // Cek error message di halaman
        const errorText = await page.evaluate(() => {
          const errEl = document.querySelector('[role="alert"], .error, .text-red, [class*="error"]');
          return errEl ? errEl.textContent.trim() : null;
        }).catch(() => null);

        if (errorText) {
          throw new Error(`Railway: ${errorText}`);
        }
        logger.info('OTP belum terlihat, mungkin perlu waktu. Lanjut menunggu di step OTP.');
      }

      return { page, context };
    } catch (err) {
      await context.close().catch(() => {});
      logger.error(`submitEmail gagal: ${err.message}`);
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

const RAILWAY = require('./selectors').RAILWAY;
const { browserPool } = require('../pool');
const logger = require('../../utils/logger');

module.exports.RailwaySignup = {
  /**
   * Step 1: Buka halaman login tab email, isi email, klik Continue.
   * Railway mengirim OTP (kode verifikasi) ke email user.
   * Returns page + context (dipertahankan untuk step OTP).
   */
  async submitEmail(email) {
    const browser = await browserPool.get();
    const context = await browser.newContext({
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      viewport: { width: 1920, height: 1080 },
    });
    const page = await context.newPage();

    try {
      logger.info(`Membuka halaman login Railway (tab email) untuk ${email}`);
      await page.goto(RAILWAY.loginUrl, { waitUntil: 'domcontentloaded', timeout: 60000 });

      // Tunggu SPA render
      await page.waitForTimeout(5000);
      const title = await page.title();
      logger.info(`Judul halaman: ${title}`);

      if (title.toLowerCase().includes('just a moment') || title.toLowerCase().includes('attention')) {
        throw new Error('Diblokir Cloudflare. Coba lagi beberapa menit lagi.');
      }

      // Tunggu input email muncul
      await page.waitForSelector(RAILWAY.emailInput, { timeout: 20000 });
      logger.info('Form email ditemukan');

      // Isi email
      await page.fill(RAILWAY.emailInput, email);

      // Klik Continue
      await page.click(RAILWAY.continueButton);
      logger.info('Email disubmit ke Railway, OTP dikirim ke inbox email');

      // Tunggu OTP input muncul (tanda email terkirim) — jangan throw kalau belum
      await page.waitForTimeout(6000);
      const otpVisible = await page.isVisible(RAILWAY.otpInput).catch(() => false);
      logger.info(`Form OTP terlihat: ${otpVisible}`);

      // Simpan debug
      await page.screenshot({ path: '/tmp/railway-after-email.png' }).catch(() => {});

      return { page, context };
    } catch (err) {
      await page.screenshot({ path: '/tmp/railway-error.png' }).catch(() => {});
      const html = await page.content().catch(() => '');
      if (html) require('fs').writeFileSync('/tmp/railway-error.html', html);
      await context.close().catch(() => {});
      logger.error(`submitEmail gagal: ${err.message}`);
      throw err;
    }
  },

  /**
   * Step 2: Isi OTP yang dikirim user, submit, ambil cookies.
   */
  async submitOTP(page, otp) {
    logger.info('Menunggu input OTP...');
    await page.waitForSelector(RAILWAY.otpInput, { timeout: 30000 });

    logger.info('Mengisi OTP...');
    await page.fill(RAILWAY.otpInput, otp);
    await page.keyboard.press('Enter');

    // Tunggu redirect ke dashboard (tanda login sukses)
    await page.waitForTimeout(8000);
    const url = page.url();
    logger.info(`URL setelah OTP: ${url}`);

    if (!/dashboard|new|projects/.test(url)) {
      await page.screenshot({ path: '/tmp/railway-otp-fail.png' }).catch(() => {});
      throw new Error('OTP kemungkinan salah — tidak redirect ke dashboard');
    }

    const cookies = await page.context().cookies();
    logger.info(`Login sukses, ${cookies.length} cookie diambil`);
    return cookies;
  },
};

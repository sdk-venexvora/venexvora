const RAILWAY = require('./selectors').RAILWAY;
const { browserPool } = require('../pool');
const logger = require('../../utils/logger');

module.exports.RailwaySignup = {
  /**
   * Step 1: Buka halaman login tab email, isi email, tunggu tombol Continue
   * aktif (Cloudflare Turnstile selesai), lalu klik.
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

      await page.waitForTimeout(5000);
      const title = await page.title();
      logger.info(`Judul halaman: ${title}`);

      if (title.toLowerCase().includes('just a moment') || title.toLowerCase().includes('attention')) {
        throw new Error('Diblokir Cloudflare. Coba lagi beberapa menit lagi.');
      }

      await page.waitForSelector(RAILWAY.emailInput, { timeout: 20000 });
      logger.info('Form email ditemukan');

      await page.fill(RAILWAY.emailInput, email);
      logger.info('Email diisi, menunggu Turnstile menyelesaikan verifikasi...');

      // Tombol Continue disabled sampai Turnstile selesai.
      // Tunggu maksimal 90 detik sampai tombol enabled.
      const deadline = Date.now() + 90000;
      let enabled = false;
      while (Date.now() < deadline) {
        enabled = await page.$eval(RAILWAY.continueButton, (b) => !b.disabled).catch(() => false);
        if (enabled) break;
        await page.waitForTimeout(2000);
      }

      if (!enabled) {
        await page.screenshot({ path: '/tmp/railway-turnstile-fail.png' }).catch(() => {});
        throw new Error(
          'Turnstile tidak selesai. Pastikan bot berjalan dengan xvfb (DISPLAY aktif) dan jaringan VPS tidak diblokir Cloudflare.'
        );
      }

      logger.info('Tombol Continue aktif, mengklik...');
      await page.click(RAILWAY.continueButton);
      logger.info('Email disubmit ke Railway, OTP dikirim ke inbox email');

      await page.waitForTimeout(6000);
      const otpVisible = await page.isVisible(RAILWAY.otpInput).catch(() => false);
      logger.info(`Form OTP terlihat: ${otpVisible}`);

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

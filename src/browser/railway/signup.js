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

      // Tunggu SPA render
      await page.waitForTimeout(5000);
      const title = await page.title();
      logger.info(`Judul halaman: ${title}`);

      if (title.toLowerCase().includes('just a moment') || title.toLowerCase().includes('cloudflare')) {
        throw new Error('Halaman diblokir Cloudflare. Coba lagi nanti.');
      }

      // Tunggu email input muncul; kalau timeout, dump HTML untuk debug
      try {
        await page.waitForSelector(RAILWAY.emailInput, { timeout: 15000 });
      } catch (selErr) {
        const html = await page.content();
        const fs = require('fs');
        fs.writeFileSync('/tmp/railway-page.html', html);
        logger.error('Email input tidak ditemukan. HTML halaman disimpan di /tmp/railway-page.html');

        // Fallback: cari input text apapun yang terlihat
        const anyInput = await page.locator('input:visible').first();
        if (await anyInput.count() > 0) {
          logger.info('Pakai fallback: input pertama yang terlihat');
          await anyInput.fill(email);
          await page.keyboard.press('Enter');
          logger.info('Email terkirim (fallback), menunggu OTP...');
          return { page, context };
        }
        throw new Error('Form login Railway tidak ditemukan. HTML disimpan di /tmp/railway-page.html');
      }

      // Isi email dan submit
      await page.fill(RAILWAY.emailInput, email);
      logger.info(`Email diisi: ${email}`);

      // Coba klik tombol continue; kalau gagal, tekan Enter
      try {
        await page.click(RAILWAY.continueButton, { timeout: 5000 });
      } catch {
        logger.info('Tombol continue tidak ketemu, tekan Enter saja');
        await page.keyboard.press('Enter');
      }

      logger.info('Email disubmit, menunggu form OTP...');

      // Tunggu OTP muncul (jangan throw kalau belum — biar user tetap bisa kirim OTP nanti)
      await page.waitForTimeout(6000);
      const otpVisible = await page.isVisible(RAILWAY.otpInput).catch(() => false);
      logger.info(`Form OTP terlihat: ${otpVisible}`);

      return { page, context };
    } catch (err) {
      // Simpan screenshot + HTML untuk debug sebelum tutup
      await page.screenshot({ path: '/tmp/railway-error.png' }).catch(() => {});
      const html = await page.content().catch(() => '');
      if (html) require('fs').writeFileSync('/tmp/railway-error.html', html);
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

    // Coba selector utama; kalau gagal pakai input visible pertama
    try {
      await page.waitForSelector(RAILWAY.otpInput, { timeout: 20000 });
      await page.fill(RAILWAY.otpInput, otp);
    } catch {
      logger.info('OTP selector utama tidak ketemu, pakai input visible pertama');
      const anyInput = await page.locator('input:visible').first();
      await anyInput.fill(otp);
    }

    await page.keyboard.press('Enter');
    logger.info('OTP disubmit, menunggu...');

    await page.waitForLoadState('networkidle', { timeout: 30000 }).catch(() => {});
    await page.waitForTimeout(3000);

    const cookies = await page.context().cookies();
    logger.info(`Diekstrak ${cookies.length} cookie dari Railway`);

    if (cookies.length === 0) {
      throw new Error('OTP kemungkinan salah — tidak ada cookie yang diterima dari Railway');
    }
    return cookies;
  },
};

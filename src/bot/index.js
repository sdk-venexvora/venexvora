const { Telegraf, Markup } = require('telegraf');
const config = require('../config');
const redis = require('../redis');
const { browserPool } = require('../browser/pool');
const {
  mainMenu,
  cancelButton,
  osKeyboard,
  regionKeyboard,
  specKeyboard,
  confirmVpsKeyboard,
  vpsActionKeyboard,
} = require('./keyboards');
const messages = require('./messages');
const logger = require('../utils/logger');

const bot = new Telegraf(config.BOT_TOKEN);

/* Middleware: muat session dari Redis sebelum setiap update */
bot.use(async (ctx, next) => {
  const userId = ctx.from ? ctx.from.id : null;
  if (userId) {
    ctx.session = await redis.getSession(userId) || { step: 'idle', userId };
  }
  await next();
  if (userId && ctx.session) {
    await redis.setSession(userId, ctx.session);
  }
});

/* /start */
bot.command('start', async (ctx) => {
  await ctx.reply(messages.welcome(), {
    parse_mode: 'MarkdownV2',
    ...mainMenu(),
  });
});

/* /help */
bot.command('help', async (ctx) => {
  await ctx.reply(messages.help(), {
    parse_mode: 'MarkdownV2',
    ...mainMenu(),
  });
});

/* /signup */
bot.command('signup', async (ctx) => {
  const userId = ctx.from.id;
  ctx.session = { step: 'wait_email', userId, createdAt: Date.now() };
  await redis.setSession(userId, ctx.session);
  await ctx.reply(messages.signupStart(), {
    parse_mode: 'MarkdownV2',
    ...cancelButton(),
  });
});

/* /newvps */
bot.command('newvps', async (ctx) => {
  const userId = ctx.from.id;
  const session = await redis.getSession(userId);
  if (!session || session.step !== 'idle' && !session.railwayCookies) {
    await ctx.reply('⚠️ Kamu harus daftar akun Railway terlebih dahulu dengan /signup', {
      ...mainMenu(),
    });
    return;
  }
  ctx.session = { step: 'wait_os', userId };
  await redis.setSession(userId, ctx.session);
  await ctx.reply(messages.vpsWizardOS(), {
    parse_mode: 'MarkdownV2',
    ...osKeyboard(),
  });
});

/* /myvps */
bot.command('myvps', async (ctx) => {
  const userId = ctx.from.id;
  const vpsList = await redis.getUserData(userId, 'vpsList') || [];
  await ctx.reply(messages.vpsList(vpsList), {
    parse_mode: 'MarkdownV2',
    reply_markup: vpsList.length > 0
      ? Markup.inlineKeyboard([
          [Markup.button.callback('+ Buat VPS Baru', 'newvps')],
          [Markup.button.callback('🔙 Menu Utama', 'mainmenu')],
        ])
      : mainMenu(),
  });
});

/* /status */
bot.command('status', async (ctx) => {
  const userId = ctx.from.id;
  const session = await redis.getSession(userId);
  const hasAccount = session && session.railwayCookies ? '✅ Terverifikasi' : '❌ Belum terdaftar';
  await ctx.reply(
    `>*Status Akun\\.*

🔐 Akun Railway: _\`${hasAccount}\`_
📦 VPS Aktif: _\`${(await redis.getUserData(userId, 'vpsList') || []).length}\`_

Gunakan /newvps untuk mulai membuat container.`,
    { parse_mode: 'MarkdownV2', ...mainMenu() }
  );
});

/* Callback query untuk inline keyboard */
bot.on('callback_query', async (ctx) => {
  const data = ctx.callbackQuery.data;
  const userId = ctx.from.id;

  /* Tutup loading jika ada */
  await ctx.answerCbQuery();

  if (data === 'mainmenu') {
    ctx.session = { step: 'idle', userId };
    await redis.setSession(userId, ctx.session);
    await ctx.editMessageText(messages.welcome(), {
      parse_mode: 'MarkdownV2',
      ...mainMenu(),
    });
    return;
  }

  if (data === 'cancel') {
    ctx.session = { step: 'idle', userId };
    await redis.delSession(userId);
    await ctx.editMessageText('❌ Operasi dibatalkan.', {
      ...mainMenu(),
    });
    return;
  }

  if (data === 'signup') {
    ctx.session = { step: 'wait_email', userId, createdAt: Date.now() };
    await redis.setSession(userId, ctx.session);
    await ctx.editMessageText(messages.signupStart(), {
      parse_mode: 'MarkdownV2',
      ...cancelButton(),
    });
    return;
  }

  if (data === 'newvps') {
    const session = await redis.getSession(userId);
    if (!session || !session.railwayCookies) {
      await ctx.editMessageText(
        '⚠️ Kamu harus daftar akun Railway terlebih dahulu.',
        { ...mainMenu() }
      );
      return;
    }
    ctx.session = { step: 'wait_os', userId };
    await redis.setSession(userId, ctx.session);
    await ctx.editMessageText(messages.vpsWizardOS(), {
      parse_mode: 'MarkdownV2',
      ...osKeyboard(),
    });
    return;
  }

  if (data === 'myvps') {
    const vpsList = await redis.getUserData(userId, 'vpsList') || [];
    await ctx.editMessageText(messages.vpsList(vpsList), {
      parse_mode: 'MarkdownV2',
      reply_markup: vpsList.length > 0
        ? Markup.inlineKeyboard([
            [Markup.button.callback('+ Buat VPS Baru', 'newvps')],
            [Markup.button.callback('🔙 Menu Utama', 'mainmenu')],
          ])
        : mainMenu(),
    });
    return;
  }

  if (data === 'status') {
    const session = await redis.getSession(userId);
    const hasAccount = session && session.railwayCookies ? '✅ Terverifikasi' : '❌ Belum terdaftar';
    await ctx.editMessageText(
      `>*Status Akun\\.*

🔐 Akun Railway: _\`${hasAccount}\`_
📦 VPS Aktif: _\`${(await redis.getUserData(userId, 'vpsList') || []).length}\`_

Gunakan /newvps untuk mulai membuat container.`,
      { parse_mode: 'MarkdownV2', ...mainMenu() }
    );
    return;
  }

  /* Pilihan OS */
  if (data.startsWith('os:')) {
    const [_, os, version] = data.split(':');
    ctx.session = { ...ctx.session, step: 'wait_region', os, version };
    await redis.setSession(userId, ctx.session);
    await ctx.editMessageText(messages.vpsWizardRegion(), {
      parse_mode: 'MarkdownV2',
      ...regionKeyboard(),
    });
    return;
  }

  /* Pilihan region */
  if (data.startsWith('region:')) {
    const region = data.split(':')[1];
    ctx.session = { ...ctx.session, step: 'wait_spec', region };
    await redis.setSession(userId, ctx.session);
    await ctx.editMessageText(messages.vpsWizardSpec(), {
      parse_mode: 'MarkdownV2',
      ...specKeyboard(),
    });
    return;
  }

  /* Pilihan spec */
  if (data.startsWith('spec:')) {
    const [_, ram, vcpu] = data.split(':');
    ctx.session = { ...ctx.session, step: 'confirm', ram: parseInt(ram), vcpu: parseInt(vcpu) };
    await redis.setSession(userId, ctx.session);
    await ctx.editMessageText(
      messages.vpsConfirm(ctx.session.os || 'Ubuntu', ctx.session.region || '-', ctx.session.ram, ctx.session.vcpu),
      { parse_mode: 'MarkdownV2', ...confirmVpsKeyboard() }
    );
    return;
  }

  if (data === 'confirm:vps') {
    const session = ctx.session;
    if (!session || !session.os || !session.region || !session.ram) {
      await ctx.editMessageText('❌ Data VPS tidak lengkap. Silakan mulai ulang.', { ...mainMenu() });
      return;
    }

    await ctx.editMessageText(messages.vpsCreating(), { parse_mode: 'MarkdownV2' });

    try {
      const result = await createVpsFlow(userId, session);
      await ctx.editMessageText(messages.vpsSuccess(result), {
        parse_mode: 'MarkdownV2',
        ...mainMenu(),
      });

      /* Simpan ke daftar VPS user */
      const existing = await redis.getUserData(userId, 'vpsList') || [];
      existing.push({
        id: result.serviceId,
        name: `${session.os}-${session.region}`,
        os: session.os,
        region: session.region,
        ip: result.ip,
        port: result.port,
        user: result.user,
        status: 'online',
      });
      await redis.setUserData(userId, 'vpsList', existing);

      ctx.session = { step: 'idle', userId };
      await redis.setSession(userId, ctx.session);
    } catch (err) {
      logger.error(`VPS creation failed: ${err.message}`);
      await ctx.editMessageText(
        `❌ Gagal membuat VPS\\: ${helpers.escapeMdV2(err.message)}`,
        { parse_mode: 'MarkdownV2', ...mainMenu() }
      );
    }
    return;
  }

  /* Aksi VPS individual */
  if (data.startsWith('vps:')) {
    await ctx.editMessageText('🔧 Fitur aksi VPS individual akan segera hadir.', { ...mainMenu() });
    return;
  }

  await ctx.reply('⚠️ Tombol tidak dikenali. Silakan mulai ulang dengan /start', { ...mainMenu() });
});

/* Tangkap input teks untuk wizard (email, OTP, dll) */
bot.on('message', async (ctx) => {
  if (!ctx.message || !ctx.message.text) return;
  const userId = ctx.from.id;
  const text = ctx.message.text.trim();
  const session = await redis.getSession(userId);
  if (!session) return;

  /* Wizard: Tunggu email - submit ke Railway via Puppeteer */
  if (session.step === 'wait_email') {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(text)) {
      await ctx.reply('❌ Format email tidak valid. Coba lagi:', { ...cancelButton() });
      return;
    }

    await ctx.reply('⏳ Mengirim email ke Railway... tunggu sebentar.');

    try {
      const { RailwaySignup } = require('../browser/railway/signup');
      const { page, context } = await RailwaySignup.submitEmail(text);
      
      // Store page and context in session for later OTP submission
      ctx.session = { 
        ...session, 
        step: 'wait_otp', 
        email: text, 
        createdAt: Date.now(),
        // Store browser context reference (we'll need to reconstruct)
        _browserContext: 'pending' // marker
      };
      await redis.setSession(userId, ctx.session);
      
      // Store page/context globally for this user (simple approach)
      global.userPages = global.userPages || {};
      global.userPages[userId] = { page, context };
      
      await ctx.reply(messages.signupWaitingOTP(text), { parse_mode: 'MarkdownV2' });
    } catch (err) {
      logger.error(`Submit email failed: ${err.message}`);
      await ctx.reply(`❌ Gagal kirim email ke Railway: ${err.message}`, { 
        parse_mode: 'MarkdownV2',
        ...cancelButton() 
      });
    }
    return;
  }

  /* Wizard: Tunggu OTP */
  if (session.step === 'wait_otp') {
    const otpRegex = /^\d{6}$/;
    if (!otpRegex.test(text)) {
      await ctx.reply('❌ Kode OTP harus 6 angka. Coba lagi:');
      return;
    }

    await ctx.reply('⏳ Memverifikasi OTP... tunggu sebentar.');

    try {
      const { RailwaySignup } = require('../browser/railway/signup');
      
      // Get stored page/context
      global.userPages = global.userPages || {};
      const userPage = global.userPages[userId];
      
      if (!userPage || !userPage.page) {
        throw new Error('Sesi browser tidak ditemukan. Silakan mulai ulang dengan /signup');
      }

      const cookies = await RailwaySignup.submitOTP(userPage.page, text);
      
      // Cleanup
      await userPage.context.close();
      delete global.userPages[userId];
      
      ctx.session = {
        ...session,
        step: 'idle',
        railwayCookies: cookies,
        railwayUserId: 'verified',
      };
      await redis.setSession(userId, ctx.session);
      await ctx.reply(messages.signupSuccess(), { ...mainMenu() });
    } catch (err) {
      logger.error(`OTP verify failed: ${err.message}`);
      await ctx.reply(`❌ Gagal verifikasi OTP\\: ${err.message}`, {
        parse_mode: 'MarkdownV2',
        ...cancelButton(),
      });
    }
    return;
  }

  /* Jika tidak ada step yang cocok, abaikan atau balas menu */
  await ctx.reply('👋 Ketik /start untuk melihat menu.', { ...mainMenu() });
});

/* Fungsi alur pembuatan VPS (stub, akan diimplementasikan di browser/railway) */
async function createVpsFlow(userId, session) {
  const { RailwayProject } = require('../browser/railway/project');
  const { RailwayService } = require('../browser/railway/service');
  const { RailwayVariables } = require('../browser/railway/variables');
  const { RailwayNetworking } = require('../browser/railway/networking');

  const browser = await browserPool.get();
  const context = await browser.newContext({
    storageState: { cookies: session.railwayCookies || [] },
  });

  try {
    const project = await RailwayProject.create(context, {
      name: `vps-${userId}-${Date.now()}`,
    });

    const password = require('../utils/helpers').generateRandomPassword(16);

    const service = await RailwayService.create(context, project.id, {
      image: session.os === 'ubuntu' ? 'ubuntu:22.04' : session.os === 'debian' ? 'debian:12' : 'alpine:3.19',
      region: session.region,
      ramMB: session.ram,
      vcpu: session.vcpu,
    });

    await RailwayVariables.set(context, project.id, service.id, {
      ROOT_PASSWORD: password,
      SSH_ENABLED: 'true',
      TZ: 'Asia/Jakarta',
    });

    const networking = await RailwayNetworking.expose(context, service.id, { port: 22 });

    return {
      serviceId: service.id,
      ip: networking.host || 'proxy.railway.app',
      port: networking.port,
      user: 'root',
      password,
      os: session.os,
      region: session.region,
    };
  } finally {
    await context.close();
  }
}

bot.launch().then(() => logger.info('Bot Telegram aktif (polling)'));
process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));

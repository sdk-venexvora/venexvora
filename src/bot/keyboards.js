const { Markup } = require('telegraf');

/* Tombol menu utama */
module.exports.mainMenu = () =>
  Markup.inlineKeyboard([
    [Markup.button.callback('📝 Daftar Akun', 'signup')],
    [Markup.button.callback('🖥️ Buat VPS Baru', 'newvps')],
    [Markup.button.callback('📦 VPS Saya', 'myvps')],
    [Markup.button.callback('📊 Status & Kuota', 'status')],
    [Markup.button.callback('❓ Bantuan', 'help')],
  ]);

/* Tombol batal untuk wizard */
module.exports.cancelButton = () =>
  Markup.inlineKeyboard([[Markup.button.callback('❌ Batal', 'cancel')]]);

/* Pilihan OS untuk VPS */
module.exports.osKeyboard = () =>
  Markup.inlineKeyboard([
    [Markup.button.callback('Ubuntu 22.04', 'os:ubuntu:22.04')],
    [Markup.button.callback('Debian 12', 'os:debian:12')],
    [Markup.button.callback('Alpine 3.19', 'os:alpine:3.19')],
    [Markup.button.callback('❌ Batal', 'cancel')],
  ]);

/* Pilihan region Railway */
module.exports.regionKeyboard = () =>
  Markup.inlineKeyboard([
    [Markup.button.callback('Singapura (sgp)', 'region:singapore')],
    [Markup.button.callback('Amerika Serikat (iad)', 'region:ashburn')],
    [Markup.button.callback('Erropa (bru)', 'region:brussels')],
    [Markup.button.callback('❌ Batal', 'cancel')],
  ]);

/* Pilihan spesifikasi container */
module.exports.specKeyboard = () =>
  Markup.inlineKeyboard([
    [Markup.button.callback('512 MB RAM / 1 vCPU', 'spec:512:1')],
    [Markup.button.callback('1 GB RAM / 1 vCPU', 'spec:1024:1')],
    [Markup.button.callback('2 GB RAM / 2 vCPU', 'spec:2048:2')],
    [Markup.button.callback('❌ Batal', 'cancel')],
  ]);

/* Konfirmasi pembuatan VPS */
module.exports.confirmVpsKeyboard = () =>
  Markup.inlineKeyboard([
    [Markup.button.callback('✅ Buat Sekarang', 'confirm:vps')],
    [Markup.button.callback('❌ Batal', 'cancel')],
  ]);

/* Tombol aksi pada daftar VPS user */
module.exports.vpsActionKeyboard = (vpsId) =>
  Markup.inlineKeyboard([
    [
      Markup.button.callback('🔄 Refresh', `vps:refresh:${vpsId}`),
      Markup.button.callback('🗑️ Hapus', `vps:delete:${vpsId}`),
    ],
    [Markup.button.callback('🔙 Kembali', 'myvps')],
  ]);

const helpers = require('../utils/helpers');

module.exports.welcome = () =>
  `>*Selamat datang di Railway VPS Bot\\.*

🤖 Bot ini membantumu membuat akun Railway otomatis dan mendepositkan container VPS \\(Ubuntu\\/Debian\\/Alpine\\) langsung dari Telegram\\.

📋 Perintah yang tersedia:
/signup \\- Daftar akun Railway
/newvps \\- Buat container VPS baru
/myvps \\- Lihat dan kelola VPS kamu
/status \\- Cek kuota & biaya
/help \\- Panduan lengkap

Pilih menu di bawah untuk memulai:`;

module.exports.help = () =>
  `>*Panduan Penggunaan\\.*

1️⃣ Klik _📝 Daftar Akun_ → masukkan email → tunggu OTP di email kamu → kirim kode OTP ke sini\\.
2️⃣ Klik _🖥️ Buat VPS Baru_ → pilih OS, region, dan spesifikasi → password root akan digenerate otomatis\\.
3️⃣ Setelah selesai, detail SSH akan dikirim langsung ke chat ini\\.

⚠️ _Catatan:_ Semua proses otomatisasi menggunakan Chromium headless\\. Pastikan kamu tidak membagikan akun Railway ini kepada orang lain\\.`;

module.exports.signupStart = () =>
  `>*Langkah 1\\: Daftar Akun Railway\\.*

Silakan masukkan alamat email yang akan digunakan untuk pendaftaran Railway:

Ketik emailnya langsung di chat ini:`;

module.exports.signupWaitingOTP = (email) =>
  `>*Langkah 2\\: Verifikasi OTP\\.*

✅ Email tersimpan: \`${helpers.escapeMdV2(email)}\`

Silakan buka inbox email kamu, cari kode OTP dari Railway, lalu kirim kode 6 digit tersebut ke sini\\.

⏳ Waktu tersisa: _\`5:00\``;

module.exports.signupSuccess = () =>
  `✅ *Akun Railway berhasil diverifikasi!*
Session disimpan secara aman\\. Kamu sekarang dapat membuat VPS baru\\.`;

module.exports.vpsWizardOS = () =>
  `>*Langkah 1\\: Pilih Sistem Operasi\\.*

Pilih OS yang akan diinstall di container VPS: `;

module.exports.vpsWizardRegion = () =>
  `>*Langkah 2\\: Pilih Region Server\\.*

Pilih lokasi data center Railway untuk container kamu: `;

module.exports.vpsWizardSpec = () =>
  `>*Langkah 3\\: Pilih Spesifikasi\\.*

Pilih RAM dan CPU untuk container: `;

module.exports.vpsConfirm = (os, region, ram, vcpu) =>
  `>*Konfirmasi Pembuatan VPS\\.*

🖥️ OS: _\`${helpers.escapeMdV2(os)}\`_
🌍 Region: _\`${helpers.escapeMdV2(region)}\`_
💾 RAM: _\`${ram} MB\`_
🔢 CPU: _\`${vcpu} vCPU\`_

🔐 Password root akan digenerate otomatis dan ditampilkan sekali saja setelah pembuatan selesai\\.

Lanjutkan?`;

module.exports.vpsCreating = () =>
  `⏳ *Sedang membuat container VPS\\.\\.\\.*

Proses ini biasanya memakan waktu 2\\-5 menit\\. Mohon tunggu dan jangan menutup chat ini\\.`;

module.exports.vpsSuccess = (details) => {
  const { ip, port, user, password, os, region } = details;
  return `✅ *VPS Berhasil Dibuat\\!*

> 🖥️ OS: \`${helpers.escapeMdV2(os)}\`
> 🌍 Region: \`${helpers.escapeMdV2(region)}\`
> 🔗 SSH: \`ssh ${user}@${ip} -p ${port}\`
> 👤 User: \`${user}\`
> 🔑 Password: \`${password}\`

⚠️ Simpan password ini dengan aman\\. Password tidak akan ditampilkan lagi melalui bot ini\\.`;
};

module.exports.vpsList = (vpsList) => {
  if (!vpsList || vpsList.length === 0) {
    return `📦 Kamu belum memiliki VPS\\.

Klik tombol di bawah untuk membuat satu: `;
  }

  let text = `📦 *Daftar VPS Kamu*\\n\\n`;
  for (const v of vpsList) {
    const statusEmoji = v.status === 'online' ? '🟢' : v.status === 'provisioning' ? '🟡' : '🔴';
    text += `• ${statusEmoji} *\`${helpers.escapeMdV2(v.name || v.id)}\`*\\n`;
    text += `  🖥️ \`${helpers.escapeMdV2(v.os)}\` | 🌍 \`${helpers.escapeMdV2(v.region)}\`\\n`;
    text += `  🔗 \`ssh ${v.user}@${v.ip} -p ${v.port}\`\\n`;
    text += `  🔑 Password: \`••••••••\` \\(lihat detail saat pembuatan\\)\\n\\n`;
  }
  text += 'Pilih VPS untuk melihat aksi:';
  return text;
};

module.exports.errorGeneric = () =>
  `❌ Terjadi kesalahan sistem\\. Silakan coba lagi dalam beberapa saat atau hubungi admin\\.`;

module.exports.sessionExpired = () =>
  `⏰ Sesi kamu telah kedaluwarsa\\. Silakan mulai ulang dengan mengetik /start\\.`;

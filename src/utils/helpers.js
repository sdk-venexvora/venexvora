const crypto = require('crypto');

/* Generate random password untuk root SSH */
module.exports.generateRandomPassword = (length = 16) => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(crypto.randomInt(0, chars.length));
  }
  return result;
};

/* Sleep helper (ms) */
module.exports.sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/* Escape karakter untuk Telegram MarkdownV2 */
module.exports.escapeMdV2 = (text) => {
  if (typeof text !== 'string') return text;
  return text.replace(/[_*[\]()~`>#+\-=|{}.!]/g, '\\$&');
};

/* Format bytes ke MB/GB human readable */
module.exports.formatBytes = (bytes) => {
  if (!bytes) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

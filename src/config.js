require('dotenv').config();

const required = ['BOT_TOKEN', 'REDIS_URL'];
for (const key of required) {
  if (!process.env[key]) {
    throw new Error(`Missing required env var: ${key}`);
  }
}

module.exports = {
  BOT_TOKEN: process.env.BOT_TOKEN,
  REDIS_URL: process.env.REDIS_URL,
  SESSION_TTL: parseInt(process.env.SESSION_TTL_SECONDS, 10) || 900,
  OTP_TIMEOUT: parseInt(process.env.OTP_TIMEOUT_SECONDS, 10) || 300,
  NODE_ENV: process.env.NODE_ENV || 'development',
};

const Redis = require('ioredis');
const config = require('./config');
const logger = require('./utils/logger');

const redis = new Redis(config.REDIS_URL, {
  lazyConnect: true,
  maxRetriesPerRequest: 3,
});

redis.on('connect', () => logger.info('Redis terhubung'));
redis.on('error', (err) => logger.error(`Redis error: ${err.message}`));

const SESSION_PREFIX = 'sess:';
const USERDATA_PREFIX = 'user:';

/* Simpan session wizard per user */
module.exports.setSession = async (userId, data, ttl = config.SESSION_TTL) => {
  const key = `${SESSION_PREFIX}${userId}`;
  await redis.set(key, JSON.stringify(data), 'EX', ttl);
};

module.exports.getSession = async (userId) => {
  const key = `${SESSION_PREFIX}${userId}`;
  const raw = await redis.get(key);
  return raw ? JSON.parse(raw) : null;
};

module.exports.delSession = async (userId) => {
  await redis.del(`${SESSION_PREFIX}${userId}`);
};

/* Simpan data user (akun railway, vps list, dll) */
module.exports.setUserData = async (userId, key, value) => {
  await redis.hset(`${USERDATA_PREFIX}${userId}`, key, JSON.stringify(value));
};

module.exports.getUserData = async (userId, key) => {
  const raw = await redis.hget(`${USERDATA_PREFIX}${userId}`, key);
  return raw ? JSON.parse(raw) : null;
};

module.exports.getAllUserData = async (userId) => {
  const all = await redis.hgetall(`${USERDATA_PREFIX}${userId}`);
  const result = {};
  for (const [k, v] of Object.entries(all)) {
    try { result[k] = JSON.parse(v); } catch { result[k] = v; }
  }
  return result;
};

module.exports.redis = redis;

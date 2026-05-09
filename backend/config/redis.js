const Redis = require('ioredis');

let redisClient = null;
let redisAvailable = false;

const initRedis = () => {
  redisClient = new Redis({
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379'),
    password: process.env.REDIS_PASSWORD || undefined,
    lazyConnect: true,
    enableReadyCheck: false,
    maxRetriesPerRequest: 1,
    retryStrategy: (times) => {
      if (times > 2) return null;
      return Math.min(times * 200, 1000);
    },
  });

  redisClient.on('connect', () => {
    redisAvailable = true;
    console.log('Redis connected');
  });

  redisClient.on('error', (err) => {
    redisAvailable = false;
    console.warn('Redis unavailable:', err.message);
  });

  redisClient.connect().catch(() => {
    console.warn('Redis not available — leaderboard will use MongoDB fallback');
  });

  return redisClient;
};

const getRedis = () => {
  if (!redisClient) initRedis();
  return { client: redisClient, available: redisAvailable };
};

module.exports = { getRedis, initRedis };

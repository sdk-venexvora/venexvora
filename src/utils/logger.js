let chalk;
try {
  chalk = require('chalk');
} catch (e) {
  chalk = { cyan: (s) => s, yellow: (s) => s, red: (s) => s, gray: (s) => s };
}

const timestamp = () => new Date().toISOString();

module.exports = {
  info: (msg) => console.log(`[${timestamp()}] INFO  ${msg}`),
  warn: (msg) => console.log(`[${timestamp()}] WARN  ${msg}`),
  error: (msg) => console.error(`[${timestamp()}] ERROR ${msg}`),
  debug: (msg) => {
    if (process.env.NODE_ENV === 'development') {
      console.log(`[${timestamp()}] DEBUG ${msg}`);
    }
  },
};
